
/*
 * SHARDA UNIVERSITY INTERACTIVE PORTAL
 * Booking + Google Sheets + Confetti + Career 2035
 */

// =====================================================
// 1. GOOGLE SHEETS CONNECTION
// =====================================================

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


// =====================================================
// 2. GENERAL SCREEN NAVIGATION
// =====================================================

function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.toggle("active", screen.id === id);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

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
    closeCareerRoadmap();
    showScreen("homeScreen");
  });
});

document.getElementById("brandHome")?.addEventListener("click", e => {
  e.preventDefault();
  document.querySelector(".confetti-container")?.remove();
  closeCareerRoadmap();
  showScreen("homeScreen");
});


// =====================================================
// 3. ASSESSMENT SELECTION
// =====================================================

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


// =====================================================
// 4. DATE AND PHONE VALIDATION
// =====================================================

const today = new Date();

const localToday = new Date(
  today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().slice(0, 10);

if (dateInput) dateInput.min = localToday;

phoneInput?.addEventListener("input", e => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
});


// =====================================================
// 5. TOAST
// =====================================================

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3200);
}


// =====================================================
// 6. CONFETTI
// =====================================================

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

  setTimeout(() => container.remove(), 6500);
}


// =====================================================
// 7. BOOKING SUBMISSION — GOOGLE SHEETS
// =====================================================

if (form) {
  form.addEventListener("submit", async e => {
    e.preventDefault();

    formError.textContent = "";

    if (!selectedAssessment) {
      formError.textContent =
        "Please select one assessment first.";

      document.querySelector(".assessment-options")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });

      return;
    }

    if (!form.reportValidity()) return;

    if (document.getElementById("website")?.value) return;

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

      requestAnimationFrame(() => launchConfetti());

    } catch (err) {
      formError.textContent =
        "We couldn't send your booking. Please check the internet and try again.";

      showToast("Booking could not be sent. Please try again.");

    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'CONFIRM BOOKING <span>↗</span>';
    }
  });
}


// =====================================================
// 8. CAREER 2035 — CAREER DATA
// =====================================================

const career2035Data = {

  pcm: {
    title: "Science — PCM",
    description: "Physics · Chemistry · Mathematics",

    established: [
      ["Computer Science & Engineering",
        "Build software, intelligent systems and digital infrastructure."],
      ["Mechanical Engineering",
        "Design machines, products, vehicles and advanced manufacturing systems."],
      ["Civil Engineering",
        "Plan and develop buildings, infrastructure and smart cities."],
      ["Electrical & Electronics Engineering",
        "Work with electrical systems, power, automation and electronics."],
      ["Electronics & Communication Engineering",
        "Develop communication systems, electronic devices and semiconductor technologies."],
      ["Architecture",
        "Design buildings, spaces and sustainable built environments."],
      ["Physics & Applied Sciences",
        "Explore scientific research, materials, energy and advanced technologies."]
    ],

    emerging: [
      ["AI/ML Engineer",
        "Develop intelligent systems that learn from data."],
      ["Generative AI Engineer",
        "Build applications using generative artificial intelligence."],
      ["Robotics & Autonomous Systems Engineer",
        "Develop intelligent robots and autonomous machines."],
      ["Quantum Computing Specialist",
        "Explore quantum technologies and next-generation computation."],
      ["AI Semiconductor & Chip Engineer",
        "Work on advanced chips and intelligent hardware."],
      ["Cybersecurity & AI Security Specialist",
        "Protect digital infrastructure and intelligent systems."]
    ]
  },

  pcb: {
    title: "Science — PCB",
    description: "Physics · Chemistry · Biology",

    established: [
      ["Medicine",
        "Diagnose, treat and prevent diseases through medical practice."],
      ["Dental Sciences",
        "Work in oral healthcare, dentistry and dental surgery."],
      ["Biotechnology",
        "Apply biological science to healthcare, agriculture and industry."],
      ["Pharmacy",
        "Develop, evaluate and support the safe use of medicines."],
      ["Physiotherapy",
        "Support rehabilitation, movement and physical recovery."],
      ["Nursing",
        "Provide patient care and support healthcare delivery."],
      ["Microbiology & Life Sciences",
        "Study microorganisms, biological systems and laboratory sciences."],
      ["Food Science & Technology",
        "Work on food processing, quality, safety and innovation."]
    ],

    emerging: [
      ["Computational Biologist",
        "Combine biology, computation and data analysis."],
      ["Bioinformatics Scientist",
        "Analyse biological and genetic information using computational tools."],
      ["AI Drug Discovery Researcher",
        "Use data and AI techniques in pharmaceutical research."],
      ["Precision Medicine Specialist",
        "Contribute to personalised healthcare and data-informed treatment."],
      ["Biomedical Data Scientist",
        "Analyse healthcare and biological datasets."],
      ["Neurotechnology Researcher",
        "Explore technologies connected with the brain and nervous system."]
    ]
  },

  commerce: {
    title: "Commerce",
    description: "Accounts · Business · Economics",

    established: [
      ["Chartered Accountancy & Accounting",
        "Build expertise in accounting, audit, taxation and financial reporting."],
      ["Business Administration",
        "Manage organisations, teams, operations and business strategy."],
      ["Economics",
        "Study markets, public policy, economic behaviour and development."],
      ["Finance & Banking",
        "Work in financial services, banking and investment operations."],
      ["Marketing & Management",
        "Develop brands, customer strategies and business growth."],
      ["Healthcare & Hospital Administration",
        "Manage healthcare institutions and hospital operations."],
      ["Operations & Supply Chain",
        "Coordinate procurement, logistics and business operations."]
    ],

    emerging: [
      ["Financial Data Scientist",
        "Use analytical methods to understand financial data."],
      ["FinTech Specialist",
        "Build and manage technology-enabled financial services."],
      ["AI Risk & Compliance Analyst",
        "Evaluate business risks, controls and regulatory requirements."],
      ["AI Business Analyst",
        "Use data and AI tools to improve business decisions."],
      ["AI Strategy Consultant",
        "Help organisations identify and implement AI opportunities."],
      ["Digital Banking Product Manager",
        "Develop digital financial products and customer experiences."]
    ]
  },

  humanities: {
    title: "Humanities",
    description: "Psychology · History · Social Sciences",

    established: [
      ["Psychology",
        "Understand human behaviour, cognition and mental processes."],
      ["Law",
        "Work in legal practice, corporate law and public policy."],
      ["Journalism & Mass Communication",
        "Create, investigate and communicate information across media."],
      ["Design & Creative Arts",
        "Develop visual communication, products and creative experiences."],
      ["Political Science & International Relations",
        "Study governance, international affairs and public policy."],
      ["English & Literature",
        "Explore language, literature, writing and communication."],
      ["Sociology & Social Sciences",
        "Understand societies, communities and social change."]
    ],

    emerging: [
      ["AI Ethics Specialist",
        "Explore fairness, accountability and responsible AI."],
      ["Human-AI Interaction Designer",
        "Design effective experiences between people and AI systems."],
      ["AI Policy Analyst",
        "Study policy, governance and regulation of emerging technologies."],
      ["Computational Linguist",
        "Combine language studies and computing for language technologies."],
      ["Behavioural Data Analyst",
        "Use behavioural insights and data to understand human decisions."],
      ["AI Content Strategist",
        "Develop content strategies using digital and AI-enabled tools."]
    ]
  }
};


