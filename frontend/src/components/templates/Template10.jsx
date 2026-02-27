import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template10.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template10 = forwardRef(({ data = {} }, ref) => {
  const { toggle } = useResumeStore();
  const {
    Name = "ROBERT JOHNSON",
    email = "robert.johnson@email.com",
    phone = "(555) 456-7890",
    location = "Chicago, IL",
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
    <div ref={ref} className="template10-resume">
      {/* Header */}
      <header className="template10-header">
        <div className="template10-header-content">
          {photo && (
            <img src={photo} alt="" className="template10-photo" style={{ width: "72px", height: "72px", objectFit: "cover", borderRadius: "8px", marginRight: "1rem", flexShrink: 0 }} />
          )}
          <div className="template10-name-block">
            <h1 className="template10-name">{Name}</h1>
            {jobTitle && <p className="template10-subtitle">{jobTitle}</p>}
          </div>
          <div className="template10-header-bar"></div>
          <div className="template10-contact-block">
            <div className="template10-contact-line">
              {phone && <span>{phone}</span>}
              {phone && email && <span className="template10-separator">|</span>}
              {email && <span>{email}</span>}
            </div>
            <div className="template10-contact-line">
              {location && <span>{location}</span>}
              {location && linkedin && <span className="template10-separator">|</span>}
              {linkedin && <span>{linkedin}</span>}
              {linkedin && github && <span className="template10-separator">|</span>}
              {github && <span>{github}</span>}
            </div>
          </div>
        </div>
      </header>

      {/* Summary/Objective */}
      {toggle === "experienced" && summary && (
        <section className="template10-section">
          <h2 className="template10-section-header">PROFESSIONAL SUMMARY</h2>
          <div className="template10-content">
            <p className="template10-summary">{summary}</p>
          </div>
        </section>
      )}

      {toggle === "fresher" && objective && (
        <section className="template10-section">
          <h2 className="template10-section-header">CAREER OBJECTIVE</h2>
          <div className="template10-content">
            <p className="template10-summary">{objective}</p>
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">TECHNICAL SKILLS</h2>
          <div className="template10-content">
            <div className="template10-skills-grid">
              {skills.map((skill, idx) => (
                <div key={idx} className="template10-skill-box">
                  {skill}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">PROFESSIONAL EXPERIENCE</h2>
          <div className="template10-content">
            {experience.map((item, idx) => (
              <div key={idx} className="template10-entry">
                <div className="template10-entry-header">
                  <div className="template10-entry-title-area">
                    <h3 className="template10-position">{item.jobTitle}</h3>
                    <p className="template10-organization">
                      {item.company}
                      {item.location && `, ${item.location}`}
                    </p>
                  </div>
                  <div className="template10-entry-date-area">
                    <span className="template10-dates">
                      {formatDate(item.startDate)} - {formatDate(item.endDate) || "Present"}
                    </span>
                  </div>
                </div>
                <ul className="template10-accomplishments">
                  {(Array.isArray(item.description)
                    ? item.description
                    : (item.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point) => point.replace(/^[-•]\s*/, "").trim())
                  ).map((point, i) => (
                    <li key={i} className="template10-accomplishment">{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Internships */}
      {internships.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">INTERNSHIPS</h2>
          <div className="template10-content">
            {internships.map((item, idx) => (
              <div key={idx} className="template10-entry">
                <div className="template10-entry-header">
                  <div className="template10-entry-title-area">
                    <h3 className="template10-position">{item.jobTitle || item.role}</h3>
                    <p className="template10-organization">
                      {item.company}
                      {item.location && `, ${item.location}`}
                    </p>
                  </div>
                  <div className="template10-entry-date-area">
                    <span className="template10-dates">
                      {formatDate(item.startDate)} - {formatDate(item.endDate) || "Present"}
                    </span>
                  </div>
                </div>
                <ul className="template10-accomplishments">
                  {(Array.isArray(item.description)
                    ? item.description
                    : (item.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point) => point.replace(/^[-•]\s*/, "").trim())
                  ).map((point, i) => (
                    <li key={i} className="template10-accomplishment">{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">EDUCATION</h2>
          <div className="template10-content">
            {education.map((edu, idx) => (
              <div key={idx} className="template10-entry">
                <div className="template10-entry-header">
                  <div className="template10-entry-title-area">
                    <h3 className="template10-degree-title">{edu.degree}</h3>
                    <p className="template10-institution">
                      {edu.school}
                      {edu.location && `, ${edu.location}`}
                    </p>
                    {edu.cgpa && (
                      <p className="template10-cgpa-info">CGPA: {edu.cgpa}</p>
                    )}
                  </div>
                  <div className="template10-entry-date-area">
                    <span className="template10-dates">
                      {edu.startDate} - {edu.endDate || "Present"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">PROJECTS</h2>
          <div className="template10-content">
            {projects.map((proj, idx) => (
              <div key={idx} className="template10-entry">
                <div className="template10-entry-header">
                  <div className="template10-entry-title-area">
                    <h3 className="template10-project-title">{proj.title}</h3>
                    {proj.tech && (
                      <p className="template10-project-tech">Technologies: {proj.tech}</p>
                    )}
                  </div>
                  {(proj.startDate || proj.endDate) && (
                    <div className="template10-entry-date-area">
                      <span className="template10-dates">
                        {formatDate(proj.startDate)} - {formatDate(proj.endDate)}
                      </span>
                    </div>
                  )}
                </div>
                <ul className="template10-accomplishments">
                  {(Array.isArray(proj.description)
                    ? proj.description
                    : (proj.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point) => point.replace(/^[-•]\s*/, "").trim())
                  ).map((point, i) => (
                    <li key={i} className="template10-accomplishment">{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">CERTIFICATIONS</h2>
          <div className="template10-content">
            <div className="template10-cert-list">
              {certifications.map((cert, idx) => (
                <div key={idx} className="template10-cert-item">
                  <span className="template10-cert-name">{cert.name}</span>
                  {cert.issuer && (
                    <>
                      <span className="template10-cert-divider">•</span>
                      <span className="template10-cert-org">{cert.issuer}</span>
                    </>
                  )}
                  {cert.Date && (
                    <>
                      <span className="template10-cert-divider">•</span>
                      <span className="template10-cert-date">{formatDate(cert.Date)}</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">ACHIEVEMENTS</h2>
          <div className="template10-content">
            {achievements.map((ach, idx) => (
              <div key={idx} className="template10-entry">
                <div className="template10-entry-header">
                  <h3 className="template10-achievement-title">{ach.title}</h3>
                  {ach.Date && (
                    <div className="template10-entry-date-area">
                      <span className="template10-dates">{formatDate(ach.Date)}</span>
                    </div>
                  )}
                </div>
                {ach.description && (
                  <ul className="template10-accomplishments">
                    {(Array.isArray(ach.description)
                      ? ach.description
                      : (ach.description || "")
                          .split("\n")
                          .filter(Boolean)
                          .map((point) => point.replace(/^[-•]\s*/, "").trim())
                    ).map((point, i) => (
                      <li key={i} className="template10-accomplishment">{point}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Languages */}
      {languages.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">LANGUAGES</h2>
          <div className="template10-content">
            <p className="template10-languages">{languages.join(" • ")}</p>
          </div>
        </section>
      )}

      {/* Interests */}
      {interests.length > 0 && (
        <section className="template10-section">
          <h2 className="template10-section-header">INTERESTS</h2>
          <div className="template10-content">
            <p className="template10-interests">{interests.join(" • ")}</p>
          </div>
        </section>
      )}
    </div>
  );
});

export default Template10;
