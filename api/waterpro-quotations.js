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
  if(d&&d.layoutVersion===2)return await saveOriginalLayout(d,res);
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

// Version 2 matches the ORIGINAL quotation's mixed-rate P&F and round-off engine.
// Version 1 requests above remain accepted for safe rolling deployment.
async function saveOriginalLayout(d,res){
 const bad=message=>res.status(400).json({status:'error',message});
 if(typeof d.id!=='string'||!d.id.trim()||typeof d.quotNo!=='string'||!d.quotNo.trim()||typeof d.cname!=='string'||!d.cname.trim())return bad('Quotation ID, number and customer are required.');
 if(!validDate(d.date))return bad('Enter a valid quotation date.');
 if(!['cgst_sgst','igst','nil'].includes(d.gstType))return bad('Choose CGST + SGST, IGST or NIL.');
 if(!['included','extra'].includes(d.pfType)||!Number.isFinite(Number(d.pfAmt||0))||Number(d.pfAmt||0)<0)return bad('Check packing and forwarding amount.');
 if(!Array.isArray(d.products)||!d.products.length||d.products.length>500)return bad('Enter between 1 and 500 product lines.');
 if(d.products.some(p=>!p||typeof p.desc!=='string'||!p.desc.trim()||!Number.isFinite(Number(p.qty))||Number(p.qty)<=0||p.rate===''||p.rate==null||!Number.isFinite(Number(p.rate))||Number(p.rate)<0||![0,5,12,18,28].includes(Number(p.gst))))return bad('Check product descriptions, quantities, rates and GST percentages.');
 d.products=d.products.map(p=>({...p,amt:Number(p.qty)*Number(p.rate)}));
 const subtotal=d.products.reduce((sum,p)=>sum+p.amt,0),pfAmt=d.pfType==='extra'?Number(d.pfAmt||0):0;
 const groups={};
 d.products.forEach(p=>{const rate=d.gstType==='nil'?0:Number(p.gst);groups[rate]=(groups[rate]||0)+p.amt+(subtotal>0?pfAmt*(p.amt/subtotal):0);});
 let cgst=0,sgst=0,igst=0;
 Object.keys(groups).map(Number).sort((a,b)=>a-b).forEach(rate=>{const base=groups[rate];if(d.gstType==='cgst_sgst'){cgst+=base*rate/200;sgst+=base*rate/200;}else if(d.gstType==='igst')igst+=base*rate/100;});
 const raw=subtotal+pfAmt+cgst+sgst+igst,grand=Math.round(raw);
 if(!Number.isFinite(grand)||grand>99999999999999)return bad('Quotation total is outside the supported range.');
 Object.assign(d,{quotNo:d.quotNo.trim(),clientName:d.cname,clientMobile:d.cmobile||'',clientAddress:d.addr||'',clientGstin:d.cgstin||'',subtotal,taxable:subtotal,pfAmt,cgst,sgst,igst,grand,roundOff:grand-raw});
 const row={id:d.id,quotation_no:d.quotNo,quotation_date:d.date,customer_name:d.cname,grand_total:grand,data:d};
 const {data,error}=await db.from('waterpro_quotations').upsert(row,{onConflict:'id'}).select().single();
 if(error){if(error.code==='23505')return res.status(409).json({status:'error',message:'This WaterPro quotation number already exists. Choose another number and save again.'});throw error;}
 return ok(res,{row:data});
}
