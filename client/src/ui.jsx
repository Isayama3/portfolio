import { useEffect, useRef, useState } from "react";
import { profile, linkAttrs, realLink } from "./api.js";
import { STRINGS } from "./i18n.js";

export function WhatsAppIcon({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.84c0 1.99.58 3.84 1.6 5.42L2 22l4.9-1.7a9.86 9.86 0 0 0 5.14 1.42h.01c5.46 0 9.89-4.4 9.89-9.84C21.94 6.4 17.5 2 12.04 2Zm5.77 14.01c-.24.67-1.4 1.23-1.94 1.3-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.79-4.18-4.93-4.37-.14-.19-1.17-1.56-1.17-2.97 0-1.41.74-2.1 1-2.39.26-.29.57-.36.76-.36h.55c.18 0 .41-.07.64.49.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.2-.15.32-.3.49-.14.17-.3.38-.43.51-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.94 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.17-.2.7-.81.89-1.09.19-.28.37-.23.63-.14.26.1 1.65.78 1.93.92.28.14.47.21.54.33.07.12.07.68-.17 1.35Z" />
    </svg>
  );
}

/** wa.me link with a short greeting in the page language, or null without a number. */
export function whatsappHref(lang) {
  const base = realLink(profile.links.whatsapp);
  return base ? `${base}?text=${encodeURIComponent(STRINGS[lang].waText)}` : null;
}

export function WhatsAppButton({ lang, className = "btn btn-primary", label }) {
  const href = whatsappHref(lang);
  if (!href) return null;
  return (
    <a className={className} href={href} {...linkAttrs(href)}>
      <WhatsAppIcon />
      <span>{label || STRINGS[lang].whatsappCta}</span>
    </a>
  );
}

export function CvLink({ lang, className }) {
  return (
    <a className={className} href={profile.cv} download="Ahmed-Ismail-CV.pdf">
      {STRINGS[lang].cv}
    </a>
  );
}

/** Fades its content up the first time it scrolls into view. */
export function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        obs.disconnect();
      }
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal${inView ? " is-in" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Title, description, canonical and language alternates for the current page. */
export function useHead(lang, rest, title, description) {
  useEffect(() => {
    document.title = title;
    const set = (selector, attr, value) => document.querySelector(selector)?.setAttribute(attr, value);
    set('meta[name="description"]', "content", description);
    set('meta[property="og:title"]', "content", title);
    set('meta[property="og:description"]', "content", description);
    set('meta[name="twitter:title"]', "content", title);
    set('meta[name="twitter:description"]', "content", description);
    const url = (l) => `${location.origin}/${l}${rest}`;
    set('link[rel="canonical"]', "href", url(lang));
    set('meta[property="og:url"]', "content", url(lang));
    for (const l of ["en", "ar"]) {
      let link = document.querySelector(`link[hreflang="${l}"]`);
      if (!link) {
        link = Object.assign(document.createElement("link"), { rel: "alternate", hreflang: l });
        document.head.append(link);
      }
      link.href = url(l);
    }
  }, [lang, rest, title, description]);
}
