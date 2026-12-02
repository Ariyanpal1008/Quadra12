import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_SIMULATIONS,
  LAB_HUB_PATH,
  SITE_ORIGIN,
  SUBJECT_LAB_HUBS,
  getCanonicalPublicUrl,
  getSimulationById,
  getSimulationsBySubject,
  type SimulationSpec,
  type SubjectLabHubMeta,
} from '../src/data/simulations';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');
const TODAY_ISO = '2026-12-01';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function replaceMetaTag(html: string, attrName: 'name' | 'property', key: string, content: string): string {
  const escaped = escapeHtml(content);
  const pattern = new RegExp(`<meta\\s+${attrName}=["']${key}["']\\s+content=["'][^"']*["']\\s*/?>`, 'i');
  if (pattern.test(html)) {
    return html.replace(pattern, `<meta ${attrName}="${key}" content="${escaped}" />`);
  }
  return html.replace('</head>', `    <meta ${attrName}="${key}" content="${escaped}" />\n  </head>`);
}

function replaceCanonicalLink(html: string, canonicalUrl: string): string {
  const pattern = /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i;
  if (pattern.test(html)) {
    return html.replace(pattern, `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
  }
  return html.replace('</head>', `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n  </head>`);
}

function replaceTitleTag(html: string, title: string): string {
  return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
}

function replaceJsonLd(html: string, graphPayload: Record<string, unknown>): string {
  const serialized = JSON.stringify(graphPayload, null, 2).replace(/<\/script>/gi, '<\\/script>');
  return html.replace(
    /<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${serialized}\n    </script>`,
  );
}

function rewriteRelativeAssets(html: string, depth: number): string {
  if (depth <= 0) return html;
  const prefix = '../'.repeat(depth);
  // Rewrite href="./..." and src="./..." (CSS, JS bundles, icons, favicon, manifest, registerSW, SVG/JPG plates)
  return html.replace(/(href|src)=["']\.\/([^"']*)["']/g, (_m, attr, rest) => `${attr}="${prefix}${rest}"`);
}

function replaceRootContent(html: string, bodyInnerHtml: string): string {
  const startMarker = '<div id="root">';
  const endMarker = '<noscript>';
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    throw new Error('Could not locate <div id="root">...<noscript> boundaries inside dist/index.html');
  }
  const before = html.slice(0, startIdx + startMarker.length);
  const after = html.slice(endIdx);
  return `${before}\n${bodyInnerHtml}\n    </div>\n    ${after}`;
}

function buildShellStyles(): string {
  return `<style>
      .q12-shell{--q-bg:#F5F2EB;--q-nav:rgba(250,248,245,.94);--q-card:#FAF8F3;--q-ink:#1E1B18;--q-muted:#575048;--q-soft:#787066;--q-accent:#A64B33;--q-border:#DDD6C7;min-height:100dvh;display:flex;flex-direction:column;background:var(--q-bg);color:var(--q-ink);font-family:"DM Sans",ui-sans-serif,system-ui,sans-serif;line-height:1.55}
      html.is-deep-link #root>*{opacity:0}
      html.dark .q12-shell{--q-bg:#161412;--q-nav:rgba(22,20,18,.94);--q-card:#1E1B18;--q-ink:#F5F2EB;--q-muted:#CBC3B6;--q-soft:#9C9387;--q-accent:#D4785E;--q-border:#332E28}
      .q12-hdr{position:sticky;top:0;z-index:40;background:var(--q-nav);border-bottom:1px solid var(--q-border)}
      .q12-hdr-in{max-width:1200px;height:64px;margin:0 auto;padding:0 20px;display:flex;align-items:center;justify-content:space-between;gap:16px}
      .q12-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:var(--q-ink);font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:1.125rem}
      .q12-brand img{width:32px;height:32px;border-radius:8px;border:1px solid var(--q-border);object-fit:cover}
      .q12-nav{display:flex;flex-wrap:wrap;gap:18px;font-size:.875rem;font-weight:500}
      .q12-nav a{text-decoration:none;color:var(--q-muted)}
      .q12-nav a.q12-act{color:var(--q-accent);font-weight:600}
      .q12-main{flex:1;max-width:1100px;width:100%;margin:0 auto;padding:24px 20px 56px}
      .q12-crumb{display:flex;flex-wrap:wrap;gap:8px;font-size:.75rem;color:var(--q-soft);margin-bottom:16px}
      .q12-crumb a{color:var(--q-accent);text-decoration:none}
      .q12-card{background:var(--q-card);border:1px solid var(--q-border);border-radius:12px;padding:24px;margin-bottom:20px}
      .q12-h1{margin:6px 0 10px;font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:clamp(1.6rem,3.4vw,2.5rem);line-height:1.15;color:var(--q-ink)}
      .q12-h2{margin:0 0 12px;font-family:"Playfair Display",Georgia,serif;font-weight:600;font-size:1.2rem;color:var(--q-ink)}
      .q12-eyebrow{font-size:.75rem;font-family:"IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.12em;color:var(--q-accent);margin:0}
      .q12-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
      .q12-link-card{display:block;text-decoration:none;color:var(--q-ink);background:var(--q-bg);border:1px solid var(--q-border);border-radius:10px;padding:16px}
      .q12-formula{font-family:"IBM Plex Mono",monospace;background:var(--q-bg);border:1px solid var(--q-border);border-radius:8px;padding:8px 12px;margin:6px 0;font-size:.875rem}
      .q12-tbl{width:100%;border-collapse:collapse;font-size:.875rem;margin-top:8px}
      .q12-tbl th,.q12-tbl td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--q-border)}
    </style>`;
}

