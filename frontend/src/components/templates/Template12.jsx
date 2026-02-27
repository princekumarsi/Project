import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template12.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template12 = forwardRef(({ data = {} }, ref) => {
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
    <div ref={ref} className="template12-resume">
      <div className="resume-inner">
        {/* Header */}
        <header className="template12-header">
          <div className="template12-header-main">
            <h1 className="template12-name">{Name}</h1>
            {jobTitle && <p className="template12-job-title">{jobTitle}</p>}
          </div>
          <div className="template12-contact">
            {phone && <div className="template12-contact-item">{phone}</div>}
            {email && <div className="template12-contact-item">{email}</div>}
            {location && <div className="template12-contact-item">{location}</div>}
            {linkedin && <div className="template12-contact-item">{linkedin}</div>}
            {github && <div className="template12-contact-item">{github}</div>}
          </div>
        </header>

        <div className="template12-content">
          {/* Left Column */}
          <div className="template12-left">
            {/* Summary/Objective */}
            {toggle === "experienced" && summary && (
              <section className="template12-section">
                <h2 className="template12-section-title">SUMMARY</h2>
                <p className="template12-text">{summary}</p>
              </section>
            )}

            {toggle === "fresher" && objective && (
              <section className="template12-section">
                <h2 className="template12-section-title">OBJECTIVE</h2>
                <p className="template12-text">{objective}</p>
              </section>
            )}

            {/* Experience */}
            {experience.length > 0 && (
              <section className="template12-section">
                <h2 className="template12-section-title">EXPERIENCE</h2>
                {experience.map((exp, idx) => (
                  <div key={idx} className="template12-item">
                    <div className="template12-item-title-row">
                      <strong className="template12-item-title">{exp.jobTitle || exp.role}</strong>
                      <span className="template12-item-date">
                        {formatDate(exp.startDate)} - {formatDate(exp.endDate)}
                      </span>
                    </div>
                    <div className="template12-item-company">{exp.company}{exp.location && `, ${exp.location}`}</div>
                    <ul className="template12-list">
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
              <section className="template12-section">
                <h2 className="template12-section-title">INTERNSHIPS</h2>
                {internships.map((intern, idx) => (
                  <div key={idx} className="template12-item">
                    <div className="template12-item-title-row">
                      <strong className="template12-item-title">{intern.jobTitle || intern.role}</strong>
                      <span className="template12-item-date">
                        {formatDate(intern.startDate)} - {formatDate(intern.endDate)}
                      </span>
                    </div>
                    <div className="template12-item-company">{intern.company}{intern.location && `, ${intern.location}`}</div>
                    <ul className="template12-list">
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
              <section className="template12-section">
                <h2 className="template12-section-title">PROJECTS</h2>
                {projects.map((proj, idx) => (
                  <div key={idx} className="template12-item">
                    <div className="template12-item-title-row">
                      <strong className="template12-item-title">{proj.title}</strong>
                      <span className="template12-item-date">
                        {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                      </span>
                    </div>
                    {proj.tech && <div className="template12-item-company">{proj.tech}</div>}
                    <ul className="template12-list">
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

            {/* Achievements */}
            {achievements.length > 0 && (
              <section className="template12-section">
                <h2 className="template12-section-title">ACHIEVEMENTS</h2>
                {achievements.map((ach, idx) => (
                  <div key={idx} className="template12-item">
                    <strong className="template12-item-title">{ach.title}</strong>
                    {ach.description && (
                      <ul className="template12-list">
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
          </div>

          {/* Right Column */}
          <div className="template12-right">
            {/* Education */}
            {education.length > 0 && (
              <section className="template12-section">
                <h2 className="template12-section-title">EDUCATION</h2>
                {education.map((edu, idx) => (
                  <div key={idx} className="template12-item">
                    <strong className="template12-item-title">{edu.degree}</strong>
                    <div className="template12-item-company">{edu.school}{edu.location && `, ${edu.location}`}</div>
                    <div className="template12-item-date">
                      {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                    </div>
                    {edu.cgpa && <div className="template12-text">CGPA: {edu.cgpa}</div>}
                  </div>
                ))}
              </section>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <section className="template12-section">
                <h2 className="template12-section-title">SKILLS</h2>
                <ul className="template12-list">
                  {skills.map((skill, idx) => (
                    <li key={idx}>{skill}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
              <section className="template12-section">
                <h2 className="template12-section-title">CERTIFICATIONS</h2>
                <ul className="template12-list">
                  {certifications.map((cert, idx) => (
                    <li key={idx}>
                      <strong>{cert.name}</strong><br />
                      {cert.issuer} ({formatDate(cert.Date)})
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Languages */}
            {languages.length > 0 && (
              <section className="template12-section">
                <h2 className="template12-section-title">LANGUAGES</h2>
                <ul className="template12-list">
                  {languages.map((lang, idx) => (
                    <li key={idx}>{lang}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Interests */}
            {interests.length > 0 && (
              <section className="template12-section">
                <h2 className="template12-section-title">INTERESTS</h2>
                <ul className="template12-list">
                  {interests.map((interest, idx) => (
                    <li key={idx}>{interest}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default Template12;
