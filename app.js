
/*
 * SHARDA UNIVERSITY INTERACTIVE PORTAL
 * Booking + Google Sheets + Corner Confetti
 */

const GOOGLE_SCRIPT_URL =
"https://script.google.com/a/macros/sharda.ac.in/s/AKfycbz8S7C2vlmWKT2INAQw9MvoJnSSkvBBgaLh1YDtv8YiIcFdrtjJxtrf7ql-zpBY7Zcn/exec";

const screens = [...document.querySelectorAll(".screen")];
const form = document.getElementById("registrationForm");
const submitBtn = document.getElementById("submitBtn");
const formError = document.getElementById("formError");
const dateInput = document.getElementById("preferredDate");
const toast = document.getElementById("toast");
const phoneInput = document.getElementById("phone");
const selectedInput = document.getElementById("selectedAssessment");

let selectedAssessment = "";

function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.toggle("active", screen.id === id);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Navigation
document.querySelectorAll("[data-open]").forEach(btn => {
  btn.addEventListener("click", () => {
    if (btn.dataset.open === "campusScreen") {
      window.open(
        "https://www.sharda.ac.in/admissions/vtour/",
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    showScreen(btn.dataset.open);
  });
});

document.querySelectorAll("[data-home]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".confetti-container")?.remove();
    showScreen("homeScreen");
  });
});

document.getElementById("brandHome").addEventListener("click", e => {
  e.preventDefault();
  document.querySelector(".confetti-container")?.remove();
  showScreen("homeScreen");
});

// Assessment selection
const assessmentCards = document.querySelectorAll(".assessment-choice");

function selectAssessment(card) {
  assessmentCards.forEach(item => {
    item.classList.remove("selected");
    item.setAttribute("aria-pressed", "false");
  });

  card.classList.add("selected");
  card.setAttribute("aria-pressed", "true");

  selectedAssessment = card.dataset.assessment;
  selectedInput.value = selectedAssessment;
  formError.textContent = "";
}

assessmentCards.forEach(card => {
  card.addEventListener("click", () => selectAssessment(card));
});

// Date: disable past dates
const today = new Date();

const localToday = new Date(
  today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().slice(0, 10);

dateInput.min = localToday;

// Phone: only 10 digits
phoneInput.addEventListener("input", e => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
});

// Toast
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3200);
}

// =========================================
// CONFETTI FROM BOTTOM LEFT + RIGHT
// Uses Web Animations API
// =========================================

function launchConfetti() {
  document.querySelector(".confetti-container")?.remove();

  const container = document.createElement("div");
  container.className = "confetti-container";

  document.body.appendChild(container);

  const colors = [
    "#17479D",
    "#2D9FC2",
    "#57D7E8",
    "#F5C451",
    "#FFFFFF",
    "#8CB8FF",
    "#A6D7F5"
  ];

  for (let i = 0; i < 140; i++) {
    const particle = document.createElement("span");

    const fromLeft = i % 2 === 0;
    const side = fromLeft ? "left" : "right";

    const size = 5 + Math.random() * 9;
    const drift = 180 + Math.random() * 500;
    const rise = 350 + Math.random() * 430;
    const spin = Math.random() * 1100 - 550;

    particle.className = "confetti-piece";
    particle.style.background =
      colors[Math.floor(Math.random() * colors.length)];

    particle.style.width = size + "px";
    particle.style.height = (size * (1 + Math.random())) + "px";

    if (Math.random() > 0.7) {
      particle.style.borderRadius = "50%";
    }

    // Launch from the actual bottom corners
    if (fromLeft) {
      particle.style.left = (Math.random() * 35) + "px";
    } else {
      particle.style.right = (Math.random() * 35) + "px";
    }

    container.appendChild(particle);

    const horizontal = fromLeft ? drift : -drift;
    const duration = 3500 + Math.random() * 1200;
    const delay = Math.random() * 450;

    particle.animate(
      [
        {
          transform: "translate(0, 0) rotate(0deg)",
          opacity: 0
        },
        {
          transform:
            `translate(${horizontal * 0.5}px, -${rise}px) rotate(${spin}deg)`,
          opacity: 1,
          offset: 0.45
        },
        {
          transform:
            `translate(${horizontal}px, 100px) rotate(${spin * 1.8}deg)`,
          opacity: 0
        }
      ],
      {
        duration,
        delay,
        easing: "ease-out",
        fill: "forwards"
      }
    );
  }

  setTimeout(() => {
    container.remove();
  }, 6500);
}

// =========================================
// BOOKING SUBMISSION
// =========================================

form.addEventListener("submit", async e => {
  e.preventDefault();
  formError.textContent = "";

  if (!selectedAssessment) {
    formError.textContent = "Please select one assessment first.";
    document.querySelector(".assessment-options")
      .scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  if (!form.reportValidity()) return;

  if (document.getElementById("website").value) return;

  if (!/^[6-9]\d{9}$/.test(phoneInput.value)) {
    formError.textContent =
      "Please enter a valid 10-digit Indian mobile number.";
    return;
  }

  if (
    !GOOGLE_SCRIPT_URL.startsWith("https://script.google.com/") ||
    !GOOGLE_SCRIPT_URL.endsWith("/exec")
  ) {
    formError.textContent =
      "The booking system is not connected. Please contact the team.";
    return;
  }

  const payload = {
    coordinator: document.getElementById("coordinator").value.trim(),
    school: "",
    phone: phoneInput.value.trim(),
    students: "",
    preferredDate: dateInput.value,
    notes: "Selected assessment: " + selectedAssessment,
    consent: false,
    assessmentType: selectedAssessment,
    source: "Sharda University Psychometric Assessment Booking"
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "SUBMITTING BOOKING...";

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    form.reset();
    selectedAssessment = "";
    selectedInput.value = "";
    assessmentCards.forEach(card => {
      card.classList.remove("selected");
      card.setAttribute("aria-pressed", "false");
    });

    dateInput.min = localToday;

    showScreen("successScreen");

    // Launch after the confirmation screen becomes visible
    requestAnimationFrame(() => {
      launchConfetti();
    });

  } catch (err) {
    formError.textContent =
      "We couldn't send your booking. Please check the internet and try again.";

    showToast("Booking could not be sent. Please try again.");

  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'CONFIRM BOOKING <span>↗</span>';
  }
});

// =========================================
// KIOSK INACTIVITY
// =========================================

let inactivityTimer;
const INACTIVITY_MS = 60000;

function resetInactivity() {
  clearTimeout(inactivityTimer);

  inactivityTimer = setTimeout(() => {
    if (
      document.activeElement &&
      form.contains(document.activeElement)
    ) {
      return resetInactivity();
    }

    if (document.getElementById("homeScreen").classList.contains("active")) {
      return resetInactivity();
    }

    document.querySelector(".confetti-container")?.remove();
    showScreen("homeScreen");

  }, INACTIVITY_MS);
}

["pointerdown", "pointermove", "keydown", "touchstart"].forEach(evt => {
  document.addEventListener(evt, resetInactivity, { passive: true });
});

resetInactivity();


console.log("Sharda Career 2035 module loaded successfully.");