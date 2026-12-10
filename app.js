const $=id=>document.getElementById(id),KET=["perusahaan","lokasi","sistem","zona","hemi","x","y","z","z2","arahDip","azDH2","tanggal"];
let data={keterangan:{},baris:[]};
const n=v=>parseFloat(v)||0,r2=v=>Math.round(v*100)/100,rad=d=>n(d)*Math.PI/180,sin=d=>Math.sin(rad(d)),cos=d=>Math.cos(rad(d));
const f=v=>isFinite(v)?r2(v):"–";
// k = faktor sudut antara lubang bor dan bidang lapisan
const kf=(dip,inc,az,phi)=>Math.abs(sin(dip)*cos(inc)*cos(n(az)-n(phi))-cos(dip)*sin(inc));
function hitung(b){const k=data.keterangan,phi=n(k.arahDip),th=n(k.azDH2),dz=n(k.z2===""||k.z2==null?k.z:k.z2)-n(k.z);
 const semu=n(b.ke)-n(b.dari),tru=semu*kf(b.dip1,b.inc1,b.az1,phi),dm=(n(b.dip1)+n(b.dip2))/2;
 const den=sin(dm)*cos(b.inc2)*cos(n(b.az2)-phi)-cos(dm)*sin(b.inc2);
 const num=sin(dm)*(n(b.dari)*cos(b.inc1)*cos(n(b.az1)-phi)-n(b.jarak)*cos(th-phi))-cos(dm)*(dz+n(b.dari)*sin(b.inc1));
 let dari2=Math.abs(den)>1e-6?num/den:NaN;if(dari2<0)dari2=NaN;
 const k2=kf(b.dip2,b.inc2,b.az2,phi),semu2=k2>1e-6?tru/k2:NaN;
 return{semu:f(semu),true1:f(tru),dari2:f(dari2),ke2:f(dari2+semu2),semu2:f(semu2),true2:f(tru),raw:{dari2,semu2}}}
// UTM -> Lintang/Bujur (WGS 84)
function utm2ll(E,N,zone,south){const a=6378137,fl=1/298.257223563,k0=.9996,e2=fl*(2-fl),ep=e2/(1-e2),x=E-5e5,y=south?N-1e7:N;
 const mu=y/k0/(a*(1-e2/4-3*e2*e2/64-5*e2**3/256)),e1=(1-Math.sqrt(1-e2))/(1+Math.sqrt(1-e2));
 const p=mu+(3*e1/2-27*e1**3/32)*Math.sin(2*mu)+(21*e1*e1/16-55*e1**4/32)*Math.sin(4*mu)+(151*e1**3/96)*Math.sin(6*mu)+(1097*e1**4/512)*Math.sin(8*mu);
 const C=ep*Math.cos(p)**2,T=Math.tan(p)**2,Nn=a/Math.sqrt(1-e2*Math.sin(p)**2),R=a*(1-e2)/(1-e2*Math.sin(p)**2)**1.5,D=x/(Nn*k0);
 const lat=p-(Nn*Math.tan(p)/R)*(D*D/2-(5+3*T+10*C-4*C*C-9*ep)*D**4/24+(61+90*T+298*C+45*T*T-252*ep-3*C*C)*D**6/720);
 const lon=(D-(1+2*T+C)*D**3/6+(5-2*C+28*T-3*C*C+8*ep+24*T*T)*D**5/120)/Math.cos(p);
 return[lat*180/Math.PI,(zone-1)*6-177+lon*180/Math.PI]}
function posisi(){const k=data.keterangan,J=n(data.baris[0]?.jarak),th=n(k.azDH2);
 if(k.sistem==="geo"){const la=n(k.y),lo=n(k.x),dl=J*cos(th)/111320,dn=J*sin(th)/(111320*Math.cos(la*Math.PI/180));return{p1:[la,lo],p2:[la+dl,lo+dn],x2:lo+dn,y2:la+dl}}
 const x2=n(k.x)+J*sin(th),y2=n(k.y)+J*cos(th),s=k.hemi!=="N",z=n(k.zona)||50;return{p1:utm2ll(n(k.x),n(k.y),z,s),p2:utm2ll(x2,y2,z,s),x2,y2}}
// Peta
const TILE={osm:["https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png","© OpenStreetMap",19],
 sat:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}","© Esri, Maxar, Earthstar Geographics",19],
 topo:["https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png","© OpenStreetMap, SRTM | © OpenTopoMap",17]};