function buildHeaderHtml(prefix: string, activeSubject?: string): string {
  return `<header class="q12-hdr">
        <div class="q12-hdr-in">
          <a href="${prefix}" class="q12-brand">
            <img src="${prefix}src/assets/images/quadra_12_icon_1795347655892.jpg" alt="Quadra 12 logo" width="32" height="32" />
            <span>Quadra 12</span>
          </a>
          <nav class="q12-nav" aria-label="Primary Navigation">
            <a href="${prefix}">Overview</a>
            <a href="${prefix}lab/"${!activeSubject ? ' class="q12-act"' : ''}>Interactive Lab</a>
            <a href="${prefix}physics/"${activeSubject === 'physics' ? ' class="q12-act"' : ''}>Physics</a>
            <a href="${prefix}chemistry/"${activeSubject === 'chemistry' ? ' class="q12-act"' : ''}>Chemistry</a>
            <a href="${prefix}biology/"${activeSubject === 'biology' ? ' class="q12-act"' : ''}>Biology</a>
            <a href="${prefix}mathematics/"${activeSubject === 'maths' ? ' class="q12-act"' : ''}>Mathematics</a>
          </nav>
        </div>
      </header>`;
}

function buildLabHubHtml(): string {
  const prefix = '../';
  const subjectBlocks = SUBJECT_LAB_HUBS.map((hub) => {
    const sims = getSimulationsBySubject(hub.subjectId);
    const items = sims
      .map(
        (s) => `<li>
            <a href="${prefix}${s.path.replace(/^\//, '')}/" class="q12-link-card">
              <p class="q12-eyebrow">Chapter ${String(s.chapterNumber).padStart(2, '0')} · ${escapeHtml(s.chapterTitle)}</p>
              <strong>${escapeHtml(s.title)}</strong>
              <p style="margin:6px 0 0;font-size:.84rem;color:var(--q-muted)">${escapeHtml(s.metaDescription)}</p>
            </a>
          </li>`,
      )
      .join('\n          ');
    return `<section class="q12-card">
        <h2 class="q12-h2"><a href="${prefix}${hub.slug}/" style="color:inherit;text-decoration:none">${escapeHtml(hub.label)} (${sims.length} Chapters)</a></h2>
        <p style="font-size:.9rem;color:var(--q-muted);margin:0 0 14px">${escapeHtml(hub.metaDescription)}</p>
        <ul class="q12-grid2" style="list-style:none;padding:0;margin:0">
          ${items}
        </ul>
      </section>`;
  }).join('\n      ');

  return `${buildShellStyles()}
    <div class="q12-shell">
      ${buildHeaderHtml(prefix)}
      <main class="q12-main">
        <nav class="q12-crumb" aria-label="Breadcrumb">
          <a href="${prefix}">Quadra 12 Home</a> / <span>Interactive Virtual Lab (50 NCERT Chapters)</span>
        </nav>
        <article class="q12-card">
          <p class="q12-eyebrow">Free · Offline-Ready · CBSE Class 12 PCMB</p>
          <h1 class="q12-h1">Quadra 12 Interactive Science &amp; Mathematics Virtual Lab</h1>
          <p style="color:var(--q-muted)">
            Explore 50 interactive CBSE Class 12 simulations covering every NCERT chapter across Physics (14), Chemistry (10), Biology (13), and Mathematics (13). Manipulate real physical variables, plot response curves, verify formulas, log trials, and test understanding with guided quizzes.
          </p>
        </article>
        ${subjectBlocks}
      </main>
    </div>`;
}

