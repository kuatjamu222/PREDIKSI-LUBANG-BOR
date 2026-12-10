const $=id=>document.getElementById(id), KET=["perusahaan","lokasi","x","y","z","z2","tanggal"];
let data={keterangan:{},baris:[]};
const n=v=>parseFloat(v)||0, r2=v=>Math.round(v*100)/100;
const rad=d=>n(d)*Math.PI/180;
const sin=d=>Math.sin(rad(d)),cos=d=>Math.cos(rad(d)),tan=d=>Math.tan(rad(d)),sg=v=>n(v)<0?-1:1;
function norm(b){return{...b,dip:b.dip??b.deg1??0,inc1:b.inc1??90,bor1:sg(b.bor1),inc2:b.inc2??90,bor2:sg(b.bor2),arah:sg(b.arah)}}
function hitung(b0){const b=norm(b0),k=data.keterangan,dz=n(k.z2||k.z)-n(k.z),dip=n(b.dip),semu=n(b.ke)-n(b.dari),tru=semu*sin(n(b.inc1)-b.bor1*dip);
 const den=sin(b.inc2)-b.bor2*cos(b.inc2)*tan(dip),a2=sin(n(b.inc2)-b.bor2*dip);
 const dari2=den>1e-6?(dz+n(b.dari)*sin(b.inc1)+(b.arah*n(b.jarak)-b.bor1*n(b.dari)*cos(b.inc1))*tan(dip))/den:NaN,semu2=a2>1e-6?tru/a2:NaN;
 const f=v=>isFinite(v)?r2(v):"–";return{semu:f(semu),true1:f(tru),dari2:f(dari2),ke2:f(dari2+semu2),semu2:f(semu2),true2:f(tru),raw:{dari2,semu2}}}
function simpan(){try{localStorage.setItem("psbh",JSON.stringify(data))}catch(e){}}
function hari(){const t=$("tanggal").value;$("hari").textContent=t?new Date(t).toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):""}
const inp=(i,k,v,t)=>`<td><input data-i="${i}" data-k="${k}" value="${v??""}" ${t?'type="number" step="any"':""}></td>`, L=v=>`<td class="rumus">${v}</td>`;
const sel=(i,k,v,a,b)=>`<td><select data-i="${i}" data-k="${k}"><option value="1"${sg(v)>0?" selected":""}>${a}</option><option value="-1"${sg(v)<0?" selected":""}>${b}</option></select></td>`;
function render(){const tb=$("tbody");tb.innerHTML="";
 data.baris.forEach((b0,i)=>{const b=norm(b0),h=hitung(b),tr=document.createElement("tr");
  tr.innerHTML=`<td>${i+1}</td>`+inp(i,"dh1",b.dh1)+inp(i,"dip",b.dip,1)+inp(i,"inc1",b.inc1,1)+sel(i,"bor1",b.bor1,"Searah dip","Melawan dip")+inp(i,"dari",b.dari,1)+inp(i,"ke",b.ke,1)+L(h.semu)+L(h.true1)+
  inp(i,"jarak",b.jarak,1)+sel(i,"arah",b.arah,"+1 Down-dip","−1 Up-dip")+inp(i,"dh2",b.dh2)+inp(i,"inc2",b.inc2,1)+sel(i,"bor2",b.bor2,"Searah dip","Melawan dip")+
  L(h.dari2)+L(h.ke2)+L(h.semu2)+L(h.true2)+`<td><button class="ghost" data-del="${i}">✕</button></td>`;tb.appendChild(tr)});
 gambar();simpan()}
