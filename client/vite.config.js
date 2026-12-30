import { readFile, writeFile } from "node:fs/promises";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { SITE, STRINGS } from "./src/i18n.js";

// Link previews do not run JavaScript, so /ar gets its own HTML with Arabic title and description.
function arabicHtml() {
  return {
    name: "arabic-html",
    apply: "build",
    async closeBundle() {
      const { metaTitle, metaDescription } = STRINGS.ar;
      const html = await readFile("dist/index.html", "utf8");
      const out = html
        .replace('<html lang="en">', '<html lang="ar" dir="rtl">')
        .replace(/<title>[^<]*<\/title>/, `<title>${metaTitle}</title>`)
        .replace(/((?:name|property)="(?:og:|twitter:)?title"\s+content=")[^"]*/g, `$1${metaTitle}`)
        .replace(/((?:name|property)="(?:og:|twitter:)?description"\s+content=")[^"]*/g, `$1${metaDescription}`)
        .replace(/((?:rel="canonical"\s+href|property="og:url"\s+content)=")[^"]*/g, `$1${SITE}/ar`);
      await writeFile("dist/ar.html", out);
    },
  };
}

export default defineConfig({
  plugins: [react(), arabicHtml()],
  server: {
    host: "127.0.0.1",
    port: 5173,
  },
});