function buildSubjectHubHtml(hub: SubjectLabHubMeta): string {
  const prefix = '../';
  const sims = getSimulationsBySubject(hub.subjectId);
  const cards = sims
    .map(
      (s) => `<li class="q12-link-card">
          <p class="q12-eyebrow">Chapter ${String(s.chapterNumber).padStart(2, '0')} · ${escapeHtml(s.chapterTitle)}</p>
          <h2 style="margin:6px 0;font-size:1.05rem"><a href="${prefix}${s.path.replace(/^\//, '')}/" style="color:var(--q-ink);text-decoration:none">${escapeHtml(s.title)}</a></h2>
          <p style="font-size:.875rem;color:var(--q-muted);margin:0 0 8px">${escapeHtml(s.objective)}</p>
          <div class="q12-formula">${escapeHtml(s.formulas[0] || '')}</div>
          <a href="${prefix}${s.path.replace(/^\//, '')}/" style="font-size:.84rem;color:var(--q-accent);font-weight:600;text-decoration:none">Launch interactive simulation &rarr;</a>
        </li>`,
    )
    .join('\n        ');

  return `${buildShellStyles()}
    <div class="q12-shell">
      ${buildHeaderHtml(prefix, hub.subjectId)}
      <main class="q12-main">
        <nav class="q12-crumb" aria-label="Breadcrumb">
          <a href="${prefix}">Quadra 12 Home</a> / <a href="${prefix}lab/">Interactive Lab</a> / <span>${escapeHtml(hub.label)}</span>
        </nav>
        <article class="q12-card">
          <p class="q12-eyebrow">CBSE Class 12 · ${sims.length} Chapters</p>
          <h1 class="q12-h1">${escapeHtml(hub.seoTitle)}</h1>
          <p style="color:var(--q-muted)">${escapeHtml(hub.metaDescription)}</p>
        </article>
        <ul class="q12-grid2" style="list-style:none;padding:0;margin:0">
          ${cards}
        </ul>
      </main>
    </div>`;
}

