// WaterPro records are intentionally isolated from public.quotations and invoices.
const {db,requireUser,assertOwner,bodyOf,ok,fail,allow}=require('./_upgrade');
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
module.exports=async function(req,res){
 if(!allow(req,res,['GET','POST','DELETE']))return;
 try{
  const user=await requireUser(req);if(req.method!=='GET')assertOwner(user);
  if(req.method==='GET'){
   const {data,error}=await db.from('waterpro_quotations').select('*').order('quotation_date',{ascending:false});if(error)throw error;return ok(res,{rows:data||[]});
  }
  if(req.method==='DELETE'){
   const id=(req.query||{}).id||bodyOf(req).id;if(!id)return res.status(400).json({status:'error',message:'WaterPro quotation ID is required.'});
   const {error}=await db.from('waterpro_quotations').delete().eq('id',String(id));if(error)throw error;return ok(res);
  }
  const d=bodyOf(req).data;
  const bad=message=>res.status(400).json({status:'error',message});
  if(!d||typeof d.id!=='string'||!d.id.trim()||typeof d.quotNo!=='string'||!d.quotNo.trim()||typeof d.clientName!=='string'||!d.clientName.trim())return bad('Quotation ID, number and customer are required.');
  if(!validDate(d.date)||(d.validUntil&&(!validDate(d.validUntil)||d.validUntil<d.date)))return bad('Enter valid quotation and validity dates.');
  if(!/^\d{2}$/.test(String(d.clientState||'')))return bad('Place of supply is required.');
  if(d.clientGstin&&!/^[0-9A-Z]{15}$/.test(d.clientGstin))return bad('Invalid customer GSTIN.');
  if(!Array.isArray(d.products)||!d.products.length||d.products.length>500)return bad('Enter between 1 and 500 product lines.');
  if(d.products.some(p=>!p||typeof p.desc!=='string'||!p.desc.trim()||!Number.isFinite(Number(p.qty))||Number(p.qty)<=0||p.rate===''||p.rate==null||!Number.isFinite(Number(p.rate))||Number(p.rate)<0||![0,5,12,18,28].includes(Number(p.gst))))return bad('Check product descriptions, quantities, rates and GST percentages.');
  let taxable=0,cgst=0,sgst=0,igst=0;
  d.products=d.products.map(p=>{const amt=round(Number(p.qty)*Number(p.rate)),tax=round(amt*Number(p.gst)/100);taxable+=amt;if(d.clientState==='24'){cgst+=round(tax/2);sgst+=round(tax/2);}else igst+=tax;return {...p,amt};});
  Object.assign(d,{quotNo:d.quotNo.trim(),taxable:round(taxable),cgst:round(cgst),sgst:round(sgst),igst:round(igst),grand:round(taxable+cgst+sgst+igst)});
  if(!Number.isFinite(d.grand)||d.grand>99999999999999)return bad('Quotation total is outside the supported range.');
  const row={id:d.id,quotation_no:d.quotNo,quotation_date:d.date,customer_name:d.clientName,grand_total:d.grand,data:d};
  const {data,error}=await db.from('waterpro_quotations').upsert(row,{onConflict:'id'}).select().single();
  if(error){if(error.code==='23505')return res.status(409).json({status:'error',message:'This WaterPro quotation number already exists. Choose another number and save again.'});throw error;}
  return ok(res,{row:data});
 }catch(e){return fail(res,e);}
};
