import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template14.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template14 = forwardRef(({ data = {} }, ref) => {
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
    <div ref={ref} className="template14-resume">
      <div className="resume-inner">
        {/* Header */}
        <header className="template14-header">
          <div className="template14-header-content">
            {photo && (
              <img src={photo} alt="" style={{ width: "72px", height: "72px", objectFit: "cover", borderRadius: "8px", marginRight: "1rem", flexShrink: 0 }} />
            )}
            <div>
              <h1 className="template14-name">{Name}</h1>
              {jobTitle && <p className="template14-job-title">{jobTitle}</p>}
            </div>
            <div className="template14-contact">
              {phone && <div className="template14-contact-item">{phone}</div>}
              {email && <div className="template14-contact-item">{email}</div>}
              {location && <div className="template14-contact-item">{location}</div>}
              {linkedin && <div className="template14-contact-item">{linkedin}</div>}
              {github && <div className="template14-contact-item">{github}</div>}
            </div>
          </div>
        </header>

        {/* Summary/Objective */}
        {toggle === "experienced" && summary && (
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">PROFESSIONAL SUMMARY</span>
            </h2>
            <div className="template14-divider"></div>
            <p className="template14-text">{summary}</p>
          </section>
        )}

        {toggle === "fresher" && objective && (
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">CAREER OBJECTIVE</span>
            </h2>
            <div className="template14-divider"></div>
            <p className="template14-text">{objective}</p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">PROFESSIONAL EXPERIENCE</span>
            </h2>
            <div className="template14-divider"></div>
            {experience.map((exp, idx) => (
              <div key={idx} className="template14-item">
                <div className="template14-item-header">
                  <div>
                    <strong className="template14-item-title">{exp.jobTitle || exp.role}</strong>
                    <span className="template14-item-company"> | {exp.company}</span>
                    {exp.location && <span className="template14-item-location">, {exp.location}</span>}
                  </div>
                  <span className="template14-item-date">
                    {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                  </span>
                </div>
                <ul className="template14-list">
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
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">INTERNSHIPS</span>
            </h2>
            <div className="template14-divider"></div>
            {internships.map((intern, idx) => (
              <div key={idx} className="template14-item">
                <div className="template14-item-header">
                  <div>
                    <strong className="template14-item-title">{intern.jobTitle || intern.role}</strong>
                    <span className="template14-item-company"> | {intern.company}</span>
                    {intern.location && <span className="template14-item-location">, {intern.location}</span>}
                  </div>
                  <span className="template14-item-date">
                    {formatDate(intern.startDate)} - {formatDate(intern.endDate)}
                  </span>
                </div>
                <ul className="template14-list">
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
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">PROJECTS</span>
            </h2>
            <div className="template14-divider"></div>
            {projects.map((proj, idx) => (
              <div key={idx} className="template14-item">
                <div className="template14-item-header">
                  <div>
                    <strong className="template14-item-title">{proj.title}</strong>
                    {proj.tech && <span className="template14-item-company"> | {proj.tech}</span>}
                  </div>
                  <span className="template14-item-date">
                    {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                  </span>
                </div>
                <ul className="template14-list">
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
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">EDUCATION</span>
            </h2>
            <div className="template14-divider"></div>
            {education.map((edu, idx) => (
              <div key={idx} className="template14-item">
                <div className="template14-item-header">
                  <div>
                    <strong className="template14-item-title">{edu.degree}</strong>
                    <span className="template14-item-company"> | {edu.school}</span>
                    {edu.location && <span className="template14-item-location">, {edu.location}</span>}
                  </div>
                  <span className="template14-item-date">
                    {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                  </span>
                </div>
                {edu.cgpa && <p className="template14-text">CGPA: {edu.cgpa}</p>}
              </div>
            ))}
          </section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">TECHNICAL SKILLS</span>
            </h2>
            <div className="template14-divider"></div>
            <ul className="template14-list template14-skills-list">
              {skills.map((skill, idx) => (
                <li key={idx}>{skill}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">ACHIEVEMENTS</span>
            </h2>
            <div className="template14-divider"></div>
            {achievements.map((ach, idx) => (
              <div key={idx} className="template14-item">
                <strong className="template14-item-title">{ach.title}</strong>
                {ach.description && (
                  <ul className="template14-list">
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
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">CERTIFICATIONS</span>
            </h2>
            <div className="template14-divider"></div>
            <ul className="template14-list">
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
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">LANGUAGES</span>
            </h2>
            <div className="template14-divider"></div>
            <ul className="template14-list template14-skills-list">
              {languages.map((lang, idx) => (
                <li key={idx}>{lang}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Interests */}
        {interests.length > 0 && (
          <section className="template14-section">
            <h2 className="template14-section-title">
              <span className="template14-title-text">INTERESTS</span>
            </h2>
            <div className="template14-divider"></div>
            <ul className="template14-list template14-skills-list">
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

export default Template14;
