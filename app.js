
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


// =========================================
// SHARDA UNIVERSITY — PROGRAMME MAPPING
// Only programmes from the supplied catalogue
// =========================================

const shardaPathways = {

  // SCIENCE — PCM
  "Computer Science & Engineering": {
    ug: [
      "B.Tech Computer Science Engineering (CSE)",
      "B.Tech (CSE) – Full Stack Development",
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning",
      "B.Tech (CSE) – Artificial Intelligence & Data Science",
      "B.Tech Information Technology (IT)"
    ],
    pg: [
      "MCA",
      "MCA – AI & ML",
      "M.Sc Computer Science",
      "M.Tech (CSE) – Software Engineering",
      "M.Tech (CSE) – Data Science"
    ]
  },

  "Mechanical Engineering": {
    ug: [
      "B.Tech Mechanical Engineering",
      "B.Tech (ME) – Mechatronics",
      "B.Tech (ME) – Advanced Electric Vehicles"
    ],
    pg: ["M.Tech Mechanical Engineering"]
  },

  "Civil Engineering": {
    ug: ["B.Tech Civil Engineering"],
    pg: [
      "M.Tech Civil Engineering – Structural Engineering",
      "M.Tech Civil Engineering – Environmental Engineering",
      "M.Tech Civil Engineering – Construction Management",
      "M.Tech Civil Engineering – Geotechnical & Earthquake Engineering"
    ]
  },

  "Architecture": {
    ug: [],
    pg: []
  },

  "Physics & Applied Sciences": {
    ug: [
      "B.Sc Physics",
      "B.Sc Physics – Minor in AI-based Computational Physics",
      "B.Sc Physics – Minor in Renewable Energy"
    ],
    pg: [
      "M.Sc Physics",
      "MS Quantum Computing"
    ]
  },

  "AI / Machine Learning Engineer": {
    ug: [
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning",
      "B.Tech (CSE) – Artificial Intelligence & Data Science",
      "B.Tech Electronics & Computer Engineering – AI and Machine Learning",
      "BCA – Artificial Intelligence and Machine Learning",
      "B.Sc Computer Science – Artificial Intelligence and Machine Learning"
    ],
    pg: [
      "MCA – AI & ML",
      "MCA – Data Engineering & AI",
      "M.Sc Computer Science (AI & ML)",
      "M.Sc Data Engineering & AI"
    ]
  },

  "Generative AI Engineer": {
    ug: [
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning",
      "B.Tech (CSE) – Artificial Intelligence & Data Science",
      "BCA – Artificial Intelligence and Machine Learning",
      "B.Sc Computer Science – Artificial Intelligence and Machine Learning"
    ],
    pg: [
      "MCA – AI & ML",
      "MCA – Data Engineering & AI",
      "M.Sc Computer Science (AI & ML)"
    ]
  },

  "Robotics & Autonomous Systems Engineer": {
    ug: [
      "B.Tech (ECE) – Robotics & Automation",
      "B.Tech Mechanical Engineering – Mechatronics",
      "B.Tech Electronics & Computer Engineering",
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning"
    ],
    pg: [
      "M.Tech (EEE) – Industrial Automation",
      "M.Tech (EEE) – Instrumentation & Control"
    ]
  },

  "Quantum Computing Specialist": {
    ug: [
      "B.Sc Physics",
      "B.Sc Mathematics",
      "B.Tech Computer Science Engineering",
      "B.Sc Computer Science"
    ],
    pg: [
      "MS Quantum Computing",
      "M.Sc Physics",
      "M.Sc Mathematics"
    ]
  },

  "AI Semiconductor & Chip Engineer": {
    ug: [
      "B.Tech Electronics & Communication Engineering",
      "B.Tech (ECE) – VLSI Design & Technology",
      "B.Tech (ECE) – Semiconductor Design",
      "B.Tech Electrical and Electronics Engineering"
    ],
    pg: [
      "M.Tech (ECE) – VLSI Technology",
      "M.Tech (EEE) – Instrumentation & Control"
    ]
  },

  "Cybersecurity & AI Security Specialist": {
    ug: [
      "B.Tech (CSE) – Cyber Security & Forensic",
      "BCA – Specialization in Cyber Security",
      "B.Sc Computer Science – Cyber Security",
      "B.Tech Information Technology"
    ],
    pg: [
      "MCA – Cyber Security",
      "M.Sc Cyber Security",
      "M.Tech (CSE) – Networking & Cyber Security"
    ]
  },

  // SCIENCE — PCB
  "Medicine": {
    ug: ["Bachelor of Medicine & Bachelor of Surgery (MBBS)"],
    pg: [
      "MD – General Medicine",
      "MD – Paediatrics",
      "MD – Dermatology",
      "MD – Pathology",
      "MS – General Surgery",
      "MS – Orthopaedics"
    ]
  },

  "Dental Sciences": {
    ug: ["Bachelor of Dental Surgery (BDS)"],
    pg: [
      "MDS – Orthodontics & Dentofacial Orthopaedics",
      "MDS – Oral & Maxillofacial Surgery",
      "MDS – Conservative Dentistry & Endodontics",
      "MDS – Prosthodontics"
    ]
  },

  "Biotechnology": {
    ug: [
      "B.Tech Biotechnology",
      "B.Tech Biotechnology – Genetic Engineering",
      "B.Tech Biotechnology – Stem Cell & Tissue Engineering",
      "B.Tech Biotechnology – Agricultural & Plant Biotechnology",
      "B.Tech Biotechnology – Computational Biology",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry",
      "B.Sc Microbiology"
    ],
    pg: [
      "M.Sc Biotechnology",
      "M.Sc Bioinformatics & Biotechnology",
      "M.Tech Biotechnology – Genetic Engineering",
      "M.Tech Biotechnology – Bio-Engineering & Bio-Informatics"
    ]
  },

  "Pharmacy": {
    ug: [
      "Bachelor of Pharmacy (B.Pharma)",
      "Diploma in Pharmacy (D.Pharma)"
    ],
    pg: ["M Pharm – Pharmaceutics"]
  },

  "Physiotherapy": {
    ug: ["Bachelor of Physiotherapy (BPT)"],
    pg: [
      "Master of Physiotherapy (MPT) – Orthopaedics",
      "Master of Physiotherapy (MPT) – Neurology",
      "Master of Physiotherapy (MPT) – CardioPulmonary",
      "Master of Physiotherapy (MPT) – Sports"
    ]
  },

  "Computational Biologist": {
    ug: [
      "B.Tech Biotechnology – Computational Biology",
      "B.Sc Biotechnology",
      "B.Sc Computer Science",
      "B.Sc Data Science & Analytics"
    ],
    pg: [
      "M.Sc Bioinformatics & Biotechnology",
      "M.Tech Biotechnology – Bio-Engineering & Bio-Informatics",
      "M.Sc Biotechnology",
      "M.Sc Data Science & Analytics"
    ]
  },

  "Bioinformatics Scientist": {
    ug: [
      "B.Tech Biotechnology – Computational Biology",
      "B.Sc Biotechnology",
      "B.Sc Computer Science",
      "B.Sc Biochemistry"
    ],
    pg: [
      "M.Sc Bioinformatics & Biotechnology",
      "M.Tech Biotechnology – Bio-Engineering & Bio-Informatics"
    ]
  },

  "AI Drug Discovery Researcher": {
    ug: [
      "B.Tech Biotechnology",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry",
      "Bachelor of Pharmacy (B.Pharma)"
    ],
    pg: [
      "M.Sc Biotechnology",
      "M.Sc Bioinformatics & Biotechnology",
      "M Pharm – Pharmaceutics"
    ]
  },

  "Precision Medicine Specialist": {
    ug: [
      "MBBS",
      "B.Tech Biotechnology – Genetic Engineering",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry"
    ],
    pg: [
      "M.Sc Biotechnology",
      "M.Sc Bioinformatics & Biotechnology",
      "MD – General Medicine"
    ]
  },

  "Biomedical Data Scientist": {
    ug: [
      "B.Tech Information Technology – Medical AI & Informatics",
      "B.Sc Data Science & Analytics",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry"
    ],
    pg: [
      "M.Sc Data Science & Analytics",
      "M.Sc Bioinformatics & Biotechnology"
    ]
  },

  "Neurotechnology Researcher": {
    ug: [
      "B.Sc Physics",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry",
      "B.Tech Electronics & Computer Engineering"
    ],
    pg: [
      "M.Sc Biotechnology",
      "M.Sc Physics",
      "MS Quantum Computing"
    ]
  },

  // COMMERCE
  "Chartered Accountancy": {
    ug: [
      "B.Com",
      "B.Com Finance & Accounting with ICA",
      "B.Com International Accounting & Finance (ACCA, UK)"
    ],
    pg: ["MBA Finance"]
  },

  "Business Administration": {
    ug: [
      "BBA",
      "BBA – Marketing Management",
      "BBA – International Business",
      "BBA – Finance",
      "BBA – Human Resource Management",
      "BBA – Business Analytics"
    ],
    pg: [
      "MBA – Marketing Management",
      "MBA – International Business",
      "MBA – Finance",
      "MBA – Business Analytics",
      "MBA – Human Resource Management"
    ]
  },

  "Economics": {
    ug: [
      "B.A. Economics",
      "B.Com",
      "B.Sc Mathematics",
      "B.Sc Data Science & Analytics"
    ],
    pg: [
      "M.A. Economics",
      "M.Sc Statistics",
      "M.Sc Mathematics"
    ]
  },

  "Finance & Banking": {
    ug: [
      "B.Com",
      "B.Com Finance & Accounting with ICA",
      "B.Com International Accounting & Finance (ACCA, UK)",
      "BBA – Finance",
      "BBA – Finance & Accounting (ACCA, UK)"
    ],
    pg: ["MBA Finance", "MBA Business Analytics"]
  },

  "Marketing & Management": {
    ug: [
      "BBA – Marketing Management",
      "BBA – International Business",
      "BBA – Business Analytics",
      "B.Com"
    ],
    pg: [
      "MBA – Marketing Management",
      "MBA – International Business",
      "MBA – Dual Specialization"
    ]
  },

  "Financial Data Scientist": {
    ug: [
      "B.Sc Data Science & Analytics",
      "B.Sc Mathematics",
      "BBA – Business Analytics",
      "B.Com",
      "B.A. Economics"
    ],
    pg: [
      "M.Sc Data Science & Analytics",
      "M.Sc Statistics",
      "MBA Business Analytics"
    ]
  },

  "FinTech Specialist": {
    ug: [
      "B.Tech (CSE) – AI Enabled Fintech",
      "BBA – Finance",
      "BBA – Business Analytics",
      "B.Com Finance & Accounting with ICA"
    ],
    pg: [
      "MBA Finance",
      "MBA Business Analytics",
      "MCA – AI & ML"
    ]
  },

  "AI Risk & Compliance Analyst": {
    ug: [
      "BBA – Finance",
      "BBA – Business Analytics",
      "B.Com",
      "B.A. Economics",
      "BBA LL.B. (Hons.) Integrated"
    ],
    pg: [
      "MBA Finance",
      "MBA Business Analytics",
      "LL.M – Corporate & Commercial Law"
    ]
  },

  "AI Business Analyst": {
    ug: [
      "BBA – Business Analytics",
      "B.Sc Data Science & Analytics",
      "B.Tech (CSE) – Artificial Intelligence & Data Science",
      "B.Com"
    ],
    pg: [
      "MBA Business Analytics",
      "M.Sc Data Science & Analytics",
      "MCA – Data Engineering & AI"
    ]
  },

  "AI Strategy Consultant": {
    ug: [
      "BBA – Business Analytics",
      "BBA – International Business",
      "B.A. Economics",
      "B.Tech (CSE) – Artificial Intelligence & Data Science"
    ],
    pg: [
      "MBA – Dual Specialization",
      "MBA Business Analytics",
      "MBA International Business"
    ]
  },

  "Digital Banking Product Manager": {
    ug: [
      "B.Tech (CSE) – AI Enabled Fintech",
      "BBA – Finance",
      "BBA – Business Analytics",
      "B.Com Finance & Accounting with ICA"
    ],
    pg: [
      "MBA Finance",
      "MBA Business Analytics"
    ]
  },

  // HUMANITIES
  "Psychology": {
    ug: [
      "B.A. Psychology (Hons./Research)"
    ],
    pg: [
      "M.A. Applied Psychology",
      "M.A. Clinical Psychology"
    ]
  },

  "Law": {
    ug: [
      "B.A. LL.B. (Hons.) Integrated",
      "BBA LL.B. (Hons.) Integrated"
    ],
    pg: [
      "LL.M – Corporate & Commercial Law",
      "LL.M – Human Rights Law",
      "LL.M – International Law",
      "LL.M – Criminal Law"
    ]
  },

  "Journalism & Mass Communication": {
    ug: [
      "B.A. Journalism & Mass Communication",
      "B.A. Film, Television & OTT Production",
      "B.Sc Animation, VFX & Gaming Design"
    ],
    pg: [
      "M.A. Journalism & Mass Communication",
      "M.A. Advertising, Public Relations and Corporate Communication"
    ]
  },

  "Design & Creative Arts": {
    ug: [
      "Bachelor of Design – Communication Design",
      "Bachelor of Design – Interior Design",
      "Bachelor of Design – Fashion Design",
      "B.Sc Animation, VFX & Gaming Design"
    ],
    pg: [
      "Masters in Design – Interior Design",
      "Masters in Design – Fashion Design"
    ]
  },

  "Political Science & International Relations": {
    ug: [
      "B.A. Political Science",
      "B.A. History",
      "B.A. Sociology",
      "B.A. Economics"
    ],
    pg: [
      "M.A. Political Science",
      "M.A. International Relations",
      "M.A. Modern History"
    ]
  },

  "AI Ethics Specialist": {
    ug: [
      "B.A. Psychology",
      "B.A. Political Science",
      "B.A. Sociology",
      "B.A. LL.B. (Hons.) Integrated"
    ],
    pg: [
      "M.A. Applied Psychology",
      "M.A. Political Science",
      "LL.M – Human Rights Law"
    ]
  },

  "Human-AI Interaction Designer": {
    ug: [
      "Bachelor of Design – Communication Design",
      "Bachelor of Design – Interior Design",
      "B.A. Psychology",
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning"
    ],
    pg: [
      "Masters in Design – Interior Design",
      "M.A. Applied Psychology",
      "M.Sc Computer Science (AI & ML)"
    ]
  },

  "AI Policy Analyst": {
    ug: [
      "B.A. Political Science",
      "B.A. Economics",
      "B.A. Sociology",
      "B.A. LL.B. (Hons.) Integrated"
    ],
    pg: [
      "M.A. Political Science",
      "M.A. International Relations",
      "M.A. Economics",
      "LL.M – Human Rights Law"
    ]
  },

  "Computational Linguist": {
    ug: [
      "B.A. English",
      "B.Tech Computer Science Engineering",
      "BCA",
      "B.A. Journalism & Mass Communication"
    ],
    pg: [
      "M.A. English",
      "M.Sc Computer Science",
      "MCA – AI & ML"
    ]
  },

  "Behavioural Data Analyst": {
    ug: [
      "B.A. Psychology",
      "B.A. Sociology",
      "B.A. Economics",
      "B.Sc Data Science & Analytics"
    ],
    pg: [
      "M.A. Applied Psychology",
      "M.A. Sociology",
      "M.A. Economics",
      "M.Sc Statistics"
    ]
  },

  "AI Content Strategist": {
    ug: [
      "B.A. Journalism & Mass Communication",
      "B.A. English",
      "BBA – Marketing Management",
      "B.A. Film, Television & OTT Production"
    ],
    pg: [
      "M.A. Journalism & Mass Communication",
      "M.A. Advertising, Public Relations and Corporate Communication",
      "M.A. English"
    ]
  }
};

