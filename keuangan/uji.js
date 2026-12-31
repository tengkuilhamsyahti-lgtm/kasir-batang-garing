// Uji mesin pembukuan: node keuangan/uji.js
const H=require("./hitung.js"),A=require("assert");
const now=new Date(2026,11,20,15).getTime(),t=(m,d)=>new Date(2026,m-1,d,10).toISOString();
const it=(q,p,div)=>({name:"x",qty:q,price:p,div});
const D={
  trx:[{id:1,time:t(10,3),total:100000,method:"Tunai",items:[it(1,60000,"Kafe"),it(2,20000,"Ice Cream")]},
    {id:2,time:t(11,3),total:50000,split:[{m:"Tunai",a:20000},{m:"QRIS",a:30000}],items:[it(1,50000)]},
    {id:3,time:t(12,3),total:11000,tax:1000,method:"Saldo member",items:[it(1,10000)]},
    {id:9,time:t(12,3),total:999,method:"Tunai",sample:true,items:[]}],
  refunds:[{id:1,time:t(11,4),amount:10000,method:"Tunai",items:[it(1,10000)]}],
  exps:[{id:"e1",time:t(10,5),amount:30000,cat:"Bahan baku",src:"Laci"},{id:"e2",time:t(12,5),amount:500000,cat:"Suku cadang & alat",src:"Laci"}],
  deps:[{time:t(12,1),type:"Isi",amount:50000,method:"QRIS"},{time:t(12,3),type:"Pakai",amount:-11000,method:""},{time:t(12,9),type:"Hangus",amount:-9000,method:""}],
  bahan:[{stock:10,cost:1500},{stock:-5,cost:999}],
  keu:[{t:"set",mulai:"2026-10",akun:[{id:"tunai",n:"Kas",awal:1000000},{id:"qris",n:"QRIS",awal:0},{id:"bank",n:"Bank",awal:5000000}]},
    {t:"stok",bln:"2026-11",v:12000},
    {t:"aset",id:"a1",n:"Mesin",tgl:"2025-10-10",harga:12000000,umur:5,sisa:0},           // sebelum pembukuan: 12 bulan susut
    {t:"aset",id:"a2",n:"Kulkas",tgl:"2026-11-10",harga:2400000,umur:2,sisa:0,bayar:"bank"},
    {t:"aset",id:"a3",n:"Blender",tgl:"2026-12-05",harga:500000,umur:0,bayar:"exp",exp:"e2"},
    {t:"aset",id:"a4",n:"Meja",tgl:"2026-10-01",harga:1200000,umur:1,sisa:0,bayar:"hutang",lepas:{tgl:"2026-12-10",harga:900000,ak:"tunai"}},
    {t:"utang",j:"hutang",n:"Toko meja",tgl:"2026-10-01",jml:1200000,src:"aset",bayar:[{tgl:"2026-11-01",jml:400000,ak:"bank"}]},
    {t:"utang",j:"hutang",n:"Lama",tgl:"2026-01-01",jml:1000000,src:"kas",ak:"bank",bayar:[{tgl:"2026-05-01",jml:300000,ak:"bank"},{tgl:"2026-12-01",jml:200000,ak:"bank"}]},
    {t:"utang",j:"piutang",n:"Katering",tgl:"2026-12-02",jml:250000,src:"jual",bayar:[]},
    {t:"tx",j:"keluar",tgl:"2026-12-15",jml:1500000,cat:"Gaji bulanan",ak:"bank"},{t:"tx",j:"prive",tgl:"2026-12-16",jml:100000,ak:"tunai"},
    {t:"tx",j:"pindah",tgl:"2026-12-16",jml:30000,ak:"qris",ke:"bank"},{t:"tx",j:"setor",tgl:"2026-12-16",jml:70000,ak:"tunai"}]};