// =====================================================
// 9. SHARDA UNIVERSITY PROGRAMME PATHWAYS
// Only programmes from the supplied Sharda catalogue
// are listed in ug and pg.
// General routes are kept separately.
// =====================================================

const shardaPathways = {

  "Computer Science & Engineering": {
    ug: [
      "B.Tech Computer Science Engineering (CSE)",
      "B.Tech (CSE) – Full Stack Development",
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning",
      "B.Tech (CSE) – Artificial Intelligence & Data Science"
    ],
    pg: [
      "M.Tech (CSE) – Software Engineering",
      "M.Tech (CSE) – Data Science",
      "MCA",
      "M.Sc Computer Science"
    ]
  },

  "Mechanical Engineering": {
    ug: [
      "B.Tech Mechanical Engineering",
      "B.Tech (ME) – Mechatronics",
      "B.Tech (ME) specialization in Advanced Electric Vehicles"
    ],
    pg: [
      "M.Tech Mechanical Engineering"
    ]
  },

  "Civil Engineering": {
    ug: [
      "B.Tech Civil Engineering",
      "B.Tech Civil Engineering – Multi Modal Transportation Infrastructure with AI/ML"
    ],
    pg: [
      "M.Tech (CE) – Structural Engineering",
      "M.Tech (CE) – Environmental Engineering",
      "M.Tech (CE) – Construction Management",
      "M.Tech (CE) – Geotechnical & Earthquake Engineering",
      "M.Tech (CE) – Remote Sensing & GIS"
    ]
  },

  "Electrical & Electronics Engineering": {
    ug: [
      "B.Tech Electrical and Electronics Engineering (EEE)",
      "B.Tech (EEE) specialization in Renewable Energy Systems",
      "B.Tech (EEE) specialization in Advanced Electric Vehicle"
    ],
    pg: [
      "M.Tech (EEE) – Instrumentation & Control",
      "M.Tech (EEE) – Industrial Automation",
      "M.Tech (EEE) – Power System Engineering"
    ]
  },

  "Electronics & Communication Engineering": {
    ug: [
      "B.Tech Electronics & Communication Engineering (ECE)",
      "B.Tech (ECE) specialization in Robotics & Automation",
      "B.Tech (ECE) specialization in VLSI Design & Technology",
      "B.Tech (ECE) specialization in Semiconductor Design Framework for Industrial ICs"
    ],
    pg: [
      "M.Tech (ECE) – Digital Communication",
      "M.Tech (ECE) – VLSI Technology"
    ]
  },

  "Architecture": {
    ug: [],
    pg: [],
    otherUG: ["B.Arch"],
    otherPG: ["M.Arch"],
    note: "Architecture programmes are not included in the supplied Sharda programme catalogue. Check current university offerings and applicable approvals."
  },

  "Physics & Applied Sciences": {
    ug: [
      "B.Sc Physics",
      "B.Sc Physics with minor in AI-based Computational Physics",
      "B.Sc Physics with minor in Renewable Energy",
      "B.Sc Mathematics"
    ],
    pg: [
      "M.Sc Physics",
      "M.Sc Mathematics",
      "MS Quantum Computing"
    ]
  },

  "AI/ML Engineer": {
    ug: [
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning",
      "B.Tech (CSE) – Artificial Intelligence & Data Science",
      "BCA – Artificial Intelligence and Machine Learning",
      "B.Sc CS – Artificial Intelligence and Machine Learning"
    ],
    pg: [
      "MCA – AI & ML",
      "MCA – Data Engineering & AI",
      "M.Sc Computer Science (AI & ML)",
      "M.Sc Data Science & Analytics"
    ]
  },

  "Generative AI Engineer": {
    ug: [
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning",
      "B.Tech (CSE) – Artificial Intelligence & Data Science",
      "BCA – Artificial Intelligence and Machine Learning",
      "B.Sc CS – Artificial Intelligence and Machine Learning"
    ],
    pg: [
      "MCA – AI & ML",
      "MCA – Data Engineering & AI",
      "M.Sc Computer Science (AI & ML)",
      "M.Tech (CSE) – Data Science"
    ]
  },

  "Robotics & Autonomous Systems Engineer": {
    ug: [
      "B.Tech (ECE) specialization in Robotics & Automation",
      "B.Tech (ME) – Mechatronics",
      "B.Tech Electronics & Computer Engineering"
    ],
    pg: [
      "M.Tech (EEE) – Industrial Automation",
      "M.Tech (EEE) – Instrumentation & Control",
      "M.Tech Mechanical Engineering"
    ]
  },

  "Quantum Computing Specialist": {
    ug: [
      "B.Sc Physics",
      "B.Sc Physics with minor in AI-based Computational Physics",
      "B.Sc Mathematics",
      "B.Tech Computer Science Engineering (CSE)"
    ],
    pg: [
      "MS Quantum Computing",
      "M.Sc Physics",
      "M.Sc Mathematics"
    ]
  },

  "AI Semiconductor & Chip Engineer": {
    ug: [
      "B.Tech Electronics & Communication Engineering (ECE)",
      "B.Tech (ECE) specialization in VLSI Design & Technology",
      "B.Tech (ECE) specialization in Semiconductor Design Framework for Industrial ICs",
      "B.Tech Electrical and Electronics Engineering (EEE)"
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
      "B.Sc CS – Cyber Security",
      "B.Tech Information Technology (IT)"
    ],
    pg: [
      "MCA – Cyber Security",
      "M.Sc Cyber Security",
      "M.Tech (CSE) – Networking & Cyber Security"
    ]
  },

  "Medicine": {
    ug: ["MBBS"],
    pg: [
      "MD General Medicine",
      "MD Paediatrics",
      "MD Dermatology",
      "MD Psychiatry",
      "MD Respiratory Medicine",
      "MS General Surgery",
      "MS Orthopaedics",
      "MS Obstetrics & Gynaecology"
    ]
  },

  "Dental Sciences": {
    ug: ["BDS"],
    pg: [
      "MDS: Orthodontics & Dentofacial Orthopaedics",
      "MDS: Periodontology",
      "MDS: Oral & Maxillofacial Surgery",
      "MDS: Conservative Dentistry & Endodontics",
      "MDS: Prosthodontics",
      "MDS: Pedodontics & Preventive Dentistry"
    ]
  },

  "Biotechnology": {
    ug: [
      "B.Tech BioTechnology",
      "B.Tech Biotechnology (Specialization in Genetic Engineering)",
      "B.Tech Biotechnology (Specialization in Stem Cell & Tissue Engineering)",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry"
    ],
    pg: [
      "M.Sc Biotechnology",
      "M.Tech Biotechnology (specialization in Genetic Engineering)",
      "M.Tech Biotechnology (specialization in Animal Biotechnology)",
      "M.Tech Biotechnology (specialization in Plant Biotechnology)"
    ]
  },

  "Pharmacy": {
    ug: [
      "B.Pharm",
      "D.Pharm",
      "Pharm D"
    ],
    pg: [
      "M.Pharm (Pharmaceutics)"
    ]
  },

  "Physiotherapy": {
    ug: ["BPT"],
    pg: [
      "MPT Orthopaedics",
      "MPT Neurology",
      "MPT CardioPulmonary",
      "MPT Sports"
    ]
  },

  "Nursing": {
    ug: [
      "B.Sc Nursing",
      "B.Sc Post Basic Nursing"
    ],
    pg: [
      "M.Sc Nursing – Community Health",
      "M.Sc Nursing – Obstetrics & Gynaecology",
      "M.Sc Nursing – Child Health/Paediatrics",
      "M.Sc Nursing – Medical Surgical",
      "M.Sc Nursing – Psychiatric"
    ]
  },

  "Microbiology & Life Sciences": {
    ug: [
      "B.Sc Microbiology",
      "B.Sc Biotechnology",
      "B.Sc Zoology",
      "B.Sc Biochemistry"
    ],
    pg: [
      "M.Sc Microbiology",
      "M.Sc Zoology",
      "M.Sc Virology",
      "M.Sc Biotechnology"
    ]
  },

  "Food Science & Technology": {
    ug: [
      "B.Tech Food Technology",
      "B.Tech Food Technology (Specialization in Food Safety & Quality Assurance)",
      "B.Sc Food Science & Technology"
    ],
    pg: [
      "M.Sc Food Science & Technology",
      "M.Tech Food Process Technology"
    ]
  },

  "Computational Biologist": {
    ug: [
      "B.Tech Biotechnology (Specialization in Computational Biology)",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry",
      "B.Sc Data Science & Analytics"
    ],
    pg: [
      "M.Sc Bioinformatics & Biotechnology",
      "M.Tech Biotechnology (specialization in Bio-Engineering & Bio-Informatics)",
      "M.Sc Biotechnology"
    ]
  },

  "Bioinformatics Scientist": {
    ug: [
      "B.Tech Biotechnology (Specialization in Computational Biology)",
      "B.Sc Biotechnology",
      "B.Sc Computer Science",
      "B.Sc Data Science & Analytics"
    ],
    pg: [
      "M.Sc Bioinformatics & Biotechnology",
      "M.Tech Biotechnology (specialization in Bio-Engineering & Bio-Informatics)",
      "M.Sc Data Science & Analytics"
    ]
  },

  "AI Drug Discovery Researcher": {
    ug: [
      "B.Tech Biotechnology",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry",
      "B.Pharm",
      "Pharm D"
    ],
    pg: [
      "M.Sc Biotechnology",
      "M.Sc Bioinformatics & Biotechnology",
      "M.Pharm (Pharmaceutics)",
      "MSc Clinical Research"
    ]
  },

  "Precision Medicine Specialist": {
    ug: [
      "MBBS",
      "B.Tech Information Technology (IT) – Medical AI & Informatics",
      "B.Tech Biotechnology (Specialization in Genetic Engineering)",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry"
    ],
    pg: [
      "MD General Medicine",
      "M.Sc Bioinformatics & Biotechnology",
      "M.Sc Medical Biochemistry"
    ]
  },

  "Biomedical Data Scientist": {
    ug: [
      "B.Tech Information Technology (IT) – Medical AI & Informatics",
      "B.Sc Data Science & Analytics",
      "B.Sc Biotechnology",
      "B.Sc Biochemistry"
    ],
    pg: [
      "M.Sc Data Science & Analytics",
      "M.Sc Bioinformatics & Biotechnology",
      "M.Sc Biochemistry"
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
      "M.Sc Physics",
      "M.Sc Biotechnology",
      "M.Sc Biochemistry"
    ]
  },

  "Chartered Accountancy & Accounting": {
    ug: [
      "B.Com / B.Com (Hons./Research)",
      "B.Com Finance & Accounting with ICA",
      "B.Com International Accounting & Finance (ACCA, UK)"
    ],
    pg: [
      "MBA Finance",
      "M.Com is not listed in the supplied Sharda catalogue."
    ],
    otherUG: [
      "CA Foundation → CA Intermediate → Articleship → CA Final (ICAI professional qualification)"
    ]
  },

  "Business Administration": {
    ug: [
      "BBA / BBA (Hons./Research) Marketing Management",
      "BBA (Hons./Research) International Business",
      "BBA (Hons./Research) Human Resource Management",
      "BBA (Hons./Research) Entrepreneurship & Family Business"
    ],
    pg: [
      "MBA Dual Specialization",
      "MBA International Business",
      "MBA Human Resource Management",
      "Executive MBA"
    ]
  },

  "Economics": {
    ug: [
      "BA Economics",
      "B.Com / B.Com (Hons./Research)",
      "BBA (Hons./Research) Business Analytics"
    ],
    pg: [
      "MA Economics",
      "MBA Business Analytics"
    ]
  },

  "Finance & Banking": {
    ug: [
      "B.Com Finance & Accounting with ICA",
      "B.Com International Accounting & Finance (ACCA, UK)",
      "BBA (Hons./Research) Finance",
      "BBA Finance & Accounting (ACCA, UK)"
    ],
    pg: [
      "MBA Finance",
      "MBA Business Analytics"
    ]
  },

  "Marketing & Management": {
    ug: [
      "BBA (Hons./Research) Marketing Management",
      "BBA (Hons./Research) International Business",
      "BBA (Hons./Research) Business Analytics"
    ],
    pg: [
      "MBA Marketing Management",
      "MBA International Business",
      "MBA Business Analytics"
    ]
  },

  "Healthcare & Hospital Administration": {
    ug: [
      "BBA (Hons./Research) Healthcare & Hospital Administration"
    ],
    pg: [
      "MBA Healthcare & Hospital Administration"
    ]
  },

  "Operations & Supply Chain": {
    ug: [
      "BBA (Hons./Research) Operations & Supply Chain Management"
    ],
    pg: [
      "MBA Operations & Supply Chain Management"
    ]
  },

  "Financial Data Scientist": {
    ug: [
      "BBA (Hons./Research) Business Analytics",
      "BBA (Hons./Research) Finance",
      "B.Sc Data Science & Analytics",
      "B.Com Finance & Accounting with ICA"
    ],
    pg: [
      "MBA Business Analytics",
      "MBA Finance",
      "M.Sc Data Science & Analytics"
    ]
  },

  "FinTech Specialist": {
    ug: [
      "B.Tech (CSE) – AI Enabled Fintech",
      "BBA (Hons./Research) Finance",
      "BBA (Hons./Research) Business Analytics",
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
      "BBA (Hons./Research) Finance",
      "BBA (Hons./Research) Business Analytics",
      "B.Com / B.Com (Hons./Research)",
      "BA LLB (Hons.) Integrated"
    ],
    pg: [
      "MBA Finance",
      "MBA Business Analytics",
      "LLM Corporate & Commercial Law"
    ]
  },

  "AI Business Analyst": {
    ug: [
      "BBA (Hons./Research) Business Analytics",
      "BBA (Hons./Research) Finance",
      "B.Sc Data Science & Analytics",
      "B.Tech (CSE) – Artificial Intelligence & Data Science"
    ],
    pg: [
      "MBA Business Analytics",
      "M.Sc Data Science & Analytics",
      "MCA – Data Engineering & AI"
    ]
  },

  "AI Strategy Consultant": {
    ug: [
      "BBA (Hons./Research) Business Analytics",
      "BBA (Hons./Research) International Business",
      "B.Tech (CSE) – Artificial Intelligence & Data Science"
    ],
    pg: [
      "MBA Business Analytics",
      "MBA Dual Specialization",
      "MCA – AI & ML"
    ]
  },

  "Digital Banking Product Manager": {
    ug: [
      "BBA (Hons./Research) Finance",
      "BBA (Hons./Research) Business Analytics",
      "B.Tech (CSE) – AI Enabled Fintech"
    ],
    pg: [
      "MBA Finance",
      "MBA Business Analytics"
    ]
  },

  "Psychology": {
    ug: [
      "BA Psychology"
    ],
    pg: [
      "MA Applied Psychology",
      "MA Clinical Psychology"
    ]
  },

  "Law": {
    ug: [
      "BA LLB (Hons.) Integrated",
      "BBA LLB (Hons.) Integrated"
    ],
    pg: [
      "LLM Corporate & Commercial Law",
      "LLM Human Rights Law",
      "LLM International Law",
      "LLM Criminal Law"
    ]
  },

  "Journalism & Mass Communication": {
    ug: [
      "BA (Hons./Research) Journalism & Mass Communication",
      "BA (Hons./Research) Film, Television & OTT Production"
    ],
    pg: [
      "MA Journalism & Mass Communication",
      "MA Advertising, Public Relations and Corporate Communication"
    ]
  },

  "Design & Creative Arts": {
    ug: [
      "Bachelor of Design (Communication Design)",
      "Bachelor of Design (Interior Design)",
      "Bachelor of Design (Fashion Design)",
      "B.Sc (Hons./Research) Animation, VFX & Gaming Design"
    ],
    pg: [
      "Masters in Design – Interior Design",
      "Masters in Design – Fashion Design"
    ]
  },

  "Political Science & International Relations": {
    ug: [
      "BA Political Science",
      "BA History",
      "BA Sociology"
    ],
    pg: [
      "MA Political Science",
      "MA International Relations",
      "MA Modern History"
    ]
  },

  "English & Literature": {
    ug: [
      "BA English"
    ],
    pg: [
      "MA English"
    ]
  },

  "Sociology & Social Sciences": {
    ug: [
      "BA Sociology",
      "BA Psychology",
      "BA Political Science"
    ],
    pg: [
      "MA Sociology",
      "MA Applied Psychology",
      "MA Political Science"
    ]
  },

  "AI Ethics Specialist": {
    ug: [
      "BA Psychology",
      "BA Political Science",
      "BA Sociology",
      "BA LLB (Hons.) Integrated"
    ],
    pg: [
      "MA Applied Psychology",
      "MA Political Science",
      "LLM Human Rights Law"
    ]
  },

  "Human-AI Interaction Designer": {
    ug: [
      "Bachelor of Design (Communication Design)",
      "BA Psychology",
      "B.Tech (CSE) – Artificial Intelligence & Machine Learning"
    ],
    pg: [],
    otherPG: [
      "Human-Computer Interaction",
      "UX Research and Interaction Design",
      "Cognitive Science"
    ]
  },

  "AI Policy Analyst": {
    ug: [
      "BA Political Science",
      "BA Economics",
      "BA Sociology",
      "BA LLB (Hons.) Integrated"
    ],
    pg: [
      "MA Political Science",
      "MA International Relations",
      "MA Economics",
      "LLM Human Rights Law"
    ]
  },

  "Computational Linguist": {
    ug: [
      "BA English",
      "B.Tech Computer Science Engineering (CSE)",
      "BCA"
    ],
    pg: [
      "MA English",
      "M.Sc Computer Science",
      "MCA – AI & ML"
    ]
  },

  "Behavioural Data Analyst": {
    ug: [
      "BA Psychology",
      "BA Sociology",
      "BA Economics",
      "B.Sc Data Science & Analytics"
    ],
    pg: [
      "MA Applied Psychology",
      "MA Sociology",
      "MA Economics",
      "M.Sc Statistics"
    ]
  },

  "AI Content Strategist": {
    ug: [
      "BA (Hons./Research) Journalism & Mass Communication",
      "BA English",
      "BBA (Hons./Research) Marketing Management",
      "BA (Hons./Research) Film, Television & OTT Production"
    ],
    pg: [
      "MA Journalism & Mass Communication",
      "MA Advertising, Public Relations and Corporate Communication",
      "MA English"
    ]
  }
};