let map,lapis,grup;
function petaDasar(j){if(!map)return;if(lapis)map.removeLayer(lapis);const t=TILE[j];lapis=L.tileLayer(t[0],{attribution:t[1],maxZoom:t[2]}).addTo(map);
 document.querySelectorAll("[data-peta]").forEach(b=>b.classList.toggle("aktif",b.dataset.peta===j));pref.peta=j;savePref()}
function peta(){if(!window.L)return;if(!map){map=L.map("map");grup=L.layerGroup().addTo(map);petaDasar(pref.peta||"osm")}
 const p=posisi(),k=data.keterangan,b=data.baris[0]||{};grup.clearLayers();if(!p.p1.every(isFinite))return;
 L.circleMarker(p.p1,{radius:8,color:"#a0672f",fillOpacity:.9}).bindPopup(`<b>${b.dh1||"DH Acuan"}</b><br>X ${k.x}, Y ${k.y}<br>Z ${k.z} mdpl`).addTo(grup);
 L.circleMarker(p.p2,{radius:8,color:"#2f7a8f",fillOpacity:.9,dashArray:"3"}).bindPopup(`<b>${b.dh2||"DH Prediksi"}</b> (prediksi)<br>X ${r2(p.x2)}, Y ${r2(p.y2)}`).addTo(grup);
 L.polyline([p.p1,p.p2],{color:"#a0672f",dashArray:"6 4"}).bindTooltip(`${n(b.jarak)} m`).addTo(grup);
 map.fitBounds(L.latLngBounds([p.p1,p.p2]).pad(1.5),{maxZoom:17});
 $("infoKoord").textContent=`Lintang/Bujur DH acuan: ${p.p1.map(v=>v.toFixed(6)).join(", ")} · Koordinat DH prediksi: X ${r2(p.x2)}, Y ${r2(p.y2)}`}
document.querySelectorAll("[data-peta]").forEach(b=>b.onclick=()=>petaDasar(b.dataset.peta));
function simpan(){try{localStorage.setItem("psbh2",JSON.stringify(data))}catch(e){}}
function hari(){const t=$("tanggal").value;$("hari").textContent=t?new Date(t+"T00:00").toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):""}
const inp=(i,k,v,t)=>`<td><input data-i="${i}" data-k="${k}" value="${v??""}" ${t?'type="number" step="any"':""}></td>`,C=v=>`<td class="rumus">${v}</td>`;
function render(){const tb=$("tbody");tb.innerHTML="";
 data.baris.forEach((b,i)=>{const h=hitung(b),tr=document.createElement("tr");
  tr.innerHTML=`<td>${i+1}</td>`+inp(i,"dh1",b.dh1)+inp(i,"inc1",b.inc1,1)+inp(i,"az1",b.az1,1)+inp(i,"dip1",b.dip1,1)+inp(i,"dari",b.dari,1)+inp(i,"ke",b.ke,1)+C(h.semu)+C(h.true1)+inp(i,"jarak",b.jarak,1)+
  inp(i,"dh2",b.dh2)+inp(i,"inc2",b.inc2,1)+inp(i,"az2",b.az2,1)+inp(i,"dip2",b.dip2,1)+C(h.dari2)+C(h.ke2)+C(h.semu2)+C(h.true2)+`<td><button class="ghost" data-del="${i}">✕</button></td>`;tb.appendChild(tr)});
 gambar();peta();simpan()}
