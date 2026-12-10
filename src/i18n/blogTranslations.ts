import { LocaleCode } from './types';

export interface BlogUiCopy {
  navLabel: string;
  hubKicker: string;
  hubTitle: string;
  hubSubtitle: string;
  seoHubTitle: string;
  seoHubDescription: string;
  allTopicsLabel: string;
  searchPlaceholder: string;
  noMatches: string;
  resetFilters: string;
  pillarBadge: string;
  readArticle: string;
  minRead: string;
  backToBlog: string;
  backToHome: string;
  keyTakeawaysHeading: string;
  tableOfContents: string;
  howToHeading: string;
  faqHeading: string;
  relatedToolsHeading: string;
  relatedArticlesHeading: string;
  openToolLabel: string;
  homeSectionHeading: string;
  homeSectionSubheading: string;
  viewAllGuides: string;
  comparisonFeatureCol: string;
  comparisonLocalCol: string;
  comparisonCloudCol: string;
}

const EN_BLOG_COPY: BlogUiCopy = {
  navLabel: 'Resources',
  hubKicker: 'Semantic Knowledge Base',
  hubTitle: 'PDF Guides, Privacy & AI Workflows',
  hubSubtitle:
    'Topic-organized playbooks for zero-upload browser PDF processing, permanent redaction, Markdown extraction for LLMs, size optimization, and multi-step automation.',
  seoHubTitle: 'PDF Guides & Privacy Resources – Zero-Upload Workflows | LintelPDF',
  seoHubDescription:
    'Explore topic clusters covering browser-based GDPR PDF privacy, permanent redaction, PDF to Markdown for LLMs, compression under 100KB–1MB, and automated workflows.',
  allTopicsLabel: 'All Topics',
  searchPlaceholder: 'Search guides, formats, or workflows...',
  noMatches: 'No guides matched',
  resetFilters: 'Reset topic & search',
  pillarBadge: 'Pillar Guide',
  readArticle: 'Read guide',
  minRead: 'min read',
  backToBlog: 'All PDF guides',
  backToHome: 'All PDF tools',
  keyTakeawaysHeading: 'Key takeaways',
  tableOfContents: 'In this guide',
  howToHeading: 'Step-by-step workflow',
  faqHeading: 'Frequently asked questions',
  relatedToolsHeading: 'Launch related local tools',
  relatedArticlesHeading: 'More in this topic cluster',
  openToolLabel: 'Open tool',
  homeSectionHeading: 'Practical guides built around local PDF privacy',
  homeSectionSubheading:
    'Structured playbooks for legal redaction, AI-ready Markdown conversion, and hitting strict file size limits.',
  viewAllGuides: 'Browse all guides',
  comparisonFeatureCol: 'Security & workflow factor',
  comparisonLocalCol: 'Browser-local (LintelPDF)',
  comparisonCloudCol: 'Cloud upload tools',
};

