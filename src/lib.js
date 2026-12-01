export const SERVICES = [
  {id:"light", name:"Servis Ringan", desc:"Pemeriksaan dasar untuk menjaga performa kendaraan.", duration:60, price:150000, icon:"🛠️", includes:["Pemeriksaan 15 titik","Pembersihan filter udara","Pengecekan rem & lampu"]},
  {id:"full", name:"Servis Lengkap", desc:"Perawatan menyeluruh untuk kendaraan yang membutuhkan perhatian ekstra.", duration:120, price:350000, icon:"⚙️", includes:["Pemeriksaan menyeluruh","Tune up & pengecekan mesin","Pemeriksaan kaki-kaki"]},
  {id:"oil", name:"Ganti Oli Saja", desc:"Penggantian oli mesin dan pemeriksaan singkat.", duration:30, price:50000, icon:"🛢️", includes:["Pengurasan oli lama","Pengisian oli baru","Pemeriksaan kebocoran"]},
];
export const OILS = [
  {id:"mineral", name:"Prima Mineral 10W-40", type:"Mineral", viscosity:"10W-40", price:85000, fit:"Mobil harian & mesin generasi lama", benefit:"Perlindungan dasar dengan harga ekonomis."},
  {id:"semi", name:"ProDrive Semi Synthetic 5W-30", type:"Semi-sintetik", viscosity:"5W-30", price:145000, fit:"Mobil harian modern", benefit:"Keseimbangan perlindungan dan efisiensi."},
  {id:"synthetic", name:"Ultra Synthetic 0W-20", type:"Sintetik penuh", viscosity:"0W-20", price:220000, fit:"Mesin modern yang mensyaratkan oli encer", benefit:"Stabil pada suhu tinggi dan membantu efisiensi."},
];
export const TIMES = ["08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00","16:30","17:00","17:30"];
export const money = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
export const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
export const getPrefix = time => { const h=Number(time.slice(0,2)); return h<12?"A":h<16?"B":"C"; };
export function generateQueueNumber(date,time,bookings) {
  const prefix=getPrefix(time);
  const max=bookings.filter(b=>b.date===date && b.queueNumber?.startsWith(prefix+"-"))
    .reduce((m,b)=>Math.max(m,Number(b.queueNumber.split("-")[1])||0),0);
  return `${prefix}-${String(max+1).padStart(3,"0")}`;
}
export const readBookings = () => { try{return JSON.parse(localStorage.getItem("servisku_bookings")||"[]")}catch{return []} };
export const saveBookings = b => localStorage.setItem("servisku_bookings",JSON.stringify(b));
export const readDraft = () => { try{return JSON.parse(localStorage.getItem("servisku_draft")||"{}")}catch{return {}} };
export const saveDraft = d => localStorage.setItem("servisku_draft",JSON.stringify(d));
export const formatDate = s => new Date(s+"T00:00:00").toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