function buildSimulationPageHtml(spec: SimulationSpec, hub: SubjectLabHubMeta): string {
  const depth = spec.path.replace(/^\/|\/$/g, '').split('/').length;
  const prefix = '../'.repeat(depth);
  const defaults: Record<string, number> = {};
  spec.variables.forEach((v) => {
    defaults[v.id] = v.defaultValue;
  });
  const initialComp = spec.compute(defaults);

  const varRows = spec.variables
    .map(
      (v) => `<tr>
          <td><strong>${escapeHtml(v.label)}</strong> (${escapeHtml(v.symbol)})</td>
          <td style="font-family:monospace">${v.min} to ${v.max} ${escapeHtml(v.unit)}</td>
          <td style="font-family:monospace">${v.defaultValue} ${escapeHtml(v.unit)}</td>
          <td>${escapeHtml(v.helpText || 'Adjustable via slider or manual numeric input')}</td>
        </tr>`,
    )
    .join('\n          ');

  const metricRows = initialComp.metrics
    .map(
      (m) => `<li><strong>${escapeHtml(m.label)}:</strong> ${escapeHtml(m.value)}${m.unit ? ` ${escapeHtml(m.unit)}` : ''}</li>`,
    )
    .join('\n          ');

  const relatedLinks = spec.relatedIds
    .map((id) => getSimulationById(id))
    .filter((s): s is SimulationSpec => Boolean(s))
    .map(
      (rel) => `<li><a href="${prefix}${rel.path.replace(/^\//, '')}/" class="q12-link-card">
          <strong>${escapeHtml(rel.title)}</strong>
          <div style="font-size:.82rem;color:var(--q-muted)">${escapeHtml(rel.chapterTitle)}</div>
        </a></li>`,
    )
    .join('\n          ');

  const quizHtml = spec.quiz
    .map(
      (q, idx) => `<li style="margin-bottom:12px">
          <p><strong>Q${idx + 1}. ${escapeHtml(q.prompt)}</strong></p>
          <p style="font-size:.875rem;color:var(--q-muted)">Answer: ${escapeHtml(q.options[q.correctIndex])} — ${escapeHtml(q.explanation)}</p>
        </li>`,
    )
    .join('\n        ');

  return `${buildShellStyles()}
    <div class="q12-shell">
      ${buildHeaderHtml(prefix, spec.subjectId)}
      <main class="q12-main">
        <nav class="q12-crumb" aria-label="Breadcrumb">
          <a href="${prefix}">Quadra 12 Home</a> /
          <a href="${prefix}lab/">Interactive Lab</a> /
          <a href="${prefix}${hub.slug}/">${escapeHtml(hub.label)}</a> /
          <span>${escapeHtml(spec.title)}</span>
        </nav>

        <article class="q12-card">
          <p class="q12-eyebrow">Class 12 CBSE ${escapeHtml(hub.slug)} · Chapter ${String(spec.chapterNumber).padStart(2, '0')} · ${escapeHtml(spec.chapterTitle)}</p>
          <h1 class="q12-h1">${escapeHtml(spec.title)}</h1>
          <p style="color:var(--q-muted)">${escapeHtml(spec.objective)}</p>
          <div class="q12-formula"><strong>Initial Output:</strong> ${escapeHtml(initialComp.liveFormula)}</div>
          <p style="font-size:.9rem;color:var(--q-muted)">${escapeHtml(initialComp.observationSummary)}</p>
        </article>

        <section class="q12-card">
          <h2 class="q12-h2">Key NCERT Formulas &amp; Default Results</h2>
          ${spec.formulas.map((f) => `<div class="q12-formula">${escapeHtml(f)}</div>`).join('\n          ')}
          <ul>${metricRows}</ul>
        </section>

        <section class="q12-card">
          <h2 class="q12-h2">Interactive Simulation Controls &amp; Domain</h2>
          <table class="q12-tbl">
            <thead>
              <tr><th>Parameter</th><th>Valid Range</th><th>Default</th><th>Notes</th></tr>
            </thead>
            <tbody>
              ${varRows}
            </tbody>
          </table>
        </section>

        <section class="q12-card">
          <h2 class="q12-h2">Concept Explanation &amp; Observation Guide</h2>
          <p>${escapeHtml(spec.explanation)}</p>
          <h3 style="margin:14px 0 6px;font-size:1rem">Observation Guide</h3>
          <ul>
            ${spec.observationGuide.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n            ')}
          </ul>
          <h3 style="margin:14px 0 6px;font-size:1rem">Lab Instructions</h3>
          <ol>
            ${spec.instructions.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n            ')}
          </ol>
          <p style="font-size:.875rem;color:var(--q-soft);margin-top:12px"><strong>Model Scope:</strong> ${escapeHtml(spec.modelNotes)}</p>
        </section>

        <section class="q12-card">
          <h2 class="q12-h2">Self-Check Quiz Questions</h2>
          <ol style="padding-left:20px;margin:0">
            ${quizHtml}
          </ol>
        </section>

        ${relatedLinks ? `<section class="q12-card"><h2 class="q12-h2">Related Class 12 Simulations</h2><ul class="q12-grid2" style="list-style:none;padding:0;margin:0">${relatedLinks}</ul></section>` : ''}
      </main>
    </div>`;
}

