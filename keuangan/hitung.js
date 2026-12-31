"use strict";
// Mesin pembukuan Dashboard Aset & Keuangan. Tanpa tampilan, supaya bisa diuji: node keuangan/uji.js
// Semua angka (laba rugi, neraca, arus kas, buku besar) berasal dari SATU daftar jurnal berpasangan:
// setiap jurnal {b:"2026-12", d:waktu, k:keterangan, s:sumber, a:[aktivitas,label], l:[[akun,nilai],...]}
// nilai + = debit, nilai - = kredit, dan jumlah nilainya selalu 0. Karena itu neraca selalu seimbang.
(function(root){
const GRUP=[ // nama kategori sama dengan aplikasi kasir (EXP_GROUPS di src/app.html) + kategori khusus pemilik
  ["Bahan & kemasan",["Bahan baku","Susu & sirup","Bahan ice cream","Buah & bahan segar","Makanan & roti","Es batu","Gas & air galon","Cup, tutup & sedotan","Kantong & kemasan bawa pulang","Tisu & serbet","Perubahan persediaan"]],
  ["Gaji & pegawai",["Gaji harian","Gaji mingguan","Gaji bulanan","Lembur","Uang makan / harian","Bonus & THR"]],
  ["Operasional & sewa",["Sewa tempat","Listrik / token","Air PDAM","Internet & pulsa","Kebersihan","Kertas struk & ATK","Biaya admin bank & QRIS"]],
  ["Penyusutan aset",["Penyusutan aset"]],
  ["Perawatan & transport",["Upah perawatan / servis","Suku cadang & alat","Perbaikan bangunan","Ongkos bensin","Parkir","Transport / ongkir","Ojek / kurir"]],
  ["Lain-lain",["Promosi & iklan","Hadiah & event member","Iuran keamanan & sampah","Pajak & retribusi","Sumbangan","Bunga pinjaman","Pajak restoran (PBJT)","PPh Final UMKM","Selisih kas","Rugi pelepasan aset","Lainnya"]]];
const AUTO=["Perubahan persediaan","Penyusutan aset","Rugi pelepasan aset"]; // dihitung sistem, tidak bisa dipilih di form
const grupOf=c=>(GRUP.find(g=>g[1].includes(c))||GRUP[GRUP.length-1])[0];
const AKUN0=[{id:"tunai",n:"Kas Tunai",k:"kas",awal:0},{id:"qris",n:"Rekening QRIS",k:"bank",awal:0},{id:"bank",n:"Rekening Bank",k:"bank",awal:0}];
const MAP0={Tunai:"tunai",QRIS:"qris",Transfer:"bank",laci:"tunai",lain:"tunai"};
const SALDO="Saldo member";
const p2=n=>String(n).padStart(2,"0");
const bl=t=>{const d=new Date(t);return d.getFullYear()+"-"+p2(d.getMonth()+1)};
const hr=t=>{const d=new Date(t);return bl(d)+"-"+p2(d.getDate())};
const geser=(b,n)=>{const [y,m]=b.split("-").map(Number),d=new Date(y,m-1+n,1);return bl(d)};
const selisihBl=(a,b)=>{const [y,m]=a.split("-").map(Number),[z,n]=b.split("-").map(Number);return(z-y)*12+n-m};
const siang=t=>new Date(String(t).slice(0,10)+"T12:00:00").getTime(); // tanggal isian (YYYY-MM-DD) dibaca jam 12 waktu setempat
const akhirBl=b=>{const [y,m]=b.split("-").map(Number);return new Date(y,m,0,12).getTime()};
const N=v=>Math.round(+v||0);
const bagian=t=>t.split&&t.split.length?t.split:[{m:t.method,a:N(t.total)}];
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);

// penyusutan garis lurus per bulan, mulai bulan pembelian. Mengembalikan akumulasi sampai akhir bulan b.
function susut(x,b){const n=Math.round((+x.umur||0)*12),dasar=Math.max(0,N(x.harga)-N(x.sisa));if(!n||!dasar)return 0;
  let k=selisihBl(x.tgl.slice(0,7),b)+1;if(x.lepas)k=Math.min(k,selisihBl(x.tgl.slice(0,7),x.lepas.tgl.slice(0,7)));
  return Math.round(dasar*Math.max(0,Math.min(n,k))/n)}
const nilaiBuku=(x,b)=>x.lepas&&x.lepas.tgl.slice(0,7)<=b||x.tgl.slice(0,7)>b?0:N(x.harga)-susut(x,b);
const nilaiStok=bahan=>Math.round(sum(bahan,b=>Math.max(0,+b.stock||0)*(+b.cost||0)));
const sisaUtang=u=>N(u.jml)-sum(u.bayar||[],p=>N(p.jml));

// D = {trx,refunds,exps,deps,bahan,keu} masing-masing daftar catatan
function buku(D,now=Date.now()){
  const keu=D.keu||[],set=keu.find(x=>x.t==="set")||{},T=k=>keu.filter(x=>x.t===k),blKini=bl(now);
  const trx=D.trx.filter(t=>!t.sample&&t.time),akun=(set.akun&&set.akun.length?set.akun:AKUN0).map(a=>({...a}));
  const awalData=[...trx,...D.exps].reduce((m,t)=>t.time&&Date.parse(t.time)<m?Date.parse(t.time):m,now);
  const mulai=set.mulai||bl(awalData),map={...MAP0,...set.map};
  const kas=id=>"kas:"+(akun.some(a=>a.id===id)?id:akun[0].id),kasM=m=>m===SALDO?"titip":kas(map[m]||map.Tunai);
  const J=[],post=(d,k,s,a,l)=>{const m={};l.forEach(([x,v])=>{v=N(v);if(v)m[x]=(m[x]||0)+v});const L=Object.entries(m).filter(x=>x[1]);if(L.length)J.push({b:bl(d),d,k,s,a,l:L})};
  const ikut=t=>bl(t)>=mulai&&bl(t)<=blKini,sblm=t=>bl(t)<mulai;

  // --- penjualan & refund dari kasir, digabung per hari
  const H={},hari=(t,j)=>{const k=hr(t)+j;return H[k]=H[k]||{d:siang(hr(t)),n:0,l:{}}},tb=(o,a,v)=>o.l[a]=(o.l[a]||0)+v;
  const perDiv=(items,total,o,arah)=>{const g=sum(items||[],l=>(+l.qty||0)*(+l.price||0));let ice=0;if(g)ice=Math.round(total*sum((items||[]).filter(l=>l.div==="Ice Cream"),l=>(+l.qty||0)*(+l.price||0))/g);
    tb(o,"p:Penjualan Ice Cream",-arah*ice);tb(o,"p:Penjualan Kafe",-arah*(total-ice))};
  trx.forEach(t=>{if(!ikut(t.time))return;const o=hari(t.time,"j"),tot=N(t.total),pj=N(t.tax);o.n++;let s=tot;bagian(t).forEach(p=>{tb(o,kasM(p.m),N(p.a));s-=N(p.a)});if(s)tb(o,kas(map.Tunai),s);
    if(pj)tb(o,"pajak",-pj);perDiv(t.items,tot-pj,o,1)});
  D.refunds.forEach(r=>{if(!ikut(r.time))return;const o=hari(r.time,"r"),tot=N(r.amount),pj=N(r.tax);o.n++;tb(o,kasM(r.method),-tot);if(pj)tb(o,"pajak",pj);perDiv(r.items,tot-pj,o,-1)});
  Object.entries(H).forEach(([k,o])=>post(o.d,k.endsWith("j")?`Penjualan harian (${o.n} transaksi)`:`Refund (${o.n} transaksi)`,"Kasir",["ops",k.endsWith("j")?"Penerimaan penjualan":"Refund ke pelanggan"],Object.entries(o.l)));

  // --- pengeluaran kasir / HP belanja
  D.exps.forEach(x=>{if(!x.time||!ikut(x.time))return;const c=x.cat||"Lainnya";
    post(Date.parse(x.time),[x.item||c,x.note].filter(Boolean).join(" · "),x.via==="web"?"HP belanja":"Kasir",["ops",grupOf(c)],[["b:"+c,x.amount],[kas(x.src==="Laci"?map.laci:map.lain),-x.amount]])});

  // --- deposit member: uang titipan pelanggan. "Pakai" dan "Kembali" sudah ikut lewat transaksi & refund bermetode Saldo member
  D.deps.forEach(d=>{if(!ikut(d.time))return;const v=N(d.amount),t=Date.parse(d.time);
    if(d.type==="Isi"||d.type==="Tarik")post(t,`${d.type==="Isi"?"Isi deposit":"Tarik saldo"} member ${d.memberName||""}`.trim(),"Kasir",["ops","Deposit member"],[[kasM(d.method),v],["titip",-v]]);
    else if(d.type==="Hangus")post(t,`Saldo member hangus ${d.memberName||""}`.trim(),"Kasir",null,[["titip",-v],["p:Saldo member hangus",v]])});

  // --- transaksi yang dicatat pemilik
  T("tx").forEach(x=>{if(!ikut(siang(x.tgl)))return;const v=N(x.jml),d=siang(x.tgl),k=x.note||"",A=kas(x.ak);
    if(x.j==="keluar")post(d,k||x.cat,"Pemilik",["ops",x.cat==="Setor pajak pelanggan"?"Setor pajak":grupOf(x.cat)],[[x.cat==="Setor pajak pelanggan"?"pajak":"b:"+x.cat,v],[A,-v]]);
    if(x.j==="masuk")post(d,k||"Pendapatan lain","Pemilik",["ops","Pendapatan lain"],[[A,v],["p:Pendapatan lain",-v]]);
    if(x.j==="setor")post(d,k||"Setoran modal pemilik","Pemilik",["dana","Setoran modal pemilik"],[[A,v],["modal",-v]]);
    if(x.j==="prive")post(d,k||"Diambil pemilik","Pemilik",["dana","Diambil pemilik (prive)"],[["prive",v],[A,-v]]);
    if(x.j==="pindah")post(d,k||"Pindah antar rekening","Pemilik",["pindah",""],[[kas(x.ke),v],[A,-v]])});

  // --- aset tetap
  const aset=T("aset"),awal={};const aw=(a,v)=>awal[a]=(awal[a]||0)+N(v);
  aset.forEach(x=>{const d=siang(x.tgl),v=N(x.harga),lama=sblm(d);
    if(lama&&x.lepas&&x.lepas.tgl.slice(0,7)<mulai)return; // sudah tidak ada sebelum pembukuan dimulai
    if(lama){aw("aset",v);aw("akum",-susut(x,geser(mulai,-1)))}
    else if(ikut(d)){const e=x.bayar==="exp"&&D.exps.find(y=>y.id===x.exp&&ikut(y.time));
      post(e?Date.parse(e.time):d,"Beli aset: "+x.n,"Aset",e?null:x.bayar==="hutang"||x.bayar==="modal"||x.bayar==="exp"?null:["inv","Pembelian aset"],
        [["aset",v],[e?"b:"+(e.cat||"Lainnya"):x.bayar==="hutang"?"hutang":x.bayar==="modal"||x.bayar==="exp"?"modal":kas(x.bayar),-v]])}
    let b=lama?mulai:x.tgl.slice(0,7),prev=lama?susut(x,geser(mulai,-1)):0;
    for(;b<=blKini;b=geser(b,1)){const c=susut(x,b);if(c!==prev)post(akhirBl(b),"Penyusutan "+x.n,"Otomatis",null,[["b:Penyusutan aset",c-prev],["akum",prev-c]]);prev=c}
    if(x.lepas&&ikut(siang(x.lepas.tgl))){const h=N(x.lepas.harga),laba=h-(v-prev);
      post(siang(x.lepas.tgl),(h?"Jual aset: ":"Lepas aset: ")+x.n,"Aset",["inv","Penjualan aset"],[[kas(x.lepas.ak),h],["akum",prev],["aset",-v],[laba>0?"p:Laba penjualan aset":"b:Rugi pelepasan aset",-laba]])}});

  // --- hutang & piutang. Yang bertanggal sebelum pembukuan masuk saldo awal.
  T("utang").forEach(u=>{const h=u.j==="hutang",a=h?"hutang":"piutang",z=h?-1:1,d=siang(u.tgl),v=N(u.jml);
    if(sblm(d))aw(a,z*(v-sum((u.bayar||[]).filter(p=>sblm(siang(p.tgl))),p=>N(p.jml))));
    else if(ikut(d)&&u.src!=="aset"){const kasnya=u.src==="kas";
      post(d,(h?"Hutang: ":"Piutang: ")+u.n,"Pemilik",kasnya?["dana",h?"Pinjaman diterima":"Uang dipinjamkan"]:null,[[a,z*v],[kasnya?kas(u.ak):h?"b:"+(u.cat||"Lainnya"):"p:Pendapatan lain",-z*v]])}
    (u.bayar||[]).forEach(p=>{const t=siang(p.tgl);if(ikut(t))post(t,(h?"Bayar hutang: ":"Terima piutang: ")+u.n,"Pemilik",u.src==="beban"||u.src==="jual"?["ops",h?"Bayar hutang belanja":"Penerimaan piutang"]:["dana",h?"Bayar hutang / cicilan":"Piutang kembali"],[[a,-z*N(p.jml)],[kas(p.ak),z*N(p.jml)]])})});

  // --- persediaan: nilai stok tiap akhir bulan (potret terakhir di bulan itu; bulan berjalan memakai stok sekarang)
  if(set.stok!==false){const pot={};T("stok").forEach(s=>pot[s.bln]=N(s.v));if(D.bahan.length)pot[blKini]=nilaiStok(D.bahan);
    const ks=Object.keys(pot).sort();if(ks.length){const v0=pot[ks.filter(k=>k<mulai).pop()||ks[0]];aw("stok",v0);let prev=v0;
      for(let b=mulai;b<=blKini;b=geser(b,1))if(pot[b]!=null&&pot[b]!==prev){post(akhirBl(b),pot[b]>prev?"Persediaan bahan bertambah":"Persediaan bahan berkurang","Otomatis",null,[["stok",pot[b]-prev],["b:Perubahan persediaan",prev-pot[b]]]);prev=pot[b]}}}

  // --- saldo awal
  akun.forEach(a=>aw("kas:"+a.id,a.awal));
  aw("titip",-sum(D.deps.filter(d=>sblm(d.time)),d=>N(d.amount)));
  const [my,mm]=mulai.split("-").map(Number);
  post(new Date(my,mm-1,1).getTime(),"Saldo awal pembukuan","Awal",["awal",""],[...Object.entries(awal),["modal",-sum(Object.values(awal),v=>v)]]);
  J.sort((a,b)=>a.d-b.d||(a.s==="Awal"?-1:b.s==="Awal"?1:0));

  // ---------- laporan ----------
  const saldo=(sampai,ak)=>{const m={};J.forEach(j=>{if(j.b<=sampai)j.l.forEach(([a,v])=>m[a]=(m[a]||0)+v)});return ak?m[ak]||0:m};
  const dalam=(b0,b1)=>J.filter(j=>j.b>=b0&&j.b<=b1);
  function labaRugi(b0,b1){const m={};dalam(b0,b1).forEach(j=>j.l.forEach(([a,v])=>{if(a[1]===":")m[a]=(m[a]||0)+v}));
    const masuk=Object.entries(m).filter(x=>x[0].startsWith("p:")&&x[1]).map(([a,v])=>[a.slice(2),-v]).sort((a,b)=>b[1]-a[1]);
    const grup=GRUP.map(([g])=>{const c=Object.entries(m).filter(x=>x[0].startsWith("b:")&&x[1]&&grupOf(x[0].slice(2))===g).map(([a,v])=>[a.slice(2),v]).sort((a,b)=>b[1]-a[1]);return{g,c,v:sum(c,x=>x[1])}});
    const P=sum(masuk,x=>x[1]),B=sum(grup,x=>x.v),jual=sum(masuk.filter(x=>x[0].startsWith("Penjualan")),x=>x[1]);return{masuk,grup,P,B,L:P-B,jual}}
  function neraca(b){const s=saldo(b),g=k=>s[k]||0,kasL=akun.map(a=>[a.n,g("kas:"+a.id)]);let laba=0;Object.entries(s).forEach(([a,v])=>{if(a[1]===":")laba-=v});
    const lancar=[...kasL,["Piutang",g("piutang")],["Persediaan bahan",g("stok")]],tetap=[["Aset tetap (harga beli)",g("aset")],["Akumulasi penyusutan",g("akum")]];
    const kewajiban=[["Hutang",-g("hutang")],["Saldo deposit member",-g("titip")],...(g("pajak")?[["Pajak pelanggan belum disetor",-g("pajak")]]:[])];
    const modal=[["Modal pemilik",-g("modal")],["Laba sejak pembukuan dimulai",laba],["Diambil pemilik (prive)",-g("prive")]],S=a=>sum(a,x=>x[1]);
    return{lancar,tetap,kewajiban,modal,kas:S(kasL),stok:g("stok"),piutang:g("piutang"),hutang:-g("hutang"),tLancar:S(lancar),tTetap:S(tetap),aset:S(lancar)+S(tetap),tWajib:S(kewajiban),tModal:S(modal)}}
  function arusKas(b0,b1){const G={ops:{},inv:{},dana:{}};let masuk=0,keluar=0;
    dalam(b0,b1).forEach(j=>{const v=sum(j.l.filter(x=>x[0].startsWith("kas:")),x=>x[1]);if(!j.a||!G[j.a[0]]||!v)return;G[j.a[0]][j.a[1]]=(G[j.a[0]][j.a[1]]||0)+v;if(v>0)masuk+=v;else keluar-=v});
    const kasSd=b=>{const s=saldo(b);return sum(akun,a=>s["kas:"+a.id]||0)};
    const buka=b0>mulai?kasSd(geser(b0,-1)):b1>=mulai?sum(akun,a=>N(a.awal)):0;
    return{G:Object.fromEntries(Object.entries(G).map(([k,o])=>[k,Object.entries(o).sort((a,b)=>b[1]-a[1])])),masuk,keluar,buka,tutup:kasSd(b1)}}
  return{J,set,akun,map,mulai,blKini,aset,utang:T("utang"),tx:T("tx"),saldo,dalam,labaRugi,neraca,arusKas,trx}}
// ---------- potensi pajak (perkiraan, tidak dijurnal). Dasar aturan ditulis di halaman Potensi Pajak dan README.
const PJ0={bentuk:"op",pbjt:10,batas:2500000,harga:"belum",awal:{}},BEBAS=500e6,MAKS=4800e6;
// D = data kasir, B = hasil buku(), y = "2026". Memakai semua transaksi kasir tahun itu, juga yang sebelum pembukuan dimulai.
function pajak(D,B,y,now=Date.now()){
  const S={...PJ0,...(B.set.pajak||{})},kini=bl(now),op=S.bentuk==="op",umum=S.bentuk==="umum",M={},o=b=>M[b]=M[b]||{b,bruto:0,bayar:0,pungut:0,lain:0,setorPph:0,setorPbjt:0};
  // PPh: penjualan sebelum potongan (diskon), tanpa pajak daerah yang dititipkan pelanggan. PBJT: jumlah yang dibayar pelanggan, tanpa pajaknya.
  D.trx.forEach(t=>{if(t.sample||!t.time)return;const m=o(bl(t.time)),pj=N(t.tax),n=N(t.total)-pj;m.bayar+=n;m.pungut+=pj;m.bruto+=N(t.gross)||n+N(t.disc)});
  D.refunds.forEach(r=>{if(!r.time)return;const m=o(bl(r.time)),pj=N(r.tax),n=N(r.amount)-pj;m.bayar-=n;m.pungut-=pj;m.bruto-=n});
  B.J.forEach(j=>j.l.forEach(([a,v])=>{if(a==="p:Pendapatan lain")o(j.b).lain-=v}));
  B.tx.forEach(x=>{if(x.pj)o(x.pj.m)[x.pj.k==="pph"?"setorPph":"setorPbjt"]+=N(x.jml)});
  const data0=Object.values(M).filter(m=>m.bruto).map(m=>m.b).sort()[0]||kini,awal=N(S.awal&&S.awal[y]),d0=D.trx.reduce((a,t)=>!t.sample&&t.time&&Date.parse(t.time)<a?Date.parse(t.time):a,now),perluAwal=hr(d0).slice(0,4)===y&&hr(d0)>y+"-01-03";
  const kenaPph=(a,b)=>op?Math.max(0,b-BEBAS)-Math.max(0,a-BEBAS):b-a,pbjtDari=v=>Math.round(S.harga==="sudah"?v*S.pbjt/(100+S.pbjt):v*S.pbjt/100);
  const L=[];let k=awal,laba=0,pu=0;for(let i=1;i<=12;i++){const b=y+"-"+p2(i);if(b>kini||b<data0)continue;const m={...o(b)};m.omzet=m.bruto+m.lain;const s=k;k+=m.omzet;m.kum=k;
    if(umum){laba+=B.labaRugi(b,b).L+m.setorPph;const t=Math.round(Math.max(0,laba)*.11);m.pph=t-pu;pu=t}else m.pph=Math.round(kenaPph(s,k)*.005);
    m.bawah=m.bayar<=S.batas;m.pbjt=m.bawah?0:m.pungut>0?m.pungut:pbjtDari(m.bayar);L.push(m)}
  // perkiraan 12 bulan penuh dari omzet 30 hari terakhir
  const h30=now-30*864e5,akhir=D.trx.filter(t=>!t.sample&&Date.parse(t.time)>h30),r30=D.refunds.filter(t=>Date.parse(t.time)>h30),pr=sum(r30,r=>N(r.amount)-N(r.tax));
  const br=sum(akhir,t=>N(t.gross)||N(t.total)-N(t.tax)+N(t.disc))-pr,by=sum(akhir,t=>N(t.total)-N(t.tax))-pr,oth=Math.round(br/30*365),bln=by/30*365/12;
  const depan={omzet:oth,pph:umum?null:Math.round(kenaPph(0,oth)*.005),pbjt:bln<=S.batas?0:pbjtDari(bln)*12,bulanLewat:op&&oth>BEBAS?Math.min(12,Math.ceil(BEBAS/(oth/12))):0};
  return{S,L,awal,perluAwal,sblm:d0-864e5,data0,omzet:k,pph:sum(L,m=>m.pph),pbjt:sum(L,m=>m.pbjt),setorPph:sum(L,m=>m.setorPph),setorPbjt:sum(L,m=>m.setorPbjt),depan}}
const namaAkun=(a,akun)=>a.startsWith("kas:")?(akun.find(x=>"kas:"+x.id===a)||{n:a}).n:a[1]===":"?a.slice(2):({piutang:"Piutang",stok:"Persediaan bahan",aset:"Aset tetap",akum:"Akumulasi penyusutan",hutang:"Hutang",titip:"Saldo deposit member",pajak:"Pajak pelanggan",modal:"Modal pemilik",prive:"Prive pemilik"})[a]||a;
const X={GRUP,AUTO,AKUN0,MAP0,SALDO,grupOf,bl,hr,geser,siang,bagian,susut,nilaiBuku,nilaiStok,sisaUtang,buku,pajak,BEBAS,MAKS,namaAkun};
if(typeof module!=="undefined")module.exports=X;else root.H=X;
})(typeof self!=="undefined"?self:this);