// =====================================================
// 10. CAREER 2035 — HELPERS
// =====================================================

function career2035Escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function getCareerPathway(careerName) {
  return shardaPathways[careerName] || {
    ug: [],
    pg: [],
    otherUG: [],
    otherPG: []
  };
}


// =====================================================
// 11. CAREER 2035 — STREAM SELECTION
// =====================================================

function showCareerStream(stream) {
  const data = career2035Data[stream];

  if (!data) {
    console.error("Unknown Career 2035 stream:", stream);
    return;
  }

  const title = document.getElementById("careerStreamTitle");
  const description = document.getElementById("careerStreamDescription");
  const established = document.getElementById("establishedCareers");
  const emerging = document.getElementById("emergingCareers");
  const optionsArea = document.getElementById("careerOptionsArea");

  if (!established || !emerging) {
    console.error("Career 2035 career panels were not found.");
    return;
  }

  if (title) title.textContent = data.title;
  if (description) description.textContent = data.description;

  const renderCareer = (career, type) => `
    <button
      type="button"
      class="career-role-option"
      data-career="${career2035Escape(career[0])}"
      data-description="${career2035Escape(career[1])}"
    >
      <span>${career2035Escape(career[0])}</span>
      <span class="career-role-arrow">↗</span>
    </button>
  `;

  established.innerHTML = data.established
    .map(career => renderCareer(career, "established"))
    .join("");

  emerging.innerHTML = data.emerging
    .map(career => renderCareer(career, "emerging"))
    .join("");

  document.querySelectorAll(".career-stream-node").forEach(card => {
    const active = card.dataset.stream === stream;

    card.classList.toggle("active", active);
    card.setAttribute("aria-pressed", active ? "true" : "false");
  });

  if (optionsArea) {
    optionsArea.classList.add("career-options-visible");
  }

  closeCareerRoadmap();

  // Keep career options visible after selecting a stream.
  optionsArea?.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}


