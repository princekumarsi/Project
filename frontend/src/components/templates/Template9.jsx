import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template9.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template9 = forwardRef(({ data = {} }, ref) => {
  const { toggle } = useResumeStore();
  const {
    Name = "JANE SMITH",
    email = "jane.smith@email.com",
    phone = "(555) 987-6543",
    location = "San Francisco, CA",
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
    <div ref={ref} className="template9-resume">
      {/* Header */}
      <header className="template9-header">
        <div className="template9-name-section">
          <h1 className="template9-name">{Name}</h1>
          {jobTitle && <p className="template9-title">{jobTitle}</p>}
        </div>
        <div className="template9-contact-section">
          <div className="template9-contact-row">
            {phone && <span className="template9-contact-item">{phone}</span>}
            {email && <span className="template9-contact-item">{email}</span>}
          </div>
          <div className="template9-contact-row">
            {location && <span className="template9-contact-item">{location}</span>}
            {linkedin && <span className="template9-contact-item">{linkedin}</span>}
            {github && <span className="template9-contact-item">{github}</span>}
          </div>
        </div>
      </header>

      {/* Summary/Objective */}
      {toggle === "experienced" && summary && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            PROFESSIONAL SUMMARY
            <span className="template9-title-line"></span>
          </h2>
          <p className="template9-text">{summary}</p>
        </section>
      )}

      {toggle === "fresher" && objective && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            CAREER OBJECTIVE
            <span className="template9-title-line"></span>
          </h2>
          <p className="template9-text">{objective}</p>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            TECHNICAL SKILLS
            <span className="template9-title-line"></span>
          </h2>
          <div className="template9-skills-container">
            {skills.map((skill, idx) => (
              <span key={idx} className="template9-skill-tag">{skill}</span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            PROFESSIONAL EXPERIENCE
            <span className="template9-title-line"></span>
          </h2>
          {experience.map((item, idx) => (
            <div key={idx} className="template9-work-item">
              <div className="template9-work-header">
                <div className="template9-work-left">
                  <h3 className="template9-work-role">{item.jobTitle}</h3>
                  <p className="template9-work-company">{item.company}</p>
                  {item.location && (
                    <p className="template9-work-location">{item.location}</p>
                  )}
                </div>
                <div className="template9-work-right">
                  <span className="template9-work-date">
                    {formatDate(item.startDate)} — {formatDate(item.endDate) || "Present"}
                  </span>
                </div>
              </div>
              <ul className="template9-work-duties">
                {(Array.isArray(item.description)
                  ? item.description
                  : (item.description || "")
                      .split("\n")
                      .filter(Boolean)
                      .map((point) => point.replace(/^[-•]\s*/, "").trim())
                ).map((point, i) => (
                  <li key={i} className="template9-duty">{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Internships */}
      {internships.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            INTERNSHIPS
            <span className="template9-title-line"></span>
          </h2>
          {internships.map((item, idx) => (
            <div key={idx} className="template9-work-item">
              <div className="template9-work-header">
                <div className="template9-work-left">
                  <h3 className="template9-work-role">{item.jobTitle || item.role}</h3>
                  <p className="template9-work-company">{item.company}</p>
                  {item.location && (
                    <p className="template9-work-location">{item.location}</p>
                  )}
                </div>
                <div className="template9-work-right">
                  <span className="template9-work-date">
                    {formatDate(item.startDate)} — {formatDate(item.endDate) || "Present"}
                  </span>
                </div>
              </div>
              <ul className="template9-work-duties">
                {(Array.isArray(item.description)
                  ? item.description
                  : (item.description || "")
                      .split("\n")
                      .filter(Boolean)
                      .map((point) => point.replace(/^[-•]\s*/, "").trim())
                ).map((point, i) => (
                  <li key={i} className="template9-duty">{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            EDUCATION
            <span className="template9-title-line"></span>
          </h2>
          {education.map((edu, idx) => (
            <div key={idx} className="template9-education-item">
              <div className="template9-education-header">
                <div className="template9-education-left">
                  <h3 className="template9-degree">{edu.degree}</h3>
                  <p className="template9-school">{edu.school}</p>
                  {edu.location && (
                    <p className="template9-school-location">{edu.location}</p>
                  )}
                  {edu.cgpa && <p className="template9-cgpa">CGPA: {edu.cgpa}</p>}
                </div>
                <div className="template9-education-right">
                  <span className="template9-education-date">
                    {edu.startDate} — {edu.endDate || "Present"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            PROJECTS
            <span className="template9-title-line"></span>
          </h2>
          {projects.map((proj, idx) => (
            <div key={idx} className="template9-project-item">
              <div className="template9-project-header">
                <h3 className="template9-project-name">{proj.title}</h3>
                {(proj.startDate || proj.endDate) && (
                  <span className="template9-project-date">
                    {formatDate(proj.startDate)} — {formatDate(proj.endDate)}
                  </span>
                )}
              </div>
              {proj.tech && (
                <p className="template9-project-tech">Tech Stack: {proj.tech}</p>
              )}
              <ul className="template9-project-points">
                {(Array.isArray(proj.description)
                  ? proj.description
                  : (proj.description || "")
                      .split("\n")
                      .filter(Boolean)
                      .map((point) => point.replace(/^[-•]\s*/, "").trim())
                ).map((point, i) => (
                  <li key={i} className="template9-project-point">{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            CERTIFICATIONS
            <span className="template9-title-line"></span>
          </h2>
          <div className="template9-certifications">
            {certifications.map((cert, idx) => (
              <div key={idx} className="template9-cert">
                <span className="template9-cert-name">{cert.name}</span>
                {cert.issuer && (
                  <span className="template9-cert-separator">•</span>
                )}
                {cert.issuer && (
                  <span className="template9-cert-issuer">{cert.issuer}</span>
                )}
                {cert.Date && (
                  <span className="template9-cert-date"> — {formatDate(cert.Date)}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            ACHIEVEMENTS
            <span className="template9-title-line"></span>
          </h2>
          {achievements.map((ach, idx) => (
            <div key={idx} className="template9-achievement-item">
              <div className="template9-achievement-header">
                <h3 className="template9-achievement-name">{ach.title}</h3>
                {ach.Date && (
                  <span className="template9-achievement-date">{formatDate(ach.Date)}</span>
                )}
              </div>
              {ach.description && (
                <ul className="template9-achievement-points">
                  {(Array.isArray(ach.description)
                    ? ach.description
                    : (ach.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point) => point.replace(/^[-•]\s*/, "").trim())
                  ).map((point, i) => (
                    <li key={i} className="template9-achievement-point">{point}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Languages */}
      {languages.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            LANGUAGES
            <span className="template9-title-line"></span>
          </h2>
          <p className="template9-languages">{languages.join(" • ")}</p>
        </section>
      )}

      {/* Interests */}
      {interests.length > 0 && (
        <section className="template9-section">
          <h2 className="template9-section-title">
            <span className="template9-title-line"></span>
            INTERESTS
            <span className="template9-title-line"></span>
          </h2>
          <p className="template9-interests">{interests.join(" • ")}</p>
        </section>
      )}
    </div>
  );
});

export default Template9;