const B=H.buku(D,now),eq=A.strictEqual;
B.J.forEach(j=>eq(j.l.reduce((a,x)=>a+x[1],0),0,"jurnal tidak seimbang: "+j.k));
for(const b of["2026-10","2026-11","2026-12"]){const n=B.neraca(b);eq(n.aset,n.tWajib+n.tModal,"neraca "+b)}
const o=B.labaRugi("2026-10","2026-10");eq(o.jual,100000);eq(o.masuk.find(x=>x[0]==="Penjualan Ice Cream")[1],40000);
eq(o.B,30000+200000+100000); // bahan + susut mesin + susut meja
const d=B.labaRugi("2026-12","2026-12"),g=k=>d.grup.find(x=>x.g===k).v;
eq(d.P,10000+9000+250000);                    // pajak bukan pendapatan; meja dijual rugi
eq(g("Gaji & pegawai"),1500000);eq(g("Perawatan & transport"),0); // pembelian blender dipindah dari biaya ke aset
eq(g("Lain-lain"),100000);                    // rugi meja: nilai buku 1.000.000 - 900.000
eq(g("Bahan & kemasan"),-3000);               // stok 12.000 -> 15.000
const n=B.neraca("2026-12"),L=Object.fromEntries([...n.lancar,...n.kewajiban]);
eq(L["Kas"],1000000+100000+20000-10000-30000-500000+900000-100000+70000);eq(L["QRIS"],30000+50000-30000);
eq(L["Bank"],5000000-2400000-400000-200000-1500000+30000);
eq(L["Hutang"],800000+500000);eq(L["Saldo deposit member"],30000);eq(L["Pajak pelanggan belum disetor"],1000);eq(L["Persediaan bahan"],15000);
eq(n.tTetap,(12000000-15*200000)+(2400000-200000)+500000);
for(const [a,b] of[["2026-10","2026-10"],["2026-11","2026-11"],["2026-12","2026-12"],["2026-01","2026-12"]]){const k=B.arusKas(a,b);eq(k.buka+k.masuk-k.keluar,k.tutup,"arus kas "+a);eq(k.tutup,B.neraca(b).kas)}
eq(H.susut({harga:1000,sisa:0,umur:1,tgl:"2026-01-05"},"2030-01"),1000);
eq(H.buku({trx:[],refunds:[],exps:[],deps:[],bahan:[],keu:[]},now).J.length,0);
// --- pajak: bebas Rp500 juta, melewati batas di tengah bulan, diskon tidak mengurangi dasar PPh, refund mengurangi
const P=(set,trx,rf=[],tx=[])=>{const D={trx,refunds:rf,exps:[],deps:[],bahan:[],keu:[{t:"set",mulai:"2026-10",pajak:set},...tx]};return H.pajak(D,H.buku(D,now),"2026",now)};
const T=[{time:t(10,3),total:90e6,gross:100e6,disc:10e6,method:"Tunai",items:[]},{time:t(11,3),total:50e6,gross:50e6,method:"Tunai",items:[]},{time:t(12,3),total:55e6,tax:5e6,gross:50e6,method:"Tunai",items:[]}];
let p=P({awal:{2026:380e6}},T,[{time:t(12,4),amount:2e6,method:"Tunai",items:[]}]);
eq(p.L.length,3);eq(p.perluAwal,true);eq(p.L[0].pph,0);eq(p.L[1].pph,150000);eq(p.L[2].pph,240000);eq(p.omzet,578e6);
eq(p.L[0].pbjt,9e6);eq(p.L[2].pbjt,5e6);                 // yang sudah dipungut kasir memakai angka pungutannya
eq(P({harga:"sudah"},T).L[1].pbjt,Math.round(50e6/11));eq(P({batas:60e6},T).L[1].pbjt,0);
eq(P({bentuk:"ptp"},T).pph,1e6);eq(P({bentuk:"umum"},T).pph,Math.round(190e6*.11)); // laba = penjualan setelah diskon
p=P({},T,[],[{t:"tx",id:"x",j:"keluar",tgl:"2026-12-10",jml:9e6,cat:"Pajak restoran (PBJT)",ak:"tunai",pj:{k:"pbjt",m:"2026-10"}}]);eq(p.L[0].setorPbjt,9e6);eq(p.L[1].setorPbjt,0);
eq(p.depan.omzet,Math.round(50e6/30*365));
console.log("Semua uji lolos ("+B.J.length+" jurnal)");
