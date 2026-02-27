import React, { forwardRef } from "react";
import useResumeStore from "../../store/useResumeStore";
import "./Template4.css";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const options = { year: "numeric", month: "short" };
  const date = new Date(dateStr);
  return isNaN(date) ? dateStr : date.toLocaleDateString("en-US", options);
};

const Template4 = forwardRef(({ data = {} }, ref) => {
  const { toggle } = useResumeStore();
  const {
    Name = "GABRIELLA TORRES",
    email = "example@example.com",
    phone = "(555) 555-5555",
    location = "Inglewood, CA 90306",
    objective = "",
    summary = "Empathetic nurse practitioner focused on providing quality care...",
    experience = [],
    education = [],
    skills = [],
    internships = [],
    certifications = [],
    projects = [],
    linkedin,
    github,
    languages,
    interests,
    achievements,
  } = data || {};

  const workItems = toggle === "experienced" ? experience : internships;
  const workTitle = toggle === "experienced" ? "Work History" : "Internships";

  return (
    <div ref={ref} className="template4-resume">
      <div className="template4-main-content">
        <header className="template4-header">
          <h1 className="template4-name">{Name}</h1>
          <div className="template4-contact-info">
            <p className="template4-contact-line">
              {phone && <><span className="template4-contact-item">{phone}</span> | </>}
              {email && <><span className="template4-contact-item">{email}</span> | </>}
              {linkedin && <><span className="template4-contact-item">{linkedin}</span> | </>}
              {location && <span className="template4-contact-item">{location}</span>}
            </p>
            {github && <p className="template4-contact-line"><span className="template4-contact-item">{github}</span></p>}
          </div>
        </header>

        <section className="template4-section">
          <h2 className="template4-section-title">Professional Summary</h2>
          <p className="template4-section-text">{toggle === "fresher" ? (objective || summary) : summary}</p>
        </section>

        <section className="template4-section">
          <h2 className="template4-section-title">Skills</h2>
          <div className="template4-skills-grid">
            {skills.map((skill, idx) => (
              <div key={idx} className="template4-skill-item">
                <span className="template4-skill-bullet"></span>
                <span>{skill}</span>
              </div>
            ))}
          </div>
        </section>

        {(experience.length > 0 || internships.length > 0) && (
          <section className="template4-section">
            <h2 className="template4-section-title">{workTitle}</h2>
            {(toggle === "experienced" ? experience : internships).map((item, idx) => (
              <div className="template4-experience-item" key={idx}>
                <div className="template4-experience-header">
                  <h3 className="template4-job-title">{toggle === "experienced" ? item.jobTitle : item.role}</h3>
                  <div className="template4-experience-meta">
                    <span className="template4-company">{item.company}, {item.location}</span>
                    <span className="template4-dates">{formatDate(item.startDate)} – {formatDate(item.endDate) || "Present"}</span>
                  </div>
                </div>
                <ul className="template4-description-list">
                  {(Array.isArray(item.description)
                    ? item.description
                    : (item.description || "").split("\n")
                  ).filter(Boolean).map((point, i) => (
                    <li key={i} className="template4-bullet-point">{point.replace(/^\s*•\s*/, "").trim()}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {education.length > 0 && (
          <section className="template4-section">
            <h2 className="template4-section-title">Education</h2>
            {education.map((edu, index) => (
              <div key={index} className="template4-education-item">
                <div className="template4-education-header">
                  <h3 className="template4-degree">{edu.degree}</h3>
                  <div className="template4-education-meta">
                    <span className="template4-university">{edu.school}, {edu.location}</span>
                    {edu.cgpa && <span className="template4-gpa">GPA: {edu.cgpa}</span>}
                  </div>
                </div>
                <div className="template4-education-dates">
                  {formatDate(edu.startDate)} – {formatDate(edu.endDate) || "Present"}
                </div>
              </div>
            ))}
          </section>
        )}

        {projects.length > 0 && (
          <section className="template4-section">
            <h2 className="template4-section-title">Projects</h2>
            {projects.map((proj, idx) => (
              <div className="template4-project-item" key={idx}>
                <div className="template4-project-header">
                  <h3 className="template4-project-title">{proj.title}</h3>
                  <div className="template4-project-meta">
                    <span className="template4-tech-stack">{proj.tech}</span>
                    <span className="template4-dates">{formatDate(proj.startDate)} – {formatDate(proj.endDate)}</span>
                  </div>
                </div>
                <ul className="template4-description-list">
                  {(Array.isArray(proj.description)
                    ? proj.description
                    : (proj.description || "").split("\n")
                  ).filter(Boolean).map((point, i) => (
                    <li key={i} className="template4-bullet-point">{point.replace(/^\s*•\s*/, "").trim()}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {certifications.length > 0 && (
          <section className="template4-section">
            <h2 className="template4-section-title">Certifications</h2>
            <ul className="template4-cert-list">
              {certifications.map((cert, idx) => (
                <li key={idx} className="template4-cert-item">
                  <span className="template4-cert-name">{cert.name}</span>
                  <span className="template4-cert-date">{formatDate(cert.date)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {achievements?.length > 0 && (
          <section className="template4-section">
            <h2 className="template4-section-title">Achievements</h2>
            {achievements.map((ach, idx) => (
              <div key={idx} className="template4-achievement-item">
                <div className="template4-achievement-header">
                  <h3 className="template4-achievement-title">{ach.title}</h3>
                  <span className="template4-dates">{formatDate(ach.Date)}</span>
                </div>
                <ul className="template4-description-list">
                  {Array.isArray(ach.description)
                    ? ach.description.map((point, i) => <li key={i} className="template4-bullet-point">{point}</li>)
                    : (ach.description || "")
                        .split("\n")
                        .filter(Boolean)
                        .map((point, i) => <li key={i} className="template4-bullet-point">{point.replace(/^\s*•\s*/, "").trim()}</li>)}
                </ul>
              </div>
            ))}
          </section>
        )}

        {(languages?.length > 0 || interests?.length > 0) && (
          <section className="template4-section">
            <div className="template4-languages-interests">
              {languages?.length > 0 && (
                <div className="template4-subsection">
                  <h3 className="template4-subsection-title">Languages</h3>
                  <ul className="template4-inline-list">
                    {languages.map((lang, idx) => (
                      <li key={idx}>{lang}</li>
                    ))}
                  </ul>
                </div>
              )}
              {interests?.length > 0 && (
                <div className="template4-subsection">
                  <h3 className="template4-subsection-title">Interests</h3>
                  <ul className="template4-inline-list">
                    {interests.map((interest, idx) => (
                      <li key={idx}>{interest}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
});

export default Template4;