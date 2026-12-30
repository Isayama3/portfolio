import { useState } from "react";
import { Link } from "react-router-dom";
import { profile, projects, linkAttrs, realLink, sendContact } from "../api.js";
import { STRINGS, fill, localize } from "../i18n.js";
import { CvLink, Reveal, WhatsAppButton, useHead } from "../ui.jsx";

function ProjectCard({ project, lang, featured }) {
  const t = STRINGS[lang];
  const to = `/${lang}/work/${project.slug}`;
  const links = [
    ["live", t.visit],
    ["play", t.play],
    ["repo", t.code],
  ].filter(([key]) => realLink(project.links[key]));

  return (
    <Reveal as="article" className={featured ? "feature" : "card"}>
      <Link to={to} className="thumb" tabIndex={-1} aria-hidden="true">
        <img src={project.cover} alt="" loading="lazy" />
      </Link>
      <div className="card-body">
        {featured && project.badge && <span className="badge">{project.badge}</span>}
        <h3>
          <Link to={to}>{project.title}</Link>
        </h3>
        {project.result && <p className="result">{project.result}</p>}
        <p>{project.what}</p>
        <p className="role">
          <strong>{t.myPart}: </strong>
          {project.role}
        </p>
        <div className="card-links">
          {links.map(([key, label], i) => (
            <a
              key={key}
              className={featured ? `btn btn-sm ${i ? "btn-ghost" : "btn-primary"}` : "text-link"}
              href={project.links[key]}
              {...linkAttrs(project.links[key])}
              aria-label={`${label}: ${project.title}`}
            >
              {label}
            </a>
          ))}
          <Link className="text-link" to={to} aria-label={`${t.details}: ${project.title}`}>
            {t.details} <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

const EMPTY = { name: "", email: "", message: "" };

function ContactForm({ lang }) {
  const t = STRINGS[lang].form;
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // "sent" | "failed"
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const found = {};
    if (!values.name.trim()) found.name = "needName";
    if (!values.email.trim()) found.email = "needEmail";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) found.email = "badEmail";
    if (!values.message.trim()) found.message = "needMessage";
    setErrors(found);
    setStatus(null);
    const first = Object.keys(found)[0];
    if (first) {
      form.elements[first].focus();
      return;
    }
    setBusy(true);
    try {
      await sendContact(values);
      setStatus("sent");
      setValues(EMPTY);
    } catch (err) {
      console.warn(err.message);
      setStatus("failed");
    } finally {
      setBusy(false);
    }
  }

  const field = (name, Tag, extra) => (
    <label>
      <span>{t[name]}</span>
      <Tag
        name={name}
        placeholder={t[`${name}Ph`]}
        value={values[name]}
        onChange={(e) => {
          setValues({ ...values, [name]: e.target.value });
          setErrors({ ...errors, [name]: undefined });
        }}
        aria-required="true"
        aria-invalid={errors[name] ? "true" : undefined}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        {...extra}
      />
      {errors[name] && (
        <em className="field-error" id={`${name}-error`} role="alert">
          {t[errors[name]]}
        </em>
      )}
    </label>
  );

  return (
    <form className="panel contact-form" onSubmit={onSubmit} noValidate>
      <h3>{STRINGS[lang].formTitle}</h3>
      {field("name", "input", { autoComplete: "name" })}
      {field("email", "input", { type: "email", autoComplete: "email", dir: "ltr" })}
      {field("message", "textarea", { rows: 4 })}
      <button type="submit" className="btn btn-ghost form-send" disabled={busy}>
        {busy ? t.sending : t.send}
      </button>
      {status && (
        <p className={`status ${status === "sent" ? "ok" : "error"}`} role="status">
          {t[status]}
        </p>
      )}
    </form>
  );
}

function SectionHead({ kicker, title }) {
  return (
    <div className="section-head">
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
    </div>
  );
}

