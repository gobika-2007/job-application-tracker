const storageKey = "applyflow-applications";
const defaultApplications = [
  { id: "sample-1", company: "Northstar Labs", role: "Junior Frontend Developer", status: "Interview", dateApplied: "2026-08-14", notes: "Technical interview on Friday." },
  { id: "sample-2", company: "Cedar & Co.", role: "Web Developer Intern", status: "Applied", dateApplied: "2026-08-18", notes: "Applied through company website." }
];

let applications = JSON.parse(localStorage.getItem(storageKey)) ?? defaultApplications;
let activeFilter = "All";

const elements = {
  dialog: document.querySelector("#applicationDialog"), form: document.querySelector("#applicationForm"), list: document.querySelector("#applicationList"), empty: document.querySelector("#emptyState"), filter: document.querySelector("#statusFilter"), total: document.querySelector("#totalCount"), interview: document.querySelector("#interviewCount"), offer: document.querySelector("#offerCount"), rate: document.querySelector("#responseRate"), description: document.querySelector("#applicationDescription"), theme: document.querySelector("#themeToggle")
};

function saveApplications() { localStorage.setItem(storageKey, JSON.stringify(applications)); }
function escapeHtml(value) { const element = document.createElement("div"); element.textContent = value; return element.innerHTML; }
function displayDate(date) { return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T00:00:00`)); }

function render() {
  const filtered = activeFilter === "All" ? applications : applications.filter(app => app.status === activeFilter);
  elements.list.innerHTML = filtered.map(app => `<tr><td><span class="company-name">${escapeHtml(app.company)}</span></td><td>${escapeHtml(app.role)}</td><td><span class="badge badge-${app.status.toLowerCase()}">${app.status}</span></td><td>${displayDate(app.dateApplied)}</td><td class="notes">${escapeHtml(app.notes || "—")}</td><td><div class="row-actions"><button class="text-button" data-action="edit" data-id="${app.id}">Edit</button><button class="text-button delete" data-action="delete" data-id="${app.id}">Delete</button></div></td></tr>`).join("");
  elements.empty.hidden = filtered.length !== 0;
  const interviews = applications.filter(app => app.status === "Interview").length;
  const offers = applications.filter(app => app.status === "Offer").length;
  elements.total.textContent = applications.length;
  elements.interview.textContent = interviews;
  elements.offer.textContent = offers;
  elements.rate.textContent = applications.length ? `${Math.round(((interviews + offers) / applications.length) * 100)}%` : "0%";
  elements.description.textContent = activeFilter === "All" ? `${applications.length} application${applications.length === 1 ? "" : "s"} tracked` : `Showing ${filtered.length} ${activeFilter.toLowerCase()} application${filtered.length === 1 ? "" : "s"}`;
}

function openForm(application) {
  elements.form.reset();
  document.querySelector("#applicationId").value = application?.id ?? "";
  document.querySelector("#company").value = application?.company ?? "";
  document.querySelector("#role").value = application?.role ?? "";
  document.querySelector("#status").value = application?.status ?? "Applied";
  document.querySelector("#dateApplied").value = application?.dateApplied ?? new Date().toISOString().slice(0, 10);
  document.querySelector("#notes").value = application?.notes ?? "";
  document.querySelector("#formEyebrow").textContent = application ? "EDIT APPLICATION" : "NEW APPLICATION";
  document.querySelector("#formTitle").textContent = application ? "Update application" : "Add an application";
  elements.dialog.showModal();
}

document.querySelector("#openFormButton").addEventListener("click", () => openForm());
document.querySelector("#emptyAddButton").addEventListener("click", () => openForm());
document.querySelector("#closeFormButton").addEventListener("click", () => elements.dialog.close());
document.querySelector("#cancelButton").addEventListener("click", () => elements.dialog.close());
elements.filter.addEventListener("change", event => { activeFilter = event.target.value; render(); });

elements.form.addEventListener("submit", event => {
  event.preventDefault();
  const id = document.querySelector("#applicationId").value;
  const application = { id: id || crypto.randomUUID(), company: document.querySelector("#company").value.trim(), role: document.querySelector("#role").value.trim(), status: document.querySelector("#status").value, dateApplied: document.querySelector("#dateApplied").value, notes: document.querySelector("#notes").value.trim() };
  applications = id ? applications.map(item => item.id === id ? application : item) : [application, ...applications];
  saveApplications(); elements.dialog.close(); render();
});

elements.list.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]"); if (!button) return;
  const application = applications.find(item => item.id === button.dataset.id); if (!application) return;
  if (button.dataset.action === "edit") openForm(application);
  if (button.dataset.action === "delete" && confirm(`Delete ${application.company}?`)) { applications = applications.filter(item => item.id !== application.id); saveApplications(); render(); }
});

const storedTheme = localStorage.getItem("applyflow-theme");
if (storedTheme === "dark") document.body.classList.add("dark");
function updateThemeButton() { const dark = document.body.classList.contains("dark"); elements.theme.textContent = dark ? "☀" : "☾"; elements.theme.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); }
elements.theme.addEventListener("click", () => { document.body.classList.toggle("dark"); localStorage.setItem("applyflow-theme", document.body.classList.contains("dark") ? "dark" : "light"); updateThemeButton(); });
updateThemeButton(); render();
