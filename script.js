let students = [
  { id:"IYG-2401", name:"Amani Mwakalinga", form:"Form 2", stream:"A", gender:"Male", guardian:"Grace Mwakalinga", phone:"0754 112 233" },
  { id:"IYG-2402", name:"Furaha Ndosi", form:"Form 1", stream:"C", gender:"Female", guardian:"Peter Ndosi", phone:"0712 998 004" },
  { id:"IYG-2403", name:"Baraka Sanga", form:"Form 4", stream:"B", gender:"Male", guardian:"Esther Sanga", phone:"0688 220 771" },
  { id:"IYG-2404", name:"Neema Mwaipopo", form:"Form 3", stream:"A", gender:"Female", guardian:"John Mwaipopo", phone:"0765 340 918" },
];

let editingId = null;
let deleteTargetId = null;

const FORMS = ["Form 1","Form 2","Form 3","Form 4"];

function nextId(){
  const nums = students.map(s => parseInt(s.id.split("-")[1],10)).filter(n => !isNaN(n));
  const max = nums.length ? Math.max(...nums) : 2400;
  return "IYG-" + (max+1);
}

function showToast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 2200);
}

function switchTab(tab){
  ["home","add","students"].forEach(t => {
    document.getElementById("tab-"+t).classList.toggle("hidden", t !== tab);
  });
  document.querySelectorAll(".tab-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tab);
  });
  if (tab !== "add") resetForm();
  if (tab === "home") renderHome();
  if (tab === "students") renderTable();
}

document.querySelectorAll(".tab-btn").forEach(b => {
  b.addEventListener("click", () => switchTab(b.dataset.tab));
});
document.getElementById("heroAddBtn").addEventListener("click", () => switchTab("add"));
document.getElementById("heroViewBtn").addEventListener("click", () => switchTab("students"));
document.getElementById("listAddBtn").addEventListener("click", () => switchTab("add"));

function resetForm(){
  editingId = null;
  document.getElementById("f-name").value = "";
  document.getElementById("f-form").value = "Form 1";
  document.getElementById("f-stream").value = "A";
  document.getElementById("f-gender").value = "Male";
  document.getElementById("f-guardian").value = "";
  document.getElementById("f-phone").value = "";
  ["name","guardian","phone"].forEach(k => document.getElementById("err-"+k).classList.add("hidden"));
  document.getElementById("formTitle").textContent = "New student admission";
  document.getElementById("formSub").textContent = "Fill in the student's information to add them to the register.";
  document.getElementById("submitBtn").textContent = "\u2713 Add to register";
  document.getElementById("cancelEditBtn").classList.add("hidden");
}

function startEdit(id){
  const s = students.find(x => x.id === id);
  if (!s) return;
  editingId = id;
  document.getElementById("f-name").value = s.name;
  document.getElementById("f-form").value = s.form;
  document.getElementById("f-stream").value = s.stream;
  document.getElementById("f-gender").value = s.gender;
  document.getElementById("f-guardian").value = s.guardian;
  document.getElementById("f-phone").value = s.phone;
  document.getElementById("formTitle").textContent = "Edit student record";
  document.getElementById("formSub").textContent = "Updating " + s.name + "'s details.";
  document.getElementById("submitBtn").textContent = "\u2713 Save changes";
  document.getElementById("cancelEditBtn").classList.remove("hidden");
  switchTab("add");
}

document.getElementById("cancelEditBtn").addEventListener("click", () => switchTab("students"));

