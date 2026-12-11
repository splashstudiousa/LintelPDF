import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Download,
  FileText,
  Globe,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import {
  BlogClusterId,
  getBlogArticleBySlug,
  getBlogCluster,
} from './data/blogData';
import { TOOLS_CATALOG } from './data/toolsCatalog';
import { getBlogCopy } from './i18n/blogTranslations';
import {
  AppRouteId,
  buildToolPath,
  LocaleCode,
  resolveRouteFromPath,
  SUPPORTED_LOCALES,
  TOOL_TRANSLATIONS,
  UI_COPY,
} from './i18n/translations';
import { getWorkflowCopy } from './i18n/workflowTranslations';
import { LocaleProvider } from './i18n/LocaleContext';
import { SessionProcessedFile, ToolId } from './types/pdf';
import { createId, formatBytes, triggerBlobDownload } from './utils/format';
import { BlogHub } from './components/BlogHub';
import { LintelLogo } from './components/LintelLogo';
import { LandingPage } from './components/LandingPage';
import { LegalPages } from './components/LegalPages';
import { MergeWorkspace } from './components/MergeWorkspace';
import { SplitWorkspace } from './components/SplitWorkspace';
import { CompressWorkspace } from './components/CompressWorkspace';
import { OrganizeRotateWorkspace } from './components/OrganizeRotateWorkspace';
import { ConvertWorkspace } from './components/ConvertWorkspace';
import { EditEnhanceWorkspace } from './components/EditEnhanceWorkspace';
import { EditPdfWorkspace } from './components/EditPdfWorkspace';
import { HtmlRepairWorkspace } from './components/HtmlRepairWorkspace';
import { PdfFormsWorkspace } from './components/PdfFormsWorkspace';
import { ScanToPdfWorkspace } from './components/ScanToPdfWorkspace';
import { SignWorkspace } from './components/SignWorkspace';
import { TextExtractWorkspace } from './components/TextExtractWorkspace';
import { RedactWorkspace } from './components/RedactWorkspace';
import { CompareWorkspace } from './components/CompareWorkspace';
import { GrayscaleWorkspace } from './components/GrayscaleWorkspace';
import { PerformaFillerWorkspace } from './components/workspaces/PerformaFillerWorkspace';
import { AdmissionFileCoverWorkspace } from './components/workspaces/AdmissionFileCoverWorkspace';
import { FileCoverTagMakerWorkspace } from './components/workspaces/FileCoverTagMakerWorkspace';
import { SitemapView } from './components/SitemapView';
import { ToolIcon3D } from './components/ToolIcon3D';
import { WorkflowsWorkspace } from './components/WorkflowsWorkspace';

