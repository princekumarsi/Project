import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template8.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template8 = forwardRef(({ data = {} }, ref) => {
  const { toggle } = useResumeStore();
  const {
    Name = "JOHN DOE",
    email = "john.doe@email.com",
    phone = "(555) 123-4567",
    location = "New York, NY",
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
    <div ref={ref} className="template8-resume">
      <div className="template8-container">
        {/* Left Sidebar */}
        <aside className="template8-sidebar">
          {/* Header in Sidebar */}
          <div className="template8-sidebar-header">
            <h1 className="template8-name">{Name}</h1>
            {jobTitle && <p className="template8-job-title">{jobTitle}</p>}
          </div>

          {/* Contact Info */}
          <section className="template8-sidebar-section">
            <h2 className="template8-sidebar-title">CONTACT</h2>
            <div className="template8-contact-details">
              {phone && (
                <div className="template8-contact-item">
                  <span className="template8-contact-label">Phone:</span>
                  <span>{phone}</span>
                </div>
              )}
              {email && (
                <div className="template8-contact-item">
                  <span className="template8-contact-label">Email:</span>
                  <span>{email}</span>
                </div>
              )}
              {location && (
                <div className="template8-contact-item">
                  <span className="template8-contact-label">Location:</span>
                  <span>{location}</span>
                </div>
              )}
              {linkedin && (
                <div className="template8-contact-item">
                  <span className="template8-contact-label">LinkedIn:</span>
                  <span className="template8-link">{linkedin}</span>
                </div>
              )}
              {github && (
                <div className="template8-contact-item">
                  <span className="template8-contact-label">GitHub:</span>
                  <span className="template8-link">{github}</span>
                </div>
              )}
            </div>
          </section>

          {/* Skills */}
          {skills.length > 0 && (
            <section className="template8-sidebar-section">
              <h2 className="template8-sidebar-title">SKILLS</h2>
              <ul className="template8-skills-list">
                {skills.map((skill, idx) => (
                  <li key={idx} className="template8-skill-item">{skill}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <section className="template8-sidebar-section">
              <h2 className="template8-sidebar-title">LANGUAGES</h2>
              <ul className="template8-skills-list">
                {languages.map((lang, idx) => (
                  <li key={idx} className="template8-skill-item">{lang}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <section className="template8-sidebar-section">
              <h2 className="template8-sidebar-title">CERTIFICATIONS</h2>
              <ul className="template8-cert-list">
                {certifications.map((cert, idx) => (
                  <li key={idx} className="template8-cert-item">
                    <div className="template8-cert-name">{cert.name}</div>
                    {cert.issuer && (
                      <div className="template8-cert-issuer">{cert.issuer}</div>
                    )}
                    {cert.Date && (
                      <div className="template8-cert-date">{formatDate(cert.Date)}</div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        {/* Main Content */}
        <main className="template8-main">
          {/* Summary/Objective */}
          {toggle === "experienced" && summary && (
            <section className="template8-section">
              <h2 className="template8-main-title">PROFESSIONAL SUMMARY</h2>
              <p className="template8-summary-text">{summary}</p>
            </section>
          )}

          {toggle === "fresher" && objective && (
            <section className="template8-section">
              <h2 className="template8-main-title">CAREER OBJECTIVE</h2>
              <p className="template8-summary-text">{objective}</p>
            </section>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <section className="template8-section">
              <h2 className="template8-main-title">PROFESSIONAL EXPERIENCE</h2>
              {experience.map((item, idx) => (
                <div key={idx} className="template8-experience-item">
                  <div className="template8-experience-header">
                    <div className="template8-experience-title-group">
                      <h3 className="template8-job-title">{item.jobTitle}</h3>
                      <span className="template8-company">{item.company}</span>
                      {item.location && (
                        <span className="template8-location">{item.location}</span>
                      )}
                    </div>
                    <span className="template8-date">
                      {formatDate(item.startDate)} - {formatDate(item.endDate) || "Present"}
                    </span>
                  </div>
                  <ul className="template8-description-list">
                    {(Array.isArray(item.description)
                      ? item.description
                      : (item.description || "")
                          .split("\n")
                          .filter(Boolean)
                          .map((point) => point.replace(/^[-•]\s*/, "").trim())
                    ).map((point, i) => (
                      <li key={i} className="template8-bullet">{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {/* Internships */}
          {internships.length > 0 && (
            <section className="template8-section">
              <h2 className="template8-main-title">INTERNSHIPS</h2>
              {internships.map((item, idx) => (
                <div key={idx} className="template8-experience-item">
                  <div className="template8-experience-header">
                    <div className="template8-experience-title-group">
                      <h3 className="template8-job-title">{item.jobTitle || item.role}</h3>
                      <span className="template8-company">{item.company}</span>
                      {item.location && (
                        <span className="template8-location">{item.location}</span>
                      )}
                    </div>
                    <span className="template8-date">
                      {formatDate(item.startDate)} - {formatDate(item.endDate) || "Present"}
                    </span>
                  </div>
                  <ul className="template8-description-list">
                    {(Array.isArray(item.description)
                      ? item.description
                      : (item.description || "")
                          .split("\n")
                          .filter(Boolean)
                          .map((point) => point.replace(/^[-•]\s*/, "").trim())
                    ).map((point, i) => (
                      <li key={i} className="template8-bullet">{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {/* Education */}
          {education.length > 0 && (
            <section className="template8-section">
              <h2 className="template8-main-title">EDUCATION</h2>
              {education.map((edu, idx) => (
                <div key={idx} className="template8-education-item">
                  <div className="template8-education-header">
                    <div>
                      <h3 className="template8-degree">{edu.degree}</h3>
                      <p className="template8-school">{edu.school}</p>
                      {edu.location && (
                        <p className="template8-school-location">{edu.location}</p>
                      )}
                      {edu.cgpa && (
                        <p className="template8-cgpa">CGPA: {edu.cgpa}</p>
                      )}
                    </div>
                    <span className="template8-date">
                      {edu.startDate} - {edu.endDate || "Present"}
                    </span>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <section className="template8-section">
              <h2 className="template8-main-title">PROJECTS</h2>
              {projects.map((proj, idx) => (
                <div key={idx} className="template8-project-item">
                  <div className="template8-project-header">
                    <h3 className="template8-project-title">{proj.title}</h3>
                    {proj.tech && (
                      <span className="template8-project-tech">{proj.tech}</span>
                    )}
                  </div>
                  {(proj.startDate || proj.endDate) && (
                    <span className="template8-date">
                      {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                    </span>
                  )}
                  <ul className="template8-description-list">
                    {(Array.isArray(proj.description)
                      ? proj.description
                      : (proj.description || "")
                          .split("\n")
                          .filter(Boolean)
                          .map((point) => point.replace(/^[-•]\s*/, "").trim())
                    ).map((point, i) => (
                      <li key={i} className="template8-bullet">{point}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {/* Achievements */}
          {achievements.length > 0 && (
            <section className="template8-section">
              <h2 className="template8-main-title">ACHIEVEMENTS</h2>
              {achievements.map((ach, idx) => (
                <div key={idx} className="template8-achievement-item">
                  <div className="template8-achievement-header">
                    <h3 className="template8-achievement-title">{ach.title}</h3>
                    {ach.Date && (
                      <span className="template8-date">{formatDate(ach.Date)}</span>
                    )}
                  </div>
                  {ach.description && (
                    <ul className="template8-description-list">
                      {(Array.isArray(ach.description)
                        ? ach.description
                        : (ach.description || "")
                            .split("\n")
                            .filter(Boolean)
                            .map((point) => point.replace(/^[-•]\s*/, "").trim())
                      ).map((point, i) => (
                        <li key={i} className="template8-bullet">{point}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Interests */}
          {interests.length > 0 && (
            <section className="template8-section">
              <h2 className="template8-main-title">INTERESTS</h2>
              <p className="template8-interests">{interests.join(", ")}</p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
});

export default Template8;
