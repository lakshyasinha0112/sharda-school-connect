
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
// CAREER 2035 — STREAM → CAREER → ROADMAP
// Pre-built data. No API required.
// =========================================

const careerData = {
  pcm: {
    title: "Science — Physics, Chemistry & Mathematics",
    description: "Explore careers built around mathematics, technology, engineering and scientific innovation.",
    established: [
      { name: "Computer Science & Engineering", description: "Build software, applications and digital systems.", degree: "B.Tech in Computer Science / B.E. Computer Engineering", specialisation: "Software Engineering, Cloud Computing or Data Science", roles: "Software Developer, Systems Engineer, Application Developer" },
      { name: "Mechanical Engineering", description: "Design machines, products and advanced manufacturing systems.", degree: "B.Tech in Mechanical Engineering", specialisation: "Advanced Manufacturing, Mechatronics or Product Design", roles: "Mechanical Engineer, Design Engineer, Production Engineer" },
      { name: "Civil Engineering", description: "Plan and develop infrastructure, buildings and transport systems.", degree: "B.Tech in Civil Engineering", specialisation: "Structural Engineering, Construction or Transportation", roles: "Civil Engineer, Structural Engineer, Project Engineer" },
      { name: "Architecture", description: "Combine design, creativity and technology to shape built environments.", degree: "B.Arch", specialisation: "Sustainable Architecture, Urban Design or Computational Design", roles: "Architect, Urban Designer, Architectural Consultant" },
      { name: "Physics & Applied Sciences", description: "Understand the physical world through scientific research and applications.", degree: "B.Sc Physics / Applied Physics", specialisation: "Applied Physics, Materials Science or Research", roles: "Research Associate, Lab Scientist, Scientific Analyst" }
    ],
    emerging: [
      { name: "AI / Machine Learning Engineer", description: "Develop intelligent systems that learn from data and make predictions.", degree: "B.Tech CSE / AI & ML / Data Science", specialisation: "Artificial Intelligence and Machine Learning", roles: "AI Engineer, ML Engineer, Applied AI Developer" },
      { name: "Generative AI Engineer", description: "Build applications using generative models and intelligent assistants.", degree: "B.Tech CSE / AI & ML", specialisation: "Generative AI, Large Language Models and Deep Learning", roles: "Generative AI Engineer, LLM Developer, AI Application Engineer" },
      { name: "Robotics & Autonomous Systems Engineer", description: "Create robots and machines capable of sensing and acting autonomously.", degree: "B.Tech Robotics / Mechanical / Electronics", specialisation: "Robotics, Automation and Control Systems", roles: "Robotics Engineer, Automation Engineer, Autonomous Systems Developer" },
      { name: "Quantum Computing Specialist", description: "Explore computing approaches based on quantum physics.", degree: "B.Tech / B.Sc Physics / Mathematics / Computer Science", specialisation: "Quantum Computing and Quantum Information", roles: "Quantum Research Associate, Quantum Software Developer" },
      { name: "AI Semiconductor & Chip Engineer", description: "Work on advanced chips and hardware that power intelligent technologies.", degree: "B.Tech Electronics / ECE / VLSI", specialisation: "VLSI Design, Semiconductor Technology and AI Hardware", roles: "VLSI Engineer, Chip Design Engineer, Semiconductor Engineer" },
      { name: "Cybersecurity & AI Security Specialist", description: "Protect digital infrastructure, software and AI systems from cyber threats.", degree: "B.Tech CSE / Cyber Security", specialisation: "Cybersecurity, AI Security and Digital Forensics", roles: "Security Analyst, AI Security Specialist, Cybersecurity Engineer" }
    ]
  },

  pcb: {
    title: "Science — Physics, Chemistry & Biology",
    description: "Explore careers connecting biology, healthcare, life sciences and emerging technologies.",
    established: [
      { name: "Medicine", description: "Diagnose, treat and prevent diseases through medical science.", degree: "MBBS", specialisation: "Clinical specialisation through postgraduate medical education", roles: "Medical Doctor, Specialist Physician, Medical Researcher" },
      { name: "Dental Sciences", description: "Focus on oral health, diagnosis and dental treatment.", degree: "BDS", specialisation: "Orthodontics, Oral Surgery or Prosthodontics", roles: "Dental Surgeon, Dentist, Dental Consultant" },
      { name: "Biotechnology", description: "Apply biological science to healthcare, agriculture and industry.", degree: "B.Tech / B.Sc Biotechnology", specialisation: "Molecular Biology, Genetic Engineering or Industrial Biotechnology", roles: "Biotechnologist, Research Associate, Bioprocess Executive" },
      { name: "Pharmacy", description: "Study medicines, drug development and pharmaceutical science.", degree: "B.Pharm", specialisation: "Pharmaceutical Research, Clinical Research or Pharmacology", roles: "Pharmacist, Drug Safety Associate, Pharmaceutical Researcher" },
      { name: "Physiotherapy", description: "Help people recover movement, mobility and physical function.", degree: "BPT", specialisation: "Sports Physiotherapy, Neurological or Orthopaedic Rehabilitation", roles: "Physiotherapist, Rehabilitation Specialist, Sports Therapist" }
    ],
    emerging: [
      { name: "Computational Biologist", description: "Use computing and mathematical models to understand complex biological systems.", degree: "B.Tech / B.Sc Biotechnology, Bioinformatics or Life Sciences", specialisation: "Computational Biology and Systems Biology", roles: "Computational Biologist, Biological Data Analyst" },
      { name: "Bioinformatics Scientist", description: "Analyse biological data such as DNA, genes and proteins using computational tools.", degree: "B.Sc / B.Tech Bioinformatics or Biotechnology", specialisation: "Genomics, Proteomics and Bioinformatics", roles: "Bioinformatics Scientist, Genomics Analyst" },
      { name: "AI Drug Discovery Researcher", description: "Explore how AI can support the identification and development of new medicines.", degree: "Biotechnology / Pharmacy / Life Sciences / Computer Science", specialisation: "AI in Drug Discovery and Computational Chemistry", roles: "Drug Discovery Research Associate, AI Research Analyst" },
      { name: "Precision Medicine Specialist", description: "Support personalised healthcare using genetic and clinical information.", degree: "Medicine / Biotechnology / Genetics / Life Sciences", specialisation: "Genomics and Personalised Medicine", roles: "Genomics Researcher, Precision Medicine Analyst" },
      { name: "Biomedical Data Scientist", description: "Use data science to understand health trends and medical information.", degree: "Biomedical Science / Biotechnology / Data Science", specialisation: "Healthcare Analytics and Medical AI", roles: "Biomedical Data Analyst, Healthcare Data Scientist" },
      { name: "Neurotechnology Researcher", description: "Explore technologies that connect neuroscience, computing and human behaviour.", degree: "Neuroscience / Biomedical Engineering / Biotechnology", specialisation: "Neurotechnology and Brain-Computer Interfaces", roles: "Neurotechnology Researcher, Neuroscience Associate" }
    ]
  },

  commerce: {
    title: "Commerce",
    description: "Explore careers across finance, business, economics, entrepreneurship and technology.",
    established: [
      { name: "Chartered Accountancy", description: "Work in accounting, auditing, taxation and financial management.", degree: "CA pathway alongside a suitable undergraduate degree", specialisation: "Audit, Taxation, Corporate Finance", roles: "Chartered Accountant, Auditor, Tax Consultant" },
      { name: "Business Administration", description: "Learn how organisations operate, compete and grow.", degree: "BBA / B.Com", specialisation: "Marketing, Finance, Human Resources or Operations", roles: "Business Executive, Management Trainee, Business Consultant" },
      { name: "Economics", description: "Study markets, public policy, economic systems and financial behaviour.", degree: "B.A. / B.Sc Economics", specialisation: "Econometrics, Financial Economics or Public Policy", roles: "Economist, Economic Analyst, Policy Research Associate" },
      { name: "Finance & Banking", description: "Manage financial services, investments and banking operations.", degree: "B.Com / BBA Finance", specialisation: "Investment Banking, Financial Planning or Banking", roles: "Financial Analyst, Banking Professional, Investment Associate" },
      { name: "Marketing & Management", description: "Understand customers, brands, markets and business strategy.", degree: "BBA / B.Com / Marketing-related degree", specialisation: "Digital Marketing, Brand Management or Sales", roles: "Marketing Executive, Brand Associate, Market Research Analyst" }
    ],
    emerging: [
      { name: "Financial Data Scientist", description: "Combine financial knowledge, statistics and data science to analyse markets.", degree: "B.Com / BBA / Economics / Statistics / Data Science", specialisation: "Financial Analytics and Machine Learning", roles: "Financial Data Analyst, Quantitative Analyst" },
      { name: "FinTech Specialist", description: "Work on technology-driven financial products and digital payment systems.", degree: "BBA Finance / B.Com / Computer Science", specialisation: "Financial Technology and Digital Banking", roles: "FinTech Analyst, Digital Finance Associate, Product Analyst" },
      { name: "AI Risk & Compliance Analyst", description: "Use technology and data to identify financial, regulatory and operational risks.", degree: "B.Com / BBA / Economics / Finance", specialisation: "Risk Analytics, Compliance and Financial Technology", roles: "Risk Analyst, Compliance Analyst, Financial Crime Analyst" },
      { name: "AI Business Analyst", description: "Connect business requirements with data, automation and AI solutions.", degree: "BBA / B.Com / Economics / Business Analytics", specialisation: "Business Analytics and AI Applications", roles: "Business Analyst, AI Business Consultant" },
      { name: "AI Strategy Consultant", description: "Help organisations understand and adopt AI in business operations.", degree: "BBA / Economics / Management / Technology", specialisation: "Business Strategy, Digital Transformation and AI", roles: "AI Strategy Analyst, Digital Transformation Consultant" },
      { name: "Digital Banking Product Manager", description: "Help design and improve technology-led banking products and services.", degree: "BBA / B.Com / Finance / Technology", specialisation: "Product Management and Digital Financial Services", roles: "FinTech Product Associate, Digital Banking Product Manager" }
    ]
  },

  humanities: {
    title: "Humanities / Arts",
    description: "Explore careers connecting society, communication, psychology, law, creativity and technology.",
    established: [
      { name: "Psychology", description: "Study human behaviour, emotions, learning and mental processes.", degree: "B.A. / B.Sc Psychology", specialisation: "Clinical, Counselling, Organisational or Applied Psychology", roles: "Psychology Associate, Research Assistant, HR Professional" },
      { name: "Law", description: "Understand legal systems, rights, regulations and justice.", degree: "5-year integrated law degree / LLB pathway", specialisation: "Corporate Law, Intellectual Property or Technology Law", roles: "Legal Associate, Advocate, Legal Researcher" },
      { name: "Journalism & Mass Communication", description: "Create and communicate information across media platforms.", degree: "BA Journalism / BJMC", specialisation: "Digital Media, Broadcasting or Strategic Communication", roles: "Journalist, Media Professional, Communication Executive" },
      { name: "Design & Creative Arts", description: "Use creativity and design thinking to develop meaningful experiences.", degree: "B.Des / relevant design degree", specialisation: "Communication, Product, Interaction or Visual Design", roles: "Graphic Designer, UX Designer, Creative Professional" },
      { name: "Political Science & International Relations", description: "Study governance, public policy, diplomacy and global affairs.", degree: "B.A. Political Science / International Relations", specialisation: "Public Policy, International Relations or Governance", roles: "Policy Researcher, Political Analyst, Programme Associate" }
    ],
    emerging: [
      { name: "AI Ethics Specialist", description: "Examine fairness, accountability and responsible use of artificial intelligence.", degree: "Philosophy / Law / Psychology / Social Sciences / Technology", specialisation: "AI Ethics, Technology Policy and Responsible AI", roles: "AI Ethics Researcher, Responsible AI Analyst" },
      { name: "Human-AI Interaction Designer", description: "Design how people interact with AI-powered products and services.", degree: "B.Des / Psychology / Human-Computer Interaction", specialisation: "UX Design, Interaction Design and Human-Computer Interaction", roles: "AI UX Designer, Interaction Designer" },
      { name: "AI Policy Analyst", description: "Study the social, legal and policy implications of AI adoption.", degree: "Political Science / Law / Public Policy / Economics", specialisation: "Technology Policy and Digital Governance", roles: "Technology Policy Researcher, AI Policy Analyst" },
      { name: "Computational Linguist", description: "Combine language studies and computing to develop language technologies.", degree: "Linguistics / Languages / Computer Science", specialisation: "Natural Language Processing and Language AI", roles: "Computational Linguist, Language Technology Analyst" },
      { name: "Behavioural Data Analyst", description: "Use insights from psychology and data to understand human decisions.", degree: "Psychology / Sociology / Economics / Statistics", specialisation: "Behavioural Science and Data Analytics", roles: "Behavioural Analyst, User Research Analyst" },
      { name: "AI Content Strategist", description: "Plan and guide content experiences using human creativity and AI tools.", degree: "Journalism / Communication / English / Marketing", specialisation: "Digital Content Strategy and AI-assisted Communication", roles: "Content Strategist, Digital Communication Specialist" }
    ]
  }
};

