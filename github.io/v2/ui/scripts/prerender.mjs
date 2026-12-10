/**
 * Pre-render (runs after `vite build` and `vite build --ssr`, see package.json "build").
 *
 * The site is a React app: without this, the HTML is an empty <div id="root"></div> and tools that don't run
 * JavaScript (AI assistants, ATS link previews, some crawlers) see no content. This writes each language's page
 * into its HTML file, so the content is in the HTML; the browser hydrates it (src/main.tsx).
 *
 * Also writes robots.txt, sitemap.xml and llms.txt (a plain-text version of the page for AI tools).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE = 'https://prasannaraja.github.io';
const ui = path.resolve(import.meta.dirname, '..');
const dist = path.join(ui, 'dist');
const ssrDir = path.join(ui, 'dist-ssr');
const PAGES = [
    { file: 'index.html', locale: 'en', url: '/' },
    { file: 'en/index.html', locale: 'en', url: '/en/' },
    { file: 'de/index.html', locale: 'de', url: '/de/' },
    { file: 'fr/index.html', locale: 'fr', url: '/fr/' },
    { file: '404.html', locale: 'en', url: null },
];
const EMPTY_ROOT = '<div id="root"></div>';

const entry = fs.readdirSync(ssrDir).find((f) => /^entry-server\.(m?js)$/.test(f));
if (!entry) throw new Error(`no entry-server.js in ${ssrDir}`);
const { render } = await import(pathToFileURL(path.join(ssrDir, entry)).href);

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf-8');
if (!template.includes(EMPTY_ROOT)) throw new Error(`dist/index.html has no ${EMPTY_ROOT} to fill`);

const rendered = {};
for (const page of PAGES) {
    rendered[page.locale] ??= render(page.locale);
    const html = template
        .replace(EMPTY_ROOT, `<div id="root" data-locale="${page.locale}">${rendered[page.locale]}</div>`)
        .replace(/<html lang="[a-z]+"/, `<html lang="${page.locale}"`);
    const out = path.join(dist, page.file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    console.log(`pre-rendered ${page.file} (${page.locale}, ${Math.round(html.length / 1024)} KB)`);
}

// robots.txt and sitemap.xml: where crawlers look first.
const urls = PAGES.filter((p) => p.url && p.url !== '/en/').map((p) => p.url);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(
    path.join(dist, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n') +
        '\n</urlset>\n'
);

// llms.txt: the English page as plain text with markdown headings and lists.
const decode = (s) =>
    s
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#x27;|&#39;/g, "'")
        .replace(/&nbsp;/g, ' ');
const text = decode(
    rendered.en
        .replace(/<(script|style|svg|button)[\s\S]*?<\/\1>/gi, '')
        .replace(/<h([1-4])[^>]*>/gi, (_, n) => `\n\n${'#'.repeat(Number(n))} `)
        .replace(/<\/h[1-4]>/gi, '\n')
        .replace(/<li[^>]*>/gi, '\n- ')
        .replace(/<(p|div|section|article|header|footer|ul|ol|br)[^>]*>/gi, '\n')
        .replace(/<[^>]+>/g, '')
)
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
fs.writeFileSync(path.join(dist, 'llms.txt'), `# Prasanna Raja\n\n> ${SITE}/ as plain text.\n\n${text}\n`);
console.log(`wrote robots.txt, sitemap.xml, llms.txt (${Math.round(text.length / 1024)} KB of text)`);

fs.rmSync(ssrDir, { recursive: true, force: true });