// =====================================================
// 12. CAREER 2035 — STREAM CARD EVENTS
// =====================================================

document.querySelectorAll(".career-stream-node").forEach(card => {
  card.addEventListener("click", () => {
    showCareerStream(card.dataset.stream);
  });

  card.setAttribute("aria-pressed", "false");
});


// =====================================================
// 13. CAREER 2035 — CAREER ROLE EVENTS
// =====================================================

document.addEventListener("click", event => {
  const careerButton = event.target.closest(".career-role-option");

  if (!careerButton) return;

  const careerName = careerButton.dataset.career;
  const description = careerButton.dataset.description || "";

  showCareerRoadmap(careerName, description);
});


// =====================================================
// 14. CAREER 2035 — POPUP STYLES
// =====================================================

(function addCareerRoadmapStyles() {
  if (document.getElementById("career-roadmap-runtime-styles")) return;

  const style = document.createElement("style");
  style.id = "career-roadmap-runtime-styles";

  style.textContent = `
    body.roadmap-modal-active {
      overflow: hidden !important;
    }

    .roadmap-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 999999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      background: rgba(5, 19, 42, .82);
      backdrop-filter: blur(9px);
    }

    .roadmap-modal {
      position: relative;
      width: min(1080px, 96vw);
      max-height: 92vh;
      overflow: hidden;
      border-radius: 22px;
      background: #102C55;
      color: #fff;
      border: 1px solid rgba(255,255,255,.16);
      box-shadow: 0 25px 90px rgba(0,0,0,.35);
      display: flex;
      flex-direction: column;
    }

    .roadmap-modal-header {
      flex: 0 0 auto;
      padding: 22px 28px 16px;
      border-bottom: 1px solid rgba(255,255,255,.13);
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
    }

    .roadmap-modal-kicker {
      color: #72D8ED;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 8px;
    }

    .roadmap-modal-header h2 {
      font-size: clamp(21px, 3vw, 30px);
      line-height: 1.15;
      margin: 0 0 7px;
      color: #fff;
    }

    .roadmap-modal-header p {
      color: #C7D6EA;
      font-size: 13px;
      line-height: 1.4;
      margin: 0;
    }

    .roadmap-modal-close {
      border: 1px solid rgba(255,255,255,.25);
      background: rgba(255,255,255,.08);
      color: #fff;
      width: 38px;
      height: 38px;
      flex: 0 0 38px;
      border-radius: 50%;
      font-size: 23px;
      cursor: pointer;
      display: grid;
      place-items: center;
    }

    .roadmap-modal-body {
      flex: 1 1 auto;
      min-height: 0;
      padding: 18px 28px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px 20px;
      overflow: hidden;
    }

    .roadmap-modal-column {
      display: flex;
      flex-direction: column;
      gap: 11px;
      min-width: 0;
    }

    .roadmap-modal-step {
      min-width: 0;
      padding: 12px 14px;
      border-radius: 12px;
      background: rgba(255,255,255,.055);
      border: 1px solid rgba(255,255,255,.12);
    }

    .roadmap-modal-step-heading {
      display: flex;
      align-items: center;
      gap: 9px;
      margin-bottom: 7px;
    }

    .roadmap-modal-step-number {
      color: #72D8ED;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1px;
    }

    .roadmap-modal-step h3 {
      color: #fff;
      font-size: 13px;
      line-height: 1.2;
      margin: 0;
    }

    .roadmap-modal-step ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      grid-template-columns: 1fr;
      gap: 4px;
    }

    .roadmap-modal-step li {
      position: relative;
      padding-left: 12px;
      color: #D5E2F2;
      font-size: 11px;
      line-height: 1.3;
      overflow-wrap: anywhere;
    }

    .roadmap-modal-step li::before {
      content: "";
      position: absolute;
      left: 0;
      top: 5px;
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: #61CDE3;
    }

    .roadmap-modal-note {
      margin: 7px 0 0;
      font-size: 10px;
      line-height: 1.35;
      color: #AFC5DE;
    }

    .roadmap-modal-footer {
      flex: 0 0 auto;
      padding: 12px 28px 16px;
      border-top: 1px solid rgba(255,255,255,.13);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
    }

    .roadmap-modal-footer span {
      color: #AFC5DE;
      font-size: 10px;
      line-height: 1.4;
    }

    .roadmap-close-footer {
      border: 0;
      background: #fff;
      color: #17479D;
      padding: 10px 20px;
      border-radius: 30px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .6px;
      cursor: pointer;
      white-space: nowrap;
    }

    @media (max-width: 700px) {
      .roadmap-modal-backdrop {
        padding: 8px;
      }

      .roadmap-modal {
        max-height: 96vh;
        width: 100%;
      }

      .roadmap-modal-header {
        padding: 14px 16px 11px;
      }

      .roadmap-modal-body {
        padding: 10px 14px;
        gap: 8px;
      }

      .roadmap-modal-step {
        padding: 9px;
      }

      .roadmap-modal-step h3 {
        font-size: 11px;
      }

      .roadmap-modal-step li {
        font-size: 9px;
      }

      .roadmap-modal-footer {
        padding: 9px 14px 12px;
      }
    }

    @media (max-width: 430px) {
      .roadmap-modal-body {
        grid-template-columns: 1fr;
        overflow: hidden;
      }

      .roadmap-modal-header h2 {
        font-size: 19px;
      }

      .roadmap-modal-step {
        padding: 7px 9px;
      }

      .roadmap-modal-step li {
        font-size: 9px;
      }
    }
  `;

  document.head.appendChild(style);
})();


