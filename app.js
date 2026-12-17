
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
// 3. ASSESSMENT SELECTION — MULTIPLE SELECTION
// =====================================================

const assessmentCards = document.querySelectorAll(".assessment-choice");
const clusterCards = document.querySelectorAll(".career-cluster-card");
const clusterPanel = document.getElementById("careerClusterPanel");

let selectedAssessments = [];
let selectedCareerClusters = [];
let selectedCareerCluster = "";

function updateAssessmentInput() {

  // Keep compatibility with the existing booking submission code.
  selectedAssessment = selectedAssessments.join(" + ");
  selectedCareerCluster = selectedCareerClusters.join(", ");

  selectedInput.value =
    selectedAssessment +
    (selectedCareerCluster
      ? " — " + selectedCareerCluster
      : "");
}

function openCareerClusterPanel() {
  if (!clusterPanel) return;

  clusterPanel.classList.add("is-open");
  clusterPanel.setAttribute("aria-hidden", "false");

  clusterCards.forEach(card => {
    card.setAttribute("tabindex", "0");
  });
}

function closeCareerClusterPanel() {
  if (!clusterPanel) return;

  clusterPanel.classList.remove("is-open");
  clusterPanel.setAttribute("aria-hidden", "true");

  clusterCards.forEach(card => {
    card.setAttribute("tabindex", "-1");
  });
}

function resetCareerClusterSelection() {
  selectedCareerClusters = [];
  selectedCareerCluster = "";

  clusterCards.forEach(card => {
    card.classList.remove("selected");
    card.setAttribute("aria-pressed", "false");
  });
}

function selectAssessment(card) {

  const assessment = card.dataset.assessment;

  // Toggle the selected assessment on or off.
  if (selectedAssessments.includes(assessment)) {

    selectedAssessments =
      selectedAssessments.filter(item => item !== assessment);

    card.classList.remove("selected");
    card.setAttribute("aria-pressed", "false");

    // If Career Cluster is deselected, clear its four options.
    if (assessment === "Career Cluster Assessment") {
      resetCareerClusterSelection();
      closeCareerClusterPanel();
    }

  } else {

    selectedAssessments.push(assessment);

    card.classList.add("selected");
    card.setAttribute("aria-pressed", "true");
  }

  // Show cluster options whenever Career Cluster is selected.
  if (selectedAssessments.includes("Career Cluster Assessment")) {
    openCareerClusterPanel();
  } else {
    closeCareerClusterPanel();
  }

  updateAssessmentInput();
  formError.textContent = "";
}

// Both class cards can be selected independently.
assessmentCards.forEach(card => {
  card.addEventListener("click", () => {
    selectAssessment(card);
  });
});

// All four career clusters can be selected independently.
clusterCards.forEach(card => {

  card.addEventListener("click", () => {

    if (!selectedAssessments.includes("Career Cluster Assessment")) {
      return;
    }

    const cluster = card.dataset.cluster;

    if (selectedCareerClusters.includes(cluster)) {

      selectedCareerClusters =
        selectedCareerClusters.filter(item => item !== cluster);

      card.classList.remove("selected");
      card.setAttribute("aria-pressed", "false");

    } else {

      selectedCareerClusters.push(cluster);

      card.classList.add("selected");
      card.setAttribute("aria-pressed", "true");
    }

    updateAssessmentInput();
    formError.textContent = "";
  });
});

// Initial state
closeCareerClusterPanel();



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
// 4A. BOOKING FORM SUBMISSION — GOOGLE SHEETS
// =====================================================

