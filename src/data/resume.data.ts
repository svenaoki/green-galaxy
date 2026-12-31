export interface ExperienceEntry {
  company: string;
  role: string;
  slug: string;
  location?: string;
  locationShort: string;
  startDate: string;
  endDate: string;
  period: string;
  achievements: string[];
  tools?: string[];
  titleLines: [string, string];
  cardSummary: string;
  challenge: string;
  focus: string;
  image: string;
  imageAlt: string;
  overview: string[];
  quote: string;
  contributions: CaseContribution[];
  outcome: string[];
}

export interface CaseContribution {
  title: string;
  bullets: string[];
}

export interface EducationEntry {
  institution: string;
  qualification: string;
  startDate: string;
  endDate: string;
}

export interface Fact {
  label: string;
  value: string;
}

export interface AboutContent {
  heading: string;
  intro: string[];
  facts: Fact[];
}

export interface ResumeData {
  name: string;
  currentRole: string;
  location?: string;
  email?: string;
  summary: string;
  about: AboutContent;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: Record<string, string[]>;
  languages?: string[];
  certifications?: string[];
}

export const resume: ResumeData = {
  name: "Sven Schilke",
  currentRole: "Data Science Architect, PhD",
  location: "Zürich, Switzerland",
  email: "svenschilke@zoho.eu",
  summary:
    "Data Science Architect with 10+ years of experience across financial services, industrial analytics, market research, and scientific computing. Combines AI architecture, deep learning, signal processing, and full-lifecycle machine learning delivery from research and proposal through production deployment.",
  about: {
    heading: "Why hello there!",
    intro: [
      "I'm a data science architect — which is a fancy way of saying I help turn complex analytical ideas into systems that actually work in the real world.",
      "My background is in scientific computing, applied geophysics, and machine learning. Over the years I've moved between research, consulting, and industry roles — from seismic signal processing in Paris to deep learning and AI architecture in Zürich.",
      "Outside of work you'll find me outside — ski touring in winter, trailrunning in the warmer months, and swimming in lakes whenever I can. I also run a small army of Raspberry Pis out of sheer stubbornness. Most importantly: my family.",
    ],
    facts: [
      {
        label: "Focus",
        value: "AI architecture, deep learning\n& production machine learning",
      },
      {
        label: "Locations",
        value: "Zürich, Switzerland",
      },
      {
        label: "Experience",
        value: "10+ years across research,\nconsulting, and industry",
      },
      {
        label: "Education",
        value: "PhD, Scientific Computing\nMINES ParisTech",
      },
      {
        label: "Languages",
        value: "German, English, French",
      },
      {
        label: "Outside of work",
        value: "Ski touring, trailrunning, lake swimming,\nand a small army of Raspberry Pis",
      },
    ],
  },
  experience: [
    {
      company: "Viseca",
      role: "Data Science (AI & ML) Architect",
      slug: "viseca",
      location: "Zürich, Switzerland",
      locationShort: "Zürich, Switzerland",
      startDate: "2023-10",
      endDate: "Present",
      period: "2023 — Present",
      titleLines: ["Viseca", "AI & ML Architect"],
      cardSummary:
        "Solution architecture for AI use cases — turning business needs into scalable, production-ready systems.",
      challenge:
        "How might AI use cases move from a promising idea to a governed, production-ready system without slowing the business down?",
      focus:
        "Solution Architecture, AI & ML Engineering, Enterprise Architecture, Kubernetes, GitOps",
      image: "/work/viseca.svg",
      imageAlt:
        "Hand-drawn illustration of a layered AI solution architecture, from data sources to a production platform",
      achievements: [
        "Lead solution architecture for AI use cases, translating business needs into scalable, production-ready systems.",
        "Design end-to-end AI solutions across data flows, model integration, deployment patterns, governance, and operationalization.",
        "Lead the initiative to migrate internal Python stacks from Anaconda Enterprise to vanilla Kubernetes — from Dockerfiles to Helm Charts and fully automated GitOps.",
        "Lead software architecture designs following clean architecture patterns.",
      ],
      tools: [
        "AI Architecture",
        "Machine Learning",
        "Enterprise Architecture",
        "Kubernetes",
        "GitOps",
      ],
      overview: [
        "Viseca is one of Switzerland's leading credit card issuers. As Data Science Architect, I lead solution architecture for AI use cases across the business, translating needs into scalable, production-ready systems.",
        "The work spans data flows, model integration, deployment patterns, governance, and operationalization — making sure every AI solution has a clear architectural path from idea to production.",
      ],
      quote:
        "A model is only useful once it runs reliably, safely, and clearly inside the systems people depend on.",
      contributions: [
        {
          title: "Solution architecture",
          bullets: [
            "Lead solution architecture for AI use cases, translating business needs into scalable, production-ready systems.",
            "Design end-to-end AI solutions across data flows, model integration, deployment patterns, governance, and operationalization.",
            "Lead software architecture designs following clean architecture patterns.",
          ],
        },
        {
          title: "Platform modernization",
          bullets: [
            "Lead the initiative to migrate internal Python stacks from Anaconda Enterprise to vanilla Kubernetes — from Dockerfiles to Helm Charts and fully automated GitOps.",
            "Establish repeatable, automated paths for data science workloads to reach production.",
          ],
        },
      ],
      outcome: [
        "AI initiatives now have a clear architectural path from business need to production, and data science workloads run on a modern, automated Kubernetes platform.",
      ],
    },
    {
      company: "ABB",
      role: "Advanced Analytics Consultant",
      slug: "abb",
      location: "Zürich, Switzerland",
      locationShort: "Zürich, Switzerland",
      startDate: "2020-06",
      endDate: "2023-08",
      period: "2020 — 2023",
      titleLines: ["ABB", "Advanced Analytics"],
      cardSummary:
        "Machine learning and analytics for ABB's turbocharging division, from problem framing to adoption.",
      challenge:
        "How can machine learning improve operational decisions across manufacturing, supply chain, engineering, finance, and controlling?",
      focus:
        "Advanced Analytics, Forecasting, Deep Learning, Data Pipelines, ML Deployment",
      image: "/work/abb.svg",
      imageAlt:
        "Hand-drawn illustration of a turbine spiral, a forecasting curve, and a neural network",
      achievements: [
        "Led ML and AI initiatives for ABB's turbocharging division, delivering projects from problem framing through implementation and adoption.",
        "Partnered with manufacturing, supply chain, engineering, finance, and controlling teams to solve business-critical problems using machine learning, forecasting, and statistical analysis.",
        "Built data pipelines, developed predictive models, and productionized ML & AI solutions to improve operational decision-making and scalability.",
        "Worked across use cases ranging from classical regression models to deep learning approaches, including convolutional and recurrent neural networks.",
      ],
      tools: ["Python", "Deep Learning", "Data Pipelines", "ML Deployment", "Forecasting"],
      overview: [
        "At ABB, I led machine learning and AI initiatives for the turbocharging division, delivering projects from problem framing through implementation and adoption.",
        "I partnered with manufacturing, supply chain, engineering, finance, and controlling teams to solve business-critical problems using machine learning, forecasting, and statistical analysis.",
      ],
      quote:
        "The best analytics work starts with the right question and ends with people actually using the answer.",
      contributions: [
        {
          title: "From question to model",
          bullets: [
            "Framed business problems together with domain teams and translated them into testable analytics and ML use cases.",
            "Built data pipelines and developed predictive models, from classical regression to deep learning.",
            "Worked with convolutional and recurrent neural networks where the problem called for them.",
          ],
        },
        {
          title: "Into production",
          bullets: [
            "Productionized ML and AI solutions to improve operational decision-making and scalability.",
            "Stayed close to adoption, from early prototypes through rollout.",
          ],
        },
      ],
      outcome: [
        "Predictive models and ML solutions became part of day-to-day operational decision-making, with a foundation that scaled across teams.",
      ],
    },
    {
      company: "Kantar",
      role: "Lead Data Scientist",
      slug: "kantar",
      location: "London, United Kingdom",
      locationShort: "London, United Kingdom",
      startDate: "2018-06",
      endDate: "2020-04",
      period: "2018 — 2020",
      titleLines: ["Kantar", "Lead Data Scientist"],
      cardSummary:
        "Advanced analytics and insight projects for global clients, leading workstreams and mentoring a team.",
      challenge:
        "How can consumer data be turned into clear, commercial insight for some of the world's biggest brands?",
      focus:
        "Statistical Learning, Forecasting, Consumer Analytics, Client Advisory, Team Leadership",
      image: "/work/kantar.svg",
      imageAlt:
        "Hand-drawn illustration of consumer research charts, clusters, and survey data",
      achievements: [
        "Delivered advanced analytics and insight-generation projects for high-profile global clients across technology and FMCG sectors.",
        "Supervised line reports and mentored team members while leading analytical workstreams and presenting findings to senior stakeholders.",
        "Applied regression, classification, clustering, and forecasting methods to consumer data to support client growth and commercial decision-making.",
        "Contributed to proposals and presentations for major clients including Facebook, Nestlé, and Coca-Cola.",
      ],
      tools: [
        "Statistical Learning",
        "Forecasting",
        "Consumer Analytics",
        "Client Advisory",
      ],
      overview: [
        "Kantar is a global market research and consulting firm. As Lead Data Scientist, I delivered advanced analytics and insight-generation projects for high-profile global clients across technology and FMCG sectors.",
        "I supervised line reports and mentored team members while leading analytical workstreams and presenting findings to senior stakeholders.",
      ],
      quote:
        "Good analysis doesn't stop at the model — it lands when a team can act on it.",
      contributions: [
        {
          title: "Leading the work",
          bullets: [
            "Supervised line reports and mentored team members.",
            "Led analytical workstreams and presented findings to senior stakeholders.",
          ],
        },
        {
          title: "Methods & impact",
          bullets: [
            "Applied regression, classification, clustering, and forecasting methods to consumer data.",
            "Supported client growth and commercial decision-making with evidence and clear storytelling.",
          ],
        },
        {
          title: "Client work",
          bullets: [
            "Contributed to proposals and presentations for major clients including Facebook, Nestlé, and Coca-Cola.",
            "Delivered projects across technology and FMCG sectors.",
          ],
        },
      ],
      outcome: [
        "Delivered growth-focused insight for global brands while building a trusted team and lasting client relationships.",
      ],
    },
    {
      company: "Deltares",
      role: "Research Scientist",
      slug: "deltares",
      location: "Utrecht, Netherlands",
      locationShort: "Utrecht, Netherlands",
      startDate: "2017-07",
      endDate: "2018-06",
      period: "2017 — 2018",
      titleLines: ["Deltares", "Research Scientist"],
      cardSummary:
        "Signal processing for fiber-optic and seismic data — opening up sensing applications beyond oil and gas.",
      challenge:
        "How can fiber-optic and seismic signal processing be applied to new sensing challenges beyond oil and gas?",
      focus: "Signal Processing, Fiber Optics, Seismic Methods, Applied Research",
      image: "/work/deltares.svg",
      imageAlt:
        "Hand-drawn illustration of seismic wave traces and a fiber-optic sensing line",
      achievements: [
        "Developed signal processing algorithms for fiber optic and seismic data, expanding applications beyond traditional oil and gas use cases.",
        "Advised on innovative technical projects, contributed to proposal development, and led seismic-focused research workstreams.",
        "Combined scientific research with applied analytics to create practical methods for new sensing applications.",
      ],
      tools: ["Signal Processing", "Fiber Optics", "Seismic Methods"],
      overview: [
        "Deltares is an independent institute for applied research in water and the subsurface. As a Research Scientist, I developed signal processing algorithms for fiber optic and seismic data, expanding applications beyond traditional oil and gas use cases.",
        "I combined scientific research with applied analytics to create practical methods for new sensing applications.",
      ],
      quote:
        "Research becomes valuable when the method leaves the paper and meets a real sensing problem.",
      contributions: [
        {
          title: "Algorithms & applications",
          bullets: [
            "Developed signal processing algorithms for fiber optic and seismic data.",
            "Expanded applications beyond traditional oil and gas use cases.",
          ],
        },
        {
          title: "Research leadership",
          bullets: [
            "Advised on innovative technical projects and contributed to proposal development.",
            "Led seismic-focused research workstreams.",
          ],
        },
      ],
      outcome: [
        "The work connected scientific research with applied analytics, creating practical methods for new sensing applications.",
      ],
    },
    {
      company: "Schlumberger",
      role: "PhD Researcher",
      slug: "schlumberger-phd",
      location: "Paris, France; Southampton & Cambridge, United Kingdom",
      locationShort: "Paris · Southampton · Cambridge",
      startDate: "2013-10",
      endDate: "2017-06",
      period: "2013 — 2017",
      titleLines: ["Schlumberger", "PhD Researcher"],
      cardSummary:
        "Signal processing for optical and seismic data, in collaboration with multidisciplinary engineering teams.",
      challenge:
        "How can distributed acoustic sensing and seismic data be processed more clearly, with stronger signal-to-noise?",
      focus:
        "Scientific Computing, Signal Processing, Distributed Acoustic Sensing, Research",
      image: "/work/schlumberger-phd.svg",
      imageAlt:
        "Hand-drawn illustration of seismic traces beside concentric sensing rings around a wellbore",
      achievements: [
        "Developed signal processing algorithms for optical and seismic data in collaboration with multidisciplinary engineering teams.",
        "Automated monitoring of distributed acoustic sensing systems to improve signal-to-noise ratios using statistical learning techniques.",
        "Contributed to research and equipment grant applications and supported cross-functional R&D efforts across international teams.",
      ],
      tools: [
        "Scientific Computing",
        "Signal Processing",
        "Distributed Acoustic Sensing",
      ],
      overview: [
        "My PhD research with Schlumberger and MINES ParisTech focused on signal processing algorithms for optical and seismic data, in collaboration with multidisciplinary engineering teams.",
        "I automated monitoring of distributed acoustic sensing systems to improve signal-to-noise ratios using statistical learning techniques.",
      ],
      quote:
        "Clarity under noisy conditions is a recurring theme in my work — in seismic data and in architecture alike.",
      contributions: [
        {
          title: "The research",
          bullets: [
            "Developed signal processing algorithms for optical and seismic data in collaboration with multidisciplinary engineering teams.",
            "Automated monitoring of distributed acoustic sensing systems to improve signal-to-noise ratios using statistical learning techniques.",
          ],
        },
        {
          title: "Beyond the lab",
          bullets: [
            "Contributed to research and equipment grant applications.",
            "Supported cross-functional R&D efforts across international teams.",
          ],
        },
      ],
      outcome: [
        "The research produced validated methods for optical and seismic sensing — and a foundation spanning research, consulting, and industry.",
      ],
    },
    {
      company: "Schlumberger",
      role: "MSc Researcher",
      slug: "schlumberger-msc",
      location: "Cambridge, United Kingdom",
      locationShort: "Cambridge, United Kingdom",
      startDate: "2013-03",
      endDate: "2013-08",
      period: "2013",
      titleLines: ["Schlumberger", "MSc Researcher"],
      cardSummary:
        "Algorithms to improve seismic signal-to-noise and localize induced microseismic events.",
      challenge:
        "How can weak seismic signals be cleaned up and induced events be located more precisely?",
      focus: "Inversion Algorithms, Seismic Analysis, Research",
      image: "/work/schlumberger-msc.svg",
      imageAlt:
        "Hand-drawn illustration of concentric hypocentre rings, triangulation lines, and inversion curves",
      achievements: [
        "Developed signal processing algorithms to improve signal-to-noise ratios in seismic datasets.",
        "Built inversion algorithms to localize hypocentres of induced seismic events.",
      ],
      tools: ["Inversion Algorithms", "Seismic Analysis", "Research"],
      overview: [
        "During my MSc research at Schlumberger in Cambridge, I developed signal processing algorithms to improve signal-to-noise ratios in seismic datasets and built inversion algorithms to localize hypocentres of induced seismic events.",
      ],
      quote:
        "Localizing a tiny event starts with understanding the physics and the noise.",
      contributions: [
        {
          title: "The project",
          bullets: [
            "Developed signal processing algorithms to improve signal-to-noise ratios in seismic datasets.",
            "Built inversion algorithms to localize hypocentres of induced seismic events.",
          ],
        },
      ],
      outcome: [
        "A set of algorithms that improved seismic data quality and event localization — and an early taste of applied research at scale.",
      ],
    },
  ],
  education: [
    {
      institution: "MINES ParisTech",
      qualification: "Doctor of Philosophy (PhD), Scientific Computing",
      startDate: "2013",
      endDate: "2017",
    },
    {
      institution: "ETH Zürich",
      qualification: "Master of Science (MS), Applied Geophysics",
      startDate: "2011",
      endDate: "2013",
    },
    {
      institution: "Technische Universiteit Delft",
      qualification: "Master of Science (MS), Applied Geophysics",
      startDate: "2011",
      endDate: "2013",
    },
    {
      institution: "RWTH Aachen University",
      qualification: "Bachelor of Science (BS), Geosciences",
      startDate: "2008",
      endDate: "2011",
    },
  ],
  skills: {
    "Architecture & ML": [
      "AI Architecture",
      "Deep Learning",
      "Enterprise Architecture",
      "ML Deployment",
    ],
    "Data Science Methods": [
      "Advanced Analytics",
      "Forecasting",
      "Statistical Learning",
      "Signal Processing",
    ],
    Engineering: ["Data Pipelines", "Model Development", "Kubernetes", "Scientific Computing"],
  },
  languages: ["German (Native or Bilingual)", "English (Full Professional)", "French (Professional Working)"],
  certifications: ["TOGAF® Certification"],
};

export function getProjectBySlug(slug: string): ExperienceEntry | undefined {
  return resume.experience.find((entry) => entry.slug === slug);
}

export function getAdjacentProjects(slug: string): ExperienceEntry[] {
  return resume.experience.filter((entry) => entry.slug !== slug);
}