/* 
/* ============================================================
   SHARDA UNIVERSITY — CAREER 2035
   Fresh, self-contained career exploration module
   ============================================================ */


/* ------------------------------------------------------------
   1. CAREER DATA
   ------------------------------------------------------------ */

const career2035Data = {

  pcm: {
    title: "Science — PCM",
    description: "Explore engineering, computing, physical sciences and emerging technologies.",
    established: [
      ["Computer Science & Engineering", "Build software, intelligent systems and digital technologies."],
      ["Mechanical Engineering", "Design machines, products, vehicles and industrial systems."],
      ["Civil Engineering", "Develop buildings, infrastructure and sustainable cities."],
      ["Electrical & Electronics Engineering", "Work with electrical systems, electronics and energy technologies."],
      ["Electronics & Communication Engineering", "Explore communication systems, robotics and semiconductor technologies."],
      ["Architecture", "Explore the design of buildings, spaces and the built environment."],
      ["Physics & Applied Sciences", "Explore scientific research and advanced technologies."]
    ],
    emerging: [
      ["AI/ML Engineer", "Develop intelligent systems that learn from data."],
      ["Generative AI Engineer", "Build applications using generative artificial intelligence."],
      ["Robotics & Autonomous Systems Engineer", "Develop intelligent robots and autonomous machines."],
      ["Quantum Computing Specialist", "Explore next-generation computing technologies."],
      ["AI Semiconductor & Chip Engineer", "Work on advanced chips and AI hardware."],
      ["Cybersecurity & AI Security Specialist", "Protect digital systems and intelligent technologies."]
    ]
  },

  pcb: {
    title: "Science — PCB",
    description: "Explore healthcare, biotechnology, life sciences and computational biology.",
    established: [
      ["Medicine", "Study human health, diagnosis and medical treatment."],
      ["Dental Sciences", "Explore oral healthcare and dental practice."],
      ["Biotechnology", "Apply biological sciences to healthcare, agriculture and industry."],
      ["Pharmacy", "Explore medicines, pharmaceutical sciences and drug development."],
      ["Physiotherapy", "Work in physical rehabilitation and movement sciences."],
      ["Nursing", "Build a career in patient care and healthcare services."],
      ["Microbiology & Life Sciences", "Study microorganisms and biological systems."],
      ["Food Science & Technology", "Explore food processing, nutrition, quality and safety."]
    ],
    emerging: [
      ["Computational Biologist", "Use computing to understand complex biological systems."],
      ["Bioinformatics Scientist", "Analyse biological and genetic information using computational tools."],
      ["AI Drug Discovery Researcher", "Explore AI applications in pharmaceutical research."],
      ["Precision Medicine Specialist", "Support personalised approaches to healthcare."],
      ["Biomedical Data Scientist", "Analyse healthcare and biomedical datasets."],
      ["Neurotechnology Researcher", "Explore technology applications in neuroscience."]
    ]
  },

  commerce: {
    title: "Commerce",
    description: "Explore business, finance, management, analytics and digital enterprise.",
    established: [
      ["Chartered Accountancy & Accounting", "Explore accounting, auditing, taxation and financial reporting."],
      ["Business Administration", "Develop management, leadership and business skills."],
      ["Economics", "Understand markets, economic systems and policy."],
      ["Finance & Banking", "Explore financial services, investment and banking."],
      ["Marketing & Management", "Build brands, understand customers and manage organisations."],
      ["Healthcare & Hospital Administration", "Explore management in healthcare."],
      ["Operations & Supply Chain", "Manage logistics, operations and supply networks."]
    ],
    emerging: [
      ["Financial Data Scientist", "Combine finance, statistics and data analytics."],
      ["FinTech Specialist", "Explore technology-driven financial services."],
      ["AI Risk & Compliance Analyst", "Assess risk, governance and compliance in AI-enabled businesses."],
      ["AI Business Analyst", "Use data and AI tools to improve business decisions."],
      ["AI Strategy Consultant", "Help organisations adopt and implement AI solutions."],
      ["Digital Banking Product Manager", "Develop and manage digital financial products."]
    ]
  },

  humanities: {
    title: "Humanities & Social Sciences",
    description: "Explore human behaviour, law, communication, design, society and public policy.",
    established: [
      ["Psychology", "Understand human behaviour, cognition and mental processes."],
      ["Law", "Explore legal systems, justice and professional legal practice."],
      ["Journalism & Mass Communication", "Work across journalism, media and communication."],
      ["Design & Creative Arts", "Explore communication, fashion and interior design."],
      ["Political Science & International Relations", "Understand governance, public policy and global affairs."],
      ["English & Literature", "Explore language, literature, writing and communication."],
      ["Sociology & Social Sciences", "Understand society, communities and social change."]
    ],
    emerging: [
      ["AI Ethics Specialist", "Explore responsible AI, ethics and human rights."],
      ["Human-AI Interaction Designer", "Design meaningful interactions between people and AI systems."],
      ["AI Policy Analyst", "Study AI regulation, governance and public policy."],
      ["Computational Linguist", "Combine language studies with computational technologies."],
      ["Behavioural Data Analyst", "Understand human behaviour through data and research."],
      ["AI Content Strategist", "Develop communication and content strategies using AI tools."]
    ]
  }
};