function writeHtmlPage(
  templateHtml: string,
  routePath: string,
  options: {
    title: string;
    description: string;
    keywords: string[];
    canonicalUrl: string;
    jsonLd: Record<string, unknown>;
    rootHtml: string;
  },
): void {
  const norm = routePath.replace(/^\/|\/$/g, '');
  const depth = norm ? norm.split('/').length : 0;
  let out = templateHtml;
  out = replaceTitleTag(out, options.title);
  out = replaceMetaTag(out, 'name', 'description', options.description);
  out = replaceMetaTag(out, 'name', 'keywords', options.keywords.join(', '));
  out = replaceMetaTag(out, 'name', 'q12-route', `/${norm}`);
  out = replaceCanonicalLink(out, options.canonicalUrl);
  out = replaceMetaTag(out, 'property', 'og:title', options.title);
  out = replaceMetaTag(out, 'property', 'og:description', options.description);
  out = replaceMetaTag(out, 'property', 'og:url', options.canonicalUrl);
  out = replaceMetaTag(out, 'name', 'twitter:title', options.title);
  out = replaceMetaTag(out, 'name', 'twitter:description', options.description);
  out = replaceJsonLd(out, options.jsonLd);
  out = rewriteRelativeAssets(out, depth);
  out = replaceRootContent(out, options.rootHtml);

  // Sanity guard: at depth >= 1, no href="./" or src="./" should survive
  if (depth > 0 && /(?:href|src)=["']\.\/[^"']*["']/i.test(out)) {
    throw new Error(`Unrewritten relative "./" asset link detected in pre-rendered route ${routePath}`);
  }

  const outFile = path.join(DIST_DIR, norm, 'index.html');
  fs.mkdirSync(path.dirname(outFile), {recursive: true});
  fs.writeFileSync(outFile, out, 'utf8');
}