// Penampang vertikal searah DH acuan -> DH prediksi
function gambar(){const s=$("penampang"),k=data.keterangan;if(!data.baris.length){s.innerHTML="";return}
 const th=n(k.azDH2),z1=n(k.z),z2=n(k.z2===""||k.z2==null?k.z:k.z2),col=["#26292a","#4a3b2a","#3b4a52","#5a2f2f"],pts=[];
 const P=(s0,z0,inc,az,L)=>[s0+L*cos(inc)*cos(n(az)-th),z0-L*sin(inc)];
 const segs=data.baris.map(b=>{const h=hitung(b),J=n(b.jarak),q=[P(0,z1,b.inc1,b.az1,n(b.dari)),P(0,z1,b.inc1,b.az1,n(b.ke)),P(J,z2,b.inc2,b.az2,h.raw.dari2),P(J,z2,b.inc2,b.az2,h.raw.dari2+h.raw.semu2)];
  q.forEach(p=>isFinite(p[1])&&pts.push(p));return{b,h,q,J}});
 const b0=segs[0].b,J=segs[0].J,Lm=Math.max(10,...segs.map(g=>Math.max(n(g.b.ke),(g.h.raw.dari2+g.h.raw.semu2)||0)))*1.15;
 const e1=P(0,z1,b0.inc1,b0.az1,Lm),e2=P(J,z2,b0.inc2,b0.az2,Lm);pts.push([0,z1],[J,z2],e1,e2);
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),zt=Math.max(...zs),sc=Math.min(760/((Math.max(...xs)-x0)||1),290/((zt-Math.min(...zs))||1));
 const X=x=>80+(x-x0)*sc,Z=z=>50+(zt-z)*sc,pt=p=>`${X(p[0])},${Z(p[1])}`;
 let g=`<text x="10" y="22" fill="currentColor" font-size="13">Skala horizontal = vertikal · azimuth penampang ${th}°</text>`;
 segs.forEach(({q,h,b},i)=>{if(!q.every(p=>isFinite(p[1])))return;const c=col[i%4];
  g+=`<polygon points="${pt(q[0])} ${pt(q[2])} ${pt(q[3])} ${pt(q[1])}" fill="${c}" opacity=".45"/><text x="${X(q[0][0])-12}" y="${Z(q[0][1])+10}" text-anchor="end" font-size="11" fill="currentColor">${b.dari}–${b.ke} m</text><text x="${X(q[2][0])+12}" y="${Z(q[2][1])+10}" font-size="11" fill="currentColor">${h.dari2}–${h.ke2} m · tebal ${h.true2} m</text>`});
 [[0,z1,e1,b0.dh1],[J,z2,e2,b0.dh2]].forEach(([x,z,e,l])=>g+=`<line x1="${X(x)}" y1="${Z(z)}" x2="${X(e[0])}" y2="${Z(e[1])}" stroke="#c9a66b" stroke-width="5"/><text x="${X(x)}" y="${Z(z)-10}" text-anchor="middle" font-size="13" fill="currentColor">${l}</text>`);
 s.innerHTML=g}
function isiKet(){KET.forEach(k=>$(k).value=data.keterangan[k]??"");hari()}
const HEAD=["No","ID Hole","Kemiringan Bor","Arah Bor","Dip Batuan","Dari","Ke","Tebal Semu","Tebal Sebenarnya","Jarak","ID Hole Prediksi","Kemiringan Bor","Arah Bor","Dip Batuan","Dari","Ke","Tebal Semu","Tebal Sebenarnya"];
function tabel(){return data.baris.map((b,i)=>{const h=hitung(b);return[i+1,b.dh1,n(b.inc1),n(b.az1),n(b.dip1),n(b.dari),n(b.ke),h.semu,h.true1,n(b.jarak),b.dh2,n(b.inc2),n(b.az2),n(b.dip2),h.dari2,h.ke2,h.semu2,h.true2]})}
function infoKet(){const k=data.keterangan,p=posisi();return[["Nama Perusahaan",k.perusahaan],["Lokasi",k.lokasi],["Koordinat X, Y, Z",`${k.x}, ${k.y}, ${k.z}`+(k.sistem==="geo"?" (geografis)":` (UTM ${k.zona}${k.hemi})`)],["Koordinat DH Prediksi",`${r2(p.x2)}, ${r2(p.y2)}, ${k.z2}`],["Arah Dip / Azimuth DH2",`${k.arahDip}° / ${k.azDH2}°`],["Hari, Tanggal",$("hari").textContent]]}
$("xlsx").onclick=()=>{const k=data.keterangan,wb=XLSX.utils.book_new(),rows=[["PREDIKSI SEAM BORE HOLE"],...infoKet(),[],HEAD],ws=XLSX.utils.aoa_to_sheet(rows),s=rows.length;
 const phi=n(k.arahDip),th=n(k.azDH2),dz=n(k.z2===""||k.z2==null?k.z:k.z2)-n(k.z),S=a=>`SIN(RADIANS(${a}))`,Co=a=>`COS(RADIANS(${a}))`,K=(d,b,a)=>`ABS(${S(d)}*${Co(b)}*${Co(`${a}-${phi}`)}-${Co(d)}*${S(b)})`;
 data.baris.forEach((b,i)=>{const r=s+i+1,c=x=>x+r,dm=`(${c("E")}+${c("N")})/2`;XLSX.utils.sheet_add_aoa(ws,[[i+1,b.dh1,n(b.inc1),n(b.az1),n(b.dip1),n(b.dari),n(b.ke),
  {f:`${c("G")}-${c("F")}`},{f:`${c("H")}*${K(c("E"),c("C"),c("D"))}`},n(b.jarak),b.dh2,n(b.inc2),n(b.az2),n(b.dip2),
  {f:`(${S(dm)}*(${c("F")}*${Co(c("C"))}*${Co(`${c("D")}-${phi}`)}-${c("J")}*${Co(th-phi)})-${Co(dm)}*(${dz}+${c("F")}*${S(c("C"))}))/(${S(dm)}*${Co(c("L"))}*${Co(`${c("M")}-${phi}`)}-${Co(dm)}*${S(c("L"))})`},
  {f:`${c("O")}+${c("Q")}`},{f:`${c("I")}/${K(c("N"),c("L"),c("M"))}`},{f:c("I")}]],{origin:-1})});
 XLSX.utils.book_append_sheet(wb,ws,"PREDIKSI");XLSX.writeFile(wb,"Prediksi_Seam_Bore_Hole.xlsx")};