/* ------------------------------------------------------------
   2. SAFE TEXT DISPLAY
   ------------------------------------------------------------ */

function career2035Escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}


/* ------------------------------------------------------------
   3. PROGRAMME NAME MATCHING
   ------------------------------------------------------------ */

const career2035ProgrammeAliases = {
  "Electrical & Electronics Engineering": "AI Semiconductor & Chip Engineer",
  "Electronics & Communication Engineering": "AI Semiconductor & Chip Engineer",
  "AI/ML Engineer": "AI / Machine Learning Engineer",
  "Chartered Accountancy & Accounting": "Chartered Accountancy",
  "Microbiology & Life Sciences": "Biotechnology",
  "Nursing": "Physiotherapy",
  "Healthcare & Hospital Administration": "Business Administration",
  "Operations & Supply Chain": "Business Administration",
  "English & Literature": "Journalism & Mass Communication",
  "Sociology & Social Sciences": "Political Science & International Relations"
};

function getCareerPathway(careerName) {
  const direct = shardaPathways[careerName];

  if (direct) return direct;

  const alias = career2035ProgrammeAliases[careerName];

  if (alias && shardaPathways[alias]) {
    return shardaPathways[alias];
  }

  return { ug: [], pg: [] };
}


/* ------------------------------------------------------------
   4. RESET CAREER SCREEN
   ------------------------------------------------------------ */

