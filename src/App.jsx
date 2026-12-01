import React, {useEffect, useMemo, useState} from "react";
import { QRCodeSVG } from "qrcode.react";
import { SERVICES,OILS,TIMES,money,todayISO,generateQueueNumber,readBookings,saveBookings,readDraft,saveDraft,formatDate } from "./lib";

const initialDraft={serviceId:"",oilId:"",categories:[],complaint:"",photoName:"",date:"",time:""};
const steps=["Layanan & oli","Keluhan","Jadwal","Konfirmasi"];
function App(){
  const [page,setPage]=useState("home");
  const [step,setStep]=useState(1);
  const [draft,setDraft]=useState({...initialDraft,...readDraft()});
  const [bookings,setBookings]=useState(readBookings);
  const [activeTicket,setActiveTicket]=useState(null);
  const [toast,setToast]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [historyFilter,setHistoryFilter]=useState("Semua");
  useEffect(()=>saveDraft(draft),[draft]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(""),2800);return()=>clearTimeout(t)},[toast]);
  const service=SERVICES.find(x=>x.id===draft.serviceId);
  const oil=OILS.find(x=>x.id===draft.oilId);
  const total=(service?.price||0)+(oil?.price||0);
  const update=(k,v)=>setDraft(d=>({...d,[k]:v}));
  const goStep=n=>{setError("");setStep(n);setPage("wizard");window.scrollTo(0,0)};
  const startBooking=()=>{setError("");setStep(1);setPage("wizard");window.scrollTo(0,0)};
  const validate=()=>{
    if(step===1 && (!draft.serviceId||!draft.oilId))return "Pilih satu paket servis dan satu jenis oli untuk melanjutkan.";
    if(step===2 && draft.complaint.trim().length<10)return "Tuliskan keluhan minimal 10 karakter.";
    if(step===3 && (!draft.date||!draft.time))return "Pilih tanggal dan jam servis.";
    return "";
  };
  const next=()=>{const e=validate();if(e){setError(e);return}setError("");if(step<4){setStep(s=>s+1);window.scrollTo(0,0)}else confirmBooking()};
  const confirmBooking=()=>{
    setBusy(true);setError("");
    try{
      const latest=readBookings();
      const queueNumber=generateQueueNumber(draft.date,draft.time,latest);
      const ticket={...draft,id:"SK-"+Date.now().toString(36).toUpperCase(),queueNumber,status:"waiting",createdAt:new Date().toISOString(),serviceName:service.name,oilName:oil.name,total,duration:service.duration};
      const updated=[ticket,...latest];saveBookings(updated);setBookings(updated);setActiveTicket(ticket);
      setDraft(initialDraft);saveDraft(initialDraft);setPage("ticket");setToast("Booking berhasil dibuat. Simpan tiket Anda.");window.scrollTo(0,0);
    }catch(e){setError("Booking belum berhasil disimpan. Periksa penyimpanan browser lalu coba lagi.");}
    finally{setBusy(false)}
  };
  const cancelBooking=id=>{
    const updated=bookings.map(b=>b.id===id?{...b,status:"cancelled"}:b);setBookings(updated);saveBookings(updated);setToast("Booking dibatalkan. Nomor antrian tidak akan digunakan ulang.");
  };
  const visibleBookings=bookings.filter(b=>historyFilter==="Semua"||({Menunggu:"waiting",Terkonfirmasi:"confirmed",Diproses:"processing",Selesai:"done",Dibatalkan:"cancelled"}[historyFilter]===b.status));
  const openTicket=b=>{setActiveTicket(b);setPage("ticket");window.scrollTo(0,0)};
  return <div className="app-shell">
    <header className="topbar no-print"><div className="nav-wrap">
      <button className="brand" onClick={()=>{setPage("home");window.scrollTo(0,0)}} aria-label="ServisKu, beranda"><span className="brand-mark">S</span><span>Servis<span className="brand-blue">Ku</span><small>CARE FOR YOUR CAR</small></span></button>
      <nav><button className={page==="home"?"nav-active":""} onClick={()=>setPage("home")}>Beranda</button><button className={page==="history"?"nav-active":""} onClick={()=>{setPage("history");setBookings(readBookings())}}>Riwayat Booking</button></nav>
      <button className="nav-cta" onClick={startBooking}>Booking sekarang <span>↗</span></button>
    </div></header>

    <main>
      {page==="home"&&<Home onBook={startBooking} onHistory={()=>setPage("history")}/>}
      {page==="wizard"&&<section className="page-container wizard-page">
        <button className="back-link" onClick={()=>step===1?setPage("home"):goStep(step-1)}>← {step===1?"Kembali ke beranda":"Kembali"}</button>
        <div className="wizard-heading"><div><div className="eyebrow">BOOKING SERVIS ONLINE</div><h1>{["","Pilih layanan & oli","Ceritakan keluhan","Pilih jadwal servis","Periksa kembali"][step]}</h1><p className="muted">Lengkapi beberapa langkah sederhana untuk mendapatkan nomor antrian.</p></div><div className="step-count">0{step}<span> / 04</span></div></div>
        <Stepper step={step} />
        {error&&<div className="alert error-alert" role="alert">ⓘ {error}</div>}
        {step===1&&<div className="wizard-content">
          <div className="section-title"><div><h2>Paket servis</h2><p>Pilih layanan yang sesuai dengan kebutuhan kendaraan.</p></div><span className="required">Wajib dipilih</span></div>
          <div className="service-grid">{SERVICES.map(s=><button key={s.id} className={`service-card selectable ${draft.serviceId===s.id?"selected":""}`} role="radio" aria-checked={draft.serviceId===s.id} onClick={()=>update("serviceId",s.id)}><div className="card-top"><span className="service-icon">{s.icon}</span>{draft.serviceId===s.id?<span className="chosen">✓ Dipilih</span>:<span className="radio-dot"/>}</div><h3>{s.name}</h3><p>{s.desc}</p><div className="service-foot"><strong>{money(s.price)}</strong><span>◷ {s.duration} menit</span></div></button>)}</div>
          <div className="section-title oil-title"><div><h2>Pilih oli mesin</h2><p>Bandingkan tipe oli sebelum menentukan pilihan.</p></div><span className="required">Wajib dipilih</span></div>
          <div className="oil-grid">{OILS.map(o=><button key={o.id} className={`oil-card selectable ${draft.oilId===o.id?"selected":""}`} role="radio" aria-checked={draft.oilId===o.id} onClick={()=>update("oilId",o.id)}><div className="oil-head"><span className="oil-can">▥</span>{draft.oilId===o.id?<span className="chosen">✓ Dipilih</span>:<span className="radio-dot"/>}</div><span className="oil-type">{o.type}</span><h3>{o.name}</h3><div className="viscosity">{o.viscosity} <span title="Viskositas adalah tingkat kekentalan oli pada suhu dingin dan suhu kerja.">ⓘ</span></div><p>{o.fit}</p><div className="oil-benefit">✦ {o.benefit}</div><strong className="oil-price">{money(o.price)}</strong></button>)}</div>
          <div className="info-note">ⓘ <span><b>Tips memilih oli:</b> Pastikan viskositas sesuai rekomendasi pada buku manual kendaraan Anda. Jika ragu, teknisi kami dapat membantu saat pemeriksaan.</span></div>
        </div>}
        {step===2&&<div className="form-panel">
          <div className="section-title"><div><h2>Apa yang dirasakan pada kendaraan?</h2><p>Pilih kategori yang sesuai. Anda dapat memilih lebih dari satu.</p></div></div>
          <div className="chip-list">{["Rem","Mesin","AC","Kelistrikan","Lainnya"].map(c=><button key={c} className={`chip ${draft.categories.includes(c)?"chip-active":""}`} aria-pressed={draft.categories.includes(c)} onClick={()=>update("categories",draft.categories.includes(c)?draft.categories.filter(x=>x!==c):[...draft.categories,c])}>{draft.categories.includes(c)?"✓ ":"＋ "}{c}</button>)}</div>
          <label className="field-label" htmlFor="complaint">Jelaskan keluhan Anda <span>*</span></label>
          <textarea id="complaint" rows="5" maxLength="500" value={draft.complaint} onChange={e=>update("complaint",e.target.value)} placeholder="Contoh: Saat mengerem terdengar bunyi berdecit dari roda depan..."/>
          <div className="field-meta"><span>Minimal 10 karakter</span><span>{draft.complaint.length}/500</span></div>
          <label className="field-label upload-label" htmlFor="photo">Foto kondisi kendaraan <small>(opsional)</small></label>
          <label className="upload-box" htmlFor="photo"><span className="upload-icon">＋</span><span><b>{draft.photoName||"Unggah foto kendaraan"}</b><small>JPG, PNG atau WEBP · Maksimal 5 MB</small></span><span className="upload-action">Pilih file</span></label>
          <input className="visually-hidden" id="photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>5*1024*1024){setError("Foto harus JPG, PNG, atau WEBP dengan ukuran maksimal 5 MB.");e.target.value="";return}update("photoName",f.name);setError("");}}/>
          {draft.photoName&&<button className="remove-file" onClick={()=>update("photoName","")}>Hapus foto ×</button>}
          <div className="example-box"><b>Belum yakin cara menjelaskan?</b><p>Contoh: “Mesin terasa bergetar saat idle, tarikan terasa berat, dan konsumsi BBM lebih boros dari biasanya.”</p></div>
        </div>}
        {step===3&&<div className="schedule-layout">
          <div className="schedule-main"><div className="section-title"><div><h2>Tentukan tanggal servis</h2><p>Pilih tanggal yang paling nyaman untuk Anda.</p></div></div>
            <label className="field-label" htmlFor="date">Tanggal servis</label><input id="date" className="date-input" type="date" min={todayISO()} value={draft.date} onChange={e=>update("date",e.target.value)}/>
            <div className="slot-heading"><div><h2>Pilih jam kedatangan</h2><p>Jam operasional 08.00–18.00 WIB</p></div><span className="slot-legend"><i/> Tersedia</span></div>
            <div className="slot-picker" role="group" aria-label="Pilih jam servis">{TIMES.map((t,i)=>{const full=!!draft.date&&((new Date(draft.date+"T00:00:00").getDate()+i*3)%11===0);const selected=draft.time===t;return <button key={t} type="button" className="slot-button" data-state={full?"full":selected?"selected":"available"} disabled={!draft.date||full} aria-disabled={!draft.date||full} aria-pressed={selected} onClick={()=>update("time",t)}><b>{t}</b><small>{full?"Penuh":selected?"✓ Terpilih":"Tersedia"}</small></button>})}</div>
            {!draft.date&&<p className="helper-text">Pilih tanggal terlebih dahulu untuk melihat ketersediaan slot.</p>}
            {draft.date&&<div className="capacity-note">✓ Kapasitas diperbarui untuk tanggal pilihan. Slot penuh ditandai dan tidak dapat dipilih.</div>}
          </div>
          <aside className="side-summary"><span className="summary-label">RINGKASAN PILIHAN</span><h3>Booking Anda</h3><div className="summary-line"><span>Layanan</span><b>{service?.name||"Belum dipilih"}</b></div><div className="summary-line"><span>Oli</span><b>{oil?.name||"Belum dipilih"}</b></div><div className="summary-line"><span>Tanggal</span><b>{draft.date?formatDate(draft.date):"Belum dipilih"}</b></div><div className="summary-line"><span>Jam</span><b>{draft.time||"Belum dipilih"}</b></div></aside>
        </div>}
        {step===4&&<div className="review-layout">
          <div className="review-main"><div className="review-block"><div className="review-head"><h2>Detail layanan</h2><button onClick={()=>goStep(1)}>Ubah</button></div><div className="review-item"><span className="review-icon">🛠️</span><div><b>{service?.name}</b><small>{service?.duration} menit · {service?.includes.join(" • ")}</small></div><strong>{money(service?.price||0)}</strong></div><div className="review-item"><span className="review-icon">🛢️</span><div><b>{oil?.name}</b><small>{oil?.type} · {oil?.viscosity}</small></div><strong>{money(oil?.price||0)}</strong></div></div>
          <div className="review-block"><div className="review-head"><h2>Keluhan kendaraan</h2><button onClick={()=>goStep(2)}>Ubah</button></div><div className="review-tags">{draft.categories.length?draft.categories.map(c=><span key={c}>{c}</span>):<span>Belum ada kategori</span>}</div><p className="review-complaint">{draft.complaint}</p>{draft.photoName&&<small>📎 {draft.photoName}</small>}</div>
          <div className="review-block"><div className="review-head"><h2>Jadwal servis</h2><button onClick={()=>goStep(3)}>Ubah</button></div><div className="review-item"><span className="review-icon">📅</span><div><b>{formatDate(draft.date)}</b><small>Jam kedatangan {draft.time} WIB</small></div></div></div></div>
          <aside className="price-summary"><span className="summary-label">ESTIMASI BIAYA</span><h3>Rincian pembayaran</h3><div className="summary-line"><span>{service?.name}</span><b>{money(service?.price||0)}</b></div><div className="summary-line"><span>{oil?.name}</span><b>{money(oil?.price||0)}</b></div><div className="price-total"><span>Total estimasi</span><strong>{money(total)}</strong></div><p>Biaya akhir dapat berubah setelah pemeriksaan dan persetujuan Anda di bengkel.</p><div className="duration-note">◷ Estimasi durasi <b>{service?.duration} menit</b></div></aside>
        </div>}
        <div className="wizard-actions"><span className="secure-note">♧ Data booking tersimpan otomatis di perangkat ini</span><div>{step>1&&<button className="btn btn-secondary" onClick={()=>goStep(step-1)}>Kembali</button>}<button className="btn btn-primary" disabled={busy} onClick={next}>{busy?"Memproses...":step===4?"Konfirmasi booking":"Lanjutkan"} <span>→</span></button></div></div>
      </section>}
      {page==="ticket"&&<Ticket ticket={activeTicket} onHistory={()=>{setBookings(readBookings());setPage("history")}} onHome={()=>setPage("home")}/>}
      {page==="history"&&<section className="page-container history-page"><div className="eyebrow">AKTIVITAS ANDA</div><h1>Riwayat booking</h1><p className="muted">Semua jadwal servis yang pernah Anda buat tersimpan di sini.</p><div className="history-toolbar"><div className="filter-tabs">{["Semua","Menunggu","Terkonfirmasi","Diproses","Selesai","Dibatalkan"].map(f=><button key={f} className={historyFilter===f?"filter-active":""} onClick={()=>setHistoryFilter(f)}>{f}</button>)}</div><button className="btn btn-primary" onClick={startBooking}>＋ Booking baru</button></div>
        {visibleBookings.length===0?<div className="empty-state"><div className="empty-icon">▤</div><h2>Belum ada booking</h2><p>Booking servis pertama Anda dan tiket antrian akan muncul di halaman ini.</p><button className="btn btn-primary" onClick={startBooking}>Booking sekarang →</button></div>:<div className="history-list">{visibleBookings.map(b=><article className="history-card" key={b.id}><div className="history-date"><span>{new Date(b.date+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit"})}</span><small>{new Date(b.date+"T00:00:00").toLocaleDateString("id-ID",{month:"short"})}</small></div><div className="history-info"><b>{b.serviceName||SERVICES.find(s=>s.id===b.serviceId)?.name}</b><p>{formatDate(b.date)} · {b.time} WIB</p><small>{b.oilName||OILS.find(o=>o.id===b.oilId)?.name} · {b.id}</small></div><div className="history-queue"><b>{b.queueNumber}</b><Status status={b.status}/></div><div className="history-actions"><button className="btn btn-secondary btn-small" onClick={()=>openTicket(b)}>Lihat tiket</button>{b.status!=="cancelled"&&b.status!=="done"&&<button className="text-danger" onClick={()=>{if(window.confirm("Batalkan booking ini? Nomor antrian tidak akan digunakan ulang."))cancelBooking(b.id)}}>Batalkan</button>}</div></article>)}</div>}
      </section>}
    </main>
    <footer className="footer no-print"><div className="footer-inner"><div className="brand footer-brand"><span className="brand-mark">S</span><span>Servis<span className="brand-blue">Ku</span><small>CARE FOR YOUR CAR</small></span></div><p>Perawatan kendaraan lebih mudah, dimulai dari sini.</p><span>© 2026 ServisKu. Prototype aplikasi booking servis.</span></div></footer>
    {toast&&<div className="toast" role="status">✓ {toast}</div>}
  </div>;
}

function Stepper({step}){return <div className="stepper" aria-label={`Langkah ${step} dari 4`}>{steps.map((s,i)=><React.Fragment key={s}><div className={`stepper-step ${step===i+1?"current":step>i+1?"complete":""}`}><span className="stepper-circle">{step>i+1?"✓":`0${i+1}`}</span><span>{s}</span></div>{i<3&&<div className={`stepper-line ${step>i+1?"line-done":""}`}/>}</React.Fragment>)}</div>}
function Status({status}){const map={waiting:["Menunggu konfirmasi","status-wait"],confirmed:["Terkonfirmasi","status-ok"],processing:["Diproses","status-blue"],done:["Selesai","status-ok"],cancelled:["Dibatalkan","status-muted"]};const [label,cls]=map[status]||map.waiting;return <span className={`status ${cls}`}>{label}</span>}
function Home({onBook,onHistory}){return <><section className="hero"><div className="hero-inner"><div className="hero-copy"><div className="eyebrow light-eyebrow"><span/> SERVIS KENDARAAN TANPA RIBET</div><h1>Waktunya servis,<br/><em>tanpa</em> buang waktu.</h1><p>Booking servis kendaraan jadi lebih mudah. Pilih layanan, tentukan jadwal, dan dapatkan nomor antrian langsung dari rumah.</p><div className="hero-actions"><button className="btn btn-white" onClick={onBook}>Booking sekarang <span>→</span></button><button className="hero-link" onClick={onHistory}>Lihat riwayat booking ↗</button></div><div className="hero-trust"><span>✓ Jadwal fleksibel</span><span>✓ Antrian terencana</span><span>✓ Proses transparan</span></div></div><div className="hero-visual"><div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/><div className="car-emoji">🚘</div><div className="floating-card float-top"><span>✦</span><div><b>Booking mudah</b><small>Hanya beberapa langkah</small></div></div><div className="floating-card float-bottom"><span className="float-check">✓</span><div><b>Antrian terjadwal</b><small>Waktu servis lebih pasti</small></div></div><div className="visual-caption">YOUR CAR, OUR CARE.</div></div></div><div className="hero-bottom"><span>01 / 03</span><div/><span>BOOK YOUR SERVICE</span></div></section>
<section className="home-section"><div className="section-intro"><div><div className="eyebrow">LAYANAN KAMI</div><h2>Perawatan tepat untuk<br/>setiap perjalanan.</h2></div><p>Mulai dari perawatan rutin hingga pemeriksaan menyeluruh, pilih layanan sesuai kebutuhan kendaraan Anda.</p></div><div className="home-service-grid">{SERVICES.map((s,i)=><article className="home-service-card" key={s.id}><div className="home-service-top"><span>0{i+1}</span><span>{s.icon}</span></div><h3>{s.name}</h3><p>{s.desc}</p><div className="home-service-bottom"><b>Mulai {money(s.price)}</b><span>{s.duration} menit</span></div></article>)}</div></section>
<section className="process-section"><div className="eyebrow">MUDAH DALAM 3 LANGKAH</div><h2>Servis lebih terencana,<br/>perjalanan lebih tenang.</h2><div className="process-grid"><div><span>01</span><div className="process-icon">▤</div><h3>Pilih layanan</h3><p>Tentukan paket servis dan oli yang sesuai dengan kendaraan Anda.</p></div><div><span>02</span><div className="process-icon">◷</div><h3>Tentukan jadwal</h3><p>Ceritakan keluhan dan pilih tanggal serta jam kedatangan.</p></div><div><span>03</span><div className="process-icon">✓</div><h3>Dapatkan antrian</h3><p>Simpan tiket booking dan datang sesuai jadwal yang dipilih.</p></div></div><button className="btn btn-primary" onClick={onBook}>Mulai booking servis <span>→</span></button></section>
<section className="workshop-strip"><div><div className="eyebrow">SERVISKU WORKSHOP</div><h2>Kami siap menjaga<br/>performa kendaraan Anda.</h2><p>Datang sesuai jadwal booking untuk pengalaman servis yang lebih nyaman.</p></div><div className="workshop-details"><div><span>⌖</span><p><b>Alamat bengkel</b><small>Jl. Raya Utama No. 88, Jakarta, Indonesia</small></p></div><div><span>◷</span><p><b>Jam operasional</b><small>Senin – Sabtu · 08.00 – 18.00 WIB</small></p></div><div><span>☎</span><p><b>Hubungi kami</b><small>(021) 555-0188</small></p></div></div></section></>}
function Ticket({ticket,onHistory,onHome}){if(!ticket)return <section className="page-container empty-state"><h2>Tiket tidak ditemukan</h2><button className="btn btn-primary" onClick={onHome}>Kembali ke beranda</button></section>;return <section className="page-container ticket-page"><div className="success-heading"><div className="success-icon">✓</div><div className="eyebrow">BOOKING BERHASIL DIBUAT</div><h1>Jadwal servis Anda<br/>sudah tercatat.</h1><p>Tunjukkan tiket ini kepada petugas saat tiba di bengkel.</p></div><article className="ticket-card"><div className="ticket-top"><div className="ticket-brand"><span className="brand-mark">S</span><b>ServisKu</b></div><Status status={ticket.status}/></div><div className="ticket-number-wrap"><span>NOMOR ANTRIAN ANDA</span><div className="ticket-card__number">{ticket.queueNumber}</div><small>Mohon datang sesuai jadwal yang dipilih</small></div><div className="ticket-dash"/><div className="ticket-details"><div><span>KODE BOOKING</span><b>{ticket.id}</b></div><div><span>TANGGAL SERVIS</span><b>{formatDate(ticket.date)}</b></div><div><span>JAM KEDATANGAN</span><b>{ticket.time} WIB</b></div><div><span>ESTIMASI DURASI</span><b>{ticket.duration||60} menit</b></div><div><span>PAKET SERVIS</span><b>{ticket.serviceName||SERVICES.find(s=>s.id===ticket.serviceId)?.name}</b></div><div><span>OLI PILIHAN</span><b>{ticket.oilName||OILS.find(o=>o.id===ticket.oilId)?.name}</b></div></div><div className="ticket-qr"><QRCodeSVG value={`ServisKu|${ticket.id}|${ticket.queueNumber}|${ticket.date}|${ticket.time}`} size={112} level="M"/><div><b>QR Code Booking</b><small>Pindai kode ini untuk identifikasi booking Anda.</small></div></div><div className="ticket-bottom"><span>Terima kasih telah mempercayai ServisKu.</span><b>{money(ticket.total||0)}</b></div></article><div className="ticket-actions no-print"><button className="btn btn-primary" onClick={()=>window.print()}>▣ Cetak tiket</button><button className="btn btn-secondary" onClick={()=>{const blob=new Blob([`SERVISKU — TIKET BOOKING\\nNomor Antrian: ${ticket.queueNumber}\\nKode: ${ticket.id}\\nTanggal: ${formatDate(ticket.date)}\\nJam: ${ticket.time} WIB\\nPaket: ${ticket.serviceName}\\nOli: ${ticket.oilName}\\nEstimasi: ${money(ticket.total||0)}`],{type:"text/plain"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`Tiket-${ticket.queueNumber}.txt`;a.click();URL.revokeObjectURL(a.href)}}>↓ Simpan tiket</button><button className="btn btn-ghost" onClick={onHistory}>Lihat riwayat</button></div><p className="ticket-disclaimer">Status booking saat ini: <b>Menunggu konfirmasi</b>. Ini merupakan simulasi booking lokal, bukan konfirmasi bengkel secara langsung.</p></section>}
export default App;
