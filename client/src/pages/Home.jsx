import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getProjects, linkAttrs, realLink, sendContact } from "../api.js";
import { useCountUp, useInView, useLightRail } from "../hooks.js";

function WhatsAppIcon({ size = 14 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.84c0 1.99.58 3.84 1.6 5.42L2 22l4.9-1.7a9.86 9.86 0 0 0 5.14 1.42h.01c5.46 0 9.89-4.4 9.89-9.84C21.94 6.4 17.5 2 12.04 2Zm5.77 14.01c-.24.67-1.4 1.23-1.94 1.3-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.79-4.18-4.93-4.37-.14-.19-1.17-1.56-1.17-2.97 0-1.41.74-2.1 1-2.39.26-.29.57-.36.76-.36h.55c.18 0 .41-.07.64.49.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.2-.15.32-.3.49-.14.17-.3.38-.43.51-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.94 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.17-.2.7-.81.89-1.09.19-.28.37-.23.63-.14.26.1 1.65.78 1.93.92.28.14.47.21.54.33.07.12.07.68-.17 1.35Z" />
    </svg>
  );
}

function GitHubIcon({ size = 15 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12 .3a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.4-1.34-1.77-1.34-1.77-1.1-.75.08-.74.08-.74 1.22.09 1.86 1.25 1.86 1.25 1.08 1.85 2.83 1.32 3.52 1.01.11-.78.42-1.32.76-1.62-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.49 5.93.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 .3Z" />
    </svg>
  );
}

function LightRail({ className = "", children }) {
  const [ref, progress] = useLightRail();
  return (
    <div
      ref={ref}
      className={`light-rail ${className}`.trim()}
      style={{ "--rail-progress": progress }}
    >
      <div className="light-rail-track" aria-hidden="true">
        <div className="light-rail-fill" />
      </div>
      {children}
    </div>
  );
}

