const { db, requireUser, assertOwner, bodyOf, ok, fail, allow } = require('./_upgrade');

module.exports = async function handler(req, res) {
  if (!allow(req, res, ['GET', 'POST', 'DELETE'])) return;
  try {
    const user = await requireUser(req);
    if (req.method !== 'GET') assertOwner(user);
    if (req.method === 'GET') {
      const { data, error } = await db.from('purchase_register').select('*').order('purchase_date', { ascending: false });
      if (error) throw error;
      return ok(res, { rows: data || [] });
    }
    if (req.method === 'POST') {
      const d = bodyOf(req).data;
      if (!d || !d.id || !d.purchaseNo || !d.purchaseDate || !d.supplierName) {
        return res.status(400).json({ status: 'error', message: 'Internal ID, supplier, supplier bill number and bill date are required.' });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.purchaseDate))) {
        return res.status(400).json({ status: 'error', message: 'Purchase bill date must use YYYY-MM-DD.' });
      }
      const amounts = ['taxable', 'cgst', 'sgst', 'igst', 'grand'];
      if (amounts.some(key => !Number.isFinite(Number(d[key] || 0)) || Number(d[key] || 0) < 0)) {
        return res.status(400).json({ status: 'error', message: 'Purchase amounts must be finite, non-negative numbers.' });
      }
      const row = {
        id: String(d.id), purchase_no: String(d.purchaseNo), purchase_date: d.purchaseDate,
        supplier_name: String(d.supplierName), supplier_gstin: String(d.supplierGstin || ''),
        supplier_mobile: String(d.supplierMobile || ''), grand_total: Number(d.grand) || 0, data: d
      };
      const { data, error } = await db.from('purchase_register').upsert(row, { onConflict: 'id' }).select().single();
      if (error) throw error;
      return ok(res, { row: data });
    }
    const id = req.query.id || bodyOf(req).id;
    if (!id) return res.status(400).json({ status: 'error', message: 'Purchase entry ID is required.' });
    const { error } = await db.from('purchase_register').delete().eq('id', String(id));
    if (error) throw error;
    return ok(res);
  } catch (e) { return fail(res, e); }
};