function getInitialRoute(): {
  locale: LocaleCode;
  toolId: AppRouteId | null;
  blogClusterId: BlogClusterId | null;
  blogSlug: string | null;
} {
  if (typeof window === 'undefined') {
    return { locale: 'en', toolId: null, blogClusterId: null, blogSlug: null };
  }
  return resolveRouteFromPath(window.location.pathname);
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export default function App() {
  const initialRoute = getInitialRoute();
  const [locale, setLocale] = useState<LocaleCode>(initialRoute.locale);
  const [activeTool, setActiveTool] = useState<AppRouteId | null>(initialRoute.toolId);
  const [blogClusterId, setBlogClusterId] = useState<BlogClusterId | null>(
    initialRoute.blogClusterId
  );
  const [blogSlug, setBlogSlug] = useState<string | null>(initialRoute.blogSlug);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkCanvas, setDarkCanvas] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  // Files passed from Hero Drop-Anywhere or Session Chaining
  const [pendingInitialFiles, setPendingInitialFiles] = useState<File[] | undefined>(undefined);
  const [sessionFiles, setSessionFiles] = useState<SessionProcessedFile[]>([]);

  const copy = UI_COPY[locale];
  const wfCopy = getWorkflowCopy(locale);
  const blogCopy = getBlogCopy(locale);
  const toolTexts = TOOL_TRANSLATIONS[locale];
  const activeLocaleMeta =
    SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];

  // Sync HTML lang, SEO metadata, canonical URL, global hreflang alternates, and Schema.org JSON-LD
  useEffect(() => {
    const localeMeta =
      SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];
    const isWorkflows = activeTool === 'workflows';
    const isBlog = activeTool === 'blog';
    const isSitemap = activeTool === 'sitemap';
    const isLegal =
      activeTool === 'about' || activeTool === 'privacy-policy' || activeTool === 'terms';
    const activeArticle = isBlog && blogSlug ? getBlogArticleBySlug(blogSlug) : undefined;
    const activeCluster = isBlog && blogClusterId ? getBlogCluster(blogClusterId) : null;
    const localizedTool =
      activeTool && !isWorkflows && !isBlog && !isLegal && !isSitemap ? toolTexts[activeTool] : null;


    let seoTitle = copy.seoHomeTitle;
    let seoDescription = copy.seoHomeDescription;

    if (isWorkflows) {
      seoTitle = wfCopy.seoTitle;
      seoDescription = wfCopy.seoDescription;
    } else if (activeTool === 'about') {
      seoTitle = 'About LintelPDF – Zero-Upload Browser PDF Toolkit';
      seoDescription =
        'Learn how LintelPDF runs 22 PDF tools and reusable Workflows inside browser memory with zero file uploads.';
    } else if (activeTool === 'privacy-policy') {
      seoTitle = 'Privacy Policy – Zero-Upload PDF Processing | LintelPDF';
      seoDescription =
        'Read LintelPDF’s zero-upload privacy policy: PDFs, signatures, forms, and images never leave browser RAM.';
    } else if (activeTool === 'terms') {
      seoTitle = 'Terms of Service | LintelPDF';
      seoDescription =
        'Terms of use, local processing guidance, and electronic signature scope for LintelPDF browser tools.';
    } else if (activeTool === 'sitemap') {
      seoTitle = 'Ecosystem Sitemap & Directory – LintelPDF';
      seoDescription =
        'Explore all 24 client-side PDF tools, automated workflows, knowledge guides, and 26 regional portals in the LintelPDF directory.';
    } else if (isBlog) {
      if (activeArticle) {
        seoTitle = `${activeArticle.seoTitle} | LintelPDF`;
        seoDescription = activeArticle.seoDescription;
      } else if (activeCluster) {
        seoTitle = `${activeCluster.label} PDF Guides | LintelPDF`;
        seoDescription = activeCluster.description;
      } else {
        seoTitle = blogCopy.seoHubTitle;
        seoDescription = blogCopy.seoHubDescription;
      }
    } else if (localizedTool) {
      seoTitle = localizedTool.seoTitle;
      seoDescription = localizedTool.seoDescription;
    }

    document.documentElement.lang = localeMeta.htmlLang;
    document.documentElement.dir = localeMeta.dir;
    document.title = seoTitle;

    const origin = window.location.origin;
    const ogImageUrl = `${origin}/og-cover.jpg`;
    upsertMetaTag('name', 'description', seoDescription);
    upsertMetaTag('property', 'og:title', seoTitle);
    upsertMetaTag('property', 'og:description', seoDescription);
    upsertMetaTag('property', 'og:type', activeArticle ? 'article' : 'website');
    upsertMetaTag('property', 'og:locale', localeMeta.ogLocale);
    upsertMetaTag('property', 'og:image', ogImageUrl);
    upsertMetaTag('name', 'twitter:image', ogImageUrl);

    const blogOpts = isBlog ? { clusterId: blogClusterId, slug: blogSlug } : undefined;
    const canonicalPath = buildToolPath(locale, activeTool, blogOpts);
    const canonicalUrl = `${origin}${canonicalPath}`;
    upsertMetaTag('property', 'og:url', canonicalUrl);

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Refresh hreflang alternate links for all 26 languages + x-default
    document.querySelectorAll('link[data-i18n-hreflang="true"]').forEach((el) => el.remove());

    for (const loc of SUPPORTED_LOCALES) {
      const altLink = document.createElement('link');
      altLink.setAttribute('rel', 'alternate');
      altLink.setAttribute('hreflang', loc.htmlLang);
      altLink.setAttribute('href', `${origin}${buildToolPath(loc.code, activeTool, blogOpts)}`);
      altLink.setAttribute('data-i18n-hreflang', 'true');
      document.head.appendChild(altLink);
    }

    const xDefault = document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    xDefault.setAttribute('href', `${origin}${buildToolPath('en', activeTool, blogOpts)}`);
    xDefault.setAttribute('data-i18n-hreflang', 'true');
    document.head.appendChild(xDefault);

    // Manage dynamic Schema.org JSON-LD for Tools, Workflows, Blog Articles, and Legal Pages
    const existingRouteLd = document.getElementById('dynamic-blog-jsonld');
    if (existingRouteLd) {
      existingRouteLd.remove();
    }

    const homeUrl = `${origin}${buildToolPath(locale, null)}`;
    const graph: Record<string, unknown>[] = [];

    if (isBlog) {
      const breadcrumbItems: Record<string, unknown>[] = [
        { '@type': 'ListItem', position: 1, name: 'LintelPDF', item: homeUrl },
        {
          '@type': 'ListItem',
          position: 2,
          name: blogCopy.navLabel,
          item: `${origin}${buildToolPath(locale, 'blog')}`,
        },
      ];
      if (activeCluster) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 3,
          name: activeCluster.label,
          item: `${origin}${buildToolPath(locale, 'blog', { clusterId: activeCluster.id })}`,
        });
      }
      if (activeArticle) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: breadcrumbItems.length + 1,
          name: activeArticle.title,
          item: canonicalUrl,
        });
        graph.push({
          '@type': 'BlogPosting',
          headline: activeArticle.title,
          description: activeArticle.seoDescription,
          image: ogImageUrl,
          datePublished: activeArticle.publishedAt,
          dateModified: activeArticle.publishedAt,
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Organization', name: 'LintelPDF' },
          publisher: { '@type': 'Organization', name: 'LintelPDF' },
        });
        if (activeArticle.howToSteps.length > 0) {
          graph.push({
            '@type': 'HowTo',
            name: activeArticle.title,
            description: activeArticle.excerpt,
            step: activeArticle.howToSteps.map((s, idx) => ({
              '@type': 'HowToStep',
              position: idx + 1,
              name: s.name,
              text: s.text,
            })),
          });
        }
        if (activeArticle.faqs.length > 0) {
          graph.push({
            '@type': 'FAQPage',
            mainEntity: activeArticle.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          });
        }
      } else {
        graph.push({
          '@type': 'CollectionPage',
          name: activeCluster ? activeCluster.label : blogCopy.hubTitle,
          description: activeCluster ? activeCluster.description : blogCopy.hubSubtitle,
          url: canonicalUrl,
        });
      }
      graph.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbItems });
    } else if (localizedTool || isWorkflows) {
      const appName = isWorkflows ? `${wfCopy.navLabel} – LintelPDF` : `${localizedTool?.label} – LintelPDF`;
      const appDesc = isWorkflows ? wfCopy.seoDescription : localizedTool?.seoDescription;
      graph.push({
        '@type': 'SoftwareApplication',
        name: appName,
        url: canonicalUrl,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        description: appDesc,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      });
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'LintelPDF', item: homeUrl },
          {
            '@type': 'ListItem',
            position: 2,
            name: isWorkflows ? wfCopy.navLabel : localizedTool?.label,
            item: canonicalUrl,
          },
        ],
      });
    } else if (isLegal) {
      graph.push({
        '@type': activeTool === 'about' ? 'AboutPage' : 'WebPage',
        name: seoTitle,
        description: seoDescription,
        url: canonicalUrl,
      });
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'LintelPDF', item: homeUrl },
          { '@type': 'ListItem', position: 2, name: seoTitle, item: canonicalUrl },
        ],
      });
    }

    if (graph.length > 0) {
      const ldScript = document.createElement('script');
      ldScript.id = 'dynamic-blog-jsonld';
      ldScript.type = 'application/ld+json';
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      });
      document.head.appendChild(ldScript);
    }
  }, [locale, activeTool, blogClusterId, blogSlug, copy, wfCopy, blogCopy, toolTexts]);

  useEffect(() => {
    const handlePopState = () => {
      const next = resolveRouteFromPath(window.location.pathname);
      setLocale(next.locale);
      setActiveTool(next.toolId);
      setBlogClusterId(next.blogClusterId);
      setBlogSlug(next.blogSlug);
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToTool = useCallback(
    (
      tool: AppRouteId | null,
      preloadFiles?: File[],
      targetLocale: LocaleCode = locale
    ) => {
      setActiveTool(tool);
      setBlogClusterId(null);
      setBlogSlug(null);
      setLocale(targetLocale);
      setMobileMenuOpen(false);
      setPendingInitialFiles(preloadFiles && preloadFiles.length > 0 ? preloadFiles : undefined);

      const targetUrl = buildToolPath(targetLocale, tool);
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [locale]
  );

  const navigateToBlog = useCallback(
    (opts?: { clusterId?: BlogClusterId | null; slug?: string | null }) => {
      const slug = opts?.slug ?? null;
      const resolvedArticle = slug ? getBlogArticleBySlug(slug) : undefined;
      const clusterId = resolvedArticle ? resolvedArticle.clusterId : (opts?.clusterId ?? null);

      setActiveTool('blog');
      setBlogClusterId(clusterId);
      setBlogSlug(slug);
      setMobileMenuOpen(false);
      setPendingInitialFiles(undefined);

      const targetUrl = buildToolPath(locale, 'blog', { clusterId, slug });
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [locale]
  );

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  const switchLocale = useCallback(
    (nextLocale: LocaleCode) => {
      setLocale(nextLocale);
      setLangMenuOpen(false);
      const targetUrl = buildToolPath(
        nextLocale,
        activeTool,
        activeTool === 'blog' ? { clusterId: blogClusterId, slug: blogSlug } : undefined
      );
      if (window.location.pathname !== targetUrl) {
        window.history.pushState({}, '', targetUrl);
      }
    },
    [activeTool, blogClusterId, blogSlug]
  );

  const handleProcessedFile = useCallback(
    (payload: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => {
      const toolLabel = toolTexts[payload.sourceTool]?.label ?? payload.sourceTool;
      setSessionFiles((prev) => {
        const entry: SessionProcessedFile = {
          id: createId(),
          name: payload.name,
          bytes: payload.bytes,
          sourceTool: payload.sourceTool,
          sourceToolLabel: toolLabel,
          createdAt: Date.now(),
        };
        return [entry, ...prev].slice(0, 5);
      });
    },
    [toolTexts]
  );

  const chainSessionFileTo = (item: SessionProcessedFile, targetTool: ToolId) => {
    const blob = new Blob([item.bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const file = new File([blob], item.name, { type: 'application/pdf' });
    navigateToTool(targetTool, [file]);
  };

  const clearPendingInitial = useCallback(() => {
    setPendingInitialFiles(undefined);
  }, []);

  const activeToolText =
    activeTool &&
    activeTool !== 'workflows' &&
    activeTool !== 'blog' &&
    activeTool !== 'about' &&
    activeTool !== 'privacy-policy' &&
    activeTool !== 'terms' &&
    activeTool !== 'sitemap'
      ? toolTexts[activeTool]
      : null;


  const localeDir =
    SUPPORTED_LOCALES.find((l) => l.code === locale)?.dir ?? 'ltr';

  const supportsDarkCanvas =
    activeTool === 'sign' ||
    activeTool === 'redact' ||
    activeTool === 'compare' ||
    activeTool === 'watermark' ||
    activeTool === 'page-numbers' ||
    activeTool === 'crop' ||
    activeTool === 'edit-pdf' ||
    activeTool === 'pdf-forms';

  return (
    <LocaleProvider value={locale}>
      <MotionConfig reducedMotion="user">
        <div dir={localeDir} className="min-h-screen flex flex-col bg-[#F7F7F5] text-neutral-900">
          {/* Strict 3-Zone Top Bar */}
          <header className="border-b border-neutral-200 bg-white">
            <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 py-4">
              <a
                href={buildToolPath(locale, null)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTool(null);
                }}
                aria-label="LintelPDF Home"
                className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5322D] rounded-md"
              >
                <LintelLogo />
              </a>

              <nav
                aria-label="Primary PDF tools"
                className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-600"
              >
                <button
                  type="button"
                  onClick={() => navigateToTool('merge')}
                  className={`hover:text-neutral-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTool === 'merge' ? 'text-[#E5322D] font-semibold' : ''
                  }`}
                >
                  {copy.nav.merge}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToTool('split')}
                  className={`hover:text-neutral-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTool === 'split' ? 'text-[#E5322D] font-semibold' : ''
                  }`}
                >
                  {copy.nav.split}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToTool('compress')}
                  className={`hover:text-neutral-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTool === 'compress' ? 'text-[#E5322D] font-semibold' : ''
                  }`}
                >
                  {copy.nav.compress}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToTool('workflows')}
                  className={`hover:text-neutral-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTool === 'workflows' ? 'text-[#E5322D] font-semibold' : ''
                  }`}
                >
                  {wfCopy.navLabel}
                </button>
                <button
                  type="button"
                  onClick={() => navigateToBlog({ clusterId: null, slug: null })}
                  className={`hover:text-neutral-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTool === 'blog' ? 'text-[#E5322D] font-semibold' : ''
                  }`}
                >
                  {blogCopy.navLabel}
                </button>
              </nav>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateToTool(activeTool ? null : 'merge')}
                  className="hidden md:inline-flex items-center justify-center rounded-lg bg-[#E5322D] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#C92520] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {activeTool ? copy.nav.allTools : copy.nav.launchMerge}
                </button>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="md:hidden inline-flex items-center justify-center rounded-lg border border-neutral-200 p-2 text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                  aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Mobile Tool Drawer */}
            {mobileMenuOpen && (
              <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                    {copy.nav.allTools}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigateToTool(null)}
                    aria-label="LintelPDF Home"
                    className="cursor-pointer"
                  >
                    <LintelLogo size="sm" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => navigateToTool('workflows')}
                    className={`rounded-lg border px-3 py-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                      activeTool === 'workflows'
                        ? 'border-[#E5322D] bg-[#FEE2E2]/40 text-[#E5322D]'
                        : 'border-neutral-200 bg-[#FAFAFA] text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    {wfCopy.navLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToBlog({ clusterId: null, slug: null })}
                    className={`rounded-lg border px-3 py-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                      activeTool === 'blog'
                        ? 'border-[#E5322D] bg-[#FEE2E2]/40 text-[#E5322D]'
                        : 'border-neutral-200 bg-[#FAFAFA] text-neutral-900 hover:bg-neutral-50'
                    }`}
                  >
                    {blogCopy.navLabel}
                  </button>
                  {TOOLS_CATALOG.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => navigateToTool(tool.id)}
                      className={`rounded-lg border px-3 py-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                        activeTool === tool.id
                          ? 'border-[#E5322D] bg-[#FEE2E2]/40 text-[#E5322D]'
                          : 'border-neutral-200 text-neutral-800 hover:bg-neutral-50'
                      }`}
                    >
                      {toolTexts[tool.id].label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </header>

          {/* Main Content */}
          <main id="top" className="flex-1">
            {activeTool === null ? (
              <LandingPage
                onSelectTool={(tool, files) => navigateToTool(tool, files)}
                onOpenBlog={navigateToBlog}
              />
            ) : activeTool === 'blog' ? (
              <BlogHub
                activeClusterId={blogClusterId}
                activeArticleSlug={blogSlug}
                onNavigateBlog={navigateToBlog}
                onSelectTool={(tool) => navigateToTool(tool)}
              />
            ) : activeTool === 'about' ||
              activeTool === 'privacy-policy' ||
              activeTool === 'terms' ? (
              <LegalPages
                page={activeTool}
                onBackHome={() => navigateToTool(null)}
                onSelectTool={(tool) => navigateToTool(tool)}
                onNavigateLegal={(legalPage) => navigateToTool(legalPage)}
              />
            ) : activeTool === 'sitemap' ? (
              <SitemapView
                currentLocale={locale}
                onSelectTool={(tool) => navigateToTool(tool)}
                onSelectWorkflow={() => navigateToTool('workflows')}
                onSelectBlog={(clusterId, slug) =>
                  navigateToBlog({ clusterId: clusterId as any, slug })
                }
                onSwitchLocale={(loc) => switchLocale(loc)}
              />
            ) : activeTool === 'workflows' ? (
              <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 sm:py-10 space-y-6">
                <div>
                  <button
                    type="button"
                    onClick={() => navigateToTool(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                    <span>{copy.workspace.backToAll}</span>
                  </button>
                </div>

                <WorkflowsWorkspace onProcessedFile={handleProcessedFile} />
              </div>
            ) : (
              <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 sm:py-10 space-y-6">
                {/* Breadcrumb & Tool Header */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigateToTool(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                      <span>{copy.workspace.backToAll}</span>
                    </button>

                    {supportsDarkCanvas && (
                      <button
                        type="button"
                        onClick={() => setDarkCanvas((d) => !d)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                      >
                        {darkCanvas ? (
                          <>
                            <Sun className="h-3.5 w-3.5 text-amber-500" />
                            <span>{copy.workspace.lightCanvas}</span>
                          </>
                        ) : (
                          <>
                            <Moon className="h-3.5 w-3.5 text-neutral-600" />
                            <span>{copy.workspace.darkCanvas}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {activeToolText && activeTool && (
                    <div className="group flex items-start gap-4 max-w-3xl">
                      <div className="hidden sm:block pt-0.5">
                        <ToolIcon3D toolId={activeTool} size="lg" />
                      </div>
                      <div>
                        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-neutral-900 text-balance">
                          {activeToolText.headline}
                        </h1>
                        <p className="mt-2 text-sm sm:text-base text-neutral-600 leading-relaxed max-w-2xl">
                          {activeToolText.workspaceSubtitle}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Quick Tool Switcher Strip */}
                  <div
                    role="tablist"
                    aria-label={copy.nav.allTools}
                    className="flex items-center gap-1.5 overflow-x-auto pb-1"
                  >
                    {TOOLS_CATALOG.map((tool) => {
                      const active = activeTool === tool.id;
                      return (
                        <button
                          key={tool.id}
                          role="tab"
                          type="button"
                          aria-selected={active}
                          onClick={() => navigateToTool(tool.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-neutral-900 text-white'
                              : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:text-neutral-900'
                          }`}
                        >
                          {toolTexts[tool.id].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Tool Workspace */}
                <div>
                  {activeTool === 'merge' && (
                    <MergeWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                    />
                  )}
                  {activeTool === 'split' && (
                    <SplitWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                    />
                  )}
                  {activeTool === 'compress' && (
                    <CompressWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                    />
                  )}
                  {activeTool === 'sign' && (
                    <SignWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                      darkCanvas={darkCanvas}
                    />
                  )}
                  {(activeTool === 'organize' ||
                    activeTool === 'rotate' ||
                    activeTool === 'remove-pages') && (
                    <OrganizeRotateWorkspace
                      key={activeTool}
                      mode={activeTool}
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                    />
                  )}
                  {(activeTool === 'pdf-to-jpg' || activeTool === 'jpg-to-pdf') && (
                    <ConvertWorkspace
                      key={activeTool}
                      mode={activeTool}
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                    />
                  )}
                  {activeTool === 'pdf-to-markdown' && (
                    <TextExtractWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                    />
                  )}
                  {activeTool === 'redact' && (
                    <RedactWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                      darkCanvas={darkCanvas}
                    />
                  )}
                  {activeTool === 'compare' && (
                    <CompareWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      darkCanvas={darkCanvas}
                    />
                  )}
                  {activeTool === 'grayscale' && (
                    <GrayscaleWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                    />
                  )}
                  {(activeTool === 'watermark' ||
                    activeTool === 'page-numbers' ||
                    activeTool === 'crop' ||
                    activeTool === 'metadata') && (
                    <EditEnhanceWorkspace
                      key={activeTool}
                      mode={activeTool}
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                      darkCanvas={darkCanvas}
                    />
                  )}
                  {activeTool === 'edit-pdf' && (
                    <EditPdfWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                      darkCanvas={darkCanvas}
                    />
                  )}
                  {activeTool === 'pdf-forms' && (
                    <PdfFormsWorkspace
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                      darkCanvas={darkCanvas}
                    />
                  )}
                  {activeTool === 'scan-to-pdf' && (
                    <ScanToPdfWorkspace onProcessedFile={handleProcessedFile} />
                  )}
                  {(activeTool === 'html-to-pdf' || activeTool === 'repair-pdf') && (
                    <HtmlRepairWorkspace
                      key={activeTool}
                      mode={activeTool}
                      initialFiles={pendingInitialFiles}
                      onInitialConsumed={clearPendingInitial}
                      onProcessedFile={handleProcessedFile}
                    />
                  )}
                  {activeTool === 'performa-filler' && (
                    <PerformaFillerWorkspace
                      onProcessedFile={handleProcessedFile}
                      preloadedFiles={pendingInitialFiles}
                    />
                  )}
                  {activeTool === 'admission-file-cover' && (
                    <FileCoverTagMakerWorkspace />
                  )}
                </div>

                {/* In-Session File Tray & Workflow Chaining */}
                {sessionFiles.length > 0 && (
                  <section className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-100">
                      <div>
                        <h2 className="font-display text-sm font-bold text-neutral-900">
                          {copy.workspace.recentTitle}
                        </h2>
                        <p className="text-xs text-neutral-500">{copy.workspace.recentSubtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSessionFiles([])}
                        className="text-xs font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer"
                      >
                        {copy.workspace.clearHistory}
                      </button>
                    </div>

                    <div className="mt-3 divide-y divide-neutral-100">
                      {sessionFiles.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="h-4 w-4 text-[#E5322D] shrink-0" />
                            <div className="min-w-0">
                              <p className="truncate text-xs sm:text-sm font-medium text-neutral-900">
                                {item.name}
                              </p>
                              <p className="text-[11px] font-mono tabular-nums text-neutral-500">
                                {item.sourceToolLabel} · {formatBytes(item.bytes.byteLength)}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => triggerBlobDownload(item.bytes, item.name)}
                              className="inline-flex items-center gap-1 rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-800 hover:bg-neutral-50 cursor-pointer"
                            >
                              <Download className="h-3 w-3" />
                              <span>{copy.workspace.save}</span>
                            </button>
                            {(['compress', 'sign', 'watermark', 'redact', 'split'] as ToolId[])
                              .filter((id) => id !== activeTool)
                              .map((targetId) => (
                                <button
                                  key={targetId}
                                  type="button"
                                  onClick={() => chainSessionFileTo(item, targetId)}
                                  className="rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-200 cursor-pointer"
                                >
                                  → {toolTexts[targetId].label}
                                </button>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </main>

          {/* Dark Charcoal Multi-Column Footer + Language Switcher */}
          <footer className="bg-[#22252A] text-neutral-300">
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 sm:py-14">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-8">
                <div className="col-span-2 sm:col-span-4 lg:col-span-1">
                  <a
                    href={buildToolPath(locale, null)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToTool(null);
                    }}
                    aria-label="LintelPDF Home"
                    className="inline-flex cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B66] rounded-md"
                  >
                    <LintelLogo tone="dark" size="sm" />
                  </a>
                  <p className="mt-2.5 text-xs text-neutral-400 leading-relaxed max-w-xs">
                    {copy.footer.tagline}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                    {copy.footer.colCore}
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {(['merge', 'split', 'compress', 'organize'] as ToolId[]).map((id) => (
                      <li key={id}>
                        <a
                          href={buildToolPath(locale, id)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateToTool(id);
                          }}
                          className="hover:text-white cursor-pointer"
                        >
                          {toolTexts[id].label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                    {copy.footer.colConvert}
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {(['sign', 'pdf-to-jpg', 'jpg-to-pdf', 'pdf-to-markdown'] as ToolId[]).map(
                      (id) => (
                        <li key={id}>
                          <a
                            href={buildToolPath(locale, id)}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateToTool(id);
                            }}
                            className="hover:text-white cursor-pointer"
                          >
                            {toolTexts[id].label}
                          </a>
                        </li>
                      )
                    )}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                    {copy.footer.colPrivacy}
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {(['redact', 'compare', 'watermark', 'metadata'] as ToolId[]).map((id) => (
                      <li key={id}>
                        <a
                          href={buildToolPath(locale, id)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateToTool(id);
                          }}
                          className="hover:text-white cursor-pointer"
                        >
                          {toolTexts[id].label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                    {copy.footer.colOptimize}
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs">
                    {(['grayscale', 'rotate', 'page-numbers', 'crop'] as ToolId[]).map((id) => (
                      <li key={id}>
                        <a
                          href={buildToolPath(locale, id)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateToTool(id);
                          }}
                          className="hover:text-white cursor-pointer"
                        >
                          {toolTexts[id].label}
                        </a>
                      </li>
                    ))}
                    <li>
                      <a
                        href={buildToolPath(locale, 'workflows')}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateToTool('workflows');
                        }}
                        className="hover:text-white cursor-pointer"
                      >
                        {wfCopy.navLabel}
                      </a>
                    </li>
                    <li>
                      <a
                        href={buildToolPath(locale, 'blog')}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateToBlog({ clusterId: null, slug: null });
                        }}
                        className="hover:text-white cursor-pointer"
                      >
                        {blogCopy.navLabel}
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Bar: Trust Links + 3-Column 26-Language Popover Selector + Copyright */}
              <div className="mt-10 border-t border-neutral-700/80 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-400">
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <span>{copy.footer.copyright}</span>
                  <span className="hidden sm:inline text-neutral-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="hidden sm:inline">Designed by Splash Studio-Muzammil Farooq</span>
                  <span className="text-neutral-600" aria-hidden="true">
                    ·
                  </span>
                  <a
                    href={buildToolPath(locale, 'about')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToTool('about');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    About
                  </a>
                  <a
                    href={buildToolPath(locale, 'privacy-policy')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToTool('privacy-policy');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </a>
                  <a
                    href={buildToolPath(locale, 'terms')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToTool('terms');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Terms
                  </a>
                  <a
                    href={buildToolPath(locale, 'sitemap')}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToTool('sitemap');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    Sitemap
                  </a>
                </div>

                <div ref={langMenuRef} className="relative">
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={langMenuOpen}
                    aria-label="Language and region"
                    onClick={() => setLangMenuOpen((open) => !open)}
                    className="inline-flex items-center gap-2.5 rounded-lg border border-neutral-500/80 bg-[#1B1E22] px-3.5 py-2 text-xs font-semibold text-white hover:border-white hover:bg-[#2A2E34] transition-colors cursor-pointer"
                  >
                    <Globe className="h-4 w-4 text-neutral-200 shrink-0" />
                    <span>{activeLocaleMeta.nativeName}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-neutral-300 transition-transform duration-150 ${
                        langMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {langMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        role="region"
                        aria-label="Language selector"
                        className="absolute bottom-full mb-3 start-0 sm:start-auto sm:end-0 z-50 w-[min(92vw,540px)] rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 shadow-2xl text-neutral-800"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3">
                          {[
                            SUPPORTED_LOCALES.slice(0, 9),
                            SUPPORTED_LOCALES.slice(9, 18),
                            SUPPORTED_LOCALES.slice(18, 26),
                          ].map((column, colIdx) => (
                            <ul
                              key={colIdx}
                              className={`space-y-1.5 ${
                                colIdx === 2 ? 'col-span-2 sm:col-span-1 grid grid-cols-2 sm:block gap-x-6' : ''
                              }`}
                            >
                              {column.map((loc) => {
                                const isActive = loc.code === locale;
                                return (
                                  <li key={loc.code}>
                                    <a
                                      href={buildToolPath(
                                        loc.code,
                                        activeTool,
                                        activeTool === 'blog'
                                          ? { clusterId: blogClusterId, slug: blogSlug }
                                          : undefined
                                      )}
                                      hrefLang={loc.htmlLang}
                                      dir={loc.dir}
                                      onClick={(e) => {
                                        e.preventDefault();
                                        switchLocale(loc.code);
                                      }}
                                      className={`flex items-center gap-1.5 rounded-md px-2 py-1 -mx-2 text-[13px] leading-snug transition-colors ${
                                        isActive
                                          ? 'font-semibold text-neutral-950 bg-neutral-100'
                                          : 'font-normal text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                                      }`}
                                    >
                                      {isActive && (
                                        <Check
                                          className="h-3.5 w-3.5 text-neutral-900 shrink-0"
                                          strokeWidth={2.5}
                                        />
                                      )}
                                      <span className="truncate">{loc.nativeName}</span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </MotionConfig>
    </LocaleProvider>
  );
}