function buildSitemapXml(): string {
  const urls: {loc: string; priority: string; changefreq: string}[] = [
    {loc: `${SITE_ORIGIN}/`, priority: '1.0', changefreq: 'daily'},
    {loc: getCanonicalPublicUrl(LAB_HUB_PATH), priority: '0.95', changefreq: 'weekly'},
    ...SUBJECT_LAB_HUBS.map((hub) => ({
      loc: getCanonicalPublicUrl(hub.path),
      priority: '0.9',
      changefreq: 'weekly',
    })),
    ...ALL_SIMULATIONS.map((sim) => ({
      loc: getCanonicalPublicUrl(sim.path),
      priority: '0.85',
      changefreq: 'monthly',
    })),
    {loc: `${SITE_ORIGIN}/llms.txt`, priority: '0.7', changefreq: 'weekly'},
    {loc: `${SITE_ORIGIN}/llms-full.txt`, priority: '0.7', changefreq: 'weekly'},
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${TODAY_ISO}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`Missing Vite build output at ${TEMPLATE_PATH}. Run "vite build" first.`);
  }
  const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  let generatedCount = 0;

  // 1. Central Interactive Lab Directory (/lab/)
  const labCanonical = getCanonicalPublicUrl(LAB_HUB_PATH);
  const labDesc =
    'Free, offline-ready Class 12 CBSE PCMB Interactive Virtual Lab featuring 50 live simulations for all Physics, Chemistry, Biology, and Mathematics NCERT chapters with real-time plots, formulas, and self-check quizzes.';
  writeHtmlPage(templateHtml, LAB_HUB_PATH, {
    title: 'Class 12 Interactive PCMB Virtual Lab (All 50 NCERT Simulations) — Quadra 12',
    description: labDesc,
    keywords: [
      'Class 12 virtual lab',
      'CBSE Class 12 science simulations',
      'Physics interactive simulation Class 12',
      'Chemistry virtual lab Class 12',
      'Biology interactive simulation Class 12',
      'Maths interactive graph Class 12',
      'NCERT Class 12 lab offline',
      'Quadra 12',
    ],
    canonicalUrl: labCanonical,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${SITE_ORIGIN}/#website`,
          name: 'Quadra 12',
          url: `${SITE_ORIGIN}/`,
          inLanguage: 'en-IN',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {'@type': 'ListItem', position: 1, name: 'Quadra 12 Home', item: `${SITE_ORIGIN}/`},
            {'@type': 'ListItem', position: 2, name: 'Interactive Lab', item: labCanonical},
          ],
        },
        {
          '@type': 'CollectionPage',
          url: labCanonical,
          name: 'Class 12 Interactive PCMB Virtual Lab',
          description: labDesc,
          isPartOf: {'@id': `${SITE_ORIGIN}/#website`},
          author: {'@type': 'Person', name: 'AriYan Pal (Keśava Dāsa)', email: 'ariyanpal090@gmail.com'},
        },
      ],
    },
    rootHtml: buildLabHubHtml(),
  });
  generatedCount += 1;

  // 2. Four Subject Hubs (/physics/, /chemistry/, /biology/, /mathematics/)
  for (const hub of SUBJECT_LAB_HUBS) {
    const canonicalUrl = getCanonicalPublicUrl(hub.path);
    writeHtmlPage(templateHtml, hub.path, {
      title: hub.seoTitle,
      description: hub.metaDescription,
      keywords: [
        `Class 12 ${hub.slug} interactive simulation`,
        `CBSE Class 12 ${hub.slug} virtual lab`,
        `NCERT Class 12 ${hub.slug}`,
        'Quadra 12',
      ],
      canonicalUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${SITE_ORIGIN}/#website`,
            name: 'Quadra 12',
            url: `${SITE_ORIGIN}/`,
            inLanguage: 'en-IN',
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: 'Quadra 12 Home', item: `${SITE_ORIGIN}/`},
              {'@type': 'ListItem', position: 2, name: 'Interactive Lab', item: labCanonical},
              {'@type': 'ListItem', position: 3, name: hub.label, item: canonicalUrl},
            ],
          },
          {
            '@type': 'CollectionPage',
            url: canonicalUrl,
            name: hub.seoTitle,
            description: hub.metaDescription,
            isPartOf: {'@id': `${SITE_ORIGIN}/#website`},
          },
        ],
      },
      rootHtml: buildSubjectHubHtml(hub),
    });
    generatedCount += 1;
  }

  // 3. All 50 Individual Chapter Simulation Pages
  for (const sim of ALL_SIMULATIONS) {
    const hub = SUBJECT_LAB_HUBS.find((h) => h.subjectId === sim.subjectId)!;
    const hubCanonical = getCanonicalPublicUrl(hub.path);
    const canonicalUrl = getCanonicalPublicUrl(sim.path);

    writeHtmlPage(templateHtml, sim.path, {
      title: sim.seoTitle,
      description: sim.metaDescription,
      keywords: sim.keywords,
      canonicalUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${SITE_ORIGIN}/#website`,
            name: 'Quadra 12',
            url: `${SITE_ORIGIN}/`,
            inLanguage: 'en-IN',
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: 'Quadra 12 Home', item: `${SITE_ORIGIN}/`},
              {'@type': 'ListItem', position: 2, name: 'Interactive Lab', item: labCanonical},
              {'@type': 'ListItem', position: 3, name: hub.label, item: hubCanonical},
              {'@type': 'ListItem', position: 4, name: sim.title, item: canonicalUrl},
            ],
          },
          {
            '@type': 'WebPage',
            url: canonicalUrl,
            name: sim.seoTitle,
            description: sim.metaDescription,
            isPartOf: {'@id': `${SITE_ORIGIN}/#website`},
          },
          {
            '@type': 'LearningResource',
            name: sim.title,
            url: canonicalUrl,
            description: sim.metaDescription,
            learningResourceType: 'Interactive Simulation',
            educationalLevel: 'Class 12 CBSE',
            educationalUse: 'Concept Exploration & Self-Assessment',
            isAccessibleForFree: true,
            inLanguage: 'en-IN',
            about: [sim.chapterTitle, `Class 12 CBSE ${hub.slug}`],
            author: {
              '@type': 'Person',
              name: 'AriYan Pal (Keśava Dāsa)',
              email: 'ariyanpal090@gmail.com',
            },
          },
        ],
      },
      rootHtml: buildSimulationPageHtml(sim, hub),
    });
    generatedCount += 1;
  }

  // 4. Write synchronized sitemap.xml to both public/ and dist/
  const sitemapXml = buildSitemapXml();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `[generate-seo-pages] Generated ${generatedCount} static SEO routes (1 lab hub + 4 subject hubs + ${ALL_SIMULATIONS.length} simulation pages) and updated sitemap.xml.`,
  );
}

main();
