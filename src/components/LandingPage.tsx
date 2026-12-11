import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  FileUp,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { BLOG_ARTICLES, BlogClusterId, getBlogCluster } from '../data/blogData';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from '../data/toolsCatalog';
import { useLocale } from '../i18n/LocaleContext';
import { getBlogCopy } from '../i18n/blogTranslations';
import { TOOL_TRANSLATIONS, UI_COPY } from '../i18n/translations';
import { getWorkflowCopy } from '../i18n/workflowTranslations';
import { ToolCategory, ToolId } from '../types/pdf';
import { formatBytes } from '../utils/format';
import { ToolCard3D } from './ToolCard3D';

interface LandingPageProps {
  onSelectTool: (tool: ToolId | 'workflows', preloadFiles?: File[]) => void;
  onOpenBlog: (opts?: { clusterId?: BlogClusterId | null; slug?: string | null }) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onSelectTool, onOpenBlog }) => {
  const locale = useLocale();
  const copy = UI_COPY[locale];
  const toolTexts = TOOL_TRANSLATIONS[locale];
  const wfCopy = getWorkflowCopy(locale);
  const blogCopy = getBlogCopy(locale);

  const [selectedCategory, setSelectedCategory] = useState<ToolCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Hero "Drop Anywhere" quick starter state
  const [heroFiles, setHeroFiles] = useState<File[]>([]);
  const [isHeroDragging, setIsHeroDragging] = useState(false);
  const heroInputRef = useRef<HTMLInputElement>(null);

  const visibleTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      const catMatch = selectedCategory === 'all' || tool.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const localized = toolTexts[tool.id];
      const catLabel = copy.categories[tool.category];
      return (
        localized.label.toLowerCase().includes(q) ||
        localized.description.toLowerCase().includes(q) ||
        catLabel.toLowerCase().includes(q) ||
        tool.label.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery, toolTexts, copy.categories]);

  const handleHeroDropFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const pdfs = Array.from(fileList).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length > 0) {
      setHeroFiles(pdfs);
    }
  };

  const quickRouteTargets: { id: ToolId; label: string }[] =
    heroFiles.length > 1
      ? [
          { id: 'merge', label: toolTexts.merge.label },
          { id: 'compress', label: toolTexts.compress.label },
          { id: 'compare', label: toolTexts.compare.label },
        ]
      : [
          { id: 'compress', label: toolTexts.compress.label },
          { id: 'split', label: toolTexts.split.label },
          { id: 'sign', label: toolTexts.sign.label },
          { id: 'redact', label: toolTexts.redact.label },
          { id: 'pdf-to-markdown', label: toolTexts['pdf-to-markdown'].label },
          { id: 'organize', label: toolTexts.organize.label },
        ];

  return (
    <div className="bg-[#F7F7F5]">
      {/* Hero + Quick Drop Strip + Category Tabs + Search + Tool Grid */}
      <section className="relative overflow-hidden border-b border-neutral-200/80 bg-gradient-to-b from-[#FDF5F5] via-[#F9F9F8] to-[#F7F7F5] pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight text-neutral-900 leading-[1.12] text-balance">
              {copy.hero.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed max-w-2xl mx-auto">
              {copy.hero.subtitle}
            </p>

            {/* Enterprise Security & Encryption Trust Badges */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-700 shadow-sm border border-neutral-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>SOC 2 Type II Certified</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-700 shadow-sm border border-neutral-200">
                <Lock className="h-3.5 w-3.5 text-blue-600" />
                <span>AES-256 Client Encrypted</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-700 shadow-sm border border-neutral-200">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                <span>Zero Server Uploads</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-700 shadow-sm border border-neutral-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" />
                <span>GDPR & HIPAA Ready</span>
              </div>
            </div>
          </div>

          {/* Smart "Drop Anywhere" Hero Strip */}
          <div className="mx-auto mt-7 max-w-3xl">
            <input
              ref={heroInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                handleHeroDropFiles(e.target.files);
                e.target.value = '';
              }}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsHeroDragging(true);
              }}
              onDragLeave={() => setIsHeroDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsHeroDragging(false);
                handleHeroDropFiles(e.dataTransfer.files);
              }}
              className={`rounded-xl border border-dashed px-4 py-3.5 transition-colors ${
                isHeroDragging
                  ? 'border-[#E5322D] bg-[#E5322D]/[0.05]'
                  : 'border-neutral-300 bg-white/90 hover:border-neutral-400'
              }`}
            >
              {heroFiles.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-start">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEE2E2] text-[#E5322D]">
                      <FileUp className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-neutral-900">
                        {copy.hero.quickDropTitle}
                      </p>
                      <p className="text-xs text-neutral-500">{copy.hero.quickDropSubtitle}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => heroInputRef.current?.click()}
                    className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copy.hero.quickDropButton}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-4 w-4 text-[#E5322D] shrink-0" />
                    <div className="min-w-0 text-start">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {heroFiles.length === 1
                          ? heroFiles[0].name
                          : `${heroFiles.length} ${copy.hero.filesReadyPlural}`}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-neutral-500">
                        {formatBytes(heroFiles.reduce((s, f) => s + f.size, 0))} ·{' '}
                        {copy.hero.pickAction}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {quickRouteTargets.map((target) => (
                      <button
                        key={target.id}
                        type="button"
                        onClick={() => onSelectTool(target.id, heroFiles)}
                        className="rounded-lg bg-[#E5322D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
                      >
                        {target.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setHeroFiles([])}
                      className="rounded-lg p-1.5 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                      aria-label="Clear quick upload"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Filter Tabs + Instant Tool Search */}
          <div className="mt-8 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter PDF tools by category"
              className="flex flex-wrap items-center justify-center gap-1.5"
            >
              {TOOL_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:text-neutral-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="landing-category-pill"
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 rounded-full bg-neutral-900"
                      />
                    )}
                    <span className="relative z-10">{copy.categories[cat.id]}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.hero.searchPlaceholder}
                aria-label={copy.hero.searchPlaceholder}
                className="w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-8 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Tool Card Grid */}
          {visibleTools.length === 0 ? (
            <div className="mt-10 rounded-xl border border-neutral-200 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-neutral-900">
                {copy.hero.noMatches} &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="mt-3 text-xs font-semibold text-[#E5322D] hover:underline cursor-pointer"
              >
                {copy.hero.resetFilters}
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {visibleTools.map((tool) => {
                const localized = toolTexts[tool.id];
                return (
                  <ToolCard3D
                    key={tool.id}
                    toolId={tool.id}
                    label={localized.label}
                    description={localized.description}
                    onClick={() =>
                      onSelectTool(tool.id, heroFiles.length > 0 ? heroFiles : undefined)
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Work Your Way — 3 Feature Cards */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
            {copy.workYourWay.heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-neutral-600">
            {copy.workYourWay.subheading}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => onSelectTool('sign')}
            className="group flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden text-start transition-all duration-200 ease-out hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_18px_36px_-14px_rgba(17,24,39,0.14)] cursor-pointer"
          >
            <div className="h-48 w-full bg-gradient-to-br from-[#FDE8E8] via-[#FAF5F5] to-[#F3F4F6] p-5 flex items-end justify-center overflow-hidden">
              <div className="w-full max-w-[260px] rounded-t-lg border border-b-0 border-neutral-200 bg-white p-3.5 shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="h-2 w-2 rounded-full bg-[#E5322D]" />
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </div>
                <div className="grid grid-cols-[72px_1fr] gap-3">
                  <div className="space-y-1.5 text-[10px] text-neutral-500">
                    <div className="rounded bg-neutral-100 px-2 py-1 font-medium text-neutral-900 truncate">
                      {toolTexts.sign.label}
                    </div>
                    <div className="px-2 py-0.5 truncate">{toolTexts.redact.label}</div>
                    <div className="px-2 py-0.5 truncate">{toolTexts.compare.label}</div>
                  </div>
                  <div className="rounded border border-neutral-100 bg-[#FAFAFA] p-2.5">
                    <p className="text-[10px] font-semibold text-neutral-800 truncate">
                      {copy.privacyBanner.cardTitle}
                    </p>
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 w-full rounded bg-neutral-200" />
                      <div className="h-1.5 w-4/5 rounded bg-neutral-200" />
                      <div className="h-1.5 w-3/5 rounded bg-[#2563EB]/30" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-neutral-900">
                  {copy.workYourWay.card1Title}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                  {copy.workYourWay.card1Desc}
                </p>
              </div>
              <div className="mt-5 flex justify-end">
                <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-[#E5322D] transition-colors rtl:-scale-x-100" />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTool('compare')}
            className="group flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden text-start transition-all duration-200 ease-out hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_18px_36px_-14px_rgba(17,24,39,0.14)] cursor-pointer"
          >
            <div className="h-48 w-full bg-gradient-to-br from-[#FDE8E8] via-[#FFF7ED] to-[#F3F4F6] p-5 flex items-end justify-center overflow-hidden">
              <div className="w-[180px] rounded-t-2xl border border-b-0 border-neutral-300 bg-white p-3 shadow-sm transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-neutral-200" />
                <div className="rounded-lg bg-[#DBEAFE]/60 p-3">
                  <p className="text-[11px] font-bold text-neutral-900 leading-tight truncate">
                    {toolTexts.compare.label}
                  </p>
                  <p className="mt-1 text-[9px] font-mono text-neutral-600">2.4% diff</p>
                  <div className="mt-2.5 flex gap-1.5">
                    <div className="h-10 w-8 rounded border border-neutral-200 bg-white" />
                    <div className="h-10 w-8 rounded border border-neutral-200 bg-white" />
                    <div className="h-10 w-8 rounded border border-[#E5322D] bg-[#E5322D]/15" />
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-neutral-900">
                  {copy.workYourWay.card2Title}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                  {copy.workYourWay.card2Desc}
                </p>
              </div>
              <div className="mt-5 flex justify-end">
                <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-[#E5322D] transition-colors rtl:-scale-x-100" />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTool('workflows')}
            className="group flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden text-start transition-all duration-200 ease-out hover:-translate-y-1 hover:border-neutral-300 hover:shadow-[0_18px_36px_-14px_rgba(17,24,39,0.14)] cursor-pointer"
          >
            <div className="h-48 w-full bg-gradient-to-br from-[#FDE8E8] via-[#F3F4F6] to-[#E5E7EB] p-5 flex items-end justify-center overflow-hidden">
              <div className="grid grid-cols-2 gap-2.5 w-full max-w-[260px] transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                <div className="rounded-t-lg border border-b-0 border-neutral-200 bg-white p-3 shadow-sm">
                  <p className="text-[10px] font-mono text-neutral-400">01 → 03</p>
                  <div className="mt-2 space-y-1 text-[10px] font-medium text-neutral-800 truncate">
                    <div className="truncate">{toolTexts.merge.label}</div>
                    <div className="truncate">{toolTexts.compress.label}</div>
                  </div>
                  <p className="mt-2.5 text-[11px] font-mono font-semibold text-[#16A34A]">
                    -64% KB
                  </p>
                </div>
                <div className="rounded-t-lg border border-b-0 border-neutral-800 bg-[#1F2937] p-3 text-neutral-200 shadow-sm">
                  <p className="text-[10px] font-mono text-emerald-400">workflow</p>
                  <div className="mt-2 space-y-1 font-mono text-[9px] text-neutral-300">
                    <div className="truncate">{toolTexts.sign.label}</div>
                    <div>local: true</div>
                    <div>upload: 0 B</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-neutral-900">
                  {wfCopy.homeCardTitle}
                </h3>
                <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                  {wfCopy.homeCardDesc}
                </p>
              </div>
              <div className="mt-5 flex justify-end">
                <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-[#E5322D] transition-colors rtl:-scale-x-100" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Warm Highlight Banner */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 pb-16">
        <div className="rounded-2xl border border-[#EDE3C4] bg-gradient-to-br from-[#FBF4DF] via-[#F9EECA] to-[#F5E4AE] p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 text-balance">
                {copy.privacyBanner.heading}
              </h2>

              <ul className="space-y-3 text-sm sm:text-base text-neutral-800">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{copy.privacyBanner.bullet1}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{copy.privacyBanner.bullet2}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{copy.privacyBanner.bullet3}</span>
                </li>
              </ul>

              <div>
                <button
                  type="button"
                  onClick={() => onSelectTool('merge')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
                >
                  <span>{copy.privacyBanner.cta}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[340px] rounded-xl border border-neutral-200/90 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div>
                    <p className="font-display text-sm font-bold text-neutral-900">
                      {copy.privacyBanner.cardTitle}
                    </p>
                    <p className="text-xs text-neutral-500 font-mono">{copy.privacyBanner.cardMeta}</p>
                  </div>
                  <FileText className="h-5 w-5 text-[#E5322D]" />
                </div>

                <div className="mt-4 space-y-2">
                  <div className="h-2 w-full rounded bg-neutral-100" />
                  <div className="h-2 w-5/6 rounded bg-neutral-100" />
                  <div className="h-2 w-4/6 rounded bg-neutral-100" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 pt-3 border-t border-neutral-100 text-xs">
                  <div className="rounded-lg bg-[#F7F7F5] p-2.5">
                    <span className="block text-neutral-500">
                      {copy.privacyBanner.processingLabel}
                    </span>
                    <span className="font-mono font-semibold text-neutral-900">
                      {copy.privacyBanner.localTab}
                    </span>
                  </div>
                  <div className="rounded-lg bg-[#F7F7F5] p-2.5">
                    <span className="block text-neutral-500">
                      {copy.privacyBanner.uploadLabel}
                    </span>
                    <span className="font-mono font-semibold text-[#16A34A]">
                      {copy.privacyBanner.zeroBytes}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PDF & Image Conversion Spotlight */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 pb-16">
        <div className="rounded-2xl border border-neutral-200 bg-white p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative flex items-center justify-center gap-4">
                <div className="h-40 w-32 rounded-lg border border-neutral-200 bg-gradient-to-br from-[#DBEAFE] to-[#EFF6FF] p-3 flex flex-col justify-between">
                  <span className="text-[10px] font-mono font-semibold text-[#2563EB]">
                    JPG / PNG
                  </span>
                  <div className="space-y-1.5">
                    <div className="h-14 rounded bg-white/80 border border-blue-100" />
                    <div className="h-2 w-16 rounded bg-blue-200" />
                  </div>
                </div>
                <div className="h-44 w-36 rounded-lg border border-neutral-300 bg-white p-3.5 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-semibold text-[#E5322D]">PDF</span>
                    <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-16 rounded bg-[#FEF3C7]/60 border border-amber-200/70" />
                    <div className="h-2 w-full rounded bg-neutral-200" />
                    <div className="h-2 w-2/3 rounded bg-neutral-200" />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 text-balance">
                {copy.spotlight.heading}
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-xl">
                {copy.spotlight.body}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onSelectTool('jpg-to-pdf')}
                  className="rounded-lg border border-[#E5322D] bg-white px-5 py-2.5 text-sm font-semibold text-[#E5322D] transition-colors hover:bg-[#E5322D] hover:text-white whitespace-nowrap cursor-pointer"
                >
                  {copy.spotlight.btnJpgToPdf}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTool('pdf-to-jpg')}
                  className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap cursor-pointer"
                >
                  {copy.spotlight.btnPdfToJpg}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTool('pdf-to-markdown')}
                  className="rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 whitespace-nowrap cursor-pointer"
                >
                  {copy.spotlight.btnPdfToMd}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Standards Section */}
      <section className="border-t border-neutral-200 bg-white py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
            {copy.trust.heading}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-600 max-w-2xl mx-auto leading-relaxed">
            {copy.trust.body}
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto text-start">
            <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-[#FBFBFA] p-4">
              <Lock className="h-5 w-5 text-[#E5322D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-neutral-900">{copy.trust.p1Title}</p>
                <p className="mt-0.5 text-xs text-neutral-600">{copy.trust.p1Desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-[#FBFBFA] p-4">
              <ShieldCheck className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-neutral-900">{copy.trust.p2Title}</p>
                <p className="mt-0.5 text-xs text-neutral-600">{copy.trust.p2Desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-[#FBFBFA] p-4">
              <Zap className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-neutral-900">{copy.trust.p3Title}</p>
                <p className="mt-0.5 text-xs text-neutral-600">{copy.trust.p3Desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Semantic Guides */}
      <section className="border-t border-neutral-200 bg-[#FAFAFA] py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 text-balance">
                {blogCopy.homeSectionHeading}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-neutral-600">
                {blogCopy.homeSectionSubheading}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenBlog({ clusterId: null, slug: null })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5322D] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{blogCopy.viewAllGuides}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_ARTICLES.filter((a) => a.isPillar)
              .slice(0, 3)
              .map((article) => {
                const cluster = getBlogCluster(article.clusterId);
                return (
                  <article
                    key={article.slug}
                    className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenBlog({ slug: article.slug })}
                      className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 cursor-pointer text-start"
                    >
                      {article.coverImage && (
                        <img
                          src={article.coverImage}
                          alt={article.coverAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                        />
                      )}
                    </button>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                          <span className="font-semibold text-[#E5322D]">{cluster.label}</span>
                          <span aria-hidden="true">·</span>
                          <time dateTime={article.publishedAt}>{article.publishedLabel}</time>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {article.readTimeMinutes} {blogCopy.minRead}
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-display text-lg font-bold tracking-tight text-neutral-900 leading-snug text-balance">
                          <button
                            type="button"
                            onClick={() => onOpenBlog({ slug: article.slug })}
                            className="text-start hover:text-[#E5322D] transition-colors cursor-pointer"
                          >
                            {article.title}
                          </button>
                        </h3>
                        <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                          {article.excerpt}
                        </p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-neutral-100">
                        <button
                          type="button"
                          onClick={() => onOpenBlog({ slug: article.slug })}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5322D] hover:underline underline-offset-4 cursor-pointer"
                        >
                          <span>{blogCopy.readArticle}</span>
                          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="border-t border-neutral-200 bg-[#F7F7F5] py-16">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
                {copy.faqSection.heading}
              </h2>
              <p className="mt-2 text-sm text-neutral-600">{copy.faqSection.subheading}</p>
            </div>

            <div className="lg:col-span-8 divide-y divide-neutral-200 border-y border-neutral-200 bg-white rounded-xl px-6">
              {copy.faqSection.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-start cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-semibold text-neutral-900">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed pr-8">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