// =====================================================
// 15. CAREER 2035 — ROADMAP POPUP
// =====================================================

function roadmapList(items, fallback) {
  const list = items?.length ? items : [fallback];

  return `
    <ul>
      ${list.map(item =>
        `<li>${career2035Escape(item)}</li>`
      ).join("")}
    </ul>
  `;
}

function roadmapStep(number, heading, content, note = "") {
  return `
    <section class="roadmap-modal-step">
      <div class="roadmap-modal-step-heading">
        <span class="roadmap-modal-step-number">${number}</span>
        <h3>${heading}</h3>
      </div>
      ${content}
      ${note ? `<p class="roadmap-modal-note">${note}</p>` : ""}
    </section>
  `;
}

function showCareerRoadmap(careerName, description) {
  closeCareerRoadmap();

  const pathway = getCareerPathway(careerName);

  const ug = pathway.ug || [];
  const pg = pathway.pg || [];
  const otherUG = pathway.otherUG || [];
  const otherPG = pathway.otherPG || [];

  const popup = document.createElement("div");
  popup.className = "roadmap-modal-backdrop";
  popup.id = "careerRoadmapPopup";

  const foundation = [
    "Build a strong foundation in relevant school subjects.",
    "Develop communication, problem-solving and analytical skills.",
    "Explore the field through projects, reading and practical exposure."
  ];

  const skills = [
    "Critical thinking and problem-solving",
    "Digital literacy and technology awareness",
    "Communication and teamwork",
    "Research, adaptability and lifelong learning"
  ];

  const roles = [
    careerName,
    "Related specialist and interdisciplinary roles",
    "Research, innovation or entrepreneurial opportunities"
  ];

  const hasOtherRoutes = otherUG.length || otherPG.length;

  const ugContent = ug.length
    ? roadmapList(ug, "Explore a relevant undergraduate programme.")
    : `<p class="roadmap-modal-note">No directly matching Sharda undergraduate programme was identified in the supplied programme list.</p>`;

  const pgContent = pg.length
    ? roadmapList(pg, "Explore a relevant postgraduate programme.")
    : `<p class="roadmap-modal-note">Postgraduate options depend on the chosen undergraduate qualification and eligibility.</p>`;

  const otherContent = hasOtherRoutes
    ? `
      ${otherUG.length ? `
        <strong class="roadmap-modal-note">Other possible UG routes</strong>
        ${roadmapList(otherUG)}
      ` : ""}
      ${otherPG.length ? `
        <strong class="roadmap-modal-note">Other possible PG routes</strong>
        ${roadmapList(otherPG)}
      ` : ""}
    `
    : "";

  popup.innerHTML = `
    <div class="roadmap-modal" role="dialog" aria-modal="true"
         aria-labelledby="roadmapPopupTitle">

      <header class="roadmap-modal-header">
        <div>
          <div class="roadmap-modal-kicker">
            CAREER 2035 · YOUR POSSIBLE JOURNEY
          </div>
          <h2 id="roadmapPopupTitle">
            ${career2035Escape(careerName)}
          </h2>
          <p>${career2035Escape(description)}</p>
        </div>

        <button class="roadmap-modal-close"
                type="button"
                aria-label="Close roadmap">×</button>
      </header>

      <div class="roadmap-modal-body">

        <div class="roadmap-modal-column">

          ${roadmapStep(
            "01",
            "School Foundation",
            roadmapList(foundation)
          )}

          ${roadmapStep(
            "02",
            "Undergraduate Pathway",
            ugContent,
            "Relevant Sharda University programmes from the supplied catalogue."
          )}

          ${roadmapStep(
            "03",
            "Higher Studies",
            pgContent
          )}

        </div>

        <div class="roadmap-modal-column">

          ${roadmapStep(
            "04",
            "Skills to Develop",
            roadmapList(skills)
          )}

          ${roadmapStep(
            "05",
            "Potential Career Roles",
            roadmapList(roles),
            "Career options depend on qualifications, experience, skills and industry requirements."
          )}

          ${hasOtherRoutes ? roadmapStep(
            " ",
            "Other Academic Routes",
            otherContent,
            "These are general academic routes, not represented as Sharda University programmes."
          ) : ""}

          ${pathway.note ? `
            <p class="roadmap-modal-note">
              ${career2035Escape(pathway.note)}
            </p>
          ` : ""}

        </div>

      </div>

      <footer class="roadmap-modal-footer">
        <span>
          Academic pathways are indicative. Programme availability,
          eligibility and admission requirements should be verified.
        </span>

        <button class="roadmap-close-footer" type="button">
          CLOSE ROADMAP
        </button>
      </footer>

    </div>
  `;

  document.body.appendChild(popup);
  document.body.classList.add("roadmap-modal-active");

  popup.querySelector(".roadmap-modal")
    .addEventListener("click", event => event.stopPropagation());

  popup.addEventListener("click", event => {
    if (event.target === popup) closeCareerRoadmap();
  });

  popup.querySelector(".roadmap-modal-close")
    .addEventListener("click", closeCareerRoadmap);

  popup.querySelector(".roadmap-close-footer")
    .addEventListener("click", closeCareerRoadmap);

  document.removeEventListener("keydown", handleRoadmapEscape);
  document.addEventListener("keydown", handleRoadmapEscape);
}

