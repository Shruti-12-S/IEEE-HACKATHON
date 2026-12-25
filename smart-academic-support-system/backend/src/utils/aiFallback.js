const resourceLinks = {
  python: [
    ["Corey Schafer Python Playlist", "YouTube", "https://www.youtube.com/playlist?list=PL-osiE80TeTt2d9bfVyTiXJA-UTHn6WwU"],
    ["Python Docs", "Documentation", "https://docs.python.org/3/"],
    ["freeCodeCamp Python", "Course", "https://www.freecodecamp.org/learn/scientific-computing-with-python/"],
    ["Exercism Python", "Practice", "https://exercism.org/tracks/python"],
    ["Automate the Boring Stuff", "Book", "https://automatetheboringstuff.com/"]
  ],
  "web development": [
    ["freeCodeCamp Web Development Playlist", "YouTube", "https://www.youtube.com/@freecodecamp"],
    ["MDN Web Docs", "Documentation", "https://developer.mozilla.org/"],
    ["The Odin Project", "Course", "https://www.theodinproject.com/"],
    ["Frontend Mentor", "Practice", "https://www.frontendmentor.io/"],
    ["JavaScript.info", "Article", "https://javascript.info/"]
  ],
  "data science": [
    ["StatQuest", "YouTube", "https://www.youtube.com/@statquest"],
    ["Kaggle Learn", "Course", "https://www.kaggle.com/learn"],
    ["Pandas Docs", "Documentation", "https://pandas.pydata.org/docs/"],
    ["Google ML Crash Course", "Course", "https://developers.google.com/machine-learning/crash-course"],
    ["Kaggle Datasets", "Practice", "https://www.kaggle.com/datasets"]
  ],
  "machine learning": [
    ["Andrew Ng ML Playlist", "YouTube", "https://www.youtube.com/@Deeplearningai"],
    ["Google ML Crash Course", "Course", "https://developers.google.com/machine-learning/crash-course"],
    ["scikit-learn Docs", "Documentation", "https://scikit-learn.org/stable/user_guide.html"],
    ["Kaggle Competitions", "Practice", "https://www.kaggle.com/competitions"]
  ],
  "ui/ux design": [
    ["Figma YouTube", "YouTube", "https://www.youtube.com/@Figma"],
    ["Figma Learn", "Course", "https://www.figma.com/resource-library/"],
    ["Nielsen Norman Group", "Articles", "https://www.nngroup.com/articles/"],
    ["Laws of UX", "Reference", "https://lawsofux.com/"]
  ],
  "communication skills": [
    ["TED Talks", "YouTube", "https://www.youtube.com/@TED"],
    ["Toastmasters Resources", "Practice", "https://www.toastmasters.org/resources"],
    ["Coursera Communication", "Course", "https://www.coursera.org/courses?query=communication"],
    ["Purdue OWL", "Writing", "https://owl.purdue.edu/"]
  ],
  "cloud computing": [
    ["AWS YouTube", "YouTube", "https://www.youtube.com/@amazonwebservices"],
    ["AWS Skill Builder", "Course", "https://skillbuilder.aws/"],
    ["Google Cloud Skills Boost", "Practice", "https://www.cloudskillsboost.google/"],
    ["Microsoft Learn Azure", "Documentation", "https://learn.microsoft.com/azure/"]
  ]
};

const normalizeSkill = (skill = "") => {
  const value = skill.toLowerCase();
  if (value.includes("mern") || value.includes("react") || value.includes("web") || value.includes("html") || value.includes("javascript")) return "web development";
  if (value.includes("ml") || value.includes("machine") || value.includes("deep") || value.includes("neural")) return "machine learning";
  if (value.includes("data") || value.includes("sql") || value.includes("analysis")) return "data science";
  if (value.includes("ux") || value.includes("design") || value.includes("ui") || value.includes("figma")) return "ui/ux design";
  if (value.includes("cloud") || value.includes("aws") || value.includes("azure") || value.includes("docker")) return "cloud computing";
  if (value.includes("communicat") || value.includes("public") || value.includes("resume")) return "communication skills";
  if (value.includes("python")) return "python";
  return value || "web development";
};

