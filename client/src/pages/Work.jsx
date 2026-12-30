import { Link, useParams } from "react-router-dom";
import { profile, projects, linkAttrs, realLink } from "../api.js";
import { STRINGS, fill, localize } from "../i18n.js";
import { WhatsAppButton, useHead } from "../ui.jsx";

function Paragraphs({ text }) {
  if (!text) return null;
  return text.split(/\n\n+/).map((para, i) => <p key={i}>{para}</p>);
}

export default function Work({ lang }) {
  const t = STRINGS[lang];
  const { slug } = useParams();
  const project = localize(projects.find((p) => p.slug === slug), lang);
  useHead(
    lang,
    project ? `/work/${slug}` : "",
    project ? `${project.title} | ${localize(profile, lang).name}` : t.metaTitle,
    project ? project.summary : t.metaDescription
  );

  if (!project) {
    return (
      <main className="project-page">
        <h1>{t.notFound}</h1>
        <p>
          <Link className="text-link" to={`/${lang}#work`}>
            {t.back}
          </Link>
        </p>
      </main>
    );
  }

  const live = realLink(project.links.live);
  const play = realLink(project.links.play);
  const repo = realLink(project.links.repo);
  const links = [
    [live, t.visit],
    [play, t.play],
    [repo, t.code],
  ].filter(([href]) => href);

  return (
    <main className="project-page">
      <nav aria-label={t.breadcrumb}>
        <Link className="text-link" to={`/${lang}#work`}>
          <span className="arrow" aria-hidden="true">←</span> {t.back}
        </Link>
      </nav>

      <header className="project-hero">
        <p className="kicker">
          {project.category} · {project.year}
          {project.company ? ` · ${project.company}` : ""}
        </p>
        <h1>{project.title}</h1>
        <p className="lead">{project.summary}</p>
        {links.length > 0 && (
          <div className="actions">
            {links.map(([href, label], i) => (
              <a key={href} className={`btn ${i ? "btn-ghost" : "btn-primary"}`} href={href} {...linkAttrs(href)}>
                {label}
              </a>
            ))}
          </div>
        )}
      </header>

      <img
        className={`project-image${project.pageImage ? " is-full" : ""}`}
        src={project.pageImage || project.cover}
        alt={fill(t.shot, { title: project.title })}
      />

      <section className="panel" aria-labelledby="project-about">
        <p className="kicker">{t.about}</p>
        <h2 id="project-about">{t.description}</h2>
        <Paragraphs text={project.description} />
      </section>

      <section className="panel" aria-labelledby="project-tech">
        <p className="kicker">{t.hood}</p>
        <h2 id="project-tech">{t.technical}</h2>
        <Paragraphs text={project.technical} />
        <ul className="chips">
          {project.stack.map((s) => (
            <li key={s} dir="auto">
              {s}
            </li>
          ))}
        </ul>
      </section>

      <div className="cta">
        <h2>{t.similar}</h2>
        <WhatsAppButton lang={lang} />
      </div>
    </main>
  );
}