function handleRoadmapEscape(event) {
  if (event.key === "Escape") {
    closeCareerRoadmap();
  }
}

function closeCareerRoadmap() {
  document.getElementById("careerRoadmapPopup")?.remove();
  document.body.classList.remove("roadmap-modal-active");
  document.removeEventListener("keydown", handleRoadmapEscape);
}


// =====================================================
// 16. CAREER 2035 — RESET
// =====================================================

function resetCareer2035() {
  closeCareerRoadmap();

  document.querySelectorAll(".career-stream-node").forEach(card => {
    card.classList.remove("active");
    card.setAttribute("aria-pressed", "false");
  });

  const title = document.getElementById("careerStreamTitle");
  const description = document.getElementById("careerStreamDescription");
  const established = document.getElementById("establishedCareers");
  const emerging = document.getElementById("emergingCareers");

  if (title) title.textContent = "Career Opportunities";

  if (description) {
    description.textContent =
      "Select a stream above to discover its career pathways.";
  }

  if (established) {
    established.innerHTML = `
      <p class="career-placeholder">
        Select a stream to explore careers.
      </p>
    `;
  }

  if (emerging) {
    emerging.innerHTML = `
      <p class="career-placeholder">
        Discover emerging AI-era roles.
      </p>
    `;
  }
}


// =====================================================
// 17. KIOSK INACTIVITY
// =====================================================

let inactivityTimer;
const INACTIVITY_MS = 60000;

function resetInactivity() {
  clearTimeout(inactivityTimer);

  inactivityTimer = setTimeout(() => {
    if (
      form &&
      document.activeElement &&
      form.contains(document.activeElement)
    ) {
      return resetInactivity();
    }

    if (
      document.getElementById("homeScreen")
        ?.classList.contains("active")
    ) {
      return resetInactivity();
    }

    document.querySelector(".confetti-container")?.remove();
    closeCareerRoadmap();
    resetCareer2035();
    showScreen("homeScreen");

  }, INACTIVITY_MS);
}

["pointerdown", "pointermove", "keydown", "touchstart"].forEach(evt => {
  document.addEventListener(evt, resetInactivity, { passive: true });
});

resetInactivity();


// =====================================================
// 18. MODULE READY
// =====================================================

console.log("Sharda University Interactive Portal loaded.");
console.log("Career 2035 module loaded.");
console.log("Four stream cards connected.");
