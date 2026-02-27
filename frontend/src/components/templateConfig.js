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
export const categories = [
  { id: "all", name: "All Templates", icon: Folder },
  { id: "simple", name: "Simple", icon: Star },
  { id: "modern", name: "Modern", icon: Lightbulb },
  { id: "one-column", name: "One Column", icon: FileText },
  { id: "professional", name: "Professional", icon: Briefcase },
  { id: "ats", name: "ATS", icon: CheckCircle },
];

// Template configurations with categories
// Minimum 6 templates per category; screenshot templates (Galaxy, Eclipse, Aether, Orbit, Celestial, Solstice, Astral, Starburst, Comet, Astralis, Zenith) in correct categories
export const templates = [
  // ----- From screenshots: Simple category -----
  { id: "orbit", name: "Orbit", description: "Two-column layout with details and skills sidebar", PreviewComponent: Google, categories: ["simple", "one-column", "ats"] },
  { id: "celestial", name: "Celestial", description: "Clean two-column with summary and experience", PreviewComponent: Template8, categories: ["simple", "ats"] },
  { id: "solstice", name: "Solstice", description: "Single-column clean and minimal", PreviewComponent: Template9, categories: ["simple", "one-column", "ats"] },
  // ----- Astral, Starburst, Comet (photo-capable templates) -----
  { id: "astral", name: "Astral", description: "Includes a prominent profile image for a personal touch", PreviewComponent: Microsoft, categories: ["modern", "one-column"] },
  { id: "starburst", name: "Starburst", description: "Modern and professional with clean structured layout", PreviewComponent: Template14, categories: ["professional"] },
  { id: "comet", name: "Comet", description: "Vibrant template with dynamic color scheme and accents", PreviewComponent: Template13, categories: ["modern"] },
  // ----- From screenshots: ATS category -----
  { id: "galaxy", name: "Galaxy", description: "Clean two-column, ATS-friendly structure", PreviewComponent: Template8, categories: ["ats", "professional", "simple"] },
  { id: "eclipse", name: "Eclipse", description: "Single-column with bold headers, ATS-optimized", PreviewComponent: Template7, categories: ["ats", "modern", "one-column"] },
  { id: "aether", name: "Aether", description: "Professional single-column, clear sectioning", PreviewComponent: Template10, categories: ["ats", "professional", "one-column"] },
  // ----- From screenshots: Modern category -----
  { id: "astralis", name: "Astralis", description: "Modern with accent column and skill badges", PreviewComponent: Template13, categories: ["modern", "professional"] },
  { id: "zenith", name: "Zenith", description: "Minimalist two-column, clean and structured", PreviewComponent: Template12, categories: ["modern", "ats", "professional"] },
  // ----- Existing templates -----
  { id: "microsoft", name: "Modern", description: "Clean, corporate style", PreviewComponent: Microsoft, categories: ["modern", "one-column", "ats"] },
  { id: "google", name: "Classic", description: "Modern and minimalistic", PreviewComponent: Google, categories: ["simple", "modern", "one-column", "ats"] },
  { id: "meta", name: "Slate", description: "Elegant, serif font style", PreviewComponent: Meta, categories: ["professional", "one-column"] },
  { id: "template4", name: "Simple", description: "Clean and minimal", PreviewComponent: Template4, categories: ["simple", "one-column"] },
  { id: "template5", name: "Management", description: "Executive style", PreviewComponent: Template5, categories: ["professional", "one-column"] },
  { id: "template6", name: "Marketing Manager", description: "Marketing focused", PreviewComponent: Template6, categories: ["professional", "one-column"] },
  { id: "template7", name: "Software Engineer", description: "Technical style", PreviewComponent: Template7, categories: ["modern", "one-column"] },
  { id: "template8", name: "Two-Column", description: "ATS-friendly with sidebar", PreviewComponent: Template8, categories: ["ats", "professional"] },
  { id: "template9", name: "Minimalist", description: "Clean horizontal lines", PreviewComponent: Template9, categories: ["simple", "one-column", "ats"] },
  { id: "template10", name: "Professional", description: "Traditional style", PreviewComponent: Template10, categories: ["professional", "one-column", "ats"] },
  { id: "template11", name: "Clean Accent", description: "Single-column with borders", PreviewComponent: Template11, categories: ["simple", "one-column", "ats"] },
  { id: "template12", name: "Compact Dual", description: "Two-column layout", PreviewComponent: Template12, categories: ["ats", "professional"] },
  { id: "template13", name: "Modern Color", description: "Colored headers", PreviewComponent: Template13, categories: ["modern", "one-column", "ats"] },
  { id: "template14", name: "Executive", description: "Classic serif style", PreviewComponent: Template14, categories: ["professional", "one-column", "ats"] },
];