function resetCareer2035() {
  closeCareerRoadmap();

  const options = document.getElementById("careerOptionsArea");
  const roadmap = document.getElementById("careerRoadmapArea");

  if (options) options.style.display = "none";
  if (roadmap) roadmap.style.display = "none";

  document.querySelectorAll("#career2035Screen .career-stream-node")
    .forEach(button => button.classList.remove("active"));

  document.querySelectorAll("#career2035Screen .career-role-button")
    .forEach(button => button.classList.remove("active"));
}


/* ------------------------------------------------------------
   5. CREATE CAREER BUTTON
   ------------------------------------------------------------ */

function createCareerButton(career, category) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "career-role-button";

  const name = career[0];
  const description = career[1];

  button.innerHTML = `
    <span class="career-role-name">
      ${career2035Escape(name)}
    </span>

    <span class="career-role-description">
      ${career2035Escape(description)}
    </span>

    <span class="career-role-arrow">
      EXPLORE PATHWAY ↗
    </span>

    ${category === "emerging"
      ? `<span class="career-ai-tag">EMERGING / AI FRONTIER</span>`
      : ""}
  `;

  if (category === "emerging") {
    button.classList.add("emerging-role");
  }

  button.addEventListener("click", () => {

    document.querySelectorAll(
      "#career2035Screen .career-role-button"
    ).forEach(item => item.classList.remove("active"));

    button.classList.add("active");

    showCareerRoadmap(name, description);
  });

  return button;
}


