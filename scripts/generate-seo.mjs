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

const pagesEntries = [];
const toolEntries = [];
const blogEntries = [];
const seenPages = new Set();
const seenTools = new Set();
const seenBlog = new Set();

function addPageUrl(urlPath, lastmod = TODAY, changefreq = 'weekly', priority = '0.8') {
  const normalized = urlPath === '/' ? '/' : urlPath.replace(/\/+$/, '');
  const fullUrl = `${SITE_URL}${normalized}`;
  if (seenPages.has(fullUrl)) return;
  seenPages.add(fullUrl);
  pagesEntries.push(buildUrlEntry(fullUrl, lastmod, changefreq, priority));
}

function addToolUrl(urlPath, lastmod = TODAY, changefreq = 'weekly', priority = '0.8') {
  const normalized = urlPath === '/' ? '/' : urlPath.replace(/\/+$/, '');
  const fullUrl = `${SITE_URL}${normalized}`;
  if (seenTools.has(fullUrl)) return;
  seenTools.add(fullUrl);
  toolEntries.push(buildUrlEntry(fullUrl, lastmod, changefreq, priority));
}

function addBlogUrl(urlPath, lastmod = TODAY, changefreq = 'weekly', priority = '0.8') {
  const normalized = urlPath === '/' ? '/' : urlPath.replace(/\/+$/, '');
  const fullUrl = `${SITE_URL}${normalized}`;
  if (seenBlog.has(fullUrl)) return;
  seenBlog.add(fullUrl);
  blogEntries.push(buildUrlEntry(fullUrl, lastmod, changefreq, priority));
}

// 1. Pages Sitemap (sitemap-pages.xml): All 26 Localized Homepages, About, Privacy, Terms, and Visual Sitemap
for (const loc of SUPPORTED_LOCALES) {
  const isEn = loc.code === 'en';
  addPageUrl(buildToolPath(loc.code, null), TODAY, 'daily', isEn ? '1.0' : '0.9');
  addPageUrl(buildToolPath(loc.code, 'sitemap'), TODAY, 'weekly', isEn ? '0.8' : '0.7');

  if (isEn) {
    addPageUrl(buildToolPath('en', 'about'), TODAY, 'monthly', '0.6');
    addPageUrl(buildToolPath('en', 'privacy-policy'), TODAY, 'monthly', '0.6');
    addPageUrl(buildToolPath('en', 'terms'), TODAY, 'monthly', '0.6');
  }
}

// 2. Tools Sitemap (sitemap-tools.xml): All 24 Tools + Automated Workflows across 26 Locales
for (const loc of SUPPORTED_LOCALES) {
  const isEn = loc.code === 'en';
  addToolUrl(buildToolPath(loc.code, 'workflows'), TODAY, 'weekly', isEn ? '0.9' : '0.8');

  for (const tool of TOOLS_CATALOG) {
    addToolUrl(buildToolPath(loc.code, tool.id), TODAY, 'weekly', isEn ? '0.9' : '0.8');
  }
}

// 3. Blog & Knowledge Base Sitemap (sitemap-blog.xml): Blog Hubs, Topic Clusters, and Articles
for (const loc of SUPPORTED_LOCALES) {
  const isEn = loc.code === 'en';
  addBlogUrl(buildToolPath(loc.code, 'blog'), TODAY, 'daily', isEn ? '0.9' : '0.8');
}

for (const cluster of BLOG_CLUSTERS) {
  addBlogUrl(buildToolPath('en', 'blog', { clusterId: cluster.id }), TODAY, 'weekly', '0.85');
}

for (const article of BLOG_ARTICLES) {
  addBlogUrl(
    buildToolPath('en', 'blog', { slug: article.slug }),
    article.publishedAt || TODAY,
    'monthly',
    '0.85'
  );
}

// Write sitemap-pages.xml (<urlset>)
const sitemapPagesXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pagesEntries.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'public/sitemap-pages.xml'), sitemapPagesXml, 'utf8');

// Write sitemap-tools.xml (<urlset>)
const sitemapToolsXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${toolEntries.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'public/sitemap-tools.xml'), sitemapToolsXml, 'utf8');

// Write sitemap-blog.xml (<urlset>)
const sitemapBlogXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${blogEntries.join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'public/sitemap-blog.xml'), sitemapBlogXml, 'utf8');

// Write sitemap-index.xml (<sitemapindex>): Single entry point listing the other three child sitemaps
const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap-pages.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-tools.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-blog.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
</sitemapindex>
`;
fs.writeFileSync(path.join(ROOT, 'public/sitemap-index.xml'), sitemapIndexXml, 'utf8');

// Also write sitemap.xml with the exact index content for standard bots requesting /sitemap.xml
fs.writeFileSync(path.join(ROOT, 'public/sitemap.xml'), sitemapIndexXml, 'utf8');

// Write robots.txt: Pointing exclusively to sitemap-index.xml as the single entry point
const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap-index.xml
`;
fs.writeFileSync(path.join(ROOT, 'public/robots.txt'), robotsTxt, 'utf8');

console.log(
  `[SEO] Successfully generated sitemap ecosystem:
  - sitemap-index.xml: Single entry point listing 3 child sitemaps
  - sitemap-pages.xml: ${pagesEntries.length} page URLs
  - sitemap-tools.xml: ${toolEntries.length} tool and workflow URLs
  - sitemap-blog.xml: ${blogEntries.length} article and cluster URLs
  - robots.txt: pointing exclusively to ${SITE_URL}/sitemap-index.xml`
);
