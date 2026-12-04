const $ = (id) => document.getElementById(id);
const monthNames = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const weekdayNames = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
let data = { roster: [], assignments: {}, blankDates: [], peoplePerDay: 2 };
let viewDate = new Date();
let selectedDate = dateKey(new Date());

function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function parseKey(key) { const [y,m,d] = key.split("-").map(Number); return new Date(y,m-1,d); }
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function persist() { await window.piketAPI.save(data); }
function toast(message) {
  const el=$("toast"); el.textContent=message; el.classList.add("show");
  setTimeout(()=>el.classList.remove("show"),2200);
}
function monthKeys() {
  const y=viewDate.getFullYear(), m=viewDate.getMonth();
  const first=new Date(y,m,1), start=new Date(y,m,1-first.getDay());
  return Array.from({length:42},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d;});
}
function renderCalendar() {
  $("monthTitle").textContent=`${monthNames[viewDate.getMonth()]} ${viewDate.getFullYear()}`;
  const today=dateKey(new Date());
  $("calendar").innerHTML=monthKeys().map(d=>{
    const key=dateKey(d), inMonth=d.getMonth()===viewDate.getMonth();
    const names=data.assignments[key]||[], blank=data.blankDates.includes(key);
    const chips=names.slice(0,3).map(n=>`<span class="name-chip" style="background:${escapeHtml(n.color||"#edf3ff")}22;color:${escapeHtml(n.color||"#2857a5")}">${escapeHtml(n.name)}</span>`).join("");
    return `<button class="day ${inMonth?"":"outside"} ${key===selectedDate?"selected":""} ${key===today?"today":""} ${blank?"blank":""}" data-date="${key}">
      <span class="day-number">${d.getDate()}</span>
      <div class="day-names">${blank?'<span class="blank-label">KOSONG</span>':chips+(names.length>3?`<span class="day-empty">+${names.length-3} lainnya</span>`:"")+(names.length===0?'<span class="day-empty">Belum diisi</span>':"")}</div>
    </button>`;
  }).join("");
  document.querySelectorAll(".day").forEach(btn=>btn.addEventListener("click",()=>{selectedDate=btn.dataset.date;const d=parseKey(selectedDate);viewDate=new Date(d.getFullYear(),d.getMonth(),1);renderAll();}));
}
function renderRoster() {
  $("rosterCount").textContent=`${data.roster.length} nama`;
  $("rosterList").innerHTML=data.roster.map((p,i)=>`<li><div class="roster-entry"><i class="color-swatch" style="background:${escapeHtml(p.color)};height:17px;width:7px"></i><span>${escapeHtml(p.name)}</span><button class="mini-btn" data-edit-roster="${p.id}">Edit</button><button class="mini-btn" data-delete-roster="${p.id}">Hapus</button></div></li>`).join("");
  $("rosterSelect").innerHTML='<option value="">Pilih nama...</option>'+data.roster.map(p=>`<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("");
  document.querySelectorAll("[data-edit-roster]").forEach(b=>b.onclick=()=>editRoster(b.dataset.editRoster));
  document.querySelectorAll("[data-delete-roster]").forEach(b=>b.onclick=()=>deleteRoster(b.dataset.deleteRoster));
  $("peoplePerDay").value=data.peoplePerDay;
}
function renderDetail() {
  const d=parseKey(selectedDate), names=data.assignments[selectedDate]||[], blank=data.blankDates.includes(selectedDate);
  $("selectedTitle").textContent=`${weekdayNames[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
  $("dateStatus").textContent=blank?"Ditandai kosong":names.length?`${names.length} petugas`:"Belum diisi";
  $("dateStatus").className="status "+(blank?"blank":names.length?"active":"");
  $("dateHint").textContent=blank?"Tanggal ini dilewati oleh pengisian rotasi otomatis.": "Tambah petugas dari daftar atau ketik nama baru.";
  $("assignedList").innerHTML=names.map(n=>`<div class="assigned-item"><i class="color-swatch" style="background:${escapeHtml(n.color||"#3978d5")}"></i><span class="assigned-name">${escapeHtml(n.name)}</span><button class="mini-btn" data-edit-assignment="${n.id}">Edit</button><button class="mini-btn" data-delete-assignment="${n.id}">Hapus</button></div>`).join("") || (blank?'<span class="muted">Tanggal ini sengaja dibiarkan kosong.</span>':'<span class="muted">Belum ada nama petugas.</span>');
  $("toggleBlank").textContent=blank?"Batalkan tanda kosong":"Tandai kosong";
  $("toggleBlank").disabled=false;
  document.querySelectorAll("[data-edit-assignment]").forEach(b=>b.onclick=()=>editAssignment(b.dataset.editAssignment));
  document.querySelectorAll("[data-delete-assignment]").forEach(b=>b.onclick=()=>deleteAssignment(b.dataset.deleteAssignment));
}
function renderAll(){renderCalendar();renderDetail();renderRoster();}
function uid(){return crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());}

$("prevMonth").onclick=()=>{viewDate.setMonth(viewDate.getMonth()-1);selectedDate=dateKey(new Date(viewDate.getFullYear(),viewDate.getMonth(),1));renderAll();};
$("nextMonth").onclick=()=>{viewDate.setMonth(viewDate.getMonth()+1);selectedDate=dateKey(new Date(viewDate.getFullYear(),viewDate.getMonth(),1));renderAll();};
$("todayBtn").onclick=()=>{viewDate=new Date();selectedDate=dateKey(new Date());renderAll();};
$("addRoster").onclick=async()=>{
  const name=$("newRosterName").value.trim();if(!name)return toast("Masukkan nama terlebih dahulu.");
  data.roster.push({id:uid(),name,color:$("newRosterColor").value});$("newRosterName").value="";
  await persist();renderAll();toast("Nama ditambahkan ke daftar rotasi.");
};
async function editRoster(id){
  const p=data.roster.find(x=>x.id===id);if(!p)return;
  const name=prompt("Ubah nama petugas:",p.name);if(name===null)return;if(!name.trim())return toast("Nama tidak boleh kosong.");
  p.name=name.trim();const color=prompt("Warna dalam format HEX (contoh #3978d5):",p.color);
  if(color!==null&&/^#[0-9a-fA-F]{6}$/.test(color))p.color=color;
  await persist();renderAll();
}
async function deleteRoster(id){
  const p=data.roster.find(x=>x.id===id);if(!p||!confirm(`Hapus ${p.name} dari daftar rotasi? Jadwal yang sudah terisi tidak ikut dihapus.`))return;
  data.roster=data.roster.filter(x=>x.id!==id);await persist();renderAll();
}
function addAssignment(name,color){
  if(data.blankDates.includes(selectedDate))return toast("Batalkan tanda kosong terlebih dahulu.");
  const list=data.assignments[selectedDate]||(data.assignments[selectedDate]=[]);
  list.push({id:uid(),name,color});persist();renderAll();
}
$("addFromRoster").onclick=()=>{
  const p=data.roster.find(x=>x.id===$("rosterSelect").value);if(!p)return toast("Pilih nama dari daftar.");
  addAssignment(p.name,p.color);$("rosterSelect").value="";
};
$("addManual").onclick=()=>{
  const name=$("manualName").value.trim();if(!name)return toast("Ketik nama petugas.");
  addAssignment(name,$("manualColor").value);$("manualName").value="";
};
async function editAssignment(id){
  const list=data.assignments[selectedDate]||[],p=list.find(x=>x.id===id);if(!p)return;
  const name=prompt("Ubah nama petugas:",p.name);if(name===null)return;if(!name.trim())return toast("Nama tidak boleh kosong.");
  p.name=name.trim();const color=prompt("Warna HEX (contoh #3978d5):",p.color);
  if(color!==null&&/^#[0-9a-fA-F]{6}$/.test(color))p.color=color;
  await persist();renderAll();
}
async function deleteAssignment(id){
  if(!confirm("Hapus nama petugas ini dari tanggal terpilih?"))return;
  data.assignments[selectedDate]=(data.assignments[selectedDate]||[]).filter(x=>x.id!==id);
  if(!data.assignments[selectedDate].length)delete data.assignments[selectedDate];
  await persist();renderAll();
}
$("toggleBlank").onclick=async()=>{
  if(data.blankDates.includes(selectedDate)){
    data.blankDates=data.blankDates.filter(x=>x!==selectedDate);
  }else{
    if(!confirm("Tandai tanggal ini kosong? Petugas yang sudah terisi pada tanggal ini akan dihapus."))return;
    data.blankDates.push(selectedDate);delete data.assignments[selectedDate];
  }
  await persist();renderAll();
};
$("clearDate").onclick=async()=>{
  if(!confirm("Kosongkan semua petugas pada tanggal ini?"))return;
  delete data.assignments[selectedDate];await persist();renderAll();
};
$("peoplePerDay").onchange=async()=>{
  const n=Math.max(1,Math.min(20,Number($("peoplePerDay").value)||1));data.peoplePerDay=n;$("peoplePerDay").value=n;await persist();
};
$("generateBtn").onclick=async()=>{
  if(!data.roster.length)return toast("Tambahkan daftar petugas terlebih dahulu.");
  const y=viewDate.getFullYear(),m=viewDate.getMonth();
  if(!confirm(`Buat ulang jadwal ${monthNames[m]} ${y}? Jadwal yang sudah ada pada bulan ini akan diganti, termasuk perubahan manual.`))return;
  let index=0;
  const days=new Date(y,m+1,0).getDate();
  for(let day=1;day<=days;day++){
    const d=new Date(y,m,day),key=dateKey(d);
    if(data.blankDates.includes(key)){delete data.assignments[key];continue;}
    const list=[];
    for(let j=0;j<data.peoplePerDay;j++){
      const person=data.roster[index%data.roster.length];index++;
      list.push({id:uid(),name:person.name,color:person.color,source:"auto"});
    }
    data.assignments[key]=list;
  }
  await persist();renderAll();toast("Rotasi otomatis berhasil dibuat.");
};
$("exportBtn").onclick=async()=>{const ok=await window.piketAPI.exportBackup(data);if(ok)toast("Backup berhasil disimpan.");};
$("importBtn").onclick=async()=>{
  try{const imported=await window.piketAPI.importBackup();if(imported){data=imported;await persist();renderAll();toast("Data backup berhasil dipulihkan.");}}
  catch(e){alert(e.message);}
};
$("printBtn").onclick=()=>window.print();

(async()=>{
  data=await window.piketAPI.load();
  if(!data.peoplePerDay)data.peoplePerDay=2;
  renderAll();
})();