// Elements
const careerOptionsArea = document.getElementById("careerOptionsArea");
const careerStreamTitle = document.getElementById("careerStreamTitle");
const careerStreamDescription = document.getElementById("careerStreamDescription");
const establishedCareers = document.getElementById("establishedCareers");
const emergingCareers = document.getElementById("emergingCareers");
const careerRoadmapArea = document.getElementById("careerRoadmapArea");
const roadmapCareerTitle = document.getElementById("roadmapCareerTitle");
const roadmapCareerDescription = document.getElementById("roadmapCareerDescription");
const careerRoadmap = document.getElementById("careerRoadmap");

let activeCareerStream = null;

function hideCareerSection(element) {
  if (!element) return;
  element.hidden = true;
  element.style.display = "none";
}

function showCareerSection(element) {
  if (!element) return;
  element.hidden = false;
  element.style.display = "";
}

function resetCareer2035() {
  activeCareerStream = null;

  document.querySelectorAll(".career-stream-node").forEach(node => {
    node.classList.remove("selected");
    node.setAttribute("aria-pressed", "false");
  });

  hideCareerSection(careerOptionsArea);
  hideCareerSection(careerRoadmapArea);
}

function createCareerButton(career, isEmerging) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "career-role-button" + (isEmerging ? " emerging-role" : "");
  button.setAttribute("aria-label", career.name);

  const name = document.createElement("span");
  name.className = "career-role-name";
  name.textContent = career.name;

  const description = document.createElement("span");
  description.className = "career-role-description";
  description.textContent = career.description;

  button.append(name, description);

  if (isEmerging) {
    const tag = document.createElement("span");
    tag.className = "career-ai-tag";
    tag.textContent = "EMERGING / AI FRONTIER";
    button.appendChild(tag);
  }

  button.addEventListener("click", () => {
    showCareerRoadmap(career);
  });

  return button;
}