const BLOG_OVERRIDES: Partial<Record<LocaleCode, Partial<BlogUiCopy>>> = {
  es: {
    navLabel: 'Recursos',
    hubKicker: 'Guías y Privacidad',
    hubTitle: 'Guías PDF, Privacidad y Flujos IA',
    hubSubtitle:
      'Guías prácticas organizadas por temas: procesamiento local sin subidas, redacción permanente, PDF a Markdown y compresión exacta.',
    allTopicsLabel: 'Todos los temas',
    searchPlaceholder: 'Buscar guías...',
    pillarBadge: 'Guía principal',
    readArticle: 'Leer guía',
    minRead: 'min de lectura',
    backToBlog: 'Todas las guías',
    backToHome: 'Todas las herramientas PDF',
    keyTakeawaysHeading: 'Puntos clave',
    tableOfContents: 'En esta guía',
    howToHeading: 'Flujo paso a paso',
    faqHeading: 'Preguntas frecuentes',
    relatedToolsHeading: 'Abrir herramientas locales relacionadas',
    relatedArticlesHeading: 'Más en este tema',
    openToolLabel: 'Abrir herramienta',
    homeSectionHeading: 'Guías prácticas sobre privacidad y flujos PDF locales',
    homeSectionSubheading:
      'Playbooks sobre redacción legal, conversión a Markdown para IA y optimización de tamaño.',
    viewAllGuides: 'Ver todas las guías',
  },
  fr: {
    navLabel: 'Ressources',
    hubKicker: 'Guides & Confidentialité',
    hubTitle: 'Guides PDF, Confidentialité & IA',
    hubSubtitle:
      'Guides thématiques pour le traitement PDF local sans envoi serveur, le biffage permanent, le Markdown pour LLM et la compression.',
    allTopicsLabel: 'Tous les thèmes',
    searchPlaceholder: 'Rechercher un guide...',
    pillarBadge: 'Guide pilier',
    readArticle: 'Lire le guide',
    minRead: 'min de lecture',
    backToBlog: 'Tous les guides',
    backToHome: 'Tous les outils PDF',
    keyTakeawaysHeading: 'Points clés',
    tableOfContents: 'Sommaire',
    howToHeading: 'Étapes du workflow',
    faqHeading: 'Questions fréquentes',
    relatedToolsHeading: 'Outils locaux associés',
    relatedArticlesHeading: 'Dans le même thème',
    openToolLabel: 'Ouvrir l’outil',
    homeSectionHeading: 'Guides pratiques pour vos PDF locaux',
    viewAllGuides: 'Voir tous les guides',
  },
  de: {
    navLabel: 'Ratgeber',
    hubKicker: 'Wissensdatenbank',
    hubTitle: 'PDF-Ratgeber, Datenschutz & KI-Workflows',
    hubSubtitle:
      'Thematisch geordnete Leitfäden für lokale PDF-Verarbeitung ohne Upload, dauerhaftes Schwärzen, PDF-zu-Markdown und Komprimierung.',
    allTopicsLabel: 'Alle Themen',
    searchPlaceholder: 'Leitfäden durchsuchen...',
    pillarBadge: 'Leitfaden',
    readArticle: 'Beitrag lesen',
    minRead: 'Min. Lesezeit',
    backToBlog: 'Alle Ratgeber',
    backToHome: 'Alle PDF-Werkzeuge',
    keyTakeawaysHeading: 'Wichtigste Erkenntnisse',
    tableOfContents: 'Inhalt',
    howToHeading: 'Schritt-für-Schritt-Ablauf',
    faqHeading: 'Häufige Fragen',
    relatedToolsHeading: 'Passende lokale Werkzeuge',
    relatedArticlesHeading: 'Mehr zu diesem Thema',
    openToolLabel: 'Werkzeug öffnen',
    homeSectionHeading: 'Praxisnahe Leitfäden für lokalen PDF-Datenschutz',
    viewAllGuides: 'Alle Ratgeber ansehen',
  },
  pt: {
    navLabel: 'Recursos',
    hubTitle: 'Guias de PDF, Privacidade e IA',
    allTopicsLabel: 'Todos os temas',
    readArticle: 'Ler guia',
    backToBlog: 'Todos os guias',
    backToHome: 'Todas as ferramentas',
    viewAllGuides: 'Ver todos os guias',
  },
  ar: {
    navLabel: 'المقالات',
    hubKicker: 'قاعدة المعرفة',
    hubTitle: 'أدلة PDF والخصوصية وسير عمل الذكاء الاصطناعي',
    hubSubtitle:
      'أدلة عملية منظمة لمعالجة PDF محلياً في المتصفح دون رفع ملفات، والطمس الدائم، وتحويل Markdown لنماذج الذكاء الاصطناعي، وضغط الحجم.',
    allTopicsLabel: 'جميع المواضيع',
    searchPlaceholder: 'ابحث في الأدلة...',
    pillarBadge: 'دليل رئيسي',
    readArticle: 'اقرأ الدليل',
    minRead: 'دقائق قراءة',
    backToBlog: 'جميع الأدلة',
    backToHome: 'جميع أدوات PDF',
    keyTakeawaysHeading: 'أبرز النقاط',
    tableOfContents: 'محتويات الدليل',
    howToHeading: 'خطوات العمل',
    faqHeading: 'الأسئلة الشائعة',
    relatedToolsHeading: 'افتح الأدوات المحلية المرتبطة',
    relatedArticlesHeading: 'المزيد في هذا الموضوع',
    openToolLabel: 'فتح الأداة',
    homeSectionHeading: 'أدلة عملية حول خصوصية PDF المحلية',
    viewAllGuides: 'تصفح جميع الأدلة',
  },
};

export function getBlogCopy(locale: LocaleCode): BlogUiCopy {
  return {
    ...EN_BLOG_COPY,
    ...(BLOG_OVERRIDES[locale] ?? {}),
  };
}