function gambar(){const s=$("penampang"),k=data.keterangan;if(!data.baris.length){s.innerHTML="";return}
 const z1=n(k.z),z2=n(k.z2||k.z),col=["#26292a","#4a3b2a","#3b4a52","#5a2f2f"],pts=[];
 const P=(x0,z0,inc,bor,L)=>[x0+bor*L*cos(inc),z0-L*sin(inc)];
 const segs=data.baris.map(b0=>{const b=norm(b0),h=hitung(b),x2=b.arah*n(b.jarak);
  const q=[P(0,z1,b.inc1,b.bor1,n(b.dari)),P(0,z1,b.inc1,b.bor1,n(b.ke)),P(x2,z2,b.inc2,b.bor2,h.raw.dari2),P(x2,z2,b.inc2,b.bor2,h.raw.dari2+h.raw.semu2)];
  q.forEach(p=>isFinite(p[1])&&pts.push(p));return{b,h,q,x2}});
 const b0=segs[0].b,x2=segs[0].x2,Lmax=Math.max(...segs.map(g=>Math.max(n(g.b.ke),g.h.raw.dari2+g.h.raw.semu2||0)))*1.15;
 const e1=P(0,z1,b0.inc1,b0.bor1,Lmax),e2=P(x2,z2,b0.inc2,b0.bor2,Lmax);pts.push([0,z1],[x2,z2],e1,e2);
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs);
 const sc=Math.min(760/((xmax-xmin)||1),280/((zmax-zmin)||1)),X=x=>70+(x-xmin)*sc,Z=z=>45+(zmax-z)*sc,pt=p=>`${X(p[0])},${Z(p[1])}`;
 let g=`<text x="10" y="22" fill="currentColor" font-size="13">Penampang searah dip (skala sama horizontal–vertikal)</text>`;
 segs.forEach(({q,h},i)=>{if(!q.every(p=>isFinite(p[1])))return;const c=col[i%4];
  g+=`<polygon points="${pt(q[0])} ${pt(q[2])} ${pt(q[3])} ${pt(q[1])}" fill="${c}" opacity=".45"/><text x="${X(q[2][0])+10}" y="${Z(q[2][1])+12}" font-size="11" fill="currentColor">${h.dari2}–${h.ke2} m</text>`});
 [[0,z1,e1,b0.dh1],[x2,z2,e2,b0.dh2]].forEach(([x,z,e,l])=>g+=`<line x1="${X(x)}" y1="${Z(z)}" x2="${X(e[0])}" y2="${Z(e[1])}" stroke="#c9a66b" stroke-width="5"/><text x="${X(x)}" y="${Z(z)-8}" text-anchor="middle" font-size="13" fill="currentColor">${l}</text>`);
 s.innerHTML=g}
function isiKet(){KET.forEach(k=>$(k).value=data.keterangan[k]??"");hari()}
function tabel(){return data.baris.map((b0,i)=>{const b=norm(b0),h=hitung(b);return[i+1,b.dh1,n(b.dip),n(b.inc1),b.bor1,n(b.dari),n(b.ke),h.semu,h.true1,n(b.jarak),b.arah,b.dh2,n(b.inc2),b.bor2,h.dari2,h.ke2,h.semu2,h.true2]})}
const HEAD=["No","ID Hole","Dip","Kemiringan Bor","Arah Bor","Dari","Ke","Tebal Semu","Tebal Sebenarnya","Jarak","Posisi","ID Prediksi","Kemiringan Bor","Arah Bor","Dari","Ke","Tebal Semu","Tebal Sebenarnya"];
function infoKet(){const k=data.keterangan;return[["Nama Perusahaan",k.perusahaan],["Lokasi",k.lokasi],["Koordinat X, Y, Z",`${k.x}, ${k.y}, ${k.z}`],["Z Collar Prediksi",k.z2],["Hari, Tanggal",$("hari").textContent],["Arah Bor / Posisi","+1 searah dip / down-dip, -1 melawan dip / up-dip"]]}
$("xlsx").onclick=()=>{const k=data.keterangan,wb=XLSX.utils.book_new(),rows=[["PREDIKSI SEAM BORE HOLE"],...infoKet(),[],HEAD],ws=XLSX.utils.aoa_to_sheet(rows),s=rows.length,dz=n(k.z2||k.z)-n(k.z),R=c=>`RADIANS(${c})`;
 data.baris.forEach((b0,i)=>{const b=norm(b0),r=s+i+1,c=x=>x+r;XLSX.utils.sheet_add_aoa(ws,[[i+1,b.dh1,n(b.dip),n(b.inc1),b.bor1,n(b.dari),n(b.ke),
  {f:`${c("G")}-${c("F")}`},{f:`${c("H")}*SIN(${R(`${c("D")}-${c("E")}*${c("C")}`)})`},n(b.jarak),b.arah,b.dh2,n(b.inc2),b.bor2,
  {f:`(${dz}+${c("F")}*SIN(${R(c("D"))})+(${c("K")}*${c("J")}-${c("E")}*${c("F")}*COS(${R(c("D"))}))*TAN(${R(c("C"))}))/(SIN(${R(c("M"))})-${c("N")}*COS(${R(c("M"))})*TAN(${R(c("C"))}))`},
  {f:`${c("O")}+${c("Q")}`},{f:`${c("I")}/SIN(${R(`${c("M")}-${c("N")}*${c("C")}`)})`},{f:c("I")}]],{origin:-1})});
 XLSX.utils.book_append_sheet(wb,ws,"PREDIKSI");XLSX.writeFile(wb,"Prediksi_Seam_Bore_Hole.xlsx")};