form?.addEventListener("submit", async function (event) {
  event.preventDefault();

  formError.textContent = "";

  const coordinator =
    document.getElementById("coordinator")?.value.trim() || "";

  const phone = phoneInput?.value.trim() || "";
  const preferredDate = dateInput?.value || "";
  const website = document.getElementById("website")?.value.trim() || "";

  // Honeypot spam protection
  if (website) return;

  // Assessment selection validation
  if (!selectedAssessments.length) {
    formError.textContent = "Please select at least one assessment.";
    return;
  }

  // Career cluster validation
  if (
    selectedAssessments.includes("Career Cluster Assessment") &&
    !selectedCareerClusters.length
  ) {
    formError.textContent =
      "Please select at least one career cluster.";
    return;
  }

  if (!coordinator) {
    formError.textContent = "Please enter your name.";
    return;
  }

  if (!/^[0-9]{10}$/.test(phone)) {
    formError.textContent =
      "Please enter a valid 10-digit mobile number.";
    return;
  }

  if (!preferredDate || preferredDate < localToday) {
    formError.textContent =
      "Please select a valid assessment date.";
    return;
  }

  const payload = {
    coordinator: coordinator,
    school: "",
    phone: phone,
    students: "",
    preferredDate: preferredDate,

    notes:
      "Selected assessment: " + selectedAssessment +
      (
        selectedCareerCluster
          ? " | Selected career cluster: " + selectedCareerCluster
          : ""
      ),

    consent: false,
    assessmentType: selectedAssessment,
    careerCluster: selectedCareerCluster,

    source: "Sharda University Psychometric Assessment Booking"
  };

  const originalButtonHTML = submitBtn.innerHTML;

  submitBtn.disabled = true;
  submitBtn.innerHTML = "SUBMITTING...";

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    // no-cors does not expose the server response.
    // This confirms dispatch, not verified Google Sheets storage.
    form.reset();

    selectedAssessments = [];
    selectedCareerClusters = [];
    selectedAssessment = "";
    selectedCareerCluster = "";

    selectedInput.value = "";

    assessmentCards.forEach(card => {
      card.classList.remove("selected");
      card.setAttribute("aria-pressed", "false");
    });

    resetCareerClusterSelection();
    closeCareerClusterPanel();

    showScreen("successScreen");
    launchConfetti();

  } catch (error) {
    console.error("Booking submission error:", error);

    formError.textContent =
      "Unable to send your request. Please try again.";

    showToast("Booking request could not be sent.");

  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalButtonHTML;
  }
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
// 11. CAREER 2035 — INTERACTIVE MIND MAP ENGINE
// =====================================================

const careerMapNodes = document.getElementById("careerMapNodes");
const careerMapConnectors = document.getElementById("careerMapConnectors");
const careerMapInstruction = document.getElementById("careerMapInstruction");
const careerMapStep = document.getElementById("careerMapStep");

let activeCareerStream = null;

const careerMapPositions = {
  pcm: { x: 240, y: 130 },
  pcb: { x: 760, y: 130 },
  commerce: { x: 240, y: 550 },
  humanities: { x: 760, y: 550 }
};

function careerMapLine(x1, y1, x2, y2, type = "") {
  const midX = (x1 + x2) / 2;

  return `
    <path class="career-map-line ${type}"
      d="M ${x1} ${y1}
         C ${midX} ${y1},
           ${midX} ${y2},
           ${x2} ${y2}" />
  `;
}

function drawCareerMapLines(lines) {
  if (!careerMapConnectors) return;
  careerMapConnectors.innerHTML = lines.join("");
}


// =====================================================
// 12. CAREER 2035 — OVERVIEW MIND MAP
// =====================================================

function renderCareer2035Home() {
  if (!careerMapNodes) return;

  activeCareerStream = null;

  careerMapNodes.innerHTML = `
    <div class="career-map-center">
      <span class="career-center-orbit"></span>
      <span class="career-center-small">EXPLORE</span>
      <strong>CAREER<br>2035</strong>
      <span class="career-center-bottom">YOUR FUTURE STARTS HERE</span>
    </div>

    <button type="button" class="career-map-node stream-map-node"
      data-stream="pcm" style="--x:24%;--y:19%">
      <span class="map-node-icon">⚛</span>
      <span class="map-node-copy">
        <strong>SCIENCE</strong>
        <small>Physics · Chemistry · Mathematics</small>
        <em>PCM</em>
      </span>
      <span class="map-node-arrow">↗</span>
    </button>

    <button type="button" class="career-map-node stream-map-node"
      data-stream="pcb" style="--x:76%;--y:19%">
      <span class="map-node-icon">⌬</span>
      <span class="map-node-copy">
        <strong>SCIENCE</strong>
        <small>Physics · Chemistry · Biology</small>
        <em>PCB</em>
      </span>
      <span class="map-node-arrow">↗</span>
    </button>

    <button type="button" class="career-map-node stream-map-node"
      data-stream="commerce" style="--x:24%;--y:81%">
      <span class="map-node-icon">▥</span>
      <span class="map-node-copy">
        <strong>COMMERCE</strong>
        <small>Accounts · Business · Economics</small>
        <em>COMMERCE</em>
      </span>
      <span class="map-node-arrow">↗</span>
    </button>

    <button type="button" class="career-map-node stream-map-node"
      data-stream="humanities" style="--x:76%;--y:81%">
      <span class="map-node-icon">⌑</span>
      <span class="map-node-copy">
        <strong>HUMANITIES</strong>
        <small>Psychology · History · Social Sciences</small>
        <em>ARTS & HUMANITIES</em>
      </span>
      <span class="map-node-arrow">↗</span>
    </button>
  `;

  const lines = [];

  Object.values(careerMapPositions).forEach(position => {
    lines.push(
      careerMapLine(500, 340, position.x, position.y, "stream-connector")
    );
  });

  drawCareerMapLines(lines);

  if (careerMapInstruction) {
    careerMapInstruction.innerHTML =
      '<span class="career-pulse"></span> SELECT A STREAM TO EXPLORE ITS CAREER PATHWAYS';
  }

  if (careerMapStep) {
    careerMapStep.textContent = "01 / CHOOSE YOUR STREAM";
  }

  document.getElementById("careerMapReset")?.setAttribute("hidden", "");
}




function showCareerStream(stream) {
  const data = career2035Data[stream];

  if (!data || !careerMapNodes) {
    console.error("Career 2035 stream not found:", stream);
    return;
  }

  closeCareerRoadmap();
  activeCareerStream = stream;

  const established = data.established || [];
  const emerging = data.emerging || [];

  const streamNames = {
    pcm: "SCIENCE · PCM",
    pcb: "SCIENCE · PCB",
    commerce: "COMMERCE",
    humanities: "HUMANITIES"
  };

  const nodes = [];

  nodes.push(`
    <div class="career-map-center active-stream-center">
      <span class="career-center-small">YOUR SELECTED STREAM</span>
      <strong>${career2035Escape(streamNames[stream])}</strong>
      <span class="career-center-bottom">
        ${career2035Escape(data.description)}
      </span>
    </div>
  `);

  nodes.push(`
    <div class="career-map-category established-map-category"
      style="--x:36%;--y:36.8%">
      <span class="map-category-dot"></span>
      <strong>ESTABLISHED</strong>
      <small>Career pathways</small>
    </div>
  `);

  nodes.push(`
    <div class="career-map-category emerging-map-category"
      style="--x:36%;--y:78.7%">
      <span class="map-category-dot"></span>
      <strong>EMERGING</strong>
      <small>Future possibilities</small>
    </div>
  `);

  const establishedRows = [115, 205, 295, 385];
  const emergingRows = [465, 545, 625];
  const columnPositions = [650, 870];

  function addCareerNodes(careers, rows, className) {
    careers.forEach((career, index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);

      const x = columnPositions[column];
      const y = rows[Math.min(row, rows.length - 1)];

      const safeName = career2035Escape(career[0]);
      const safeDescription = career2035Escape(career[1]);

      nodes.push(`
        <button type="button"
          class="career-map-node career-leaf-node ${className}"
          style="--x:${x / 10}%;--y:${y / 6.8}%"
          data-career="${safeName}"
          data-description="${safeDescription}">
          <span class="career-leaf-dot"></span>
          <span>${safeName}</span>
          <span class="map-node-arrow">↗</span>
        </button>
      `);
    });
  }

  addCareerNodes(
    established,
    establishedRows,
    "established-career-node"
  );

  addCareerNodes(
    emerging,
    emergingRows,
    "emerging-career-node"
  );

  nodes.push(`
    <button type="button" class="career-map-back-node"
      id="careerMapBack">
      ← ALL STREAMS
    </button>
  `);

  careerMapNodes.innerHTML = nodes.join("");

  // Draw connectors using actual node boundaries.
  const svg = document.getElementById("careerMapConnectors");

  if (svg) {
    svg.setAttribute("viewBox", "0 0 1000 680");
    svg.setAttribute("preserveAspectRatio", "none");

    function getNodeBounds(element) {
      if (!element) return null;

      const nodeRect = element.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();

      if (!svgRect.width || !svgRect.height) return null;

      const scaleX = 1000 / svgRect.width;
      const scaleY = 680 / svgRect.height;

      return {
        left: (nodeRect.left - svgRect.left) * scaleX,
        right: (nodeRect.right - svgRect.left) * scaleX,
        top: (nodeRect.top - svgRect.top) * scaleY,
        bottom: (nodeRect.bottom - svgRect.top) * scaleY,
        centerY:
          ((nodeRect.top + nodeRect.bottom) / 2 - svgRect.top) * scaleY
      };
    }

    function curve(x1, y1, x2, y2, className) {
      const distance = Math.max(30, (x2 - x1) * 0.48);

      return `
        <path class="${className}"
          d="M ${x1} ${y1}
             C ${x1 + distance} ${y1},
               ${x2 - distance} ${y2},
               ${x2} ${y2}" />
      `;
    }

    function drawConnectors() {
      const paths = [];

      const center = getNodeBounds(
        careerMapNodes.querySelector(".career-map-center")
      );

      const establishedCategory = getNodeBounds(
        careerMapNodes.querySelector(".established-map-category")
      );

      const emergingCategory = getNodeBounds(
        careerMapNodes.querySelector(".emerging-map-category")
      );

      if (!center || !establishedCategory || !emergingCategory) {
        return;
      }

      // Main stream connections.
      paths.push(
        curve(
          center.right,
          center.centerY,
          establishedCategory.left,
          establishedCategory.centerY,
          "established-connector"
        )
      );

      paths.push(
        curve(
          center.right,
          center.centerY,
          emergingCategory.left,
          emergingCategory.centerY,
          "emerging-connector"
        )
      );

      // Established career connections.
      careerMapNodes
        .querySelectorAll(".established-career-node")
        .forEach(node => {
          const bounds = getNodeBounds(node);
          if (!bounds) return;

          paths.push(
            curve(
              establishedCategory.right,
              establishedCategory.centerY,
              bounds.left,
              bounds.centerY,
              "established-connector"
            )
          );
        });

      // Emerging career connections.
      careerMapNodes
        .querySelectorAll(".emerging-career-node")
        .forEach(node => {
          const bounds = getNodeBounds(node);
          if (!bounds) return;

          paths.push(
            curve(
              emergingCategory.right,
              emergingCategory.centerY,
              bounds.left,
              bounds.centerY,
              "emerging-connector"
            )
          );
        });

      svg.innerHTML = paths.join("");
    }

    requestAnimationFrame(drawConnectors);
  }

  if (careerMapInstruction) {
    careerMapInstruction.innerHTML =
      `<span class="career-pulse"></span> ${career2035Escape(data.title.toUpperCase())} · SELECT A CAREER NODE TO VIEW ITS ROADMAP`;
  }

  if (careerMapStep) {
    careerMapStep.textContent = "02 / EXPLORE CAREERS";
  }

  document.getElementById("careerMapReset")?.removeAttribute("hidden");
}