document.getElementById("studentForm").addEventListener("submit", function(ev){
  ev.preventDefault();
  const name = document.getElementById("f-name").value.trim();
  const guardian = document.getElementById("f-guardian").value.trim();
  const phone = document.getElementById("f-phone").value.trim();

  let hasError = false;
  document.getElementById("err-name").classList.toggle("hidden", !!name);
  document.getElementById("err-guardian").classList.toggle("hidden", !!guardian);
  document.getElementById("err-phone").classList.toggle("hidden", !!phone);
  if (!name || !guardian || !phone) hasError = true;
  if (hasError) return;

  const draft = {
    name, guardian, phone,
    form: document.getElementById("f-form").value,
    stream: document.getElementById("f-stream").value,
    gender: document.getElementById("f-gender").value,
  };

  if (editingId){
    const idx = students.findIndex(s => s.id === editingId);
    students[idx] = { ...students[idx], ...draft };
    showToast("Updated record for " + name);
  } else {
    students.push({ id: nextId(), ...draft });
    showToast("Added " + name + " to the register");
  }
  switchTab("students");
});

function requestDelete(id){
  const s = students.find(x => x.id === id);
  if (!s) return;
  deleteTargetId = id;
  document.getElementById("deleteModalTitle").textContent = "Remove " + s.name + "?";
  document.getElementById("deleteModal").classList.remove("hidden");
}
document.getElementById("cancelDeleteBtn").addEventListener("click", () => {
  deleteTargetId = null;
  document.getElementById("deleteModal").classList.add("hidden");
});
document.getElementById("confirmDeleteBtn").addEventListener("click", () => {
  const s = students.find(x => x.id === deleteTargetId);
  students = students.filter(x => x.id !== deleteTargetId);
  document.getElementById("deleteModal").classList.add("hidden");
  if (s) showToast("Removed " + s.name + " from the register");
  deleteTargetId = null;
  renderTable();
  renderHome();
});

document.getElementById("searchInput").addEventListener("input", renderTable);
document.getElementById("formFilter").addEventListener("change", renderTable);

function getFiltered(){
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const formFilter = document.getElementById("formFilter").value;
  return students.filter(s => {
    const matchesQuery = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
    const matchesForm = formFilter === "All" || s.form === formFilter;
    return matchesQuery && matchesForm;
  });
}

function renderTable(){
  const filtered = getFiltered();
  const body = document.getElementById("studentsBody");
  const emptyRow = document.getElementById("emptyRow");
  document.getElementById("countLabel").textContent = filtered.length + " of " + students.length + " students";

  body.innerHTML = "";
  emptyRow.classList.toggle("hidden", filtered.length !== 0);

  filtered.forEach(s => {
    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td class="mono">' + s.id + '</td>' +
      '<td style="font-weight:500;">' + s.name + '</td>' +
      '<td>' + s.form + '</td>' +
      '<td>' + s.stream + '</td>' +
      '<td>' + s.gender + '</td>' +
      '<td>' + s.guardian + '</td>' +
      '<td>' + s.phone + '</td>' +
      '<td class="actions-cell">' +
        '<button class="icon-btn edit" aria-label="Edit ' + s.name + '">&#9998;</button>' +
        '<button class="icon-btn delete" aria-label="Delete ' + s.name + '">&#128465;</button>' +
      '</td>';
    tr.querySelector(".edit").addEventListener("click", () => startEdit(s.id));
    tr.querySelector(".delete").addEventListener("click", () => requestDelete(s.id));
    body.appendChild(tr);
  });
}

function renderHome(){
  document.getElementById("statTotal").textContent = students.length;
  document.getElementById("statFemale").textContent = students.filter(s => s.gender === "Female").length;
  document.getElementById("statMale").textContent = students.filter(s => s.gender === "Male").length;

  const row = document.getElementById("byFormRow");
  row.innerHTML = "";
  FORMS.forEach(f => {
    const count = students.filter(s => s.form === f).length;
    const col = document.createElement("div");
    col.className = "byform-col";
    col.innerHTML =
      '<div class="byform-bar" style="height:' + (10 + count*16) + 'px;"></div>' +
      '<div class="byform-label">' + f + '</div>' +
      '<div class="byform-count">' + count + '</div>';
    row.appendChild(col);
  });
}

renderHome();
renderTable();