const genericResources = {
  Beginner: [
    ["Khan Academy", "Course", "https://www.khanacademy.org/"],
    ["CrashCourse YouTube", "YouTube", "https://www.youtube.com/@crashcourse"],
    ["MIT OpenCourseWare", "Course", "https://ocw.mit.edu/"]
  ],
  Intermediate: [
    ["freeCodeCamp Guides", "Article", "https://www.freecodecamp.org/news/"],
    ["Coursera Free Audit", "Course", "https://www.coursera.org/"],
    ["edX Open Courses", "Course", "https://www.edx.org/"]
  ],
  Advanced: [
    ["MIT OpenCourseWare Advanced", "Course", "https://ocw.mit.edu/search/"],
    ["arXiv Research Papers", "Article", "https://arxiv.org/"],
    ["GitHub Topics & Projects", "Practice", "https://github.com/topics"]
  ]
};

const buildStageResources = (key, stage) => {
  const pool = resourceLinks[key];
  if (!pool) return genericResources[stage];
  if (stage === "Beginner") return pool.slice(0, Math.min(3, pool.length));
  if (stage === "Intermediate") {
    const mid = pool.slice(1, 4);
    return mid.length ? mid : pool;
  }
  const adv = pool.slice(2);
  return adv.length ? adv : pool.slice(-2);
};

export const generateFallbackRoadmap = (skill) => {
  const key = normalizeSkill(skill);
  const title = skill?.trim() || key;
  const toResources = (stage) =>
    buildStageResources(key, stage).map(([name, type, url]) => ({
      title: name,
      type,
      url
    }));

  return {
    skill: title,
    summary: `A practical 12-week path to build confidence in ${title}, moving from fundamentals to portfolio-ready projects.`,
    stages: [
      {
        name: "Beginner",
        goals: ["Learn core vocabulary and tools", "Complete guided exercises", "Build a small reference notebook"],
        resources: toResources("Beginner"),
        projectIdeas: [
          `Build a small starter project or guided exercise to practice the core fundamentals of ${title}.`,
          `Create a structured study guide or reference sheet summarizing key concepts, terminology, and examples in ${title}.`
        ]
      },
      {
        name: "Intermediate",
        goals: ["Work with real-world examples", "Practice debugging and research habits", "Join a public practice challenge"],
        resources: toResources("Intermediate"),
        projectIdeas: [
          `Build a practical real-world mini-project applying ${title} to solve a campus or everyday workflow problem.`,
          `Analyze and improve an existing open-source or sample ${title} project, documenting the changes and lessons learned.`
        ]
      },
      {
        name: "Advanced",
        goals: ["Design a capstone project", "Document tradeoffs", "Prepare a demo and interview story"],
        resources: toResources("Advanced"),
        projectIdeas: [
          `Design and complete a portfolio-ready capstone project in ${title} with clear documentation, testing, and measurable outcomes.`,
          `Publish a technical write-up, case study, or presentation demonstrating your ${title} capstone and design tradeoffs.`
        ]
      }
    ]
  };
};