function TechIcon({ slug }) {
  const [failed, setFailed] = useState(false);
  // Express (and a few others) ship black marks — force light on dark tiles.
  const darkMarks = new Set(["express"]);
  // Simple Icons redis is the company mark — use Devicon's database cube instead.
  const overrides = {
    redis: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/redis/redis-original.svg",
  };
  const color = darkMarks.has(slug) ? "ffffff" : "";
  const src = overrides[slug] || `https://cdn.simpleicons.org/${slug}${color ? `/${color}` : ""}`;
  if (failed || !slug) return null;
  return (
    <img
      className="tech-icon"
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function AiNote({ text }) {
  const [before, ...rest] = text.split("Wanas");
  if (!rest.length) return <p className="hero-note">{text}</p>;
  return (
    <p className="hero-note">
      {before}
      <Link className="text-link" to="/work/wanas">
        Wanas
      </Link>
      {rest.join("Wanas")}
    </p>
  );
}

function CardLink({ project, children }) {
  if (project.external) {
    return (
      <a href={project.external} {...linkAttrs(project.external)}>
        {children}
      </a>
    );
  }
  return <Link to={`/work/${project.slug}`}>{children}</Link>;
}

function Reveal({ children, className = "", delay = 0 }) {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={`reveal${inView ? " is-in" : ""} ${className}`.trim()}
      style={{ transitionDelay: inView ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

function Stat({ value, suffix, label, active, style }) {
  const n = useCountUp(value, active);
  return (
    <div className="stat" style={style}>
      <div className="stat-value">
        {n}
        {suffix}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function TypeLine({ phrases }) {
  const list = useMemo(
    () => (phrases?.length ? phrases : ["Senior Backend Engineer"]),
    [phrases]
  );
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const full = list[index % list.length];
    const speed = deleting ? 40 : 70;
    const pause =
      full === text && !deleting ? 1400 : deleting && text === "" ? 400 : speed;

    const t = setTimeout(() => {
      if (!deleting && text === full) {
        setDeleting(true);
        return;
      }
      if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => (i + 1) % list.length);
        return;
      }
      setText(full.slice(0, text.length + (deleting ? -1 : 1)));
    }, pause);

    return () => clearTimeout(t);
  }, [text, deleting, index, list]);

  return (
    <p className="hero-typed">
      Professional <span className="accent-text">{text}</span>
      <span className="caret" aria-hidden="true">
        |
      </span>
    </p>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setStatus(null);
    setBusy(true);
    try {
      await sendContact({ name, email, message });
      setStatus({ ok: true, text: "Message sent. Thanks." });
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setStatus({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <label>
        <span>Your name</span>
        <input
          name="name"
          placeholder="John Doe"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </label>
      <label>
        <span>Your email</span>
        <input
          name="email"
          type="email"
          placeholder="john@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label>
        <span>Message</span>
        <textarea
          name="message"
          rows={5}
          placeholder="Tell me about the project or backend you need…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </label>
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Sending…" : "Send Message"}
      </button>
      {status && (
        <p className={status.ok ? "status ok" : "status error"} role={status.ok ? "status" : "alert"}>
          {status.text}
        </p>
      )}
    </form>
  );
}

export default function Home({ profile }) {
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [pillar, setPillar] = useState(0);
  const [statsRef, statsInView] = useInView();
  const [photoOk, setPhotoOk] = useState(true);

  useEffect(() => {
    getProjects().then(setProjects).catch(() => setProjects([]));
  }, []);

  useEffect(() => {
    if (!location.hash || !profile) return;
    const id = location.hash.slice(1);
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const jump = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    const t = window.setTimeout(jump, 80);
    return () => window.clearTimeout(t);
  }, [location.hash, profile, location.pathname]);

  const email = realLink(profile?.links?.email);
  const github = realLink(profile?.links?.github);
  const linkedin = realLink(profile?.links?.linkedin);
  const whatsapp = realLink(profile?.links?.whatsapp);

  if (!profile) {
    return (
      <main className="loading-screen">
        <div className="loader-pulse" />
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main>
      <section className="hero" id="top">
        <div className="hero-copy">
          <Reveal>
            <div className="eyebrow">
              <span className="pulse-dot" aria-hidden="true" />
              <span className="eyebrow-text">{profile.availability}</span>
            </div>
          </Reveal>
          <Reveal delay={60}>
            <h1>
              Hi, I&apos;m
              <br />
              <span className="accent-text">{profile.name}</span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <TypeLine phrases={profile.typedRoles} />
            <p className="hero-lead">{profile.intro}</p>
            {profile.aiNote ? <AiNote text={profile.aiNote} /> : null}
          </Reveal>
          <Reveal delay={160} className="hero-stack">
            {["Laravel", "PHP", "Node.js", "TypeScript", "PostgreSQL", "Redis", "Docker"].map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
          </Reveal>
          <Reveal delay={200} className="hero-actions">
            <a className="btn btn-primary" href="#contact">
              Let&apos;s Talk →
            </a>
            <a className="btn btn-ghost" href={profile.cv || "/cv.pdf"} download="Ahmed-Ismail-CV.pdf">
              Download CV
            </a>
          </Reveal>
        </div>

        <Reveal delay={100} className="hero-visual">
          <div className="photo-wrap">
            <span className="photo-aura" aria-hidden="true" />
            <span className="float-icon fi-1" aria-hidden="true">
              {"</>"}
            </span>
            <span className="float-icon fi-2" aria-hidden="true">
              DB
            </span>
            <span className="float-icon fi-3" aria-hidden="true">
              API
            </span>
            <div className="photo-frame">
              {photoOk && (
                <img
                  className="photo"
                  src={profile.photo || "/images/profile.jpg"}
                  alt={profile.fullName || profile.name}
                  onError={() => setPhotoOk(false)}
                />
              )}
              {!photoOk && (
                <div className="photo-placeholder is-visible">
                  <span>Add your photo</span>
                  <code>client/public/images/profile.jpg</code>
                </div>
              )}
            </div>
          </div>
          <div className={`hero-stats${statsInView ? " is-live" : ""}`} ref={statsRef}>
            {profile.stats.map((s, i) => (
              <Stat
                key={s.label}
                value={s.value}
                suffix={s.suffix}
                label={s.label}
                active={statsInView}
                style={{ "--stat-i": i }}
              />
            ))}
          </div>
        </Reveal>
      </section>

      <p className="discover">
        Discover
        <span aria-hidden="true">↓</span>
      </p>

      <section className="section" id="about">
        <div className="about-split">
          <Reveal>
            <p className="section-kicker">About Me</p>
            <h2>
              Crafting <span className="accent-text">Reliable</span> Backends
            </h2>
            <p className="hero-lead">{profile.about}</p>
            <a className="text-link" href="#contact">
              Let&apos;s work together ↗
            </a>
          </Reveal>
          <div className="pillars">
            {profile.aboutPillars?.map((item, i) => (
              <Reveal key={item.title} delay={i * 60}>
                <button
                  type="button"
                  className={`pillar${pillar === i ? " is-open" : ""}`}
                  onClick={() => setPillar(i)}
                >
                  <div className="pillar-head">
                    <span className="pillar-num">0{i + 1}</span>
                    <strong>{item.title}</strong>
                  </div>
                  {pillar === i && (
                    <div className="pillar-body">
                      <p>{item.body}</p>
                      <div className="chip-row">
                        {item.tags.map((t) => (
                          <span key={t} className="chip gold">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="credentials">
        <Reveal className="section-head">
          <p className="section-kicker">Credentials</p>
          <h2>
            Licenses & <span className="accent-text">Certifications</span>
          </h2>
        </Reveal>
        <LightRail className="timeline">
          {profile.credentials?.map((c, i) => (
            <Reveal key={c.title} delay={i * 70} className={`timeline-row ${i % 2 ? "right" : "left"}`}>
              <article className="timeline-card">
                <span className="date-pill">{c.org}</span>
                <h3>{c.title}</h3>
                {c.years && <p className="muted">{c.years}</p>}
                <p>{c.body}</p>
                <div className="chip-row">
                  {c.tags.map((t) => (
                    <span key={t} className="chip gold">
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </LightRail>
      </section>

      <section className="section" id="skills">
        <Reveal className="section-head">
          <p className="section-kicker">Technical Arsenal</p>
          <h2>
            Tech <span className="accent-text">Stack</span> & Skills
          </h2>
        </Reveal>
        <Reveal delay={60} className="tech-panel">
          <div className="tech-panel-head">
            <h3>Tech Stack</h3>
            <span className="tech-panel-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M12 3 4 7.5 12 12l8-4.5L12 3Z" />
                <path d="M4 12 12 16.5 20 12" />
                <path d="M4 16.5 12 21l8-4.5" />
              </svg>
            </span>
          </div>
          <ul className="tech-core">
            {(profile.techCore || []).map((item) => (
              <li key={item.name} className="tech-tile">
                <TechIcon slug={item.icon} />
                <span className="tech-name">{item.name}</span>
              </li>
            ))}
          </ul>
          <div className="tech-groups">
            {(profile.techGroups || []).map((group) => (
              <div key={group.title} className="tech-group">
                <h4 className="tech-group-title">{group.title}</h4>
                <ul className="tech-chips">
                  {group.items.map((item) => (
                    <li key={item} className="tech-chip">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section" id="services">
        <Reveal className="section-head">
          <p className="section-kicker">What I Offer</p>
          <h2>
            Premium <span className="accent-text">Services</span>
          </h2>
        </Reveal>
        <div className="services-grid">
          {profile.services.map((svc, i) => (
            <Reveal key={svc.title} delay={i * 80} className="service-card">
              <span className="service-icon" aria-hidden="true">
                {i === 0 ? "⬡" : i === 1 ? "⚡" : i === 2 ? "▣" : "⇄"}
              </span>
              <h3>{svc.title}</h3>
              <p>{svc.body}</p>
              <ul>
                {svc.points.map((p) => (
                  <li key={p}>
                    <span className="check" aria-hidden="true">
                      ✓
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <a className="text-link" href="#contact">
                Start Project →
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" id="work">
        <Reveal className="section-head">
          <p className="section-kicker">Portfolio</p>
          <h2>
            Selected <span className="accent-text">Works</span>
          </h2>
        </Reveal>
        <div className="project-grid">
          {projects.map((project, i) => (
            <Reveal
              key={project.slug}
              delay={i * 40}
              className={`project-card${project.featured ? " featured" : ""}`}
            >
              <CardLink project={project}>
                <div className="project-thumb">
                  {project.image ? (
                    <img src={project.image} alt="" loading="lazy" />
                  ) : (
                    <span aria-hidden="true">{project.title.slice(0, 1)}</span>
                  )}
                </div>
                {project.badge && <span className="project-badge">{project.badge}</span>}
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <div className="chip-row">
                  {project.stack.slice(0, 4).map((s) => (
                    <span key={s} className="chip gold">
                      {s}
                    </span>
                  ))}
                </div>
              </CardLink>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" id="experience">
        <Reveal className="section-head">
          <p className="section-kicker">Career Path</p>
          <h2>
            Professional <span className="accent-text">Journey</span>
          </h2>
        </Reveal>
        <LightRail className="journey">
          {profile.experience.map((job, i) => (
            <Reveal key={`${job.org}-${job.years}`} delay={i * 60} className={`journey-item ${i % 2 ? "right" : "left"}`}>
              <article className="journey-card">
                <span className="date-pill">{job.years}</span>
                <span className="journey-kind" aria-hidden="true">
                  {job.kind === "education" ? "🎓" : "</>"}
                </span>
                <h3>{job.title}</h3>
                <p className="journey-org">{job.org}</p>
                {job.meta && <p className="journey-meta">{job.meta}</p>}
                {job.bullets?.length ? (
                  <ul className="journey-bullets">
                    {job.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : (
                  <p>{job.note}</p>
                )}
                {job.tags && (
                  <div className="chip-row">
                    {job.tags.map((t) => (
                      <span key={t} className="chip gold">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </LightRail>
      </section>

      <section className="section contact-section" id="contact">
        <Reveal className="section-head center">
          <p className="section-kicker">Get in Touch</p>
          <h2>
            Let&apos;s Build Something <span className="accent-text">Amazing</span>
          </h2>
          <p className="hero-lead center-lead">
            Available for senior backend roles and contract work. If you need solid APIs and server-side systems, or just want to say hi, my inbox is open.
          </p>
        </Reveal>
        <div className="contact-grid">
          <Reveal delay={60} className="contact-aside">
            {email && (
              <a className="contact-line" href={`mailto:${email}`}>
                <span className="contact-ico" aria-hidden="true">
                  ✉
                </span>
                <span>
                  <small>Email Me</small>
                  <strong>{email}</strong>
                </span>
              </a>
            )}
            {profile.phone && (
              <a className="contact-line" href={`tel:${profile.phone.replace(/\s/g, "")}`}>
                <span className="contact-ico" aria-hidden="true">
                  ☎
                </span>
                <span>
                  <small>Call Me</small>
                  <strong>{profile.phone}</strong>
                </span>
              </a>
            )}
            {whatsapp && (
              <a className="contact-line" href={whatsapp} {...linkAttrs(whatsapp)}>
                <span className="contact-ico contact-ico-wa" aria-hidden="true">
                  <WhatsAppIcon size={16} />
                </span>
                <span>
                  <small>WhatsApp</small>
                  <strong>Chat on WhatsApp</strong>
                </span>
              </a>
            )}
            <p className="social-label">Connect socially</p>
            <div className="social-row">
              {github && (
                <a className="social" href={github} {...linkAttrs(github)} aria-label="GitHub" title="GitHub">
                  <GitHubIcon />
                </a>
              )}
              {linkedin && (
                <a className="social" href={linkedin} {...linkAttrs(linkedin)}>
                  in
                </a>
              )}
              {whatsapp && (
                <a
                  className="social social-wa"
                  href={whatsapp}
                  {...linkAttrs(whatsapp)}
                  aria-label="WhatsApp"
                  title="WhatsApp"
                >
                  <WhatsAppIcon />
                </a>
              )}
              {email && (
                <a className="social" href={`mailto:${email}`}>
                  @
                </a>
              )}
            </div>
          </Reveal>
          <Reveal delay={120}>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </main>
  );
}