// =====================================================
// 14. CAREER 2035 — MIND MAP INTERACTIONS
// =====================================================

careerMapNodes?.addEventListener("click", event => {
  const streamButton = event.target.closest("[data-stream]");

  if (streamButton) {
    showCareerStream(streamButton.dataset.stream);
    return;
  }

  const careerButton = event.target.closest("[data-career]");

  if (careerButton) {
    showCareerRoadmap(
      careerButton.dataset.career,
      careerButton.dataset.description || ""
    );
    return;
  }

  if (event.target.closest("#careerMapBack")) {
    renderCareer2035Home();
  }
});

document.getElementById("careerMapReset")?.addEventListener("click", () => {
  closeCareerRoadmap();
  renderCareer2035Home();
});

function resetCareer2035() {
  closeCareerRoadmap();
  renderCareer2035Home();
}

renderCareer2035Home();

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


/* =====================================================
   CAREER 2035 — ANIMATED CAREER ROADMAP TRANSITION
   ===================================================== */

let roadmapCloseTimer = null;

function getCareerMapStage() {
  return (
    document.getElementById("careerMapStage") ||
    document.querySelector("#career2035Screen .career-map-stage") ||
    document.getElementById("career2035Screen")
  );
}

function drawRoadmapConnector(selectedNode, popup) {
  const oldLine = document.getElementById("roadmapTransitionLine");
  oldLine?.remove();

  if (!selectedNode || !popup) return;

  const nodeRect = selectedNode.getBoundingClientRect();
  const modalRect = popup.querySelector(".roadmap-modal")
    ?.getBoundingClientRect();

  if (!modalRect) return;

  const startX = nodeRect.right;
  const startY = nodeRect.top + nodeRect.height / 2;
  const endX = modalRect.left;
  const endY = modalRect.top + modalRect.height / 2;

  const svgNS = "http://www.w3.org/2000/svg";

  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("id", "roadmapTransitionLine");
  svg.setAttribute("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`);
  svg.setAttribute("preserveAspectRatio", "none");

  const path = document.createElementNS(svgNS, "path");

  const distance = Math.max(40, Math.abs(endX - startX) * 0.45);

  path.setAttribute(
    "d",
    `M ${startX} ${startY}
     C ${startX + distance} ${startY},
       ${endX - distance} ${endY},
       ${endX} ${endY}`
  );

  const isEmerging = selectedNode.classList.contains(
    "emerging-career-node"
  );

  path.setAttribute(
    "class",
    isEmerging
      ? "roadmap-transition-path emerging-roadmap-path"
      : "roadmap-transition-path established-roadmap-path"
  );

  svg.appendChild(path);
  document.body.appendChild(svg);

  const length = path.getTotalLength();

  path.style.strokeDasharray = length;
  path.style.strokeDashoffset = length;

  requestAnimationFrame(() => {
    path.style.strokeDashoffset = "0";
  });
}


function showCareerRoadmap(careerName, description) {

  // Remove any previously opened roadmap immediately
  closeCareerRoadmap(true);

  const pathway = getCareerPathway(careerName);

  const ug = pathway.ug || [];
  const pg = (pathway.pg || []).filter(
    item => !item.includes("is not listed in the supplied")
  );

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

  const stage = getCareerMapStage();

  const selectedNode = Array.from(
    document.querySelectorAll("#careerMapNodes [data-career]")
  ).find(node => node.dataset.career === careerName);

  // Move the complete mind map to the left
  stage?.classList.add("roadmap-map-exit");

  // Stop clicks outside the roadmap from closing it accidentally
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

  // Animate the roadmap into view
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      popup.classList.add("roadmap-visible");
    });
  });

  // Draw the dotted connection after the map and roadmap have moved
  setTimeout(() => {
    if (document.getElementById("careerRoadmapPopup")) {
      drawRoadmapConnector(selectedNode, popup);
    }
  }, 750);
}