function selectCareerStream(streamKey) {
  const stream = careerData[streamKey];
  if (!stream) return;

  activeCareerStream = streamKey;

  document.querySelectorAll(".career-stream-node").forEach(node => {
    const selected = node.dataset.stream === streamKey;
    node.classList.toggle("selected", selected);
    node.setAttribute("aria-pressed", selected ? "true" : "false");
  });

  careerStreamTitle.textContent = stream.title;
  careerStreamDescription.textContent = stream.description;

  establishedCareers.replaceChildren();
  emergingCareers.replaceChildren();

  stream.established.forEach(career => {
    establishedCareers.appendChild(createCareerButton(career, false));
  });

  stream.emerging.forEach(career => {
    emergingCareers.appendChild(createCareerButton(career, true));
  });

  hideCareerSection(careerRoadmapArea);
  showCareerSection(careerOptionsArea);

  careerOptionsArea.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function showCareerRoadmap(career) {
  if (!career || !careerRoadmap) return;

  roadmapCareerTitle.textContent = career.name;
  roadmapCareerDescription.textContent = career.description;

  careerRoadmap.replaceChildren();

  const steps = [
    {
      heading: "01 — SCHOOL FOUNDATION",
      detail: career.subjects ||
        "Build a strong foundation in relevant Class XI–XII subjects, communication and analytical thinking."
    },
    {
      heading: "02 — UNDERGRADUATE PATHWAY",
      detail: career.degree
    },
    {
      heading: "03 — HIGHER STUDIES & SPECIALISATION",
      detail: career.specialisation
    },
    {
      heading: "04 — SKILLS TO DEVELOP",
      detail: "Develop digital literacy, problem-solving, communication, research skills and practical experience relevant to this field."
    },
    {
      heading: "05 — POTENTIAL CAREER ROLES",
      detail: career.roles
    }
  ];

  steps.forEach(step => {
    const item = document.createElement("div");
    item.className = "roadmap-step";

    const heading = document.createElement("h3");
    heading.textContent = step.heading;

    const detail = document.createElement("p");
    detail.textContent = step.detail;

    item.append(heading, detail);
    careerRoadmap.appendChild(item);
  });

  const note = document.createElement("p");
  note.className = "career-roadmap-note";
  note.textContent =
    "This is an indicative pathway. Course eligibility, professional requirements and career opportunities may vary. Emerging roles are possibilities, not guaranteed job outcomes.";
  careerRoadmap.appendChild(note);

  showCareerSection(careerRoadmapArea);

  careerRoadmapArea.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// Stream selection
document.querySelectorAll(".career-stream-node").forEach(node => {
  node.setAttribute("aria-pressed", "false");

  node.addEventListener("click", () => {
    selectCareerStream(node.dataset.stream);
  });
});

// Return from roadmap to career options
if (careerRoadmapArea) {
  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "career-back-button";
  backButton.textContent = "← BACK TO CAREER OPTIONS";

  backButton.addEventListener("click", () => {
    hideCareerSection(careerRoadmapArea);
    showCareerSection(careerOptionsArea);

    careerOptionsArea.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  careerRoadmapArea.prepend(backButton);
}

// Reset the Career 2035 map whenever the user returns home
document.querySelectorAll("[data-home]").forEach(button => {
  button.addEventListener("click", resetCareer2035);
});

document.getElementById("brandHome")?.addEventListener("click", resetCareer2035);

// Start with a clean Career 2035 screen
resetCareer2035();


/* SCHOOL ENGAGEMENT — ONE EXPANDED CARD AT A TIME */

document.querySelectorAll("#outreachScreen .engagement-item").forEach(item => {
  item.addEventListener("toggle", () => {
    if (item.open) {
      document.querySelectorAll("#outreachScreen .engagement-item").forEach(other => {
        if (other !== item) other.open = false;
      });
    }
  });
});
