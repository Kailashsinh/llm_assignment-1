const newVisitorForm = document.querySelector("#newVisitorForm");
const uploadForm = document.querySelector("#uploadForm");
const lookupForm = document.querySelector("#lookupForm");
const newVisitorResult = document.querySelector("#newVisitorResult");
const uploadResult = document.querySelector("#uploadResult");
const historyResult = document.querySelector("#historyResult");

function show(el, message, type = "success") {
  el.className = `result ${type}`;
  el.textContent = message;
}

newVisitorForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.querySelector("#name").value;
  try {
    const res = await fetch("/api/visitors", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({name})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    document.querySelector("#visitorCode").value = data.code;
    document.querySelector("#lookupCode").value = data.code;
    show(newVisitorResult, `Your visitor code is ${data.code}. Save it for your next visit.`);
  } catch (err) {
    show(newVisitorResult, err.message, "error");
  }
});

uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const code = document.querySelector("#visitorCode").value.trim().toUpperCase();
  const files = document.querySelector("#photos").files;
  const consent = document.querySelector("#consent").checked;

  if (!consent) return show(uploadResult, "Consent is required before displaying photos publicly.", "error");
  if (!files.length) return show(uploadResult, "Choose at least one photo.", "error");

  const form = new FormData();
  [...files].forEach(file => form.append("photos", file));

  try {
    show(uploadResult, "Uploading and validating photos…");
    const res = await fetch(`/api/visitors/${encodeURIComponent(code)}/photos`, {
      method: "POST",
      body: form
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    show(uploadResult, `${data.uploaded} new photo(s) uploaded. The slideshow is queued (position ${data.queueLength}).`);
    document.querySelector("#photos").value = "";
  } catch (err) {
    show(uploadResult, err.message, "error");
  }
});

lookupForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const code = document.querySelector("#lookupCode").value.trim().toUpperCase();
  historyResult.textContent = "Loading…";
  try {
    const res = await fetch(`/api/visitors/${encodeURIComponent(code)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    historyResult.innerHTML = `<strong>${escapeHtml(data.name)}</strong> · ${data.photoCount} stored photo(s) · code <code>${data.code}</code>`;
  } catch (err) {
    historyResult.textContent = err.message;
  }
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[c]));
}
