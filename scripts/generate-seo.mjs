import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const ROOT = process.cwd();
const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  'https://lintelpdf.com'
)
  .replace(/\/+$/, '')
  .replace(/^(?!https?:\/\/)/, 'https://');

const TODAY = new Date().toISOString().slice(0, 10);

async function loadTsData() {
  const tempOut = path.join(ROOT, 'node_modules/.cache/seo-bundle.mjs');
  fs.mkdirSync(path.dirname(tempOut), { recursive: true });

  const entrySource = `
    export { SUPPORTED_LOCALES, buildToolPath } from './src/i18n/translations';
    export { TOOLS_CATALOG } from './src/data/toolsCatalog';
    export { BLOG_CLUSTERS, BLOG_ARTICLES } from './src/data/blogData';
  `;

  await esbuild.build({
    stdin: {
      contents: entrySource,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: tempOut,
    plugins: [
      {
        name: 'stub-assets',
        setup(build) {
          build.onLoad({ filter: /\.(jpg|jpeg|png|webp|svg|css)$/ }, () => ({
            contents: 'export default "";',
            loader: 'js',
          }));
        },
      },
    ],
  });

  const mod = await import(`${pathToFileURL(tempOut).href}?t=${Date.now()}`);
  return mod;
}

function xmlEscape(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildUrlEntry(loc, lastmod, changefreq, priority) {
  return [
    '  <url>',
    `    <loc>${xmlEscape(loc)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ].join('\n');
}

const { SUPPORTED_LOCALES, buildToolPath, TOOLS_CATALOG, BLOG_CLUSTERS, BLOG_ARTICLES } =
  await loadTsData();

const entries = [];
const seen = new Set();

function addUrl(urlPath, lastmod = TODAY, changefreq = 'weekly', priority = '0.8') {
  const normalized = urlPath === '/' ? '/' : urlPath.replace(/\/+$/, '');
  const fullUrl = `${SITE_URL}${normalized}`;
  if (seen.has(fullUrl)) return;
  seen.add(fullUrl);
  entries.push(buildUrlEntry(fullUrl, lastmod, changefreq, priority));
}

// 1. All 26 Localized Homepages, Exact Canonical Tool Slugs, Workflows, Blog Hub & E-E-A-T Trust Pages
for (const loc of SUPPORTED_LOCALES) {
  const isEn = loc.code === 'en';
  addUrl(buildToolPath(loc.code, null), TODAY, 'daily', isEn ? '1.0' : '0.9');
  addUrl(buildToolPath(loc.code, 'workflows'), TODAY, 'weekly', isEn ? '0.9' : '0.8');
  addUrl(buildToolPath(loc.code, 'blog'), TODAY, 'daily', isEn ? '0.9' : '0.8');

  for (const tool of TOOLS_CATALOG) {
    addUrl(buildToolPath(loc.code, tool.id), TODAY, 'weekly', isEn ? '0.9' : '0.8');
  }

  if (isEn) {
    addUrl(buildToolPath('en', 'about'), TODAY, 'monthly', '0.6');
    addUrl(buildToolPath('en', 'privacy-policy'), TODAY, 'monthly', '0.6');
    addUrl(buildToolPath('en', 'terms'), TODAY, 'monthly', '0.6');
  }
}

// 2. Semantic Blog Topic Clusters & Individual Guides (Canonical English URLs)
for (const cluster of BLOG_CLUSTERS) {
  addUrl(buildToolPath('en', 'blog', { clusterId: cluster.id }), TODAY, 'weekly', '0.85');
}

for (const article of BLOG_ARTICLES) {
  addUrl(
    buildToolPath('en', 'blog', { slug: article.slug }),
    article.publishedAt || TODAY,
    'monthly',
    '0.85'
  );
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(ROOT, 'public/sitemap.xml'), sitemapXml, 'utf8');

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, 'public/robots.txt'), robotsTxt, 'utf8');

console.log(
  `[SEO] Generated sitemap.xml (${entries.length} canonical URLs across ${SUPPORTED_LOCALES.length} locales, ${TOOLS_CATALOG.length} tools, ${BLOG_ARTICLES.length} blog posts) for ${SITE_URL}`
);
