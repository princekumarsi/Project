import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template11.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template11 = forwardRef(({ data = {} }, ref) => {
  const { toggle } = useResumeStore();
  const {
    Name = "",
    email = "",
    phone = "",
    location = "",
    linkedin,
    github,
    objective = "",
    summary = "",
    experience = [],
    education = [],
    skills = [],
    internships = [],
    certifications = [],
    projects = [],
    languages = [],
    interests = [],
    achievements = [],
    jobTitle = "",
  } = data || {};

  return (
    <div ref={ref} className="template11-resume">
      <div className="resume-inner">
        {/* Header */}
        <header className="template11-header">
          <h1 className="template11-name">{Name}</h1>
          {jobTitle && <p className="template11-job-title">{jobTitle}</p>}
          <div className="template11-contact">
            {phone && <span>{phone}</span>}
            {phone && email && <span className="template11-separator">•</span>}
            {email && <span>{email}</span>}
            {email && location && <span className="template11-separator">•</span>}
            {location && <span>{location}</span>}
            {location && linkedin && <span className="template11-separator">•</span>}
            {linkedin && <span>{linkedin}</span>}
            {linkedin && github && <span className="template11-separator">•</span>}
            {github && <span>{github}</span>}
          </div>
        </header>

        {/* Summary/Objective */}
        {toggle === "experienced" && summary && (
          <section className="template11-section">
            <h2 className="template11-section-title">PROFESSIONAL SUMMARY</h2>
            <p className="template11-text">{summary}</p>
          </section>
        )}

        {toggle === "fresher" && objective && (
          <section className="template11-section">
            <h2 className="template11-section-title">CAREER OBJECTIVE</h2>
            <p className="template11-text">{objective}</p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">PROFESSIONAL EXPERIENCE</h2>
            {experience.map((exp, idx) => (
              <div key={idx} className="template11-item">
                <div className="template11-item-header">
                  <div>
                    <strong className="template11-item-title">{exp.jobTitle || exp.role}</strong>
                    <span className="template11-item-company"> — {exp.company}</span>
                    {exp.location && <span className="template11-item-location">, {exp.location}</span>}
                  </div>
                  <span className="template11-item-date">
                    {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                  </span>
                </div>
                <ul className="template11-list">
                  {Array.isArray(exp.description)
                    ? exp.description.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))
                    : (exp.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point, i) => (
                          <li key={i}>{point.replace(/^\s*•\s*/, "").trim()}</li>
                        ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {/* Internships */}
        {internships.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">INTERNSHIPS</h2>
            {internships.map((intern, idx) => (
              <div key={idx} className="template11-item">
                <div className="template11-item-header">
                  <div>
                    <strong className="template11-item-title">{intern.jobTitle || intern.role}</strong>
                    <span className="template11-item-company"> — {intern.company}</span>
                    {intern.location && <span className="template11-item-location">, {intern.location}</span>}
                  </div>
                  <span className="template11-item-date">
                    {formatDate(intern.startDate)} - {formatDate(intern.endDate)}
                  </span>
                </div>
                <ul className="template11-list">
                  {Array.isArray(intern.description)
                    ? intern.description.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))
                    : (intern.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point, i) => (
                          <li key={i}>{point.replace(/^\s*•\s*/, "").trim()}</li>
                        ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">PROJECTS</h2>
            {projects.map((proj, idx) => (
              <div key={idx} className="template11-item">
                <div className="template11-item-header">
                  <div>
                    <strong className="template11-item-title">{proj.title}</strong>
                    {proj.tech && <span className="template11-item-company"> — {proj.tech}</span>}
                  </div>
                  <span className="template11-item-date">
                    {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                  </span>
                </div>
                <ul className="template11-list">
                  {Array.isArray(proj.description)
                    ? proj.description.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))
                    : (proj.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point, i) => (
                          <li key={i}>{point.replace(/^\s*•\s*/, "").trim()}</li>
                        ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">EDUCATION</h2>
            {education.map((edu, idx) => (
              <div key={idx} className="template11-item">
                <div className="template11-item-header">
                  <div>
                    <strong className="template11-item-title">{edu.degree}</strong>
                    <span className="template11-item-company"> — {edu.school}</span>
                    {edu.location && <span className="template11-item-location">, {edu.location}</span>}
                  </div>
                  <span className="template11-item-date">
                    {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                  </span>
                </div>
                {edu.cgpa && <p className="template11-text">CGPA: {edu.cgpa}</p>}
              </div>
            ))}
          </section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">TECHNICAL SKILLS</h2>
            <ul className="template11-list template11-skills-list">
              {skills.map((skill, idx) => (
                <li key={idx}>{skill}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">ACHIEVEMENTS</h2>
            {achievements.map((ach, idx) => (
              <div key={idx} className="template11-item">
                <strong className="template11-item-title">{ach.title}</strong>
                {ach.description && (
                  <ul className="template11-list">
                    {Array.isArray(ach.description)
                      ? ach.description.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))
                      : (ach.description || "")
                          .split("\n")
                          .filter(Boolean)
                          .map((point, i) => (
                            <li key={i}>{point.replace(/^\s*•\s*/, "").trim()}</li>
                          ))}
                  </ul>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">CERTIFICATIONS</h2>
            <ul className="template11-list">
              {certifications.map((cert, idx) => (
                <li key={idx}>
                  <strong>{cert.name}</strong> — {cert.issuer} ({formatDate(cert.Date)})
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Languages */}
        {languages.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">LANGUAGES</h2>
            <ul className="template11-list template11-skills-list">
              {languages.map((lang, idx) => (
                <li key={idx}>{lang}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Interests */}
        {interests.length > 0 && (
          <section className="template11-section">
            <h2 className="template11-section-title">INTERESTS</h2>
            <ul className="template11-list template11-skills-list">
              {interests.map((interest, idx) => (
                <li key={idx}>{interest}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
});

export default Template11;