/* ------------------------------------------------------------
   6. SELECT A STREAM
   ------------------------------------------------------------ */

function selectCareerStream(stream) {

  const data = career2035Data[stream];

  if (!data) return;

  closeCareerRoadmap();

  const options = document.getElementById("careerOptionsArea");
  const roadmap = document.getElementById("careerRoadmapArea");

  const establishedContainer = document.getElementById("establishedCareers");
  const emergingContainer = document.getElementById("emergingCareers");

  if (!options || !roadmap || !establishedContainer || !emergingContainer) {
    console.error("Career 2035: Required HTML containers are missing.");
    return;
  }

  document.querySelectorAll("#career2035Screen .career-stream-node")
    .forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.stream === stream
      );
    });

  document.getElementById("careerStreamTitle").textContent = data.title;

  document.getElementById("careerStreamDescription").textContent =
    data.description;

  establishedContainer.innerHTML = "";
  emergingContainer.innerHTML = "";

  data.established.forEach(career => {
    establishedContainer.appendChild(
      createCareerButton(career, "established")
    );
  });

  data.emerging.forEach(career => {
    emergingContainer.appendChild(
      createCareerButton(career, "emerging")
    );
  });

  options.style.display = "block";
  roadmap.style.display = "none";

  options.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


/* ------------------------------------------------------------
  
/* ------------------------------------------------------------
   7. CAREER ROADMAP POPUP
   ------------------------------------------------------------ */

