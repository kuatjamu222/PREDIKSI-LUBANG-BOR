const $=id=>document.getElementById(id), KET=["perusahaan","lokasi","x","y","z","z2","tanggal"];
let data={keterangan:{},baris:[]};
const n=v=>parseFloat(v)||0, r2=v=>Math.round(v*100)/100;
const rad=d=>n(d)*Math.PI/180;
function hitung(b){const k=data.keterangan,semu=n(b.ke)-n(b.dari),dari2=n(b.dari)+(n(b.arah)||1)*n(b.jarak)*Math.tan(rad(b.deg1))+(n(k.z2||k.z)-n(k.z));
 return{semu:r2(semu),true1:r2(semu*Math.cos(rad(b.deg1))),dari2:r2(dari2),ke2:r2(dari2+semu),semu2:r2(semu),true2:r2(semu*Math.cos(rad(b.deg2)))}}
function simpan(){try{localStorage.setItem("psbh",JSON.stringify(data))}catch(e){}}
function hari(){const t=$("tanggal").value;$("hari").textContent=t?new Date(t).toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"}):""}
const inp=(i,k,v,t)=>`<td><input data-i="${i}" data-k="${k}" value="${v??""}" ${t?'type="number" step="any"':""}></td>`, L=v=>`<td class="rumus">${v}</td>`;
function render(){const tb=$("tbody");tb.innerHTML="";
 data.baris.forEach((b,i)=>{const h=hitung(b),tr=document.createElement("tr");
  tr.innerHTML=`<td>${i+1}</td>`+inp(i,"dh1",b.dh1)+inp(i,"deg1",b.deg1,1)+inp(i,"dari",b.dari,1)+inp(i,"ke",b.ke,1)+L(h.semu)+L(h.true1)+inp(i,"jarak",b.jarak,1)+
  `<td><select data-i="${i}" data-k="arah"><option value="1"${b.arah!=-1?" selected":""}>+1 Down-dip</option><option value="-1"${b.arah==-1?" selected":""}>−1 Up-dip</option></select></td>`+
  inp(i,"dh2",b.dh2)+inp(i,"deg2",b.deg2,1)+L(h.dari2)+L(h.ke2)+L(h.semu2)+L(h.true2)+`<td><button class="ghost" data-del="${i}">✕</button></td>`;tb.appendChild(tr)});
 gambar();simpan()}
function gambar(){const s=$("penampang"),bs=data.baris;if(!bs.length){s.innerHTML="";return}
 const hs=bs.map(hitung),dmax=Math.max(...hs.map(h=>Math.max(h.ke2,0)),...bs.map(b=>n(b.ke)),10)*1.1,top=40,sc=290/dmax,x1=150,x2=750,col=["#26292a","#4a3b2a","#3b4a52","#5a2f2f"];
 let g=`<text x="10" y="24" fill="currentColor" font-size="13">Penampang skematik (kedalaman, m)</text>`;
 [[x1,bs[0].dh1],[x2,bs[0].dh2]].forEach(([x,l])=>g+=`<rect x="${x-14}" y="${top}" width="28" height="${dmax*sc}" fill="#c9a66b" opacity=".5"/><text x="${x}" y="${top-8}" text-anchor="middle" font-size="13" fill="currentColor">${l}</text>`);
 bs.forEach((b,k)=>{const h=hs[k],c=col[k%4],ya=top+n(b.dari)*sc,yb=top+n(b.ke)*sc,pa=top+h.dari2*sc,pb=top+h.ke2*sc;
  g+=`<polygon points="${x1+14},${ya} ${x2-14},${pa} ${x2-14},${pb} ${x1+14},${yb}" fill="${c}" opacity=".35"/><rect x="${x1-14}" y="${ya}" width="28" height="${Math.max(yb-ya,2)}" fill="${c}"/><rect x="${x2-14}" y="${pa}" width="28" height="${Math.max(pb-pa,2)}" fill="${c}" stroke="${c}" stroke-dasharray="4 3" fill-opacity=".6"/>
  <text x="${x1-20}" y="${ya+10}" text-anchor="end" font-size="11" fill="currentColor">${b.dari}–${b.ke} m</text><text x="${x2+20}" y="${pa+10}" font-size="11" fill="currentColor">${h.dari2}–${h.ke2} m (tebal ${h.true2})</text>`});
 s.innerHTML=g}
function isiKet(){KET.forEach(k=>$(k).value=data.keterangan[k]??"");hari()}
function tabel(){return data.baris.map((b,i)=>{const h=hitung(b);return[i+1,b.dh1,n(b.deg1),n(b.dari),n(b.ke),h.semu,h.true1,n(b.jarak),n(b.arah)||1,b.dh2,n(b.deg2),h.dari2,h.ke2,h.semu2,h.true2]})}
const HEAD=["No","ID Hole","Derajat","Dari","Ke","Tebal Semu","Tebal Sebenarnya","Jarak","Arah","ID Hole Prediksi","Derajat","Dari","Ke","Tebal Semu","Tebal Sebenarnya"];
function infoKet(){const k=data.keterangan;return[["Nama Perusahaan",k.perusahaan],["Lokasi",k.lokasi],["Koordinat X, Y, Z",`${k.x}, ${k.y}, ${k.z}`],["Z Collar Prediksi",k.z2],["Hari, Tanggal",$("hari").textContent]]}
$("xlsx").onclick=()=>{const k=data.keterangan,wb=XLSX.utils.book_new(),rows=[["PREDIKSI SEAM BORE HOLE"],...infoKet(),[],HEAD],ws=XLSX.utils.aoa_to_sheet(rows),s=rows.length,dz=n(k.z2||k.z)-n(k.z);
 data.baris.forEach((b,i)=>{const r=s+i+1;XLSX.utils.sheet_add_aoa(ws,[[i+1,b.dh1,n(b.deg1),n(b.dari),n(b.ke),{f:`E${r}-D${r}`},{f:`F${r}*COS(RADIANS(C${r}))`},n(b.jarak),n(b.arah)||1,b.dh2,n(b.deg2),
  {f:`D${r}+I${r}*H${r}*TAN(RADIANS(C${r}))+${dz}`},{f:`L${r}+N${r}`},{f:`F${r}`},{f:`N${r}*COS(RADIANS(K${r}))`}]],{origin:-1})});
 XLSX.utils.book_append_sheet(wb,ws,"PREDIKSI");XLSX.writeFile(wb,"Prediksi_Seam_Bore_Hole.xlsx")};
$("pdf").onclick=()=>{const d=new jspdf.jsPDF({orientation:"landscape"});d.setFontSize(15);d.text("Prediksi Seam Bore Hole",14,15);d.setFontSize(10);
 infoKet().forEach((r,i)=>d.text(`${r[0]}: ${r[1]??""}`,14,23+i*5));d.autoTable({head:[HEAD],body:tabel(),startY:50,styles:{fontSize:7},headStyles:{fillColor:[38,41,42]}});d.save("Prediksi_Seam_Bore_Hole.pdf")};
$("json").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));a.download="data.json";a.click()};
$("bukaJson").onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{data=JSON.parse(t);isiKet();render()})};
$("tambah").onclick=()=>{const p=data.baris.at(-1)||{};data.baris.push({dh1:p.dh1||"",deg1:p.deg1||0,dari:0,ke:0,jarak:p.jarak||0,arah:1,dh2:p.dh2||"",deg2:p.deg2||0});render()};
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