export default function Home({ lang }) {
  const t = STRINGS[lang];
  const p = localize(profile, lang);
  const list = projects.map((project) => localize(project, lang));
  const email = realLink(profile.links.email);
  const github = realLink(profile.links.github);
  const linkedin = realLink(profile.links.linkedin);
  useHead(lang, "", t.metaTitle, t.metaDescription);

  return (
    <main>
      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="who">
            <span
              className="avatar"
              role="img"
              aria-label={fill(t.photoAlt, { name: p.name })}
              style={{ backgroundImage: `url(${profile.photo})` }}
            />
            <div>
              <strong>{p.name}</strong>
              <span>{p.role}</span>
            </div>
          </div>
          <p className="availability">
            <span className="pulse-dot" aria-hidden="true" />
            {p.availability}
          </p>
          <h1>{p.headline}</h1>
          <p className="lead">{p.intro}</p>
          <div className="actions">
            <WhatsAppButton lang={lang} />
            <Link className="btn btn-ghost" to={`/${lang}#work`}>
              {t.seeWork}
            </Link>
          </div>
        </div>
        <div className="hero-photo">
          <img src={profile.photo} alt={fill(t.photoAlt, { name: p.name })} />
        </div>
      </section>

      <section className="section" id="work">
        <SectionHead kicker={t.workKicker} title={t.workTitle} />
        <div className="features">
          {list.filter((x) => x.featured).map((project) => (
            <ProjectCard key={project.slug} project={project} lang={lang} featured />
          ))}
        </div>

        <Reveal className="cta">
          <div>
            <h2>{t.ctaTitle}</h2>
            <p>{t.ctaBody}</p>
          </div>
          <WhatsAppButton lang={lang} />
        </Reveal>

        <h2 className="more-title">{t.moreTitle}</h2>
        <div className="grid">
          {list.filter((x) => !x.featured).map((project) => (
            <ProjectCard key={project.slug} project={project} lang={lang} />
          ))}
        </div>
      </section>

      <section className="section" id="services">
        <SectionHead kicker={t.servicesKicker} title={t.servicesTitle} />
        <div className="services">
          {p.services.map((svc) => (
            <Reveal as="article" key={svc.title} className="panel">
              <h3>{svc.title}</h3>
              <p>{svc.body}</p>
              <ul className="ticks">
                {svc.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" id="about">
        <SectionHead kicker={t.aboutKicker} title={t.aboutTitle} />
        <p className="lead about-text">{p.about}</p>

        <ol className="jobs" id="experience">
          {p.experience.map((job) => (
            <li key={`${job.org}-${job.years}`} className="job">
              <p className="job-years">{job.years}</p>
              <div>
                <h3>{job.title}</h3>
                <p className="job-org">{job.org}</p>
                <p>{job.note}</p>
                {job.bullets?.length > 0 && (
                  <details>
                    <summary aria-label={`${t.showDetails}: ${job.org}`}>{t.showDetails}</summary>
                    <p className="job-meta">{job.meta}</p>
                    <ul className="ticks">
                      {job.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="panel" id="credentials">
          <h3>{t.courses}</h3>
          <ul className="ticks">
            {/* the degree is already in the experience list */}
            {p.credentials
              .filter((c) => !c.years)
              .map((c) => (
                <li key={c.title}>
                  {c.title} · {c.org}
                </li>
              ))}
          </ul>
        </div>

        <details className="panel tools" id="skills">
          <summary>{t.tools}</summary>
          <div className="tool-groups">
            {p.techGroups.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul className="chips">
                  {group.items.map((item) => (
                    <li key={item} dir="auto">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
      </section>

      <section className="section" id="contact">
        <SectionHead kicker={t.contactKicker} title={t.contactTitle} />
        <p className="lead">{t.contactLead}</p>
        <div className="contact-grid">
          <div className="contact-aside">
            <WhatsAppButton lang={lang} />
            {email && (
              <a className="panel contact-line" href={`mailto:${email}`}>
                <small>{t.email}</small>
                <bdi dir="ltr">{email}</bdi>
              </a>
            )}
            {profile.phone && (
              <a className="panel contact-line" href={`tel:${profile.phone.replace(/\s/g, "")}`}>
                <small>{t.phone}</small>
                <bdi dir="ltr">{profile.phone}</bdi>
              </a>
            )}
            <div className="card-links">
              {linkedin && (
                <a className="text-link" href={linkedin} {...linkAttrs(linkedin)}>
                  LinkedIn
                </a>
              )}
              {github && (
                <a className="text-link" href={github} {...linkAttrs(github)}>
                  GitHub
                </a>
              )}
              <CvLink lang={lang} className="text-link" />
            </div>
          </div>
          <ContactForm lang={lang} />
        </div>
      </section>
    </main>
  );
}