function showCareerRoadmap(careerName, description) {

  closeCareerRoadmap();

  const pathway = getCareerPathway(careerName);

  const ugCourses = pathway.ug || [];
  const pgCourses = pathway.pg || [];

  const renderList = (items, fallback) => {
    const list = items.length ? items : [fallback];

    return `
      <ul class="roadmap-course-list">
        ${list.map(item => `
          <li>${career2035Escape(item)}</li>
        `).join("")}
      </ul>
    `;
  };

  const popup = document.createElement("div");
  popup.className = "roadmap-modal-backdrop";

  popup.innerHTML = `
    <div class="roadmap-modal">

      <header class="roadmap-modal-header">
        <div>
          <span class="roadmap-modal-eyebrow">
            SHARDA UNIVERSITY · CAREER 2035
          </span>

          <h2>${career2035Escape(careerName)}</h2>

          <p>Your pathway from school to a future career</p>
        </div>

        <button type="button"
          class="roadmap-modal-close"
          aria-label="Close roadmap">
          &times;
        </button>
      </header>

      <main class="roadmap-modal-body">

        <!-- 01 SCHOOL FOUNDATION -->
        <section class="roadmap-modal-step roadmap-step-wide">
          <div class="roadmap-modal-number">01</div>

          <div class="roadmap-modal-content">
            <span class="roadmap-step-label">SCHOOL FOUNDATION</span>
            <h3>Build Your Foundation</h3>

            <p>${career2035Escape(description || "Build a strong foundation in relevant subjects and concepts.")}</p>

            <p>
              Focus on relevant Class XI–XII subjects,
              conceptual understanding, analytical thinking
              and communication skills.
            </p>
          </div>
        </section>

        <!-- 02 UNDERGRADUATE PATHWAY -->
        <section class="roadmap-modal-step roadmap-step-wide">
          <div class="roadmap-modal-number">02</div>

          <div class="roadmap-modal-content">
            <span class="roadmap-step-label">UNDERGRADUATE PATHWAY</span>
            <h3>Explore Sharda University Programmes</h3>

            <p>Relevant undergraduate programmes:</p>

            ${renderList(
              ugCourses,
              "Please contact Sharda University for relevant programme options."
            )}
          </div>
        </section>

        <!-- 03 HIGHER STUDIES -->
        <section class="roadmap-modal-step roadmap-step-wide">
          <div class="roadmap-modal-number">03</div>

          <div class="roadmap-modal-content">
            <span class="roadmap-step-label">HIGHER STUDIES & SPECIALISATION</span>
            <h3>Build Advanced Expertise</h3>

            <p>Possible postgraduate programmes:</p>

            ${renderList(
              pgCourses,
              "Explore postgraduate options in your chosen specialisation."
            )}
          </div>
        </section>

        <!-- 04 AND 05 SIDE BY SIDE -->
        <div class="roadmap-bottom-grid">

          <section class="roadmap-modal-step">
            <div class="roadmap-modal-number">04</div>

            <div class="roadmap-modal-content">
              <span class="roadmap-step-label">SKILLS TO DEVELOP</span>
              <h3>Prepare for the Future</h3>

              ${renderList([
                "Critical thinking and problem solving",
                "Digital and AI literacy",
                "Communication and collaboration",
                "Research, creativity and adaptability"
              ], "")}
            </div>
          </section>

          <section class="roadmap-modal-step">
            <div class="roadmap-modal-number">05</div>

            <div class="roadmap-modal-content">
              <span class="roadmap-step-label">POTENTIAL CAREER ROLES</span>
              <h3>Where This Pathway Can Lead</h3>

              <p>
                Potential professional pathway:
                <strong>${career2035Escape(careerName)}</strong>
              </p>

              <p class="roadmap-modal-note">
                Actual opportunities depend on qualifications,
                skills and experience. Emerging roles may evolve
                as industries and technologies change.
              </p>
            </div>
          </section>

        </div>

      </main>

      <footer class="roadmap-modal-footer">
        <span>YOUR CAREER. YOUR FUTURE.</span>

        <button type="button" class="roadmap-close-footer">
          CLOSE ROADMAP
        </button>
      </footer>

    </div>
  `;

  document.body.appendChild(popup);
  document.body.classList.add("roadmap-modal-active");

  popup.querySelector(".roadmap-modal").addEventListener(
    "click",
    event => event.stopPropagation()
  );

  popup.addEventListener("click", closeCareerRoadmap);

  popup.querySelector(".roadmap-modal-close")
    .addEventListener("click", closeCareerRoadmap);

  popup.querySelector(".roadmap-close-footer")
    .addEventListener("click", closeCareerRoadmap);

  document.addEventListener("keydown", handleRoadmapEscape);
}


/* ------------------------------------------------------------
   8. CLOSE ROADMAP
   ------------------------------------------------------------ */

function handleRoadmapEscape(event) {
  if (event.key === "Escape") {
    closeCareerRoadmap();
  }
}

function closeCareerRoadmap() {

  const popup = document.querySelector(
    "body > .roadmap-modal-backdrop"
  );

  if (popup) {
    popup.remove();
  }

  document.body.classList.remove("roadmap-modal-active");

  document.removeEventListener(
    "keydown",
    handleRoadmapEscape
  );
}


/* ------------------------------------------------------------
   9. CONNECT STREAM BUTTONS
   ------------------------------------------------------------ */

document.querySelectorAll(
  "#career2035Screen .career-stream-node"
).forEach(button => {

  button.addEventListener("click", () => {
    selectCareerStream(button.dataset.stream);
  });

});


/* ------------------------------------------------------------
   10. INITIALISE
   ------------------------------------------------------------ */

resetCareer2035();

console.log("Sharda Career 2035 module loaded successfully.");