export const fallbackChat = (message = "") => {
  // Extract student query from history
  let query = message;
  const lastStudentIndex = message.lastIndexOf("Student:");
  if (lastStudentIndex !== -1) {
    query = message.slice(lastStudentIndex + "Student:".length).trim();
  }

  const text = query.toLowerCase();

  // GREETINGS
  if (text.match(/^(hello|hi|hey|greetings|good morning|good afternoon)/i)) {
    return `Hello. I am your CampusShelf Academic Advisor. Here is how I can assist you:\n\n- Generate structured **12-week skill roadmaps** (e.g., *roadmap for Python*)\n- Recommend **textbooks and official documentation**\n- Suggest **portfolio-ready project ideas**\n- Guide you to relevant **Study Circles**`;
  }

  // CREATE ROADMAP / LEARN
  if (text.includes("roadmap") || text.includes("learn")) {
    const topic = query.replace(/create|roadmap|for|learn|generate/gi, "").trim() || "web development";
    const normalizedTopic = topic.charAt(0).toUpperCase() + topic.slice(1);
    return `To generate a structured roadmap for **${normalizedTopic}**, open the **Roadmaps** section from the sidebar.\n\n**Included in your roadmap:**\n- A **3-stage learning plan** (Beginner, Intermediate, Advanced)\n- Curated links to **official documentation, courses, and playlists**\n- Practical **project ideas** to track in your Progress Tracker`;
  }

  // BOOK SUGGESTIONS
  if (text.includes("book") || text.includes("suggest") || text.includes("read")) {
    if (text.includes("python")) {
      return `Recommended books for **Python**:\n\n- **Python Crash Course** by *Eric Matthes* — practical, project-driven foundation\n- **Automate the Boring Stuff with Python** by *Al Sweigart* — hands-on scripting exercises\n\n*Next step:* Check **Search Books** or **Shadow Library** for available campus copies.`;
    }
    if (text.includes("machine") || text.includes("ml") || text.includes("data") || text.includes("ai") || text.includes("artificial") || text.includes("intelligence") || text.includes("engineering")) {
      return `Recommended books for **AI & Machine Learning**:\n\n- **Artificial Intelligence: A Modern Approach** by *Stuart Russell & Peter Norvig* — comprehensive academic reference\n- **Hands-On Machine Learning** by *Aurélien Géron* — applied guide with scikit-learn and TensorFlow\n- **Designing Data-Intensive Applications** by *Martin Kleppmann* — strong foundation for data systems\n\n*Next step:* Search the catalog to check availability or place a reservation.`;
    }
    if (text.includes("web") || text.includes("react") || text.includes("mern")) {
      return `Recommended books for **Web Development**:\n\n- **Clean Code** by *Robert C. Martin* — maintainable engineering practices\n- **Eloquent JavaScript** by *Marijn Haverbeke* — core JavaScript concepts and patterns\n\n*Next step:* Search the catalog or check **Shadow Library** for peer-shared copies.`;
    }
    return `A balanced study approach pairs one **core textbook**, one **hands-on workbook**, and **official documentation**.\n\nShare your specific subject (for example, *Python*, *Machine Learning*, *Web Development*, or *Cloud Computing*) for tailored titles.`;
  }

  // PYTHON TOPIC EXPLANATIONS
  if (text.includes("python")) {
    return `**Python** is widely used across web development, data science, automation, and machine learning.\n\n**Core areas to master:**\n- **Data Structures:** Lists, dictionaries, sets, and tuples\n- **Modular Design:** Functions, object-oriented programming, and clean packaging\n- **Key Libraries:** \`pandas\` for data analysis, \`requests\` for APIs, and \`scikit-learn\` for ML\n\n*Next step:* Pair **docs.python.org** with a structured roadmap in the **Roadmaps** tab.`;
  }

  // REACT / WEB DEV TOPIC EXPLANATIONS
  if (text.includes("react") || text.includes("mern") || text.includes("web development")) {
    return `Full-stack **Web Development** builds reliable interfaces, APIs, and data layers.\n\n**Essential concepts:**\n- **Frontend Components:** Reusable UI, state management, and accessibility\n- **Backend APIs:** RESTful routing, authentication, and validation\n- **Databases:** Schema design, indexing, and query efficiency\n\n*Next step:* Check **Study Circles** to collaborate with peers on the same track.`;
  }

  // MACHINE LEARNING & AI TOPIC EXPLANATIONS
  if (text.includes("machine learning") || text.includes("ml") || text.includes("deep learning") || text.includes("ai") || text.includes("artificial") || text.includes("intelligence") || text.includes("engineering")) {
    return `**AI & Machine Learning** focuses on building models that learn reliable patterns from data.\n\n**Recommended study path:**\n- **Foundations:** Linear algebra, calculus, and probability\n- **Classical ML:** Preprocessing, regression, and tree-based models with \`scikit-learn\`\n- **Deep Learning:** Neural architectures and evaluation with \`PyTorch\` or \`TensorFlow\`\n\n*Next step:* Review the **scikit-learn User Guide** and explore structured datasets on Kaggle.`;
  }

  // PROJECT IDEAS
  if (text.includes("project") || text.includes("build") || text.includes("idea")) {
    return `Strong portfolio-ready project ideas:\n\n1. **Student Finance Tracker:** Full-stack budgeting tool with categories, analytics, and CSV export.\n2. **Predictive Analytics Model:** End-to-end ML pipeline with preprocessing, evaluation metrics, and clear documentation.\n3. **Peer Resource Exchange:** Campus platform for sharing study materials with approval workflows and notifications.\n\nSpecify your target role or skill area for a scoped milestone breakdown.`;
  }

  // DEFAULT CHAT RESPONSE
  return `I am your CampusShelf Academic Advisor. Share what you are studying, and I can help with:\n\n- **Skill roadmaps** (e.g., *roadmap for Python*)\n- **Recommended textbooks & official documentation**\n- **Portfolio-ready project ideas**\n- **Study planning and campus Study Circles**`;
};
