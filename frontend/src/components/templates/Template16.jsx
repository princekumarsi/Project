import React, { forwardRef } from "react";
import "./Template16.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template16 = forwardRef(({ data = {} }, ref) => {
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
    internships = [],
    education = [],
    skills = [],
    projects = [],
    achievements = [],
    certifications = [],
    languages = [],
    interests = [],
    jobTitle = "",
  } = data || {};

  // Split skills into comma-separated groups for compact rows
  const skillLines =
    Array.isArray(skills) && skills.length ? [skills.join(", ")] : [];

  return (
    <div ref={ref} className="template16-resume">
      {/* Header */}
      <header className="template16-header">
        <div className="template16-header-left">
          <h1 className="template16-name">{Name}</h1>
          {jobTitle && <p className="template16-job-title">{jobTitle}</p>}
        </div>
        <div className="template16-header-right">
          {email && <div className="template16-contact-line">{email}</div>}
          {phone && <div className="template16-contact-line">{phone}</div>}
          {(location || linkedin || github) && (
            <div className="template16-contact-line">
              {[location, linkedin, github].filter(Boolean).join(" | ")}
            </div>
          )}
        </div>
      </header>

      <main className="template16-main">
        {/* Summary / Objective */}
        {(summary || objective) && (
          <section className="template16-section">
            <h2 className="template16-section-title">
              {summary ? "PROFESSIONAL SUMMARY" : "CAREER OBJECTIVE"}
            </h2>
            <div className="template16-bullet-line">
              {summary || objective}
            </div>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">EDUCATION</h2>
            {education.map((edu, idx) => (
              <div key={idx} className="template16-row">
                <div className="template16-row-main">
                  <div className="template16-row-title">
                    <span className="template16-bold">{edu.school}</span>
                    {edu.location && (
                      <span className="template16-location"> — {edu.location}</span>
                    )}
                  </div>
                  {edu.degree && (
                    <div className="template16-subline">
                      {edu.degree}
                      {edu.cgpa && `; CGPA: ${edu.cgpa}`}
                    </div>
                  )}
                </div>
                <div className="template16-row-dates">
                  {edu.startDate || edu.endDate
                    ? `${edu.startDate || ""} – ${edu.endDate || "Present"}`
                    : ""}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Skills Summary */}
        {skillLines.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">SKILLS SUMMARY</h2>
            {skillLines.map((line, idx) => (
              <div key={idx} className="template16-bullet-line">
                {line}
              </div>
            ))}
          </section>
        )}

        {/* Experience */}
        {Array.isArray(experience) && experience.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">EXPERIENCE</h2>
            {experience.map((exp, idx) => {
              const points = Array.isArray(exp.description)
                ? exp.description
                : (exp.description || "")
                    .split("\n")
                    .filter(Boolean)
                    .map((p) => p.replace(/^[-•]\s*/, "").trim());
              return (
                <div key={`exp-${idx}`} className="template16-block">
                  <div className="template16-row">
                    <div className="template16-row-main">
                      <div className="template16-row-title">
                        <span className="template16-bold">
                          {exp.jobTitle || exp.role}
                        </span>
                        {exp.company && (
                          <span className="template16-company">
                            {" "}
                            — {exp.company}
                          </span>
                        )}
                      </div>
                      {exp.location && (
                        <div className="template16-subline">{exp.location}</div>
                      )}
                    </div>
                    <div className="template16-row-dates">
                      {formatDate(exp.startDate)} –{" "}
                      {formatDate(exp.endDate) || "Present"}
                    </div>
                  </div>
                  {points.length > 0 && (
                    <ul className="template16-list">
                      {points.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Internships */}
        {Array.isArray(internships) && internships.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">INTERNSHIPS</h2>
            {internships.map((intern, idx) => {
              const points = Array.isArray(intern.description)
                ? intern.description
                : (intern.description || "")
                    .split("\n")
                    .filter(Boolean)
                    .map((p) => p.replace(/^[-•]\s*/, "").trim());
              return (
                <div key={`intern-${idx}`} className="template16-block">
                  <div className="template16-row">
                    <div className="template16-row-main">
                      <div className="template16-row-title">
                        <span className="template16-bold">
                          {intern.jobTitle || intern.role}
                        </span>
                        {intern.company && (
                          <span className="template16-company">
                            {" "}
                            — {intern.company}
                          </span>
                        )}
                      </div>
                      {intern.location && (
                        <div className="template16-subline">
                          {intern.location}
                        </div>
                      )}
                    </div>
                    <div className="template16-row-dates">
                      {formatDate(intern.startDate)} –{" "}
                      {formatDate(intern.endDate) || "Present"}
                    </div>
                  </div>
                  {points.length > 0 && (
                    <ul className="template16-list">
                      {points.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Projects */}
        {Array.isArray(projects) && projects.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">PROJECTS</h2>
            {projects.map((proj, idx) => {
              const points = Array.isArray(proj.description)
                ? proj.description
                : (proj.description || "")
                    .split("\n")
                    .filter(Boolean)
                    .map((p) => p.replace(/^[-•]\s*/, "").trim());
              return (
                <div key={`proj-${idx}`} className="template16-block">
                  <div className="template16-row">
                    <div className="template16-row-main">
                      <div className="template16-row-title">
                        <span className="template16-bold">{proj.title}</span>
                        {proj.tech && (
                          <span className="template16-company">
                            {" "}
                            — {proj.tech}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="template16-row-dates">
                      {formatDate(proj.startDate)} –{" "}
                      {formatDate(proj.endDate)}
                    </div>
                  </div>
                  {points.length > 0 && (
                    <ul className="template16-list">
                      {points.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Achievements */}
        {Array.isArray(achievements) && achievements.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">ACHIEVEMENTS</h2>
            <ul className="template16-list">
              {achievements.map((ach, idx) => (
                <li key={idx}>
                  <span className="template16-bold">{ach.title}</span>
                  {ach.description && ` — ${ach.description}`}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Interests */}
        {Array.isArray(certifications) && certifications.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">CERTIFICATIONS</h2>
            <ul className="template16-list">
              {certifications.map((cert, idx) => (
                <li key={`cert-${idx}`}>
                  <span className="template16-bold">{cert.name}</span>
                  {cert.issuer && ` — ${cert.issuer}`}
                  {cert.Date && ` (${formatDate(cert.Date)})`}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Languages */}
        {Array.isArray(languages) && languages.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">LANGUAGES</h2>
            <div className="template16-bullet-line">
              {languages.join(", ")}
            </div>
          </section>
        )}

        {/* Interests */}
        {Array.isArray(interests) && interests.length > 0 && (
          <section className="template16-section">
            <h2 className="template16-section-title">INTERESTS</h2>
            <div className="template16-bullet-line">
              {interests.join(", ")}
            </div>
          </section>
        )}
      </main>
    </div>
  );
});

export default Template16;

