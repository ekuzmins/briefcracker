// After the build: give every page its own HTML file with real text, share tags
// and a "who this is" card, so search engines, AI tools and link previews can read
// the site without running JavaScript. Also writes sitemap.xml and robots.txt.
// The visible site is unchanged: React replaces the text inside #root on load.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { existsSync } from "node:fs";
import sharp from "sharp";

const SITE = "https://briefcracker.com";
const NAME = "Klinta Verbele";
const EMAIL = "klinta.verbele@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/klinta-verbele-41279a3a/";
const SHARE_IMAGE = `${SITE}/share-briefcracker.jpg`;
const HOME_TITLE = "Klinta Verbele – Briefcracker";
const HOME_DESCRIPTION =
  "Klinta Verbele – independent creative director and writer with more than 10 years of experience in cracking creative briefs. Portfolio of campaigns, films and ideas.";

const dist = "dist";
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const oneLine = (s = "") => String(s).replace(/\s+/g, " ").trim();
const paragraphs = (s = "") => String(s).split(/\n\s*\n/).map(oneLine).filter(Boolean);
const lines = (s = "") => String(s).split("\n").map(oneLine).filter(Boolean);
const short = (s, n = 160) => {
  const t = oneLine(s);
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
};
const pageUrl = (slug) => (slug ? `${SITE}/projects/${encodeURIComponent(slug)}` : `${SITE}/`);

// Projects, as the site lists them
const dir = "content/projects";
const projects = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .map((f) => ({ slug: f.replace(/\.json$/, ""), ...JSON.parse(readFileSync(join(dir, f), "utf8")) }))
  .filter((p) => !p.draft)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title));

const creditText = (c) =>
  Array.isArray(c) ? c.map((i) => [i.label, i.name].filter(Boolean).join(": ")).join("\n") : c || "";

const videosOf = (p) => {
  const out = [];
  for (const m of p.media || []) {
    const items = m.type === "row" ? m.items || [] : [m];
    for (const i of items) if (i && i.type === "video" && i.url) out.push({ label: i.label || p.title, url: i.url });
  }
  return out;
};

const person = {
  "@type": "Person",
  "@id": `${SITE}/#klinta`,
  name: NAME,
  jobTitle: "Independent creative director and copywriter",
  description: HOME_DESCRIPTION,
  url: `${SITE}/`,
  email: `mailto:${EMAIL}`,
  sameAs: [LINKEDIN],
  image: `${SITE}/assets/klinta-portrait.webp`,
};

function head({ title, description, url, image, type, jsonld, shareTitle = title, shareDescription = description }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Briefcracker – Klinta Verbele" />`,
    `<meta property="og:title" content="${esc(shareTitle)}" />`,
    `<meta property="og:description" content="${esc(shareDescription)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(shareTitle)}" />`,
    `<meta name="twitter:description" content="${esc(shareDescription)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>`,
  ].join("\n    ");
}

// Plain text of the page, read by machines. Kept off screen until React draws the real page.
const hidden =
  'style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:normal"';
const contacts = `<section><h2>Contacts</h2><p>Hire a Briefcracker. Email: ${EMAIL}. LinkedIn: <a href="${LINKEDIN}">${LINKEDIN}</a></p></section>`;

function homeBody() {
  const list = projects
    .map((p) => `<li><a href="/projects/${encodeURIComponent(p.slug)}">${esc(p.title)}</a> – ${esc(short(p.story, 180))}</li>`)
    .join("");
  return `<main ${hidden}>
<h1>Hire a Briefcracker – ${NAME}</h1>
<p>A long-known tale is coming up – new year, new projects. Briefs of various sizes will be rolling in! Sometimes so many at the time it’ll get hard to crack them open without extra help.</p>
<p>${NAME} – independent creative director and writer with more than 10 years of experience in cracking creative briefs – will be at your service.</p>
<p>Let the Briefcracker help you not to go nuts in 2027. May your next year be more of a dream than a nightmare!</p>
<section><h2>Work</h2><ul>${list}</ul></section>
${contacts}
</main>`;
}

function projectBody(p) {
  const story = paragraphs(p.story).map((t) => `<p>${esc(t)}</p>`).join("");
  const credits = lines(creditText(p.credits)).map((t) => `<li>${esc(t)}</li>`).join("");
  const awards = lines(p.awards).map((t) => `<li>${esc(t)}</li>`).join("");
  const videos = videosOf(p).map((v) => `<li><a href="${esc(v.url)}">${esc(v.label)}</a></li>`).join("");
  return `<main ${hidden}>
<p><a href="/">${NAME} – Briefcracker</a></p>
<article>
<h1>${esc(p.title)}</h1>
<p>A project by ${NAME}, independent creative director and copywriter.</p>
${story}
${credits ? `<h2>Credits</h2><ul>${credits}</ul>` : ""}
${awards ? `<h2>Awards</h2><ul>${awards}</ul>` : ""}
${videos ? `<h2>Videos</h2><ul>${videos}</ul>` : ""}
</article>
${contacts}
</main>`;
}

function render(meta, body) {
  return template
    .replace(/<title>[\s\S]*?<\/title>/, head(meta))
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

// Home
writeFileSync(
  join(dist, "index.html"),
  render(
    {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      shareTitle: "Hire a Briefcracker",
      shareDescription: "Klinta Verbele – Creative director",
      url: pageUrl(),
      image: SHARE_IMAGE,
      type: "website",
      jsonld: {
        "@context": "https://schema.org",
        "@graph": [
          person,
          { "@type": "WebSite", "@id": `${SITE}/#site`, url: `${SITE}/`, name: "Briefcracker", author: { "@id": person["@id"] } },
          {
            "@type": "ItemList",
            name: "Work",
            itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: pageUrl(p.slug), name: p.title })),
          },
        ],
      },
    },
    homeBody(),
  ),
);

// Each project, with a light 1200x630 JPEG of its cover for link previews
mkdirSync(join(dist, "share"), { recursive: true });
for (const p of projects) {
  const url = pageUrl(p.slug);
  let image = SHARE_IMAGE;
  const coverFile = p.cover ? join("public", decodeURI(p.cover)) : "";
  if (coverFile && existsSync(coverFile)) {
    try {
      await sharp(coverFile).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82 }).toFile(join(dist, "share", `${p.slug}.jpg`));
      image = `${SITE}/share/${encodeURIComponent(p.slug)}.jpg`;
    } catch (e) {
      console.warn(`prerender: no share image for ${p.slug}: ${e.message}`);
    }
  }
  const description = short(p.story) || `${p.title} – a project by ${NAME}.`;
  const out = join(dist, "projects", p.slug);
  mkdirSync(out, { recursive: true });
  writeFileSync(
    join(out, "index.html"),
    render(
      {
        title: `${p.title} – ${NAME}`,
        description,
        url,
        image,
        type: "article",
        jsonld: {
          "@context": "https://schema.org",
          "@graph": [
            person,
            {
              "@type": "CreativeWork",
              name: p.title,
              description: oneLine(p.story),
              url,
              image,
              creator: { "@id": person["@id"] },
              video: videosOf(p).map((v) => ({ "@type": "VideoObject", name: v.label, url: v.url })),
            },
          ],
        },
      },
      projectBody(p),
    ),
  );
}

// Sitemap and robots
const today = new Date().toISOString().slice(0, 10);
const urls = [pageUrl(), ...projects.map((p) => pageUrl(p.slug))];
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
writeFileSync(
  join(dist, "robots.txt"),
  `# Search engines and AI tools are welcome\nUser-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`,
);

console.log(`prerender: home + ${projects.length} project pages, sitemap.xml, robots.txt`);
