/*
 * Sharda University School Connect Portal
 * Add your deployed Google Apps Script Web App URL below.
 */
const GOOGLE_SCRIPT_URL = "https://script.google.com/a/macros/sharda.ac.in/s/AKfycbz8S7C2vlmWKT2INAQw9MvoJnSSkvBBgaLh1YDtv8YiIcFdrtjJxtrf7ql-zpBY7Zcn/exec";

const screens = [...document.querySelectorAll(".screen")];
const form = document.getElementById("registrationForm");
const submitBtn = document.getElementById("submitBtn");
const formError = document.getElementById("formError");
const dateInput = document.getElementById("preferredDate");
const toast = document.getElementById("toast");

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle("active", screen.id === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-open]").forEach(btn => btn.addEventListener("click", () => {
  if (btn.dataset.open === "campusScreen") {
    window.open("https://www.sharda.ac.in/admissions/vtour/", "_blank", "noopener,noreferrer");
    return;
  }
  showScreen(btn.dataset.open);
}));
document.querySelectorAll("[data-home]").forEach(btn => btn.addEventListener("click", () => showScreen("homeScreen")));
document.getElementById("brandHome").addEventListener("click", e => { e.preventDefault(); showScreen("homeScreen"); });

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
dateInput.min = localToday;

document.getElementById("phone").addEventListener("input", e => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0,10);
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}

// =========================================
// CONFETTI FROM BOTTOM LEFT AND RIGHT
// =========================================

function launchConfetti() {
  // Remove any previous animation
  document.querySelector(".confetti-container")?.remove();

  const container = document.createElement("div");
  container.className = "confetti-container";

  const colors = [
    "#17479D",
    "#2D9FC2",
    "#57D7E8",
    "#F5C451",
    "#FFFFFF",
    "#8CB8FF"
  ];

  // Create particles from both bottom corners
  for (let i = 0; i < 100; i++) {
    const particle = document.createElement("span");

    const fromLeft = i % 2 === 0;
    const side = fromLeft ? "left" : "right";

    const distance = 140 + Math.random() * 380;
    const rise = -(300 + Math.random() * 380);
    const spin = (Math.random() * 900 - 450) + "deg";

    const size = 5 + Math.random() * 8;
    const delay = Math.random() * 0.65;

    particle.className = "confetti-piece " + side;

    const shape = Math.random();
    if (shape < 0.3) particle.classList.add("circle");
    if (shape > 0.8) particle.classList.add("streamer");

    particle.style.setProperty("--size", size + "px");
    particle.style.setProperty("--confetti-color",
      colors[Math.floor(Math.random() * colors.length)]
    );

    particle.style.setProperty(
      "--dx",
      (fromLeft ? distance : -distance) + "px"
    );

    particle.style.setProperty("--rise", rise + "px");
    particle.style.setProperty("--spin", spin);
    particle.style.setProperty("--delay", delay + "s");

    container.appendChild(particle);
  }

  document.body.appendChild(container);

  // Clean up after animation
  setTimeout(() => {
    container.remove();
  }, 6000);
}


form.addEventListener("submit", async e => {
  e.preventDefault();
  formError.textContent = "";

  if (!form.reportValidity()) return;
  if (document.getElementById("website").value) return;
  if (!/^[6-9]\d{9}$/.test(document.getElementById("phone").value)) {
    formError.textContent = "Please enter a valid 10-digit Indian mobile number.";
    return;
  }
  if (
  !GOOGLE_SCRIPT_URL.startsWith("https://script.google.com/") ||
  !GOOGLE_SCRIPT_URL.endsWith("/exec")
) {
  formError.textContent = "The registration system is not connected yet. Please contact the event team.";
  return;
}

  const payload = {
    coordinator: document.getElementById("coordinator").value.trim(),
    school: document.getElementById("school").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    students: document.getElementById("students").value,
    preferredDate: dateInput.value,
    notes: document.getElementById("notes").value.trim(),
    consent: document.getElementById("consent").checked,
    source: "School Coordinators & Counsellors Meet 2026"
  };

  submitBtn.disabled = true;
  submitBtn.innerHTML = "SUBMITTING REQUEST <span>…</span>";
  try {
    // Apps Script accepts a simple text/plain POST from the GitHub Pages origin.
    // no-cors mode intentionally hides the response; the Apps Script writes to Sheets.
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    form.reset();
dateInput.min = localToday;

showScreen("successScreen");
launchConfetti();
  } catch (err) {
    formError.textContent = "We couldn't send your request. Please check the internet connection and try again.";
    showToast("Submission could not be sent. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'SUBMIT SCHOOL INTEREST <span>↗</span>';
  }
});

// Kiosk behaviour: return to home after inactivity, but never interrupt a form in progress.
let inactivityTimer;
const INACTIVITY_MS = 60000;
function resetInactivity() {
  clearTimeout(inactivityTimer);
  inactivityTimer = setTimeout(() => {
    if (document.activeElement && form.contains(document.activeElement)) return resetInactivity();
    if (document.getElementById("homeScreen").classList.contains("active")) return resetInactivity();
    showScreen("homeScreen");
  }, INACTIVITY_MS);
}
["pointerdown","pointermove","keydown","touchstart"].forEach(evt => document.addEventListener(evt, resetInactivity, { passive: true }));
resetInactivity();
