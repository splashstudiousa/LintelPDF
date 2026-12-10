import { ToolCategory, ToolId } from '../types/pdf';

export type LocaleCode =
  | 'en'
  | 'es'
  | 'fr'
  | 'de'
  | 'it'
  | 'pt'
  | 'ja'
  | 'ru'
  | 'ko'
  | 'zh-cn'
  | 'zh-tw'
  | 'ar'
  | 'bg'
  | 'ca'
  | 'nl'
  | 'el'
  | 'hi'
  | 'id'
  | 'ms'
  | 'pl'
  | 'sv'
  | 'th'
  | 'tr'
  | 'uk'
  | 'vi'
  | 'sw';

export interface LocaleMeta {
  code: LocaleCode;
  nativeName: string;
  regionHint: string;
  htmlLang: string;
  ogLocale: string;
  urlPrefix: string; // '' for English root, '/es', '/fr', etc.
  dir: 'ltr' | 'rtl';
}

export interface LocalizedToolText {
  slug: string;
  label: string;
  description: string;
  headline: string;
  workspaceSubtitle: string;
  seoTitle: string;
  seoDescription: string;
}

export interface UiCopy {
  seoHomeTitle: string;
  seoHomeDescription: string;
  nav: {
    merge: string;
    split: string;
    compress: string;
    sign: string;
    allTools: string;
    launchMerge: string;
  };
  hero: {
    title: string;
    subtitle: string;
    quickDropTitle: string;
    quickDropSubtitle: string;
    quickDropButton: string;
    filesReadySingle: string;
    filesReadyPlural: string;
    pickAction: string;
    searchPlaceholder: string;
    noMatches: string;
    resetFilters: string;
  };
  categories: Record<ToolCategory, string>;
  workYourWay: {
    heading: string;
    subheading: string;
    card1Title: string;
    card1Desc: string;
    card2Title: string;
    card2Desc: string;
    card3Title: string;
    card3Desc: string;
  };
  privacyBanner: {
    heading: string;
    bullet1: string;
    bullet2: string;
    bullet3: string;
    cta: string;
    cardTitle: string;
    cardMeta: string;
    processingLabel: string;
    localTab: string;
    uploadLabel: string;
    zeroBytes: string;
  };
  spotlight: {
    heading: string;
    body: string;
    btnJpgToPdf: string;
    btnPdfToJpg: string;
    btnPdfToMd: string;
  };
  trust: {
    heading: string;
    body: string;
    p1Title: string;
    p1Desc: string;
    p2Title: string;
    p2Desc: string;
    p3Title: string;
    p3Desc: string;
  };
  faqSection: {
    heading: string;
    subheading: string;
    items: { q: string; a: string }[];
  };
  workspace: {
    backToAll: string;
    darkCanvas: string;
    lightCanvas: string;
    recentTitle: string;
    recentSubtitle: string;
    clearHistory: string;
    save: string;
    dropPrivacy: string;
    noUploads: string;
    dragAnywhere: string;
    processingLocalNote: string;
  };
  footer: {
    tagline: string;
    colCore: string;
    colConvert: string;
    colPrivacy: string;
    colOptimize: string;
    copyright: string;
    summary: string;
  };
}

export interface LocalePack {
  ui: UiCopy;
  tools: Record<ToolId, LocalizedToolText>;
}
