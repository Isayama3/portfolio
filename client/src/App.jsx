import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigationType, useParams } from "react-router-dom";
import { profile, realLink } from "./api.js";
import { LANGS, STRINGS, localize, preferredLang, rememberLang } from "./i18n.js";
import { CvLink, WhatsAppButton, WhatsAppIcon, whatsappHref } from "./ui.jsx";
import Home from "./pages/Home.jsx";
import Work from "./pages/Work.jsx";

const NAV = ["work", "services", "about", "contact"];

/** "/ar/work/wanas" -> "/work/wanas" */
const stripLang = (pathname) => pathname.replace(/^\/(en|ar)(?=\/|$)/, "").replace(/\/$/, "");

function Brand({ lang }) {
  const [first, ...rest] = localize(profile, lang).brand.split(" ");
  return (
    <Link to={`/${lang}`} className="brand">
      <span className="brand-first">{first}</span> <span className="brand-script">{rest.join(" ")}</span>
    </Link>
  );
}

function LangSwitch({ lang }) {
  const { pathname, search, hash } = useLocation();
  const other = lang === "ar" ? "en" : "ar";
  return (
    <Link
      className="lang-switch"
      to={{ pathname: `/${other}${stripLang(pathname)}`, search, hash }}
      state={{ keepScroll: true }}
      lang={other}
      aria-label={STRINGS[lang].switchLabel}
      title={STRINGS[lang].switchLabel}
      onClick={() => rememberLang(other)}
    >
      {STRINGS[lang].switchTo}
    </Link>
  );
}

function SiteHeader({ lang, open, setOpen }) {
  const t = STRINGS[lang];
  const toggleRef = useRef(null);
  const closeRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    document.body.classList.toggle("nav-locked", open);
    if (open) {
      // the sheet is visibility:hidden until the next frame
      const id = window.setTimeout(() => closeRef.current?.focus(), 50);
      const onKey = (e) => e.key === "Escape" && setOpen(false);
      window.addEventListener("keydown", onKey);
      wasOpen.current = true;
      return () => {
        window.clearTimeout(id);
        window.removeEventListener("keydown", onKey);
      };
    }
    if (wasOpen.current) toggleRef.current?.focus({ preventScroll: true });
    wasOpen.current = false;
  }, [open, setOpen]);

  const links = (className) =>
    NAV.map((id) => (
      <Link key={id} className={className} to={`/${lang}#${id}`} onClick={() => setOpen(false)}>
        {t.nav[id]}
      </Link>
    ));

  return (
    <>
      <header className="site-header" inert={open}>
        <div className="site-header-inner">
          <Brand lang={lang} />
          <nav className="header-nav" aria-label={t.navLabel}>
            {links("header-link")}
          </nav>
          <div className="header-actions">
            <LangSwitch lang={lang} />
            <WhatsAppButton lang={lang} className="btn btn-primary btn-sm header-wa" label={t.whatsappShort} />
            <button
              ref={toggleRef}
              type="button"
              className="icon-btn nav-toggle"
              aria-expanded={open}
              aria-controls="site-nav"
              aria-label={t.openMenu}
              onClick={() => setOpen(true)}
            >
              <span className="burger" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div
        id="site-nav"
        className={`nav-overlay${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.menu}
        inert={!open}
      >
        <div className="nav-sheet">
          <div className="nav-sheet-top">
            <Brand lang={lang} />
            <button
              ref={closeRef}
              type="button"
              className="icon-btn"
              aria-label={t.closeMenu}
              onClick={() => setOpen(false)}
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <nav className="nav-sheet-links" aria-label={t.navLabel}>
            {links("nav-sheet-link")}
          </nav>
          <CvLink lang={lang} className="btn btn-ghost" />
        </div>
      </div>
    </>
  );
}

function SiteFooter({ lang, inert }) {
  const t = STRINGS[lang];
  const p = localize(profile, lang);
  const email = realLink(profile.links.email);
  return (
    <footer className="site-footer" inert={inert}>
      <div>
        <strong>{p.brand}</strong>
        <p>{p.tagline}</p>
      </div>
      <div className="footer-meta">
        {email && (
          <a href={`mailto:${email}`} dir="ltr">
            {email}
          </a>
        )}
        <Link to={`/${lang}#top`}>{t.backTop}</Link>
        <span>
          © {new Date().getFullYear()} {p.fullName}
        </span>
      </div>
    </footer>
  );
}

function Site() {
  const { lang } = useParams();
  const location = useLocation();
  const navigationType = useNavigationType();
  const [open, setOpen] = useState(false);
  const valid = LANGS.includes(lang);
  const rest = stripLang(location.pathname);

  useLayoutEffect(() => {
    if (!valid) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = STRINGS[lang].dir;
  }, [lang, valid]);

  useEffect(() => {
    setOpen(false);
    if (location.state?.keepScroll) return;
    if (!location.hash) {
      if (navigationType !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const id = window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 80);
    return () => window.clearTimeout(id);
  }, [rest, location.hash, location.key]);

  if (!valid) return <ToLang />;

  const t = STRINGS[lang];
  const wa = whatsappHref(lang);

  return (
    <div className="app-shell">
      <div className="bg-glow" aria-hidden="true" />
      <a className="skip-link" href="#content">
        {t.skip}
      </a>
      <SiteHeader lang={lang} open={open} setOpen={setOpen} />
      <div id="content" inert={open}>
        <Routes>
          <Route index element={<Home lang={lang} />} />
          <Route path="work/:slug" element={<Work lang={lang} />} />
          <Route path="about" element={<Navigate to={`/${lang}#about`} replace />} />
          <Route path="contact" element={<Navigate to={`/${lang}#contact`} replace />} />
          <Route path="*" element={<Navigate to={`/${lang}`} replace />} />
        </Routes>
      </div>
      <SiteFooter lang={lang} inert={open} />
      {wa && !open && (
        <a className="wa-float" href={wa} target="_blank" rel="noopener noreferrer" aria-label={t.whatsappCta} title={t.whatsappCta}>
          <WhatsAppIcon size={30} />
        </a>
      )}
    </div>
  );
}

/** Old addresses without a language (/, /work/x, /#contact) keep working. */
function ToLang() {
  const { pathname, search, hash } = useLocation();
  const path = pathname === "/" ? "" : pathname;
  return <Navigate to={{ pathname: `/${preferredLang()}${path}`, search, hash }} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ToLang />} />
      <Route path="/about" element={<ToLang />} />
      <Route path="/contact" element={<ToLang />} />
      <Route path="/work/:slug" element={<ToLang />} />
      <Route path="/:lang/*" element={<Site />} />
    </Routes>
  );
}