$("pdf").onclick=()=>{const d=new jspdf.jsPDF({orientation:"landscape"});d.setFontSize(15);d.text("Prediksi Seam Bore Hole",14,15);d.setFontSize(10);
 infoKet().forEach((r,i)=>d.text(`${r[0]}: ${r[1]??""}`,14,23+i*5));d.autoTable({head:[HEAD],body:tabel(),startY:57,styles:{fontSize:6.5},headStyles:{fillColor:[38,41,42]}});
 d.setFontSize(8);d.text("Tebal Sebenarnya = Tebal Semu x |sin d.cos b.cos(a-f) - cos d.sin b|  (b kemiringan bor, a arah bor, d dip, f arah dip)",14,d.lastAutoTable.finalY+8);d.save("Prediksi_Seam_Bore_Hole.pdf")};
$("json").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.download="data.json";a.click()};
$("bukaJson").onchange=e=>{const fl=e.target.files[0];if(!fl)return;fl.text().then(t=>{data=JSON.parse(t);isiKet();render()})};
$("tambah").onclick=()=>{const p=data.baris.at(-1)||{};data.baris.push({dh1:p.dh1||"",inc1:p.inc1??90,az1:p.az1??0,dip1:p.dip1??0,dari:0,ke:0,jarak:p.jarak||0,dh2:p.dh2||"",inc2:p.inc2??90,az2:p.az2??0,dip2:p.dip2??0});render()};
$("tbody").addEventListener("change",e=>{const t=e.target;if(t.dataset.k){data.baris[t.dataset.i][t.dataset.k]=t.value;render()}});
$("tbody").addEventListener("click",e=>{const i=e.target.dataset.del;if(i!==undefined&&confirm("Hapus baris ini?")){data.baris.splice(i,1);render()}});
KET.forEach(k=>$(k).addEventListener("change",()=>{data.keterangan[k]=$(k).value;hari();render()}));
let pref={};try{pref=JSON.parse(localStorage.getItem("psbh-pref")||"{}")}catch(e){}
function savePref(){try{localStorage.setItem("psbh-pref",JSON.stringify(pref))}catch(e){alert("Gambar terlalu besar untuk disimpan.")}}
function terapkan(){document.body.className=pref.tema||"";document.body.style.backgroundImage=pref.latar?`url(${pref.latar})`:"";$("tema").value=pref.tema||""}
$("btnAtur").onclick=()=>$("dlg").showModal();$("tutup").onclick=()=>$("dlg").close();
$("tema").onchange=e=>{pref.tema=e.target.value;terapkan();savePref()};
$("latar").onchange=e=>{const fl=e.target.files[0];if(!fl)return;const r=new FileReader();r.onload=()=>{pref.latar=r.result;terapkan();savePref()};r.readAsDataURL(fl)};
$("hapusLatar").onclick=()=>{delete pref.latar;terapkan();savePref()};
(async()=>{const s=localStorage.getItem("psbh2");if(s)data=JSON.parse(s);else{try{data=await(await fetch("data.json")).json()}catch(e){}}terapkan();isiKet();render()})();
