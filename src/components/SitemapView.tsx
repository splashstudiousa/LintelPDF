import React, { useState } from 'react';
import {
  Search,
  Globe,
  FileText,
  Workflow,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Code2,
  FolderTree,
  ExternalLink,
  Layers,
  Sparkles,
} from 'lucide-react';
import { TOOLS_CATALOG, TOOL_CATEGORIES } from '../data/toolsCatalog';
import { BLOG_CLUSTERS, BLOG_ARTICLES } from '../data/blogData';
import { SUPPORTED_LOCALES, buildToolPath, LocaleCode } from '../i18n/translations';
import { ToolIcon3D } from './ToolIcon3D';
import { ToolId } from '../types/pdf';

interface SitemapViewProps {
  currentLocale: LocaleCode;
  onSelectTool: (toolId: ToolId) => void;
  onSelectWorkflow: () => void;
  onSelectBlog: (clusterId: string | null, slug: string | null) => void;
  onSwitchLocale: (locale: LocaleCode) => void;
}

export const SitemapView: React.FC<SitemapViewProps> = ({
  currentLocale,
  onSelectTool,
  onSelectWorkflow,
  onSelectBlog,
  onSwitchLocale,
}) => {
  const [filterQuery, setFilterQuery] = useState('');

  const query = filterQuery.toLowerCase().trim();

  // Filter tools
  const filteredTools = TOOLS_CATALOG.filter(
    (t) =>
      t.label.toLowerCase().includes(query) ||
      t.description.toLowerCase().includes(query) ||
      t.slug.toLowerCase().includes(query) ||
      t.category.toLowerCase().includes(query)
  );

  // Filter articles
  const filteredArticles = BLOG_ARTICLES.filter(
    (a) =>
      a.title.toLowerCase().includes(query) ||
      a.excerpt.toLowerCase().includes(query) ||
      a.slug.toLowerCase().includes(query)
  );

  // Filter locales
  const filteredLocales = SUPPORTED_LOCALES.filter(
    (l) =>
      l.nativeName.toLowerCase().includes(query) ||
      (l.regionHint && l.regionHint.toLowerCase().includes(query)) ||
      l.code.toLowerCase().includes(query)
  );


  return (
    <div className="mx-auto max-w-6xl py-10 px-4 sm:px-6 space-y-12">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-850 to-neutral-900 p-8 sm:p-10 text-white shadow-xl border border-neutral-800 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/15 border border-sky-400/30 px-3.5 py-1 text-xs font-semibold text-sky-300">
          <FolderTree className="h-3.5 w-3.5 text-sky-400" />
          <span>Interactive Directory &amp; Sitemap</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          LintelPDF Ecosystem Sitemap
        </h1>
        <p className="text-sm sm:text-base text-neutral-300 max-w-3xl leading-relaxed">
          Comprehensive visual directory of all 24 client-side PDF utilities, multi-step automation workflows, in-depth architectural articles, and 26 localized regional portals.
        </p>

        {/* Live Filter Bar */}
        <div className="pt-4 max-w-xl">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search tools, guides, workflows, or languages..."
              className="w-full rounded-2xl bg-white/10 hover:bg-white/15 focus:bg-white focus:text-neutral-900 border border-white/20 px-11 py-3 text-sm text-white placeholder-neutral-400 transition-all outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        {/* Machine-Readable XML Feeds */}
        <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-neutral-400 font-mono">
          <span>Sitemap Architecture:</span>
          <a
            href="/sitemap-index.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-bold underline"
          >
            <span>/sitemap-index.xml (Master Index)</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="/sitemap-pages.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-300 hover:text-white underline"
          >
            <span>/sitemap-pages.xml</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="/sitemap-tools.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-300 hover:text-white underline"
          >
            <span>/sitemap-tools.xml</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="/sitemap-blog.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-300 hover:text-white underline"
          >
            <span>/sitemap-blog.xml</span>
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-300 hover:text-white underline"
          >
            <span>/robots.txt</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>


      {/* Section 1: All 24 Tools by Category */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-neutral-900">
                Client-Side PDF Tools ({filteredTools.length})
              </h2>
              <p className="text-xs text-neutral-500">Grouped by functional domain with zero-upload processing</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => (
            <div
              key={tool.id}
              onClick={() => onSelectTool(tool.id)}
              className="group p-5 rounded-2xl bg-white border border-neutral-200 hover:border-sky-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <ToolIcon3D toolId={tool.id} size="md" />
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600">
                    {tool.category}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-neutral-900 group-hover:text-sky-600 transition-colors">
                    {tool.label}
                  </h3>
                  <p className="text-xs text-neutral-500 line-clamp-2 mt-1 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-between text-xs text-sky-600 font-semibold group-hover:translate-x-1 transition-transform">
                <span>Launch Tool</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Automated Workflows & Enterprise Solutions */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <Workflow className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-neutral-900">
                Automated Multi-Step Workflows
              </h2>
              <p className="text-xs text-neutral-500">Preset multi-tool automation chains running entirely in RAM</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSelectWorkflow}
            className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 cursor-pointer"
          >
            <span>Open Workflows Studio</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div
            onClick={onSelectWorkflow}
            className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200 hover:border-purple-300 transition-all cursor-pointer space-y-2"
          >
            <span className="text-[10px] font-mono font-bold text-purple-700 uppercase">PIPELINE #1</span>
            <h3 className="font-display text-sm font-bold text-neutral-900">Legal Docket Redaction &amp; Sign</h3>
            <p className="text-xs text-neutral-600">Scan, redact confidential terms, sign, and apply bates stamping.</p>
          </div>
          <div
            onClick={onSelectWorkflow}
            className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200 hover:border-purple-300 transition-all cursor-pointer space-y-2"
          >
            <span className="text-[10px] font-mono font-bold text-purple-700 uppercase">PIPELINE #2</span>
            <h3 className="font-display text-sm font-bold text-neutral-900">Scanned Archive &amp; Lossless Compress</h3>
            <p className="text-xs text-neutral-600">Deskew scans, convert to searchable PDF, and compress under 2MB.</p>
          </div>
          <div
            onClick={onSelectWorkflow}
            className="p-5 rounded-2xl bg-purple-50/50 border border-purple-200 hover:border-purple-300 transition-all cursor-pointer space-y-2"
          >
            <span className="text-[10px] font-mono font-bold text-purple-700 uppercase">PIPELINE #3</span>
            <h3 className="font-display text-sm font-bold text-neutral-900">AI Performa &amp; Dual Cover Print</h3>
            <p className="text-xs text-neutral-600">Auto-detect blank fields, add custom handwriting overlays, and print.</p>
          </div>
        </div>
      </section>

      {/* Section 3: Semantic Blog Articles & Topic Clusters */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-neutral-900">
                Editorial Knowledge Base &amp; Technical Guides ({filteredArticles.length})
              </h2>
              <p className="text-xs text-neutral-500">In-depth articles covering browser WebAssembly, privacy, and workflows</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectBlog(null, null)}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
          >
            <span>View All Articles</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredArticles.slice(0, 8).map((article) => (
            <div
              key={article.slug}
              onClick={() => onSelectBlog(article.clusterId, article.slug)}
              className="group p-4 rounded-2xl bg-white border border-neutral-200 hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                  {article.clusterId.replace('-', ' ')}
                </span>
                <h4 className="font-display text-xs font-bold text-neutral-900 group-hover:text-emerald-600 transition-colors line-clamp-2">
                  {article.title}
                </h4>
                <p className="text-[11px] text-neutral-500 line-clamp-2 leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-emerald-600 font-semibold">
                <span>Read Guide</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: 26 Localized Regional Portals */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Globe className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-neutral-900">
                Global Multilingual Portals (26 Languages)
              </h2>
              <p className="text-xs text-neutral-500">Native translations across 26 languages and regional writing systems</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredLocales.map((loc) => {
            const isCurrent = loc.code === currentLocale;
            return (
              <button
                key={loc.code}
                type="button"
                onClick={() => onSwitchLocale(loc.code)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-blue-50 border-blue-500 text-blue-900 font-bold'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                <div className="text-xs font-bold">{loc.nativeName}</div>
                <div className="text-[10px] text-neutral-400 mt-0.5">{loc.regionHint || loc.code.toUpperCase()}</div>
              </button>

            );
          })}
        </div>
      </section>
    </div>
  );
};
