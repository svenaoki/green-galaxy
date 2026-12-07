import { resume, type ExperienceEntry } from "../resume.data";
import { socialLinks } from "../social-links";
import type { DirNode, FileNode, FsNode, OutputLine } from "../../lib/terminal/types";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const text = (value: string): OutputLine => ({ text: value, kind: "text" });
const muted = (value: string): OutputLine => ({ text: value, kind: "muted" });
const accent = (value: string): OutputLine => ({ text: value, kind: "accent" });
const heading = (value: string): OutputLine => ({ text: value, kind: "heading" });
const bullet = (value: string): OutputLine => ({ text: value, kind: "bullet" });
const blank = (): OutputLine => ({ text: "" });

function formatDate(value: string): string {
  if (/^\d{4}$/.test(value)) {
    return value;
  }

  const [year, month] = value.split("-");
  const label = MONTHS[Number(month) - 1];
  return label ? `${label} ${year}` : value;
}

function formatRange(entry: ExperienceEntry): string {
  const end = entry.endDate === "Present" ? "Present" : formatDate(entry.endDate);
  return `${formatDate(entry.startDate)} – ${end}`;
}

function file(name: string, lines: OutputLine[]): FileNode {
  return { type: "file", name, lines };
}

function dir(name: string, children: FsNode[]): DirNode {
  return {
    type: "dir",
    name,
    children: Object.fromEntries(children.map((child) => [child.name, child])),
  };
}

const aboutFile = file("about.md", [
  heading("Sven Schilke — Data Science Architect, PhD"),
  blank(),
  text(
    "I'm a data science architect — which is a fancy way of saying I help turn complex analytical ideas into systems that actually work in the real world. My background is in scientific computing, applied geophysics, and machine learning.",
  ),
  blank(),
  text(
    "Over the years I've moved between research, consulting, and industry roles — from seismic signal processing in Paris to deep learning and AI architecture in Zürich. I enjoy connecting strong technical foundations with practical outcomes.",
  ),
  blank(),
  heading("What I care about"),
  bullet(
    "Technical depth — I like understanding how things work, whether it's the math inside a transformer or why a model behaves the way it does in production.",
  ),
  bullet(
    "Practical impact — a prototype is nice; a system that runs reliably and creates value is better.",
  ),
  bullet(
    "Keeping it clear — complexity is inevitable, jargon isn't. I try to explain things so they actually land.",
  ),
  blank(),
  heading("Outside of work"),
  text(
    "When I'm not wrangling ML pipelines, you'll find me outside — ski touring in winter, trailrunning in the warmer months, and swimming in lakes whenever I can.",
  ),
  blank(),
  text(
    "I also run a small army of Raspberry Pis out of sheer stubbornness. My homelab is more enthusiastic than elegant, but it keeps me happy.",
  ),
]);

const cvFile = file("cv.md", [
  heading(resume.name),
  accent(resume.currentRole),
  muted(`${resume.location} · ${resume.email}`),
  blank(),
  heading("Profile"),
  text(resume.summary),
  blank(),
  heading("Experience"),
  ...resume.experience.map((entry) =>
    text(`${formatRange(entry).padEnd(20)}  ${entry.company} — ${entry.role}`),
  ),
  muted("Role details: cd experience"),
  blank(),
  heading("Education"),
  ...resume.education.flatMap((entry) => [
    text(`${entry.startDate} – ${entry.endDate}  ${entry.qualification}`),
    muted(`${entry.institution}`),
  ]),
  blank(),
  heading("Skills"),
  ...Object.entries(resume.skills).flatMap(([category, items]) => [
    accent(category),
    text(items.join(" · ")),
  ]),
  blank(),
  heading("Languages"),
  text((resume.languages ?? []).join(" · ")),
  heading("Certifications"),
  ...(resume.certifications ?? []).map((certification) => bullet(certification)),
]);

const linkedIn = socialLinks.find((link) => link.platform === "linkedin");

const contactFile = file("contact.md", [
  heading("Contact"),
  text("Email and LinkedIn are the quickest ways to reach me."),
  blank(),
  {
    text: `email     ${resume.email}`,
    kind: "link",
    href: `mailto:${resume.email}`,
  },
  ...(linkedIn
    ? [
        {
          text: `linkedin  ${linkedIn.url.replace(/^https?:\/\/(www\.)?/, "")}`,
          kind: "link" as const,
          href: linkedIn.url,
        },
      ]
    : []),
  muted(`location  ${resume.location}`),
  blank(),
  muted("This terminal is read-only. My inbox is not."),
]);

const experienceFiles = resume.experience.map((entry) =>
  file(`${entry.slug}.md`, [
    heading(entry.role),
    accent(`${entry.company} — ${entry.location ?? ""}`),
    muted(formatRange(entry)),
    blank(),
    ...entry.achievements.map((achievement) => bullet(achievement)),
    ...(entry.tools && entry.tools.length > 0
      ? [blank(), muted(`tools: ${entry.tools.join(", ")}`)]
      : []),
  ]),
);

const experienceReadme = file("README.md", [
  heading("Experience"),
  muted("One file per role — newest first."),
  blank(),
  ...resume.experience.map((entry) =>
    text(
      `${`${entry.slug}.md`.padEnd(22)}${formatRange(entry).padEnd(20)}${entry.company} — ${entry.role}`,
    ),
  ),
  blank(),
  muted("Read a role: cat experience/viseca.md"),
]);

const experienceDir = dir("experience", [experienceReadme, ...experienceFiles]);

export const rootDir = dir("~", [aboutFile, cvFile, contactFile, experienceDir]);

export const bootLines = [
  "svenschilke.com shell 1.0.0 (tty1)",
  "mounting /home/guest ............... ok",
  "loading profile .................... ok",
  "starting shell ..................... ok",
];

export const welcomeLines: OutputLine[] = [
  accent("Welcome — this is Sven Schilke's interactive résumé."),
  muted("Data Science Architect, PhD · Zürich, Switzerland"),
  blank(),
  text("Type 'help' for commands, or start with 'whoami'."),
];