function handleRoadmapEscape(event) {
  if (event.key === "Escape") {
    closeCareerRoadmap();
  }
}


function closeCareerRoadmap(immediate = false) {
  const popup = document.getElementById("careerRoadmapPopup");
  const stage = getCareerMapStage();
  const connector = document.getElementById("roadmapTransitionLine");

  clearTimeout(roadmapCloseTimer);

  // Restore the mind map to its original position
  stage?.classList.remove("roadmap-map-exit");

  document.body.classList.remove("roadmap-modal-active");
  document.removeEventListener("keydown", handleRoadmapEscape);

  if (!popup) {
    connector?.remove();
    return;
  }

  if (immediate) {
    popup.remove();
    connector?.remove();
    return;
  }

  popup.classList.remove("roadmap-visible");
  popup.classList.add("roadmap-closing");

  connector?.classList.add("roadmap-connector-closing");

  // Remove the roadmap after its closing animation
  roadmapCloseTimer = setTimeout(() => {
    popup.remove();
    connector?.remove();
  }, 700);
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
// =====================================================
// FULLSCREEN TOGGLE
// =====================================================

const fullscreenToggle = document.getElementById("fullscreenToggle");
const fullscreenIcon = document.getElementById("fullscreenIcon");

function updateFullscreenButton() {
  const isFullscreen = !!document.fullscreenElement;

  fullscreenToggle.title = isFullscreen
    ? "Exit fullscreen"
    : "Enter fullscreen";

  fullscreenToggle.setAttribute(
    "aria-label",
    fullscreenToggle.title
  );

  fullscreenIcon.innerHTML = isFullscreen
    ? `
      <path d="M8 3v5H3"/>
      <path d="M3 3l5 5"/>
      <path d="M16 3v5h5"/>
      <path d="M21 3l-5 5"/>
      <path d="M8 21v-5H3"/>
      <path d="M3 21l5-5"/>
      <path d="M16 21v-5h5"/>
      <path d="M21 21l-5-5"/>
    `
    : `
      <path d="M8 3H5a2 2 0 0 0-2 2v3"/>
      <path d="M16 3h3a2 2 0 0 1 2 2v3"/>
      <path d="M21 16v3a2 2 0 0 1-2 2h-3"/>
      <path d="M3 16v3a2 2 0 0 0 2 2h3"/>
    `;
}

fullscreenToggle.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
});

document.addEventListener("fullscreenchange", updateFullscreenButton);

updateFullscreenButton();
// Populate assessment date dropdown: 18 Dec 2026 – 31 Mar 2027
const preferredDateSelect = document.getElementById("preferredDate");

if (preferredDateSelect) {
  preferredDateSelect.length = 1; // Keep the placeholder option

  const date = new Date(2026, 11, 18);
  const lastDate = new Date(2027, 2, 31);

  const formatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

  while (date <= lastDate) {
    const option = document.createElement("option");

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    option.value = `${year}-${month}-${day}`;
    option.textContent = formatter.format(date);

    preferredDateSelect.appendChild(option);
    date.setDate(date.getDate() + 1);
  }
}