$("pdf").onclick=()=>{const d=new jspdf.jsPDF({orientation:"landscape"});d.setFontSize(15);d.text("Prediksi Seam Bore Hole",14,15);d.setFontSize(10);
 infoKet().forEach((r,i)=>d.text(`${r[0]}: ${r[1]??""}`,14,23+i*5));d.autoTable({head:[HEAD],body:tabel(),startY:55,styles:{fontSize:6.5},headStyles:{fillColor:[38,41,42]}});d.save("Prediksi_Seam_Bore_Hole.pdf")};
$("json").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.download="data.json";a.click()};
$("bukaJson").onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{data=JSON.parse(t);isiKet();render()})};
$("tambah").onclick=()=>{const p=norm(data.baris.at(-1)||{});data.baris.push({dh1:p.dh1||"",dip:p.dip,inc1:p.inc1,bor1:p.bor1,dari:0,ke:0,jarak:p.jarak||0,arah:p.arah,dh2:p.dh2||"",inc2:p.inc2,bor2:p.bor2});render()};
$("tbody").addEventListener("change",e=>{const t=e.target;if(t.dataset.k){data.baris[t.dataset.i][t.dataset.k]=t.value;render()}});
$("tbody").addEventListener("click",e=>{const i=e.target.dataset.del;if(i!==undefined&&confirm("Hapus baris ini?")){data.baris.splice(i,1);render()}});
KET.forEach(k=>$(k).addEventListener("input",()=>{data.keterangan[k]=$(k).value;hari();render()}));
// Pengaturan
const pref=JSON.parse(localStorage.getItem("psbh-pref")||"{}"),savePref=()=>{try{localStorage.setItem("psbh-pref",JSON.stringify(pref))}catch(e){alert("Gambar terlalu besar untuk disimpan.")}};
function terapkan(){document.body.className=pref.tema||"";document.body.style.backgroundImage=pref.latar?`url(${pref.latar})`:"";$("tema").value=pref.tema||""}
$("btnAtur").onclick=()=>$("dlg").showModal();$("tutup").onclick=()=>$("dlg").close();
$("tema").onchange=e=>{pref.tema=e.target.value;terapkan();savePref()};
$("latar").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{pref.latar=r.result;terapkan();savePref()};r.readAsDataURL(f)};
$("hapusLatar").onclick=()=>{delete pref.latar;terapkan();savePref()};
(async()=>{const s=localStorage.getItem("psbh");if(s)data=JSON.parse(s);else{try{data=await(await fetch("data.json")).json()}catch(e){}}terapkan();isiKet();render()})();
