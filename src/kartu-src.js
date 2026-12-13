// ---------- Kartu member Batang Garing ----------
// Menggambar kartu member (depan & belakang) di canvas, ukuran kartu ATM 85,6 x 54 mm pada 300 dpi.
// Dipakai oleh aplikasi kasir (index.html) dan halaman kartu digital pelanggan (kartu.html).
(function(){
  var W=1012,H=638,R=38;
  var TIERS={
    Gold:{stops:[[0,"#5a3d04"],[.32,"#b8860b"],[.58,"#f6d365"],[.78,"#d4a017"],[1,"#7a5508"]],ink:"#241800",soft:"rgba(36,24,0,.72)",line:"rgba(255,255,255,.28)",band:"#b8860b",bandInk:"#241800"},
    Istimewa:{stops:[[0,"#4a0508"],[.34,"#b3121b"],[.58,"#ff4d4f"],[.78,"#c8141e"],[1,"#5c070b"]],ink:"#ffffff",soft:"rgba(255,255,255,.8)",line:"rgba(255,255,255,.2)",band:"#b3121b",bandInk:"#ffffff"},
    Platinum:{stops:[[0,"#11151a"],[.36,"#3a434f"],[.56,"#aab4c1"],[.7,"#566170"],[1,"#161a20"]],ink:"#ffffff",soft:"rgba(255,255,255,.78)",line:"rgba(255,255,255,.18)",band:"#2a313b",bandInk:"#ffffff"}
  };
  var FONT="'Plus Jakarta Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",MONO="'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace";
  var BULAN=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  function rp(v){return "Rp"+Math.round(+v||0).toLocaleString("id-ID")}
  function since(s){var d=new Date(s);return isNaN(d)?"":BULAN[d.getMonth()]+" "+d.getFullYear()}
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
  function fit(c,t,max){t=String(t||"");if(c.measureText(t).width<=max)return t;while(t.length>1&&c.measureText(t+"…").width>max)t=t.slice(0,-1);return t+"…"}
  function lines(c,t,max){var w=String(t||"").split(" "),out=[],cur="";w.forEach(function(x){var n=cur?cur+" "+x:x;if(c.measureText(n).width>max&&cur){out.push(cur);cur=x}else cur=n});if(cur)out.push(cur);return out}
  function spaced(c,t,x,y,sp,align){var w=0,i;for(i=0;i<t.length;i++)w+=c.measureText(t[i]).width+(i<t.length-1?sp:0);if(align==="right")x-=w;var a=c.textAlign;c.textAlign="left";for(i=0;i<t.length;i++){c.fillText(t[i],x,y);x+=c.measureText(t[i]).width+sp}c.textAlign=a}
  function qr(c,text,x,y,size,pad){var q=qrcode(0,"M");q.addData(String(text));q.make();var n=q.getModuleCount(),cell=(size-2*pad)/n;
    c.fillStyle="#fff";rr(c,x,y,size,size,22);c.fill();c.fillStyle="#000";
    for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))c.fillRect(Math.floor(x+pad+k*cell),Math.floor(y+pad+r*cell),Math.ceil(cell),Math.ceil(cell))}
  function img(src){return new Promise(function(ok){if(!src)return ok(null);var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})}
  function fonts(){if(!document.fonts||!document.fonts.load)return Promise.resolve();
    return Promise.race([Promise.all(["800 40px","700 30px","600 24px","500 22px"].map(function(f){return document.fonts.load(f+" 'Plus Jakarta Sans'")}).concat([document.fonts.load("600 30px 'JetBrains Mono'")])).catch(function(){}),new Promise(function(r){setTimeout(r,1500)})])}
  function bg(c,t){var g=c.createLinearGradient(0,0,W,H);t.stops.forEach(function(s){g.addColorStop(s[0],s[1])});rr(c,0,0,W,H,R);c.fillStyle=g;c.fill();
    c.save();rr(c,0,0,W,H,R);c.clip();
    // garis lengkung halus sebagai hiasan
    c.strokeStyle=t.line;c.lineWidth=2;for(var i=0;i<7;i++){c.beginPath();c.arc(W+40,H*.15,220+i*58,0,Math.PI*2);c.stroke()}
    var s=c.createLinearGradient(0,0,W,0);s.addColorStop(0,"rgba(255,255,255,0)");s.addColorStop(.5,"rgba(255,255,255,.16)");s.addColorStop(1,"rgba(255,255,255,0)");
    c.fillStyle=s;c.beginPath();c.moveTo(W*.18,0);c.lineTo(W*.34,0);c.lineTo(W*.12,H);c.lineTo(-W*.04,H);c.closePath();c.fill();c.restore()}
  function logo(c,l,x,y,d,ring){c.save();c.beginPath();c.arc(x+d/2,y+d/2,d/2+6,0,Math.PI*2);c.fillStyle=ring;c.fill();c.beginPath();c.arc(x+d/2,y+d/2,d/2,0,Math.PI*2);c.fillStyle="#fff";c.fill();c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";if(l)c.drawImage(l,x,y,d,d);c.restore()}
  // m: {name,tier,code,since}; o: {side:"front"|"back", logo, store, addr, pct}
  function draw(canvas,m,o){o=o||{};var t=TIERS[m.tier]||TIERS.Gold,isK=m.tier==="Istimewa",tier=isK?"ISTIMEWA":(m.tier==="Platinum"?"PLATINUM":"GOLD");
    canvas.width=W;canvas.height=H;var c=canvas.getContext("2d");
    return Promise.all([img(o.logo),fonts()]).then(function(r){var l=r[0];c.clearRect(0,0,W,H);c.textBaseline="alphabetic";
      var store=String(o.store||"Batang Garing Coffee").trim(),parts=store.split(" "),last=parts.length>1?parts.pop():"",first=parts.join(" ");
      if(o.side==="back"){
        bg(c,t);c.save();rr(c,0,0,W,H,R);c.clip();c.fillStyle="rgba(255,255,255,.93)";rr(c,34,150,W-68,H-184,26);c.fill();c.restore();
        c.fillStyle=t.ink;c.font="800 40px "+FONT;spaced(c,isK?"KARTU KODE ISTIMEWA":"KARTU MEMBER "+tier,56,100,4);
        logo(c,l,W-56-90,32,90,"rgba(255,255,255,.85)");
        var qx=W-70-220;qr(c,m.code,qx,182,220,18);
        c.fillStyle="#222";c.font="600 24px "+MONO;c.textAlign="center";c.fillText(m.code,qx+110,440);c.textAlign="left";
        var y=212,k=o.k||{},tw=W-72-300-48;c.fillStyle=isK?"#b3121b":"#1b1b1b";c.font="800 44px "+FONT;c.fillText(isK?"Bayar "+rp(k.kp||10000):o.pct?"Diskon "+o.pct+"%":"Member "+(m.tier||"Gold"),72,y+10);
        c.font="600 26px "+FONT;c.fillStyle="#444";c.fillText(isK?"1 item menu (harga maks "+rp(k.max||20000)+")":"untuk setiap transaksi",72,y+50);
        c.font="500 23px "+FONT;c.fillStyle="#333";y+=104;
        lines(c,isK?"Tunjukkan kartu ini ke kasir sebelum membayar. Maks "+(k.d||2)+"× per hari. Pesanan lain dibayar di struk terpisah.":"Tunjukkan kartu ini (fisik atau di HP) ke kasir sebelum membayar.",tw).forEach(function(s){c.fillText(s,72,y);y+=32});
        y+=6;c.fillStyle="#666";c.font="500 20px "+FONT;
        lines(c,isK?"RAHASIAKAN kode & QR kartu ini, jangan difoto atau dibagikan. Khusus untuk pemilik kartu, tidak dapat dipindahtangankan atau diuangkan.":"RAHASIAKAN nomor & QR kartu ini, jangan difoto atau dibagikan. Kartu tidak dapat dipindahtangankan. Saldo deposit berlaku tanpa batas waktu, hanya untuk belanja, tidak dapat diuangkan.",tw).forEach(function(s){c.fillText(s,72,y);y+=28});
        c.fillStyle="#555";c.font="600 21px "+FONT;var foot=store+(o.addr?" · "+o.addr:"");c.fillText(fit(c,foot,W-144),72,H-62);
        return canvas}
      bg(c,t);
      logo(c,l,52,44,150,"rgba(255,255,255,.85)");
      c.fillStyle=t.ink;c.font="800 40px "+FONT;c.fillText(fit(c,(first||store).toUpperCase(),400),228,114);
      if(last){c.font="600 22px "+FONT;c.fillStyle=t.soft;spaced(c,last.toUpperCase(),230,150,9)}
      c.fillStyle=t.ink;c.font="800 46px "+FONT;spaced(c,tier,W-56,100,6,"right");
      c.font="600 22px "+FONT;c.fillStyle=t.soft;spaced(c,isK?"PELANGGAN KHUSUS":"MEMBER",W-56,136,isK?5:10,"right");
      var qs=236;qr(c,m.code,W-56-qs,H-52-qs,qs,16);
      var mx=W-56-qs-40-56;
      c.fillStyle=t.soft;c.font="600 21px "+FONT;spaced(c,isK?"NAMA PELANGGAN":"NAMA MEMBER",58,H-206,4);
      var nm=String(m.name||"").toUpperCase(),fs=50;c.fillStyle=t.ink;do{c.font="800 "+fs+"px "+FONT}while(c.measureText(nm).width>mx&&(fs-=2)>=36);c.fillText(fit(c,nm,mx),56,H-148);
      c.font="600 32px "+MONO;spaced(c,m.code,58,H-96,2);
      var s=since(m.since);if(s){c.font="500 21px "+FONT;c.fillStyle=t.soft;c.fillText((isK?"Berlaku sejak ":"Member sejak ")+s,58,H-56)}
      return canvas})}
  function enc(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
  function dec(s){s=String(s).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return decodeURIComponent(escape(atob(s)))}
  // tautan kartu digital: semua isi kartu ada di bagian # tautan, jadi tidak perlu server. Kartu palsu tidak berguna
  // karena kasir hanya menerima kode yang terdaftar di aplikasi kasir.
  function link(base,m,o){o=o||{};return base+"#"+enc(JSON.stringify({n:m.name,t:m.tier,c:m.code,s:(m.since||"").slice(0,10),p:o.pct||0,st:o.store||"",a:o.addr||"",k:o.k||undefined}))}
  function parse(hash){try{var d=JSON.parse(dec(String(hash).replace(/^#/,"")));if(!d||!d.c)return null;return{m:{name:d.n||"",tier:d.t==="Platinum"||d.t==="Istimewa"?d.t:"Gold",code:d.c,since:d.s||""},o:{pct:+d.p||0,store:d.st||"",addr:d.a||"",k:d.k&&typeof d.k==="object"?{kp:+d.k.kp||0,max:+d.k.max||0,d:+d.k.d||0}:null}}}catch(e){return null}}
  window.BGCard={W:W,H:H,draw:draw,link:link,parse:parse,since:since};
})();
