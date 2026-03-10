import { Folder, Star, Lightbulb, FileText, Briefcase, CheckCircle } from "lucide-react";
import Microsoft from "./templates/Microsoft";
import Google from "./templates/Google";
import Meta from "./templates/Meta";
import Template4 from "./templates/Template4";
import Template5 from "./templates/Template5";
import Template6 from "./templates/Template6";
import Template7 from "./templates/Template7";
import Template8 from "./templates/Template8";
import Template9 from "./templates/Template9";
import Template10 from "./templates/Template10";
import Template11 from "./templates/Template11";
import Template12 from "./templates/Template12";
import Template13 from "./templates/Template13";
import Template14 from "./templates/Template14";
import Template16 from "./templates/Template16";

// Dummy data for template preview thumbnails
export const dummyData = {
  Name: "Rahul Verma",
  jobTitle: "Full Stack Developer",
  email: "rahul.verma@example.com",
  phone: "+91-9876543210",
  location: "Bangalore, India",
  linkedin: "https://linkedin.com/in/rahulverma",
  github: "https://github.com/rahulverma",
  summary:
    "Detail-oriented and passionate full stack developer with 2+ years of experience building scalable web applications using MERN stack.",
  objective:
    "To leverage my technical and problem-solving skills to contribute to a forward-thinking tech company.",
  experience: [
    {
      jobTitle: "Software Engineer",
      company: "TechNova Solutions",
      startDate: "June 2022",
      endDate: "Present",
      description:
        "Developed and maintained full stack web applications using React, Node.js, and MongoDB.",
    },
  ],
  internship: [
    {
      jobTitle: "Web Development Intern",
      company: "CodeWave",
      startDate: "Jan 2022",
      endDate: "May 2022",
      description:
        "Worked on frontend modules using HTML, CSS, JavaScript, and React.",
    },
  ],
  education: [
    {
      degree: "Bachelor of Technology",
      school: "Indian Institute of Technology, Delhi",
      level: "Undergraduate",
      startDate: "2018",
      endDate: "2022",
      cgpa: "8.5/10",
    },
  ],
  skills: ["JavaScript", "React.js", "Node.js", "MongoDB", "Express", "Git", "HTML", "CSS"],
  languages: ["English", "Hindi"],
  interests: ["Photography", "Open Source", "Chess"],
  achievements: [
    { title: "LeetCode 500+ Problems", description: "Top 10% rankings in contests." },
    { title: "Winner - Smart India Hackathon 2021", description: "Led team of 4 for road safety solution." },
  ],
  projects: [
    {
      title: "College Connect Portal",
      startDate: "Feb 2022",
      endDate: "May 2022",
      tech: "React, Node.js, MongoDB",
      description: ["Built MERN platform for students.", "Auth, file uploads, real-time chat."],
    },
  ],
  certifications: [
    { name: "Full Stack Web Development", issuer: "Coursera - Meta", Date: "April 2023" },
    { name: "Data Structures & Algorithms", issuer: "Udemy", Date: "December 2022" },
  ],
};

// Category definitions
// For now, hide category tabs/types in the UI by exporting an empty array.
// The template grid will still work, but without "Simple / Modern / ATS" labels.
export const categories = [];

// Template configurations with categories
// For now, only expose a limited set of templates in the UI.
// Other templates still exist and can be rendered for existing resumes,
// but they are hidden from the template selection grid.
export const templates = [
  // Celestial
  {
    id: "celestial",
    name: "Celestial",
    description: "Clean two-column with summary and experience",
    PreviewComponent: Template8,
    categories: ["simple", "ats"],
  },

  // Zenith
  {
    id: "zenith",
    name: "Zenith",
    description: "Minimalist two-column, clean and structured",
    PreviewComponent: Template12,
    categories: ["modern", "ats", "professional"],
  },

  // Executive (base Template14)
  {
    id: "template14",
    name: "Executive",
    description: "Classic serif style",
    PreviewComponent: Template14,
    categories: ["professional", "one-column", "ats"],
  },

  // Academic (new single-column dense academic CV)
  {
    id: "academic",
    name: "Academic",
    description: "Dense academic-style one-page CV",
    PreviewComponent: Template16,
    categories: ["one-column", "ats", "professional"],
  },
];
