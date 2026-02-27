import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template13.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template13 = forwardRef(({ data = {} }, ref) => {
  const { toggle } = useResumeStore();
  const {
    Name = "",
    email = "",
    phone = "",
    location = "",
    photo,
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
    <div ref={ref} className="template13-resume">
      <div className="resume-inner">
        {/* Header */}
        <header className="template13-header">
          {photo && (
            <img src={photo} alt="" style={{ width: "72px", height: "72px", objectFit: "cover", borderRadius: "8px", marginBottom: "0.5rem", display: "block" }} />
          )}
          <h1 className="template13-name">{Name}</h1>
          {jobTitle && <p className="template13-job-title">{jobTitle}</p>}
          <div className="template13-contact">
            {phone && <span>{phone}</span>}
            {phone && email && <span className="template13-separator">|</span>}
            {email && <span>{email}</span>}
            {email && location && <span className="template13-separator">|</span>}
            {location && <span>{location}</span>}
            {location && linkedin && <span className="template13-separator">|</span>}
            {linkedin && <span>{linkedin}</span>}
            {linkedin && github && <span className="template13-separator">|</span>}
            {github && <span>{github}</span>}
          </div>
        </header>

        {/* Summary/Objective */}
        {toggle === "experienced" && summary && (
          <section className="template13-section">
            <h2 className="template13-section-title">PROFESSIONAL SUMMARY</h2>
            <p className="template13-text">{summary}</p>
          </section>
        )}

        {toggle === "fresher" && objective && (
          <section className="template13-section">
            <h2 className="template13-section-title">CAREER OBJECTIVE</h2>
            <p className="template13-text">{objective}</p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section className="template13-section">
            <h2 className="template13-section-title">PROFESSIONAL EXPERIENCE</h2>
            {experience.map((exp, idx) => (
              <div key={idx} className="template13-item">
                <div className="template13-item-header">
                  <div>
                    <strong className="template13-item-title">{exp.jobTitle || exp.role}</strong>
                    <span className="template13-item-company">, {exp.company}</span>
                    {exp.location && <span className="template13-item-location"> • {exp.location}</span>}
                  </div>
                  <span className="template13-item-date">
                    {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                  </span>
                </div>
                <ul className="template13-list">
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
          <section className="template13-section">
            <h2 className="template13-section-title">INTERNSHIPS</h2>
            {internships.map((intern, idx) => (
              <div key={idx} className="template13-item">
                <div className="template13-item-header">
                  <div>
                    <strong className="template13-item-title">{intern.jobTitle || intern.role}</strong>
                    <span className="template13-item-company">, {intern.company}</span>
                    {intern.location && <span className="template13-item-location"> • {intern.location}</span>}
                  </div>
                  <span className="template13-item-date">
                    {formatDate(intern.startDate)} - {formatDate(intern.endDate)}
                  </span>
                </div>
                <ul className="template13-list">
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
          <section className="template13-section">
            <h2 className="template13-section-title">PROJECTS</h2>
            {projects.map((proj, idx) => (
              <div key={idx} className="template13-item">
                <div className="template13-item-header">
                  <div>
                    <strong className="template13-item-title">{proj.title}</strong>
                    {proj.tech && <span className="template13-item-company"> • {proj.tech}</span>}
                  </div>
                  <span className="template13-item-date">
                    {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                  </span>
                </div>
                <ul className="template13-list">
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
          <section className="template13-section">
            <h2 className="template13-section-title">EDUCATION</h2>
            {education.map((edu, idx) => (
              <div key={idx} className="template13-item">
                <div className="template13-item-header">
                  <div>
                    <strong className="template13-item-title">{edu.degree}</strong>
                    <span className="template13-item-company">, {edu.school}</span>
                    {edu.location && <span className="template13-item-location"> • {edu.location}</span>}
                  </div>
                  <span className="template13-item-date">
                    {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                  </span>
                </div>
                {edu.cgpa && <p className="template13-text">CGPA: {edu.cgpa}</p>}
              </div>
            ))}
          </section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <section className="template13-section">
            <h2 className="template13-section-title">TECHNICAL SKILLS</h2>
            <ul className="template13-list template13-skills-list">
              {skills.map((skill, idx) => (
                <li key={idx}>{skill}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <section className="template13-section">
            <h2 className="template13-section-title">ACHIEVEMENTS</h2>
            {achievements.map((ach, idx) => (
              <div key={idx} className="template13-item">
                <strong className="template13-item-title">{ach.title}</strong>
                {ach.description && (
                  <ul className="template13-list">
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
          <section className="template13-section">
            <h2 className="template13-section-title">CERTIFICATIONS</h2>
            <ul className="template13-list">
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
          <section className="template13-section">
            <h2 className="template13-section-title">LANGUAGES</h2>
            <ul className="template13-list template13-skills-list">
              {languages.map((lang, idx) => (
                <li key={idx}>{lang}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Interests */}
        {interests.length > 0 && (
          <section className="template13-section">
            <h2 className="template13-section-title">INTERESTS</h2>
            <ul className="template13-list template13-skills-list">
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

export default Template13;
