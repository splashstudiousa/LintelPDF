import { ToolId } from '../types/pdf';
import {
  BlogClusterId,
  getBlogArticleBySlug,
  getBlogClusterBySlug,
} from '../data/blogData';
import { EuropeAsia1Code, LANGS_EUROPE_ASIA_1 } from './langsEuropeAsia1';
import { Global2Code, LANGS_GLOBAL_2 } from './langsGlobal2';
import { EXTRA_TOOL_INPUT_DEFAULTS, NewExtraToolId } from './buildPack';
import { LocaleCode, LocaleMeta, LocalizedToolText, UiCopy } from './types';

export type { LocaleCode, LocaleMeta, LocalizedToolText, UiCopy };

type CoreLocaleCode = 'en' | 'es' | 'fr' | 'de' | 'pt' | 'sv' | 'ar';

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  // Column 1 (9)
  {
    code: 'en',
    nativeName: 'English',
    regionHint: 'Global / US / UK',
    htmlLang: 'en',
    ogLocale: 'en_US',
    urlPrefix: '',
    dir: 'ltr',
  },
  {
    code: 'es',
    nativeName: 'Español',
    regionHint: 'España / LATAM',
    htmlLang: 'es',
    ogLocale: 'es_ES',
    urlPrefix: '/es',
    dir: 'ltr',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    regionHint: 'France / Canada',
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    urlPrefix: '/fr',
    dir: 'ltr',
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    regionHint: 'DE / AT / CH',
    htmlLang: 'de',
    ogLocale: 'de_DE',
    urlPrefix: '/de',
    dir: 'ltr',
  },
  {
    code: 'it',
    nativeName: 'Italiano',
    regionHint: 'Italia / CH',
    htmlLang: 'it',
    ogLocale: 'it_IT',
    urlPrefix: '/it',
    dir: 'ltr',
  },
  {
    code: 'pt',
    nativeName: 'Português',
    regionHint: 'Brasil / Portugal',
    htmlLang: 'pt',
    ogLocale: 'pt_BR',
    urlPrefix: '/pt',
    dir: 'ltr',
  },
  {
    code: 'ja',
    nativeName: '日本語',
    regionHint: '日本',
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    urlPrefix: '/ja',
    dir: 'ltr',
  },
  {
    code: 'ru',
    nativeName: 'Русский',
    regionHint: 'RU / CIS',
    htmlLang: 'ru',
    ogLocale: 'ru_RU',
    urlPrefix: '/ru',
    dir: 'ltr',
  },
  {
    code: 'ko',
    nativeName: '한국어',
    regionHint: '대한민국',
    htmlLang: 'ko',
    ogLocale: 'ko_KR',
    urlPrefix: '/ko',
    dir: 'ltr',
  },
  // Column 2 (9)
  {
    code: 'zh-cn',
    nativeName: '中文 (简体)',
    regionHint: '中国大陆 / SG',
    htmlLang: 'zh-Hans',
    ogLocale: 'zh_CN',
    urlPrefix: '/zh-cn',
    dir: 'ltr',
  },
  {
    code: 'zh-tw',
    nativeName: '中文 (繁體)',
    regionHint: '台灣 / 香港',
    htmlLang: 'zh-Hant',
    ogLocale: 'zh_TW',
    urlPrefix: '/zh-tw',
    dir: 'ltr',
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    regionHint: 'الشرق الأوسط / MENA',
    htmlLang: 'ar',
    ogLocale: 'ar_AR',
    urlPrefix: '/ar',
    dir: 'rtl',
  },
  {
    code: 'bg',
    nativeName: 'Български',
    regionHint: 'България',
    htmlLang: 'bg',
    ogLocale: 'bg_BG',
    urlPrefix: '/bg',
    dir: 'ltr',
  },
  {
    code: 'ca',
    nativeName: 'Català',
    regionHint: 'Catalunya / València',
    htmlLang: 'ca',
    ogLocale: 'ca_ES',
    urlPrefix: '/ca',
    dir: 'ltr',
  },
  {
    code: 'nl',
    nativeName: 'Nederlands',
    regionHint: 'Nederland / België',
    htmlLang: 'nl',
    ogLocale: 'nl_NL',
    urlPrefix: '/nl',
    dir: 'ltr',
  },
  {
    code: 'el',
    nativeName: 'Ελληνικά',
    regionHint: 'Ελλάδα / Κύπρος',
    htmlLang: 'el',
    ogLocale: 'el_GR',
    urlPrefix: '/el',
    dir: 'ltr',
  },
  {
    code: 'hi',
    nativeName: 'हिन्दी',
    regionHint: 'भारत',
    htmlLang: 'hi',
    ogLocale: 'hi_IN',
    urlPrefix: '/hi',
    dir: 'ltr',
  },
  {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    regionHint: 'Indonesia',
    htmlLang: 'id',
    ogLocale: 'id_ID',
    urlPrefix: '/id',
    dir: 'ltr',
  },
  // Column 3 (8)
  {
    code: 'ms',
    nativeName: 'Bahasa Melayu',
    regionHint: 'Malaysia / Brunei',
    htmlLang: 'ms',
    ogLocale: 'ms_MY',
    urlPrefix: '/ms',
    dir: 'ltr',
  },
  {
    code: 'pl',
    nativeName: 'Polski',
    regionHint: 'Polska',
    htmlLang: 'pl',
    ogLocale: 'pl_PL',
    urlPrefix: '/pl',
    dir: 'ltr',
  },
  {
    code: 'sv',
    nativeName: 'Svenska',
    regionHint: 'Sverige / Norden',
    htmlLang: 'sv',
    ogLocale: 'sv_SE',
    urlPrefix: '/sv',
    dir: 'ltr',
  },
  {
    code: 'th',
    nativeName: 'ภาษาไทย',
    regionHint: 'ประเทศไทย',
    htmlLang: 'th',
    ogLocale: 'th_TH',
    urlPrefix: '/th',
    dir: 'ltr',
  },
  {
    code: 'tr',
    nativeName: 'Türkçe',
    regionHint: 'Türkiye',
    htmlLang: 'tr',
    ogLocale: 'tr_TR',
    urlPrefix: '/tr',
    dir: 'ltr',
  },
  {
    code: 'uk',
    nativeName: 'Українська',
    regionHint: 'Україна',
    htmlLang: 'uk',
    ogLocale: 'uk_UA',
    urlPrefix: '/uk',
    dir: 'ltr',
  },
  {
    code: 'vi',
    nativeName: 'Tiếng Việt',
    regionHint: 'Việt Nam',
    htmlLang: 'vi',
    ogLocale: 'vi_VN',
    urlPrefix: '/vi',
    dir: 'ltr',
  },
  {
    code: 'sw',
    nativeName: 'Kiswahili',
    regionHint: 'East Africa',
    htmlLang: 'sw',
    ogLocale: 'sw_KE',
    urlPrefix: '/sw',
    dir: 'ltr',
  },
];

const CORE_UI_COPY: Record<CoreLocaleCode, UiCopy> = {
  en: {
    seoHomeTitle: 'LintelPDF – Free Online PDF Tools: Merge, Split, Compress & Sign PDF',
    seoHomeDescription:
      'Merge PDF files, split pages, compress PDF size, sign, redact, compare, and convert PDFs directly in your browser. 100% free and private with zero uploads.',
    nav: {
      merge: 'Merge PDF',
      split: 'Split PDF',
      compress: 'Compress PDF',
      sign: 'Sign PDF',
      allTools: 'All Tools',
      launchMerge: 'Launch Merge PDF',
    },
    hero: {
      title: 'Every tool you need to work with PDFs in one place',
      subtitle:
        'Merge, split, compress, sign, redact, compare, and convert PDFs directly in your browser. 100% free and private with zero server uploads.',
      quickDropTitle: 'Drop PDF files here to start immediately',
      quickDropSubtitle: 'Or choose a tool card below · Runs 100% locally in browser memory',
      quickDropButton: 'Quick Upload PDF',
      filesReadySingle: 'PDF ready',
      filesReadyPlural: 'PDF files ready',
      pickAction: 'Pick an action:',
      searchPlaceholder: 'Search 22 PDF tools...',
      noMatches: 'No PDF tools matched',
      resetFilters: 'Reset filters',
    },
    categories: {
      all: 'All',
      organize: 'Organize PDF',
      optimize: 'Optimize PDF',
      convert: 'Convert PDF',
      edit: 'Edit PDF',
      privacy: 'Privacy & Review',
    },
    workYourWay: {
      heading: 'Work your way',
      subheading: 'Fast, browser-native PDF tools designed for private everyday workflows.',
      card1Title: 'Sign & redact confidential contracts',
      card1Desc:
        'Add handwritten signatures or permanently blackout sensitive clauses right inside browser memory.',
      card2Title: 'Compare drafts & inspect diffs',
      card2Desc:
        'Review two PDF versions side by side or toggle a pixel-diff overlay to spot revisions instantly.',
      card3Title: 'Chain & batch your workflows',
      card3Desc:
        'Merge documents, compress output, extract Markdown, or send files straight to your next tool in one session.',
    },
    privacyBanner: {
      heading: 'Private by design, free without limits',
      bullet1: 'Process confidential documents locally inside browser memory',
      bullet2: 'Chain outputs between Merge, Compress, Watermark, and Sign with one click',
      bullet3: 'No sign-up walls, daily upload caps, or server retention risks',
      cta: 'Start Merging PDFs',
      cardTitle: 'Project Brief Approval',
      cardMeta: '12 pages · 1.4 MB',
      processingLabel: 'Processing',
      localTab: 'Local Tab',
      uploadLabel: 'Server Upload',
      zeroBytes: '0 Bytes',
    },
    spotlight: {
      heading: 'Image, Markdown, and PDF conversions made simple',
      body: 'Turn JPG or PNG images into sized A4 or Letter PDF documents, export PDF pages to high-resolution JPGs, or extract clean Markdown right in your browser.',
      btnJpgToPdf: 'Open JPG to PDF',
      btnPdfToJpg: 'Open PDF to JPG',
      btnPdfToMd: 'Open PDF to Markdown',
    },
    trust: {
      heading: 'Private PDF tools built for complete peace of mind',
      body: 'LintelPDF brings 22 essential document workflows into a fast, zero-upload web app. Enjoy merging, splitting, compressing, signing, editing, redacting, and converting PDFs while keeping sensitive files strictly on your device.',
      p1Title: 'Zero Server Uploads',
      p1Desc: 'Files stay in browser RAM from start to download.',
      p2Title: 'Permanent Redaction',
      p2Desc: 'Safe for legal contracts, tax forms, and medical records.',
      p3Title: 'Instant Output',
      p3Desc: 'No upload queues or waiting for remote processing.',
    },
    faqSection: {
      heading: 'Frequently asked questions',
      subheading: 'Answers about browser-based PDF editing, compression quality, redaction, and privacy.',
      items: [
        {
          q: 'Are my PDF files uploaded to a server when I merge, split, or compress?',
          a: 'No. LintelPDF executes 100% inside your browser tab using client-side JavaScript and Canvas memory. Your contracts, invoices, and reports never leave your device.',
        },
        {
          q: 'How does browser-based PDF compression reduce file size?',
          a: 'Choose Extreme Compression (96 DPI), Recommended Compression (144 DPI), or Lossless Optimization. Visual modes compact heavy embedded page graphics, while Lossless strips redundant metadata and optimizes object streams without altering selectable text.',
        },
        {
          q: 'Does Redact PDF permanently remove hidden text?',
          a: 'Yes. Redacted pages are flattened onto high-resolution canvas layers with solid blackout masks so underlying text cannot be copied, searched, or recovered from PDF streams.',
        },
        {
          q: 'Can I sign contracts, compare drafts, or export Markdown offline?',
          a: 'Yes. Sign PDF, Compare PDF, PDF to Markdown, Grayscale, and JPG conversions all run locally in browser memory with zero network round-trips.',
        },
      ],
    },
    workspace: {
      backToAll: 'Back to all PDF tools',
      darkCanvas: 'Dark Preview Canvas',
      lightCanvas: 'Light Preview Canvas',
      recentTitle: 'Recent Session Files',
      recentSubtitle:
        'Re-download or send a processed PDF straight into your next tool without re-uploading.',
      clearHistory: 'Clear history',
      save: 'Save',
      dropPrivacy: '100% private in-browser processing',
      noUploads: 'No server uploads',
      dragAnywhere: 'Drag and drop PDFs anywhere here',
      processingLocalNote: 'Processing locally inside your browser memory — zero server uploads.',
    },
    footer: {
      tagline:
        '100% private browser-based PDF tools. Every file stays inside local memory with zero server uploads.',
      colCore: 'Core Tools',
      colConvert: 'Convert & Sign',
      colPrivacy: 'Privacy & Edit',
      colOptimize: 'Optimize & Pages',
      copyright: '© LintelPDF 2026 · Private Browser PDF Toolkit',
      summary: '17 Client-Side Tools · Zero Server Uploads',
    },
  },
  es: {
    seoHomeTitle: 'LintelPDF – Herramientas PDF Gratis: Unir, Dividir, Comprimir y Firmar PDF',
    seoHomeDescription:
      'Une archivos PDF, divide páginas, comprime PDF, firma, censura y convierte documentos directamente en tu navegador. 100% gratis y privado sin subir archivos.',
    nav: {
      merge: 'Unir PDF',
      split: 'Dividir PDF',
      compress: 'Comprimir PDF',
      sign: 'Firmar PDF',
      allTools: 'Herramientas',
      launchMerge: 'Abrir Unir PDF',
    },
    hero: {
      title: 'Todas las herramientas para tus PDF en un solo lugar',
      subtitle:
        'Une, divide, comprime, firma, censura, compara y convierte PDF directamente en tu navegador. 100% gratis, privado y sin subir archivos a servidores.',
      quickDropTitle: 'Suelta archivos PDF aquí para empezar al instante',
      quickDropSubtitle: 'O elige una herramienta abajo · Procesamiento 100% local en tu navegador',
      quickDropButton: 'Subir PDF rápido',
      filesReadySingle: 'PDF listo',
      filesReadyPlural: 'archivos PDF listos',
      pickAction: 'Elige una acción:',
      searchPlaceholder: 'Buscar entre 17 herramientas PDF...',
      noMatches: 'No se encontraron herramientas para',
      resetFilters: 'Restablecer filtros',
    },
    categories: {
      all: 'Todas',
      organize: 'Organizar PDF',
      optimize: 'Optimizar PDF',
      convert: 'Convertir PDF',
      edit: 'Editar PDF',
      privacy: 'Privacidad',
    },
    workYourWay: {
      heading: 'Trabaja a tu manera',
      subheading: 'Herramientas PDF rápidas en el navegador para flujos privados diarios.',
      card1Title: 'Firma y censura contratos confidenciales',
      card1Desc:
        'Añade firmas manuscritas u oculta cláusulas sensibles de forma permanente en la memoria del navegador.',
      card2Title: 'Compara versiones y detecta cambios',
      card2Desc:
        'Revisa dos versiones PDF lado a lado o activa la vista de diferencias visuales al instante.',
      card3Title: 'Encadena y procesa por lotes',
      card3Desc:
        'Une documentos, comprime el resultado, extrae Markdown o envía archivos directo a otra herramienta.',
    },
    privacyBanner: {
      heading: 'Privacidad total, gratis y sin límites',
      bullet1: 'Procesa documentos confidenciales localmente en la memoria de tu navegador',
      bullet2: 'Encadena resultados entre Unir, Comprimir, Marca de agua y Firmar en un clic',
      bullet3: 'Sin registros obligatorios, límites diarios ni riesgos de retención en la nube',
      cta: 'Empezar a unir PDF',
      cardTitle: 'Aprobación de Proyecto',
      cardMeta: '12 páginas · 1.4 MB',
      processingLabel: 'Procesamiento',
      localTab: 'Pestaña local',
      uploadLabel: 'Subida a servidor',
      zeroBytes: '0 Bytes',
    },
    spotlight: {
      heading: 'Convierte imágenes, Markdown y PDF fácilmente',
      body: 'Convierte imágenes JPG o PNG en PDF tamaño A4 o Carta, exporta páginas PDF a JPG de alta resolución o extrae Markdown limpio en tu navegador.',
      btnJpgToPdf: 'Abrir JPG a PDF',
      btnPdfToJpg: 'Abrir PDF a JPG',
      btnPdfToMd: 'Abrir PDF a Markdown',
    },
    trust: {
      heading: 'Herramientas PDF privadas diseñadas para tu tranquilidad',
      body: 'LintelPDF reúne 17 flujos documentales esenciales en una aplicación web sin subidas. Une, divide, comprime, firma y convierte PDF manteniendo tus archivos únicamente en tu dispositivo.',
      p1Title: 'Cero subidas al servidor',
      p1Desc: 'Los archivos permanecen en la RAM del navegador hasta la descarga.',
      p2Title: 'Censura permanente',
      p2Desc: 'Seguro para contratos legales, impuestos e historiales médicos.',
      p3Title: 'Resultado instantáneo',
      p3Desc: 'Sin colas de carga ni esperas de procesamiento remoto.',
    },
    faqSection: {
      heading: 'Preguntas frecuentes',
      subheading: 'Respuestas sobre edición PDF local, compresión, censura permanente y privacidad.',
      items: [
        {
          q: '¿Se suben mis PDF a algún servidor al unir, dividir o comprimir?',
          a: 'No. LintelPDF funciona 100% dentro de tu navegador usando JavaScript y memoria Canvas local. Tus contratos y facturas nunca salen de tu dispositivo.',
        },
        {
          q: '¿Cómo reduce el tamaño la compresión PDF en el navegador?',
          a: 'Elige Compresión Extrema (96 DPI), Recomendada (144 DPI) u Optimización Sin Pérdida. Los modos visuales optimizan gráficos pesados y el modo Sin Pérdida mantiene el texto seleccionable.',
        },
        {
          q: '¿Censurar PDF elimina el texto oculto de forma permanente?',
          a: 'Sí. Las páginas censuradas se rasterizan en capas de alta resolución con bloques negros sólidos para que el texto original no pueda copiarse ni buscarse.',
        },
        {
          q: '¿Puedo firmar contratos, comparar PDF o exportar Markdown sin conexión?',
          a: 'Sí. Firmar PDF, Comparar PDF, PDF a Markdown, Escala de grises y JPG funcionan localmente con cero envíos de red.',
        },
      ],
    },
    workspace: {
      backToAll: 'Volver a todas las herramientas PDF',
      darkCanvas: 'Fondo de vista oscuro',
      lightCanvas: 'Fondo de vista claro',
      recentTitle: 'Archivos recientes de la sesión',
      recentSubtitle:
        'Descarga de nuevo o envía un PDF procesado directamente a la siguiente herramienta.',
      clearHistory: 'Limpiar historial',
      save: 'Guardar',
      dropPrivacy: 'Procesamiento 100% privado en el navegador',
      noUploads: 'Sin subidas a servidor',
      dragAnywhere: 'Arrastra y suelta archivos PDF aquí',
      processingLocalNote: 'Procesando localmente en tu navegador — cero envíos a servidores.',
    },
    footer: {
      tagline:
        'Herramientas PDF 100% privadas en el navegador. Tus documentos permanecen siempre en tu dispositivo.',
      colCore: 'Principales',
      colConvert: 'Convertir y Firmar',
      colPrivacy: 'Privacidad y Edición',
      colOptimize: 'Optimizar y Páginas',
      copyright: '© LintelPDF 2026 · Suite PDF Privada en Navegador',
      summary: '17 Herramientas Locales · Cero Subidas',
    },
  },
  fr: {
    seoHomeTitle: 'LintelPDF – Outils PDF Gratuits : Fusionner, Diviser, Compresser et Signer',
    seoHomeDescription:
      'Fusionnez, divisez, compressez, signez, biffez et convertissez vos PDF directement dans votre navigateur. 100% gratuit et confidentiel sans envoi de fichiers.',
    nav: {
      merge: 'Fusionner PDF',
      split: 'Diviser PDF',
      compress: 'Compresser PDF',
      sign: 'Signer PDF',
      allTools: 'Tous les outils',
      launchMerge: 'Ouvrir Fusionner PDF',
    },
    hero: {
      title: 'Tous les outils pour travailler avec vos PDF au même endroit',
      subtitle:
        'Fusionnez, divisez, compressez, signez, biffez, comparez et convertissez vos PDF directement dans votre navigateur. 100% gratuit et confidentiel sans téléversement.',
      quickDropTitle: 'Déposez vos fichiers PDF ici pour démarrer immédiatement',
      quickDropSubtitle: 'Ou choisissez un outil ci-dessous · Exécution 100% locale dans le navigateur',
      quickDropButton: 'Sélection rapide PDF',
      filesReadySingle: 'PDF prêt',
      filesReadyPlural: 'fichiers PDF prêts',
      pickAction: 'Choisir une action :',
      searchPlaceholder: 'Rechercher parmi 17 outils PDF...',
      noMatches: 'Aucun outil PDF trouvé pour',
      resetFilters: 'Réinitialiser',
    },
    categories: {
      all: 'Tous',
      organize: 'Organiser PDF',
      optimize: 'Optimiser PDF',
      convert: 'Convertir PDF',
      edit: 'Éditer PDF',
      privacy: 'Confidentialité',
    },
    workYourWay: {
      heading: 'Travaillez à votre façon',
      subheading: 'Des outils PDF rapides dans le navigateur pour vos tâches confidentielles.',
      card1Title: 'Signez et biffez vos contrats confidentiels',
      card1Desc:
        'Ajoutez votre signature manuscrite ou masquez définitivement des clauses sensibles en mémoire locale.',
      card2Title: 'Comparez vos versions et détectez les écarts',
      card2Desc:
        'Inspectez deux PDF côte à côte ou activez la superposition visuelle des différences.',
      card3Title: 'Enchaînez vos flux de traitement',
      card3Desc:
        'Fusionnez des fichiers, compressez la sortie, extrayez le Markdown ou envoyez vers un autre outil.',
    },
    privacyBanner: {
      heading: 'Confidentiel par conception, gratuit sans limites',
      bullet1: 'Traitez vos documents sensibles localement dans la mémoire du navigateur',
      bullet2: 'Enchaînez Fusion, Compression, Filigrane et Signature en un seul clic',
      bullet3: 'Sans inscription, sans plafond quotidien ni conservation sur serveur distant',
      cta: 'Fusionner des PDF',
      cardTitle: 'Validation Brief Projet',
      cardMeta: '12 pages · 1,4 Mo',
      processingLabel: 'Traitement',
      localTab: 'Onglet local',
      uploadLabel: 'Envoi serveur',
      zeroBytes: '0 Octet',
    },
    spotlight: {
      heading: 'Conversions Images, Markdown et PDF simplifiées',
      body: 'Transformez vos images JPG ou PNG en PDF A4 ou Lettre, exportez chaque page PDF en JPG haute résolution ou extrayez du Markdown structuré.',
      btnJpgToPdf: 'Ouvrir JPG en PDF',
      btnPdfToJpg: 'Ouvrir PDF en JPG',
      btnPdfToMd: 'Ouvrir PDF en Markdown',
    },
    trust: {
      heading: 'Des outils PDF privés pensés pour la sérénité',
      body: 'LintelPDF rassemble 17 outils essentiels dans une application web sans téléversement. Fusionnez, divisez, compressez, signez et convertissez vos PDF tout en gardant vos données sur votre appareil.',
      p1Title: 'Zéro envoi serveur',
      p1Desc: 'Les fichiers restent en mémoire vive du navigateur.',
      p2Title: 'Biffure irréversible',
      p2Desc: 'Adapté aux contrats juridiques, factures et dossiers médicaux.',
      p3Title: 'Résultat instantané',
      p3Desc: 'Aucune file d’attente ni latence serveur.',
    },
    faqSection: {
      heading: 'Questions fréquentes',
      subheading: 'Détails techniques sur le traitement local, la compression et la confidentialité.',
      items: [
        {
          q: 'Mes fichiers PDF sont-ils envoyés sur un serveur lors du traitement ?',
          a: 'Non. LintelPDF s’exécute à 100% dans votre navigateur via JavaScript et Canvas local. Vos documents ne quittent jamais votre appareil.',
        },
        {
          q: 'Comment fonctionne la compression PDF dans le navigateur ?',
          a: 'Choisissez Compression Extrême (96 DPI), Recommandée (144 DPI) ou Optimisation Sans Perte pour réduire le poids des images ou compresser les flux tout en gardant le texte sélectionnable.',
        },
        {
          q: 'La biffure PDF supprime-t-elle définitivement le texte masqué ?',
          a: 'Oui. Les pages biffées sont aplaties en images haute résolution avec masques noirs opaques afin que le texte sous-jacent soit impossible à copier.',
        },
        {
          q: 'Puis-je signer, comparer des PDF ou exporter en Markdown hors ligne ?',
          a: 'Oui. Signer PDF, Comparer PDF, PDF en Markdown, Niveaux de gris et conversions JPG fonctionnent localement sans échange réseau.',
        },
      ],
    },
    workspace: {
      backToAll: 'Retour à tous les outils PDF',
      darkCanvas: 'Aperçu sombre',
      lightCanvas: 'Aperçu clair',
      recentTitle: 'Fichiers récents de la session',
      recentSubtitle:
        'Téléchargez à nouveau ou envoyez un PDF traité directement vers l’outil suivant.',
      clearHistory: 'Effacer l’historique',
      save: 'Enregistrer',
      dropPrivacy: 'Traitement 100% privé dans le navigateur',
      noUploads: 'Aucun envoi serveur',
      dragAnywhere: 'Glissez-déposez vos fichiers PDF ici',
      processingLocalNote: 'Traitement local dans votre navigateur — zéro envoi vers un serveur.',
    },
    footer: {
      tagline:
        'Outils PDF 100% privés dans le navigateur. Vos fichiers restent toujours sur votre appareil.',
      colCore: 'Outils Clés',
      colConvert: 'Convertir & Signer',
      colPrivacy: 'Confidentialité & Édition',
      colOptimize: 'Optimiser & Pages',
      copyright: '© LintelPDF 2026 · Suite PDF Privée par Navigateur',
      summary: '17 Outils Locaux · Zéro Téléversement',
    },
  },
  de: {
    seoHomeTitle: 'LintelPDF – Kostenlose PDF-Tools: Zusammenfügen, Teilen & Komprimieren',
    seoHomeDescription:
      'PDFs zusammenfügen, teilen, komprimieren, unterschreiben, schwärzen und konvertieren – direkt im Browser. 100% kostenlos und privat ohne Datei-Uploads.',
    nav: {
      merge: 'PDF zusammenfügen',
      split: 'PDF teilen',
      compress: 'Komprimieren',
      sign: 'Unterschreiben',
      allTools: 'Alle Tools',
      launchMerge: 'PDF zusammenfügen',
    },
    hero: {
      title: 'Jedes PDF-Werkzeug an einem Ort vereint',
      subtitle:
        'PDF-Dateien zusammenfügen, teilen, komprimieren, unterschreiben, schwärzen, vergleichen und umwandeln – direkt im Browser. 100% kostenlos und privat ohne Server-Upload.',
      quickDropTitle: 'PDF-Dateien hier ablegen und sofort starten',
      quickDropSubtitle: 'Oder unten ein Tool wählen · Läuft zu 100% lokal im Browserspeicher',
      quickDropButton: 'PDF schnell wählen',
      filesReadySingle: 'PDF bereit',
      filesReadyPlural: 'PDF-Dateien bereit',
      pickAction: 'Aktion wählen:',
      searchPlaceholder: '17 PDF-Tools durchsuchen...',
      noMatches: 'Keine PDF-Tools gefunden für',
      resetFilters: 'Filter zurücksetzen',
    },
    categories: {
      all: 'Alle',
      organize: 'PDF organisieren',
      optimize: 'PDF optimieren',
      convert: 'PDF konvertieren',
      edit: 'PDF bearbeiten',
      privacy: 'Datenschutz',
    },
    workYourWay: {
      heading: 'Arbeiten Sie nach Ihren Regeln',
      subheading: 'Schnelle, browserbasierte PDF-Tools für vertrauliche Alltagsprozesse.',
      card1Title: 'Verträge direkt unterschreiben & schwärzen',
      card1Desc:
        'Fügen Sie handschriftliche Signaturen hinzu oder schwärzen Sie vertrauliche Passagen dauerhaft lokal.',
      card2Title: 'Entwürfe vergleichen & Änderungen prüfen',
      card2Desc:
        'Prüfen Sie zwei PDF-Versionen nebeneinander oder nutzen Sie die visuelle Pixel-Differenzansicht.',
      card3Title: 'Workflows nahtlos verketten',
      card3Desc:
        'Dateien zusammenfügen, komprimieren, Markdown extrahieren oder direkt ans nächste Tool übergeben.',
    },
    privacyBanner: {
      heading: 'Maximaler Datenschutz, kostenlos ohne Limits',
      bullet1: 'Vertrauliche Dokumente lokal direkt im Arbeitsspeicher des Browsers verarbeiten',
      bullet2: 'Ergebnisse mit einem Klick zwischen Zusammenfügen, Komprimieren und Signieren übergeben',
      bullet3: 'Keine Registrierung, keine Upload-Limits und kein Risiko einer Serverspeicherung',
      cta: 'PDFs zusammenfügen',
      cardTitle: 'Projektbriefing Freigabe',
      cardMeta: '12 Seiten · 1,4 MB',
      processingLabel: 'Verarbeitung',
      localTab: 'Lokaler Tab',
      uploadLabel: 'Server-Upload',
      zeroBytes: '0 Bytes',
    },
    spotlight: {
      heading: 'Bilder, Markdown und PDFs mühelos umwandeln',
      body: 'Wandeln Sie JPG- oder PNG-Bilder in A4- oder Letter-PDFs um, exportieren Sie PDF-Seiten als hochauflösende JPGs oder extrahieren Sie sauberes Markdown.',
      btnJpgToPdf: 'JPG in PDF öffnen',
      btnPdfToJpg: 'PDF in JPG öffnen',
      btnPdfToMd: 'PDF in Markdown',
    },
    trust: {
      heading: 'Private PDF-Tools für volle Datensicherheit',
      body: 'LintelPDF bündelt 17 wichtige Dokumenten-Workflows in einer Web-App ganz ohne Uploads. Bearbeiten, komprimieren und signieren Sie PDFs, während Ihre Daten sicher auf Ihrem Gerät bleiben.',
      p1Title: 'Keine Server-Uploads',
      p1Desc: 'Dateien bleiben vom Start bis zum Download im Browser-RAM.',
      p2Title: 'Dauerhafte Schwärzung',
      p2Desc: 'Sicher für Verträge, Steuerunterlagen und sensible Akten.',
      p3Title: 'Sofortiges Ergebnis',
      p3Desc: 'Keine Upload-Warteschlangen oder Wartezeiten.',
    },
    faqSection: {
      heading: 'Häufig gestellte Fragen',
      subheading: 'Antworten zu lokaler PDF-Bearbeitung, Komprimierung und Datenschutz.',
      items: [
        {
          q: 'Werden meine PDF-Dateien beim Bearbeiten auf einen Server hochgeladen?',
          a: 'Nein. LintelPDF läuft zu 100% in Ihrem Browser mittels lokalem JavaScript und Canvas-Speicher. Ihre Dokumente verlassen niemals Ihr Gerät.',
        },
        {
          q: 'Wie reduziert die Browser-Komprimierung die PDF-Dateigröße?',
          a: 'Wählen Sie Extreme Komprimierung (96 DPI), Empfohlen (144 DPI) oder Verlustfreie Optimierung, um Grafiken zu verkleinern oder PDF-Datenströme bei voller Textschärfe zu optimieren.',
        },
        {
          q: 'Entfernt PDF schwärzen vertraulichen Text dauerhaft?',
          a: 'Ja. Geschwärzte Seiten werden hochauflösend mit massiven schwarzen Balken neu gerendert, sodass verdeckter Text weder markiert noch durchsucht werden kann.',
        },
        {
          q: 'Kann ich offline unterschreiben, vergleichen oder Markdown exportieren?',
          a: 'Ja. Unterschreiben, Vergleichen, PDF in Markdown, Graustufen und JPG-Konvertierungen laufen komplett lokal ohne Netzwerkübertragung.',
        },
      ],
    },
    workspace: {
      backToAll: 'Zurück zu allen PDF-Tools',
      darkCanvas: 'Dunkle Vorschau',
      lightCanvas: 'Helle Vorschau',
      recentTitle: 'Zuletzt in dieser Sitzung',
      recentSubtitle:
        'Erneut herunterladen oder ein verarbeitetes PDF direkt an das nächste Tool senden.',
      clearHistory: 'Verlauf leeren',
      save: 'Speichern',
      dropPrivacy: '100% private Browser-Verarbeitung',
      noUploads: 'Keine Server-Uploads',
      dragAnywhere: 'PDF-Dateien hier ablegen',
      processingLocalNote: 'Lokale Verarbeitung im Browser — keine Datenübertragung an Server.',
    },
    footer: {
      tagline:
        '100% private browserbasierte PDF-Tools. Ihre Dateien verlassen niemals Ihren Computer.',
      colCore: 'Kernfunktionen',
      colConvert: 'Konvertieren & Signatur',
      colPrivacy: 'Datenschutz & Edit',
      colOptimize: 'Optimieren & Seiten',
      copyright: '© LintelPDF 2026 · Privates Browser-PDF-Toolkit',
      summary: '17 Lokale Tools · Keine Server-Uploads',
    },
  },
  pt: {
    seoHomeTitle: 'LintelPDF – Ferramentas PDF Grátis: Juntar, Dividir, Comprimir e Assinar',
    seoHomeDescription:
      'Junte arquivos PDF, divida páginas, comprima PDF, assine, oculte dados e converta documentos direto no navegador. 100% grátis e privado sem envios ao servidor.',
    nav: {
      merge: 'Juntar PDF',
      split: 'Dividir PDF',
      compress: 'Comprimir PDF',
      sign: 'Assinar PDF',
      allTools: 'Ferramentas',
      launchMerge: 'Abrir Juntar PDF',
    },
    hero: {
      title: 'Todas as ferramentas para trabalhar com PDFs em um só lugar',
      subtitle:
        'Junte, divida, comprima, assine, oculte dados, compare e converta PDFs diretamente no seu navegador. 100% grátis e privado sem enviar arquivos.',
      quickDropTitle: 'Solte arquivos PDF aqui para começar na hora',
      quickDropSubtitle: 'Ou escolha uma ferramenta abaixo · Processamento 100% local no navegador',
      quickDropButton: 'Upload rápido de PDF',
      filesReadySingle: 'PDF pronto',
      filesReadyPlural: 'arquivos PDF prontos',
      pickAction: 'Escolha uma ação:',
      searchPlaceholder: 'Buscar entre 17 ferramentas PDF...',
      noMatches: 'Nenhuma ferramenta PDF encontrada para',
      resetFilters: 'Limpar filtros',
    },
    categories: {
      all: 'Todas',
      organize: 'Organizar PDF',
      optimize: 'Otimizar PDF',
      convert: 'Converter PDF',
      edit: 'Editar PDF',
      privacy: 'Privacidade',
    },
    workYourWay: {
      heading: 'Trabalhe do seu jeito',
      subheading: 'Ferramentas PDF rápidas no navegador para fluxos privados do dia a dia.',
      card1Title: 'Assine e oculte dados em contratos',
      card1Desc:
        'Adicione assinaturas manuscritas ou oculte cláusulas confidenciais permanentemente na memória local.',
      card2Title: 'Compare versões e veja diferenças',
      card2Desc:
        'Revise dois arquivos PDF lado a lado ou ative a sobreposição visual de diferenças em pixels.',
      card3Title: 'Encadeie seus fluxos em lote',
      card3Desc:
        'Junte documentos, comprima o resultado, extraia Markdown ou envie direto para a próxima ferramenta.',
    },
    privacyBanner: {
      heading: 'Privacidade por padrão, grátis e sem limites',
      bullet1: 'Processe documentos confidenciais localmente na memória do navegador',
      bullet2: 'Encadeie arquivos entre Juntar, Comprimir, Marca d’água e Assinar em um clique',
      bullet3: 'Sem cadastros, limites diários ou risco de retenção em servidores externos',
      cta: 'Começar a juntar PDFs',
      cardTitle: 'Aprovação de Projeto',
      cardMeta: '12 páginas · 1,4 MB',
      processingLabel: 'Processamento',
      localTab: 'Aba local',
      uploadLabel: 'Envio ao servidor',
      zeroBytes: '0 Bytes',
    },
    spotlight: {
      heading: 'Conversões de imagem, Markdown e PDF simplificadas',
      body: 'Transforme imagens JPG ou PNG em PDFs A4 ou Carta, exporte páginas PDF como JPG de alta resolução ou extraia Markdown limpo direto no navegador.',
      btnJpgToPdf: 'Abrir JPG para PDF',
      btnPdfToJpg: 'Abrir PDF para JPG',
      btnPdfToMd: 'Abrir PDF para Markdown',
    },
    trust: {
      heading: 'Ferramentas PDF privadas feitas para total tranquilidade',
      body: 'O LintelPDF reúne 17 fluxos essenciais em um aplicativo web sem uploads. Junte, divida, comprima, assine e converta PDFs mantendo seus arquivos apenas no seu dispositivo.',
      p1Title: 'Zero uploads ao servidor',
      p1Desc: 'Os arquivos permanecem na memória RAM do navegador.',
      p2Title: 'Ocultação permanente',
      p2Desc: 'Seguro para contratos jurídicos, impostos e prontuários.',
      p3Title: 'Saída instantânea',
      p3Desc: 'Sem filas de envio ou espera por processamento remoto.',
    },
    faqSection: {
      heading: 'Perguntas frequentes',
      subheading: 'Respostas sobre edição PDF no navegador, compressão, ocultação e privacidade.',
      items: [
        {
          q: 'Meus arquivos PDF são enviados para algum servidor ao juntar, dividir ou comprimir?',
          a: 'Não. O LintelPDF executa 100% dentro do seu navegador usando JavaScript e memória Canvas local. Seus contratos e faturas nunca saem do dispositivo.',
        },
        {
          q: 'Como a compressão no navegador reduz o tamanho do PDF?',
          a: 'Escolha Compressão Extrema (96 DPI), Recomendada (144 DPI) ou Otimização Sem Perdas para compactar imagens pesadas ou otimizar fluxos mantendo o texto selecionável.',
        },
        {
          q: 'Ocultar dados no PDF remove o texto escondido permanentemente?',
          a: 'Sim. As páginas ocultadas são achatadas em camadas de imagem de alta resolução com tarjas pretas sólidas, impedindo cópia ou busca do texto original.',
        },
        {
          q: 'Posso assinar contratos, comparar PDFs ou exportar Markdown offline?',
          a: 'Sim. Assinar PDF, Comparar PDF, PDF para Markdown, Escala de cinza e conversões JPG rodam localmente sem envio pela rede.',
        },
      ],
    },
    workspace: {
      backToAll: 'Voltar para todas as ferramentas PDF',
      darkCanvas: 'Fundo escuro de visualização',
      lightCanvas: 'Fundo claro de visualização',
      recentTitle: 'Arquivos recentes da sessão',
      recentSubtitle:
        'Baixe novamente ou envie um PDF processado direto para a próxima ferramenta.',
      clearHistory: 'Limpar histórico',
      save: 'Salvar',
      dropPrivacy: 'Processamento 100% privado no navegador',
      noUploads: 'Sem envio ao servidor',
      dragAnywhere: 'Arraste e solte arquivos PDF aqui',
      processingLocalNote: 'Processando localmente na memória do navegador — zero uploads.',
    },
    footer: {
      tagline:
        'Ferramentas PDF 100% privadas no navegador. Seus documentos ficam sempre no seu dispositivo.',
      colCore: 'Principais',
      colConvert: 'Converter & Assinar',
      colPrivacy: 'Privacidade & Edição',
      colOptimize: 'Otimizar & Páginas',
      copyright: '© LintelPDF 2026 · Suite PDF Privada no Navegador',
      summary: '17 Ferramentas Locais · Zero Uploads',
    },
  },
  sv: {
    seoHomeTitle: 'LintelPDF – Gratis PDF-verktyg online: Slå ihop, Dela & Komprimera PDF',
    seoHomeDescription:
      'Slå ihop PDF-filer, dela sidor, komprimera PDF, signera, maskera, jämför och konvertera direkt i webbläsaren. 100% gratis och privat utan filuppladdning.',
    nav: {
      merge: 'Slå ihop PDF',
      split: 'Dela PDF',
      compress: 'Komprimera PDF',
      sign: 'Signera PDF',
      allTools: 'Alla verktyg',
      launchMerge: 'Slå ihop PDF',
    },
    hero: {
      title: 'Alla PDF-verktyg du behöver samlade på ett ställe',
      subtitle:
        'Slå ihop, dela, komprimera, signera, maskera, jämför och konvertera PDF-filer direkt i din webbläsare. 100% gratis och privat utan uppladdningar till server.',
      quickDropTitle: 'Släpp PDF-filer här för att komma igång direkt',
      quickDropSubtitle: 'Eller välj ett verktyg nedan · Körs 100% lokalt i webbläsarens minne',
      quickDropButton: 'Snabbvälj PDF',
      filesReadySingle: 'PDF redo',
      filesReadyPlural: 'PDF-filer redo',
      pickAction: 'Välj åtgärd:',
      searchPlaceholder: 'Sök bland 17 PDF-verktyg...',
      noMatches: 'Inga PDF-verktyg matchade',
      resetFilters: 'Återställ filter',
    },
    categories: {
      all: 'Alla',
      organize: 'Organisera PDF',
      optimize: 'Optimera PDF',
      convert: 'Konvertera PDF',
      edit: 'Redigera PDF',
      privacy: 'Sekretess',
    },
    workYourWay: {
      heading: 'Arbeta på ditt sätt',
      subheading: 'Snabba, webbläsarbaserade PDF-verktyg byggda för säkra vardagsflöden.',
      card1Title: 'Signera & maskera konfidentiella avtal',
      card1Desc:
        'Lägg till handskrivna signaturer eller stryk över känsliga villkor permanent direkt i webbläsaren.',
      card2Title: 'Jämför utkast & hitta ändringar',
      card2Desc:
        'Granska två PDF-versioner sida vid sida eller slå på visuell pixeljämförelse direkt.',
      card3Title: 'Kedja ihop arbetsflöden smidigt',
      card3Desc:
        'Slå ihop filer, komprimera resultatet, extrahera Markdown eller skicka vidare till nästa verktyg.',
    },
    privacyBanner: {
      heading: 'Privat som standard, gratis utan begränsningar',
      bullet1: 'Bearbeta konfidentiella dokument lokalt i webbläsarens minne',
      bullet2: 'Skicka resultat vidare mellan Slå ihop, Komprimera och Signera med ett klick',
      bullet3: 'Ingen registrering, inga dagliga gränser och ingen lagring på externa servrar',
      cta: 'Börja slå ihop PDF',
      cardTitle: 'Projektgodkännande',
      cardMeta: '12 sidor · 1,4 MB',
      processingLabel: 'Bearbetning',
      localTab: 'Lokal flik',
      uploadLabel: 'Serveruppladdning',
      zeroBytes: '0 Byte',
    },
    spotlight: {
      heading: 'Konvertera bilder, Markdown och PDF utan krångel',
      body: 'Gör om JPG- eller PNG-bilder till A4- eller Letter-PDF, exportera PDF-sidor till högupplöst JPG eller extrahera ren Markdown direkt i webbläsaren.',
      btnJpgToPdf: 'Öppna JPG till PDF',
      btnPdfToJpg: 'Öppna PDF till JPG',
      btnPdfToMd: 'Öppna PDF till Markdown',
    },
    trust: {
      heading: 'Privata PDF-verktyg byggda för full sinnesro',
      body: 'LintelPDF samlar 17 viktiga dokumentverktyg i en snabb webbapp utan filuppladdning. Slå ihop, dela, komprimera och signera PDF samtidigt som dina filer stannar på din enhet.',
      p1Title: 'Noll serveruppladdningar',
      p1Desc: 'Filer stannar i webbläsarens RAM från start till nedladdning.',
      p2Title: 'Permanent maskering',
      p2Desc: 'Säkert för juridiska avtal, skattedokument och journaler.',
      p3Title: 'Direkt resultat',
      p3Desc: 'Inga köer eller väntan på fjärrservrar.',
    },
    faqSection: {
      heading: 'Vanliga frågor',
      subheading: 'Svar om lokal PDF-redigering, komprimering, maskering och integritet.',
      items: [
        {
          q: 'Laddas mina PDF-filer upp till någon server när jag slår ihop eller komprimerar?',
          a: 'Nej. LintelPDF körs till 100% i din webbläsarflik med lokal JavaScript och Canvas. Dina avtal och fakturor lämnar aldrig din enhet.',
        },
        {
          q: 'Hur minskar PDF-komprimeringen i webbläsaren filstorleken?',
          a: 'Välj Extrem komprimering (96 DPI), Rekommenderad (144 DPI) eller Förlustfri optimering för att krympa tunga bilder eller optimera objektströmmar med bevarad textskärpa.',
        },
        {
          q: 'Tar Maskera PDF bort dold text permanent?',
          a: 'Ja. Maskerade sidor plattas till som högupplösta lager med heltäckande svarta block så att underliggande text inte går att kopiera eller söka fram.',
        },
        {
          q: 'Kan jag signera avtal, jämföra PDF eller exportera Markdown offline?',
          a: 'Ja. Signera PDF, Jämför PDF, PDF till Markdown, Gråskala och JPG-konverteringar körs helt lokalt utan nätverksanrop.',
        },
      ],
    },
    workspace: {
      backToAll: 'Tillbaka till alla PDF-verktyg',
      darkCanvas: 'Mörk förhandsvisning',
      lightCanvas: 'Ljus förhandsvisning',
      recentTitle: 'Senaste filer i sessionen',
      recentSubtitle:
        'Ladda ner igen eller skicka en färdig PDF direkt vidare till nästa verktyg.',
      clearHistory: 'Rensa historik',
      save: 'Spara',
      dropPrivacy: '100% privat bearbetning i webbläsaren',
      noUploads: 'Inga serveruppladdningar',
      dragAnywhere: 'Dra och släpp PDF-filer var som helst här',
      processingLocalNote: 'Bearbetas lokalt i webbläsarens minne — noll uppladdningar.',
    },
    footer: {
      tagline:
        '100% privata PDF-verktyg i webbläsaren. Varje fil stannar lokalt utan uppladdning.',
      colCore: 'Basverktyg',
      colConvert: 'Konvertera & Signera',
      colPrivacy: 'Sekretess & Redigera',
      colOptimize: 'Optimera & Sidor',
      copyright: '© LintelPDF 2026 · Privat PDF-verktygslåda i webbläsaren',
      summary: '17 lokala verktyg · Noll uppladdningar',
    },
  },
  ar: {
    seoHomeTitle: 'LintelPDF – أدوات PDF مجانية: دمج وتقسيم وضغط وتوقيع PDF في المتصفح',
    seoHomeDescription:
      'قم بدمج ملفات PDF وتقسيم الصفحات وضغط الحجم والتوقيع والطمس والمقارنة والتحويل مباشرة داخل متصفحك. مجاني 100% وبخصوصية تامة دون رفع أي ملفات.',
    nav: {
      merge: 'دمج PDF',
      split: 'تقسيم PDF',
      compress: 'ضغط PDF',
      sign: 'توقيع PDF',
      allTools: 'كل الأدوات',
      launchMerge: 'ابدأ دمج PDF',
    },
    hero: {
      title: 'كل الأدوات التي تحتاجها للتعامل مع ملفات PDF في مكان واحد',
      subtitle:
        'ادمج وقسّم واضغط ووقّع واطمس وقارن وحوّل ملفات PDF مباشرة داخل متصفحك. مجاني 100% وبخصوصية كاملة دون رفع ملفاتك لأي خادم.',
      quickDropTitle: 'أفلت ملفات PDF هنا للبدء فوراً',
      quickDropSubtitle: 'أو اختر أداة من الأسفل · يعمل محلياً 100% داخل ذاكرة المتصفح',
      quickDropButton: 'اختيار ملف PDF',
      filesReadySingle: 'ملف PDF جاهز',
      filesReadyPlural: 'ملفات PDF جاهزة',
      pickAction: 'اختر إجراءً:',
      searchPlaceholder: 'ابحث بين 17 أداة PDF...',
      noMatches: 'لم يتم العثور على أدوات تطابق',
      resetFilters: 'إعادة ضبط الفلاتر',
    },
    categories: {
      all: 'الكل',
      organize: 'تنظيم PDF',
      optimize: 'تحسين PDF',
      convert: 'تحويل PDF',
      edit: 'تعديل PDF',
      privacy: 'الخصوصية والمراجعة',
    },
    workYourWay: {
      heading: 'أنجز أعمالك بالطريقة التي تناسبك',
      subheading: 'أدوات PDF سريعة تعمل داخل المتصفح لسرية كاملة في مهامك اليومية.',
      card1Title: 'وقّع العقود السرية واطمس بياناتها',
      card1Desc:
        'أضف توقيعك بخط اليد أو اطمس البنود الحساسة نهائياً داخل ذاكرة متصفحك دون مشاركة.',
      card2Title: 'قارن المسودات واكتشف الفروقات',
      card2Desc:
        'افحص نسختين من PDF جنباً إلى جنب أو فعّل طبقة إظهار الاختلافات البصرية فوراً.',
      card3Title: 'اربط خطوات عملك بسلاسة',
      card3Desc:
        'ادمج الملفات ثم اضغط الناتج أو استخرج Markdown أو أرسله مباشرة إلى الأداة التالية.',
    },
    privacyBanner: {
      heading: 'خصوصية بالتصميم، ومجاني بلا حدود',
      bullet1: 'عالج المستندات السرية محلياً داخل ذاكرة المتصفح فقط',
      bullet2: 'مرّر النتائج بين الدمج والضغط والعلامة المائية والتوقيع بنقرة واحدة',
      bullet3: 'دون تسجيل حساب أو حدود يومية أو مخاطر الاحتفاظ بالملفات على خوادم',
      cta: 'ابدأ دمج PDF الآن',
      cardTitle: 'اعتماد ملخص المشروع',
      cardMeta: '12 صفحة · 1.4 MB',
      processingLabel: 'المعالجة',
      localTab: 'تبويب محلي',
      uploadLabel: 'الرفع للخادم',
      zeroBytes: '0 بايت',
    },
    spotlight: {
      heading: 'تحويل الصور وMarkdown وPDF بكل بساطة',
      body: 'حوّل صور JPG وPNG إلى مستندات PDF بمقاس A4 أو Letter، أو صدّر صفحات PDF إلى صور JPG عالية الدقة، أو استخرج نص Markdown نظيف.',
      btnJpgToPdf: 'فتح JPG إلى PDF',
      btnPdfToJpg: 'فتح PDF إلى JPG',
      btnPdfToMd: 'فتح PDF إلى Markdown',
    },
    trust: {
      heading: 'أدوات PDF خاصة تمنحك راحة البال الكاملة',
      body: 'يجمع LintelPDF 17 أداة أساسية في تطبيق ويب سريع دون رفع ملفات. ادمج وقسّم واضغط ووقّع وحوّل ملفات PDF مع إبقاء ملفاتك الحساسة على جهازك فقط.',
      p1Title: 'صفر رفع للخوادم',
      p1Desc: 'تبقى الملفات في ذاكرة المتصفح من البداية حتى التنزيل.',
      p2Title: 'طمس دائم وآمن',
      p2Desc: 'موثوق للعقود القانونية والضرائب والسجلات الطبية.',
      p3Title: 'نتائج فورية',
      p3Desc: 'دون طوابير انتظار أو معالجة على خوادم بعيدة.',
    },
    faqSection: {
      heading: 'الأسئلة الشائعة',
      subheading: 'إجابات حول تعديل PDF محلياً، جودة الضغط، الطمس الدائم والخصوصية.',
      items: [
        {
          q: 'هل يتم رفع ملفات PDF إلى خادم عند الدمج أو التقسيم أو الضغط؟',
          a: 'لا. يعمل LintelPDF بنسبة 100% داخل تبويب متصفحك باستخدام JavaScript وCanvas المحليين، ولا تغادر مستنداتك جهازك أبداً.',
        },
        {
          q: 'كيف يقلل ضغط PDF داخل المتصفح حجم الملف؟',
          a: 'اختر الضغط الفائق (96 DPI) أو الموصى به (144 DPI) أو التحسين دون فقدان لتصغير الرسومات الثقيلة أو تحسين البنية الداخلية مع إبقاء النص قابلاً للتحديد.',
        },
        {
          q: 'هل يزيل طمس PDF النصوص المخفية بشكل دائم؟',
          a: 'نعم. يتم دمج الصفحات المطموسة في طبقات صور عالية الدقة مع حجب أسود صلب حتى لا يمكن نسخ النص الأصلي أو البحث عنه.',
        },
        {
          q: 'هل يمكنني توقيع العقود أو مقارنة الملفات أو تصدير Markdown دون اتصال؟',
          a: 'نعم. أدوات التوقيع والمقارنة وPDF إلى Markdown والتدرج الرمادي وتحويلات JPG تعمل محلياً بالكامل دون أي اتصال شبكي.',
        },
      ],
    },
    workspace: {
      backToAll: 'العودة إلى جميع أدوات PDF',
      darkCanvas: 'خلفية معاينة داكنة',
      lightCanvas: 'خلفية معاينة فاتحة',
      recentTitle: 'الملفات الأخيرة في الجلسة',
      recentSubtitle: 'أعد التنزيل أو أرسل ملف PDF الناتج مباشرة إلى الأداة التالية دون إعادة رفع.',
      clearHistory: 'مسح السجل',
      save: 'حفظ',
      dropPrivacy: 'معالجة خاصة 100% داخل المتصفح',
      noUploads: 'دون رفع للخوادم',
      dragAnywhere: 'اسحب وأفلت ملفات PDF هنا',
      processingLocalNote: 'تتم المعالجة محلياً داخل ذاكرة المتصفح — صفر رفع للخوادم.',
    },
    footer: {
      tagline:
        'أدوات PDF خاصة 100% في المتصفح. تبقى جميع ملفاتك داخل الذاكرة المحلية دون أي رفع للخوادم.',
      colCore: 'الأدوات الأساسية',
      colConvert: 'التحويل والتوقيع',
      colPrivacy: 'الخصوصية والتعديل',
      colOptimize: 'التحسين والصفحات',
      copyright: '© LintelPDF 2026 · حزمة PDF خاصة في المتصفح',
      summary: '17 أداة محلية · صفر رفع للخوادم',
    },
  },
};

const CORE_TOOL_TRANSLATIONS: Record<
  CoreLocaleCode,
  Record<Exclude<ToolId, NewExtraToolId>, LocalizedToolText>
> = {
  en: {
    merge: {
      slug: 'merge-pdf',
      label: 'Merge PDF',
      description:
        'Combine PDFs in the order you want with fast drag-and-drop reordering right in your browser.',
      headline: 'Merge PDF files in the exact order you want',
      workspaceSubtitle:
        'Combine multiple PDF documents into one unified file locally with drag-and-drop sorting and rotation.',
      seoTitle: 'Merge PDF Online Free – Combine PDF Files Privately | LintelPDF',
      seoDescription:
        'Combine and merge multiple PDF files in any order directly in your browser. 100% private drag-and-drop PDF merger with zero uploads.',
    },
    split: {
      slug: 'split-pdf',
      label: 'Split PDF',
      description:
        'Separate one page or a whole set for easy conversion into independent PDF files or a ZIP archive.',
      headline: 'Split a PDF into separate pages or custom ranges',
      workspaceSubtitle:
        'Extract individual pages, split by fixed intervals, or isolate custom page ranges without uploading a single byte.',
      seoTitle: 'Split PDF Online Free – Extract PDF Pages & Ranges | LintelPDF',
      seoDescription:
        'Split PDF documents by custom page ranges, fixed intervals, or extract individual pages locally in your browser with zero uploads.',
    },
    compress: {
      slug: 'compress-pdf',
      label: 'Compress PDF',
      description:
        'Reduce file size while optimizing for maximal PDF quality with Extreme, Recommended, or Lossless modes.',
      headline: 'Reduce PDF file size while keeping pages readable',
      workspaceSubtitle:
        'Optimize heavy PDFs directly inside your browser with Extreme, Recommended, or Lossless compression and side-by-side preview.',
      seoTitle: 'Compress PDF Online Free – Reduce PDF File Size Locally | LintelPDF',
      seoDescription:
        'Shrink oversized PDF files directly in your browser with Extreme, Recommended, or Lossless compression and visual quality verification.',
    },
    sign: {
      slug: 'sign-pdf',
      label: 'Sign PDF',
      description:
        'Draw, type, or upload your signature and place it directly onto any PDF page locally.',
      headline: 'Sign PDF documents right in your browser',
      workspaceSubtitle:
        'Create a drawn, typed, or image signature and stamp it accurately onto any page without uploading confidential contracts.',
      seoTitle: 'Sign PDF Online Free – Add Signature to PDF Privately | LintelPDF',
      seoDescription:
        'Draw, type, or upload a signature and place it on any PDF page locally in your browser. Fast, free, and 100% private.',
    },
    organize: {
      slug: 'organize-pdf',
      label: 'Organize PDF',
      description:
        'Sort pages of your PDF file however you like. Reorder, rotate, or delete PDF pages visually.',
      headline: 'Organize, reorder, and clean PDF pages',
      workspaceSubtitle:
        'Drag visual page thumbnails to reorder your document, rotate pages, or delete unwanted sheets.',
      seoTitle: 'Organize PDF Pages – Reorder & Delete Pages Online | LintelPDF',
      seoDescription:
        'Reorder, rotate, and delete individual PDF pages visually in your browser with zero server uploads.',
    },
    rotate: {
      slug: 'rotate-pdf',
      label: 'Rotate PDF',
      description:
        'Rotate your PDFs the way you need them. Fix upside-down scans or rotate multiple pages at once.',
      headline: 'Rotate PDF pages to the right orientation',
      workspaceSubtitle:
        'Rotate individual pages or every page in 90-degree increments locally in browser memory.',
      seoTitle: 'Rotate PDF Online Free – Fix Page Orientation Locally | LintelPDF',
      seoDescription:
        'Rotate individual PDF pages or entire documents 90, 180, or 270 degrees privately inside your browser.',
    },
    'remove-pages': {
      slug: 'remove-pages',
      label: 'Remove Pages',
      description:
        'Click any unwanted pages in your document to remove them and export a clean PDF immediately.',
      headline: 'Remove unwanted pages from any PDF',
      workspaceSubtitle:
        'Select pages to delete from your PDF using visual previews and save the updated document locally.',
      seoTitle: 'Remove Pages from PDF Online Free | LintelPDF',
      seoDescription:
        'Delete unwanted pages from any PDF document visually in your browser without uploading files.',
    },
    'pdf-to-jpg': {
      slug: 'pdf-to-jpg',
      label: 'PDF to JPG',
      description:
        'Convert each PDF page into a crisp JPG image and download individually or as a ZIP bundle.',
      headline: 'Convert PDF pages into high-resolution JPG images',
      workspaceSubtitle:
        'Render every PDF page cleanly onto local browser canvas and export sharp JPG files.',
      seoTitle: 'PDF to JPG Converter Online Free – High Quality Images | LintelPDF',
      seoDescription:
        'Convert PDF pages to high-resolution JPG images in your browser and download individually or as a ZIP archive.',
    },
    'jpg-to-pdf': {
      slug: 'jpg-to-pdf',
      label: 'JPG to PDF',
      description:
        'Convert JPG and PNG images to PDF in seconds. Easily adjust page size, orientation, and margins.',
      headline: 'Convert JPG and PNG images into a PDF document',
      workspaceSubtitle:
        'Arrange images in sequence, select A4, Letter, or Fit sizing, and build a PDF locally.',
      seoTitle: 'JPG to PDF Converter Online Free – Images to PDF | LintelPDF',
      seoDescription:
        'Convert JPG and PNG images into a unified PDF with custom page sizes, orientation, and margins in your browser.',
    },
    'pdf-to-markdown': {
      slug: 'pdf-to-markdown',
      label: 'PDF to Markdown',
      description:
        'Turn PDFs into structured Markdown and plain text locally. Great for notes, docs, and AI prompts.',
      headline: 'Extract clean Markdown and text from any PDF',
      workspaceSubtitle:
        'Parse headings, paragraphs, and page sections directly inside your browser for instant copy or .md download.',
      seoTitle: 'PDF to Markdown Converter Online Free – Extract Text | LintelPDF',
      seoDescription:
        'Convert PDF documents to clean Markdown (.md) and plain text directly in your browser with zero uploads.',
    },
    redact: {
      slug: 'redact-pdf',
      label: 'Redact PDF',
      description:
        'Draw permanent blackout masks over sensitive names, numbers, or clauses so text cannot be copied.',
      headline: 'Permanently redact sensitive content from PDFs',
      workspaceSubtitle:
        'Draw redaction boxes over private data and flatten pages locally so hidden text is permanently destroyed.',
      seoTitle: 'Redact PDF Online Free – Permanently Blackout Text | LintelPDF',
      seoDescription:
        'Permanently redact confidential text and regions in PDF files locally inside your browser with zero server uploads.',
    },
    compare: {
      slug: 'compare-pdf',
      label: 'Compare PDF',
      description:
        'Compare two PDF versions side by side or with visual pixel-diff highlighting to spot edits.',
      headline: 'Compare two PDF documents side by side',
      workspaceSubtitle:
        'Inspect revisions page-by-page with synchronized views and an automatic visual difference overlay.',
      seoTitle: 'Compare PDF Online Free – Visual PDF Diff Checker | LintelPDF',
      seoDescription:
        'Compare two PDF documents side by side and highlight visual differences privately inside your browser.',
    },
    grayscale: {
      slug: 'grayscale-pdf',
      label: 'Grayscale PDF',
      description:
        'Convert color PDFs into crisp black-and-white grayscale documents for printing and compact archiving.',
      headline: 'Convert a color PDF to crisp grayscale',
      workspaceSubtitle:
        'Render pages in balanced monochrome luminance locally to save color ink and reduce embedded image weight.',
      seoTitle: 'Grayscale PDF Online Free – Black & White PDF Converter | LintelPDF',
      seoDescription:
        'Convert color PDF documents to black-and-white grayscale locally in your browser for clean printing.',
    },
    watermark: {
      slug: 'watermark-pdf',
      label: 'Watermark',
      description:
        'Stamp custom text watermarks over your PDF in seconds. Choose typography size, angle, and opacity.',
      headline: 'Stamp a custom text watermark across your PDF',
      workspaceSubtitle:
        'Preview any page and apply confidential or draft text watermarks across every page with zero uploads.',
      seoTitle: 'Watermark PDF Online Free – Add Text Stamp | LintelPDF',
      seoDescription:
        'Add custom text watermarks to PDF documents with configurable opacity, size, and rotation in your browser.',
    },
    'page-numbers': {
      slug: 'page-numbers',
      label: 'Page Numbers',
      description:
        'Add page numbers into PDFs with ease. Choose header or footer position, format, and start index.',
      headline: 'Add clean page numbers to your PDF',
      workspaceSubtitle:
        'Insert automatic page numbering into headers or footers across every page in seconds.',
      seoTitle: 'Add Page Numbers to PDF Online Free | LintelPDF',
      seoDescription:
        'Insert customizable page numbers into PDF headers or footers directly inside your browser.',
    },
    crop: {
      slug: 'crop-pdf',
      label: 'Crop PDF',
      description:
        'Crop margins of PDF documents cleanly and apply uniform trim insets across every page.',
      headline: 'Crop margins from PDF pages',
      workspaceSubtitle:
        'Preview trim insets across any page and tighten white margins across your PDF locally.',
      seoTitle: 'Crop PDF Online Free – Trim PDF Page Margins | LintelPDF',
      seoDescription:
        'Trim and crop white margins from PDF pages directly in your browser with live page previews.',
    },
    metadata: {
      slug: 'scrub-metadata',
      label: 'Scrub Metadata',
      description:
        'Inspect, edit, or strip hidden Title, Author, and Producer metadata from PDFs for privacy.',
      headline: 'Edit or scrub hidden PDF metadata for privacy',
      workspaceSubtitle:
        'Review document properties or strip identifying author and software metadata before sharing.',
      seoTitle: 'Scrub & Edit PDF Metadata Online Free | LintelPDF',
      seoDescription:
        'Inspect, edit, or completely strip hidden Title, Author, and Producer metadata from PDF files locally.',
    },
  },
  es: {
    merge: {
      slug: 'unir-pdf',
      label: 'Unir PDF',
      description:
        'Combina archivos PDF en el orden que prefieras arrastrando y soltando directo en tu navegador.',
      headline: 'Une archivos PDF en el orden exacto que necesitas',
      workspaceSubtitle:
        'Combina varios PDF en un solo documento localmente con ordenación y rotación visual.',
      seoTitle: 'Unir PDF Online Gratis – Combinar Archivos PDF | LintelPDF',
      seoDescription:
        'Une varios archivos PDF en el orden que quieras directamente en tu navegador, 100% gratis y sin subir archivos.',
    },
    split: {
      slug: 'dividir-pdf',
      label: 'Dividir PDF',
      description:
        'Separa páginas individuales o rangos personalizados en archivos PDF independientes o en un ZIP.',
      headline: 'Divide un PDF en páginas sueltas o rangos personalizados',
      workspaceSubtitle:
        'Extrae páginas concretas, divide por intervalos fijos o selecciona miniaturas sin subir archivos.',
      seoTitle: 'Dividir PDF Online Gratis – Extraer Páginas PDF | LintelPDF',
      seoDescription:
        'Divide documentos PDF por rangos de páginas o intervalos fijos directamente en tu navegador de forma privada.',
    },
    compress: {
      slug: 'comprimir-pdf',
      label: 'Comprimir PDF',
      description:
        'Reduce el peso de tus PDF manteniendo buena legibilidad con modos Extremo, Recomendado y Sin Pérdida.',
      headline: 'Reduce el tamaño de tu PDF manteniendo la legibilidad',
      workspaceSubtitle:
        'Optimiza PDFs pesados en tu navegador con inspección visual antes y después de comprimir.',
      seoTitle: 'Comprimir PDF Online Gratis – Reducir Peso PDF | LintelPDF',
      seoDescription:
        'Reduce el tamaño de archivos PDF en tu navegador con modos Extremo, Recomendado y Sin Pérdida.',
    },
    sign: {
      slug: 'firmar-pdf',
      label: 'Firmar PDF',
      description:
        'Dibuja, escribe o sube tu firma e insértala directamente en cualquier página de tu PDF.',
      headline: 'Firma documentos PDF directamente en tu navegador',
      workspaceSubtitle:
        'Crea tu firma a mano alzada o por texto y estámpala en contratos confidenciales sin subir archivos.',
      seoTitle: 'Firmar PDF Online Gratis – Añadir Firma Electrónica Local | LintelPDF',
      seoDescription:
        'Dibuja o escribe tu firma y colócala sobre cualquier página PDF localmente sin subir documentos.',
    },
    organize: {
      slug: 'organizar-pdf',
      label: 'Organizar PDF',
      description:
        'Reordena, gira o elimina páginas individuales de tu PDF mediante miniaturas visuales.',
      headline: 'Organiza, reordena y limpia páginas de un PDF',
      workspaceSubtitle:
        'Arrastra miniaturas para cambiar el orden de las páginas, rotarlas o eliminar hojas.',
      seoTitle: 'Organizar Páginas PDF Online Gratis | LintelPDF',
      seoDescription:
        'Reordena, rota y elimina páginas de documentos PDF visualmente en tu navegador.',
    },
    rotate: {
      slug: 'rotar-pdf',
      label: 'Rotar PDF',
      description:
        'Gira páginas concretas o todo el documento en incrementos de 90° para corregir escaneos.',
      headline: 'Rota las páginas de tu PDF fácilmente',
      workspaceSubtitle:
        'Corrige la orientación de cualquier página en incrementos de 90 grados localmente.',
      seoTitle: 'Rotar PDF Online Gratis – Girar Páginas PDF | LintelPDF',
      seoDescription:
        'Gira páginas PDF o documentos completos 90, 180 o 270 grados en tu navegador.',
    },
    'remove-pages': {
      slug: 'eliminar-paginas-pdf',
      label: 'Eliminar Páginas',
      description:
        'Haz clic sobre las páginas que no necesites para quitarlas y descargar un PDF limpio.',
      headline: 'Elimina páginas innecesarias de cualquier PDF',
      workspaceSubtitle:
        'Selecciona visualmente las páginas a borrar y exporta el documento actualizado en segundos.',
      seoTitle: 'Eliminar Páginas de PDF Online Gratis | LintelPDF',
      seoDescription:
        'Borra páginas concretas de cualquier archivo PDF directamente en tu navegador.',
    },
    'pdf-to-jpg': {
      slug: 'pdf-a-jpg',
      label: 'PDF a JPG',
      description:
        'Convierte cada página del PDF en imágenes JPG nítidas y descárgalas sueltas o en ZIP.',
      headline: 'Convierte páginas PDF en imágenes JPG de alta resolución',
      workspaceSubtitle:
        'Renderiza cada página localmente y exporta archivos JPG listos para compartir.',
      seoTitle: 'Convertir PDF a JPG Online Gratis | LintelPDF',
      seoDescription:
        'Transforma páginas de archivos PDF en imágenes JPG de alta calidad en tu navegador.',
    },
    'jpg-to-pdf': {
      slug: 'jpg-a-pdf',
      label: 'JPG a PDF',
      description:
        'Convierte imágenes JPG y PNG en un documento PDF ajustando tamaño A4, Carta y márgenes.',
      headline: 'Convierte imágenes JPG y PNG en un PDF',
      workspaceSubtitle:
        'Ordena tus fotos o diapositivas, elige orientación y márgenes y crea el PDF al instante.',
      seoTitle: 'Convertir JPG a PDF Online Gratis | LintelPDF',
      seoDescription:
        'Une imágenes JPG y PNG en un archivo PDF con tamaño de página y márgenes personalizados.',
    },
    'pdf-to-markdown': {
      slug: 'pdf-a-markdown',
      label: 'PDF a Markdown',
      description:
        'Extrae encabezados, párrafos y texto plano limpio desde cualquier PDF a formato .md o .txt.',
      headline: 'Extrae Markdown y texto limpio de cualquier PDF',
      workspaceSubtitle:
        'Convierte documentos PDF en texto estructurado listo para copiar o descargar en .md.',
      seoTitle: 'Convertir PDF a Markdown Online Gratis | LintelPDF',
      seoDescription:
        'Extrae texto estructurado en Markdown (.md) o texto plano de PDFs localmente en tu navegador.',
    },
    redact: {
      slug: 'censurar-pdf',
      label: 'Censurar PDF',
      description:
        'Dibuja bloques negros permanentes sobre nombres o datos sensibles para destruir el texto oculto.',
      headline: 'Censura contenido sensible de un PDF permanentemente',
      workspaceSubtitle:
        'Aplica cuadros opacos y aplana las páginas para que la información oculta no pueda copiarse.',
      seoTitle: 'Censurar PDF Online Gratis – Ocultar Datos Sensibles | LintelPDF',
      seoDescription:
        'Censura y elimina permanentemente texto confidencial de PDFs directamente en tu navegador.',
    },
    compare: {
      slug: 'comparar-pdf',
      label: 'Comparar PDF',
      description:
        'Compara dos versiones PDF lado a lado o mediante resaltado visual de diferencias.',
      headline: 'Compara dos documentos PDF lado a lado',
      workspaceSubtitle:
        'Revisa cambios entre borradores con vista sincronizada y detección visual de píxeles.',
      seoTitle: 'Comparar PDF Online Gratis – Detectar Cambios | LintelPDF',
      seoDescription:
        'Compara dos archivos PDF lado a lado y resalta diferencias visuales en tu navegador.',
    },
    grayscale: {
      slug: 'escala-de-grises-pdf',
      label: 'Escala de Grises',
      description:
        'Convierte PDFs en color a blanco y negro nítido para impresión económica y archivado.',
      headline: 'Convierte un PDF a color en escala de grises',
      workspaceSubtitle:
        'Transforma páginas a monocromo equilibrado directamente en tu navegador.',
      seoTitle: 'Convertir PDF a Blanco y Negro Online Gratis | LintelPDF',
      seoDescription:
        'Convierte documentos PDF a color en escala de grises localmente para imprimir.',
    },
    watermark: {
      slug: 'marca-de-agua-pdf',
      label: 'Marca de Agua',
      description:
        'Estampa marcas de agua de texto en todas las páginas eligiendo tamaño, ángulo y opacidad.',
      headline: 'Añade una marca de agua de texto a tu PDF',
      workspaceSubtitle:
        'Previsualiza y estampa texto personalizado como CONFIDENCIAL en todas las páginas.',
      seoTitle: 'Añadir Marca de Agua a PDF Online Gratis | LintelPDF',
      seoDescription:
        'Inserta marcas de agua personalizadas en archivos PDF directamente en tu navegador.',
    },
    'page-numbers': {
      slug: 'numeros-de-pagina-pdf',
      label: 'Números de Página',
      description:
        'Añade numeración automática en encabezados o pies de página eligiendo posición y formato.',
      headline: 'Inserta números de página en tu PDF',
      workspaceSubtitle:
        'Numera todas las páginas en segundos eligiendo formato y posición.',
      seoTitle: 'Numerar Páginas PDF Online Gratis | LintelPDF',
      seoDescription:
        'Añade números de página a documentos PDF fácilmente en tu navegador.',
    },
    crop: {
      slug: 'recortar-pdf',
      label: 'Recortar PDF',
      description:
        'Recorta los márgenes blancos de tus páginas PDF con vista previa en vivo.',
      headline: 'Recorta los márgenes de tu documento PDF',
      workspaceSubtitle:
        'Ajusta los márgenes superior, inferior y laterales en puntos y aplícalos al instante.',
      seoTitle: 'Recortar PDF Online Gratis – Ajustar Márgenes | LintelPDF',
      seoDescription:
        'Recorta márgenes de páginas PDF directamente en tu navegador.',
    },
    metadata: {
      slug: 'limpiar-metadatos-pdf',
      label: 'Limpiar Metadatos',
      description:
        'Consulta, edita o borra metadatos ocultos de autor, título y software por privacidad.',
      headline: 'Edita o elimina metadatos ocultos de un PDF',
      workspaceSubtitle:
        'Inspecciona propiedades o limpia cualquier rastro de autoría antes de compartir.',
      seoTitle: 'Eliminar Metadatos PDF Online Gratis | LintelPDF',
      seoDescription:
        'Edita o elimina metadatos ocultos de archivos PDF localmente en tu navegador.',
    },
  },
  fr: {
    merge: {
      slug: 'fusionner-pdf',
      label: 'Fusionner PDF',
      description:
        'Combinez plusieurs PDF dans l’ordre de votre choix par simple glisser-déposer local.',
      headline: 'Fusionnez vos fichiers PDF dans l’ordre souhaité',
      workspaceSubtitle:
        'Rassemblez plusieurs PDF en un seul document localement avec tri et rotation.',
      seoTitle: 'Fusionner PDF en Ligne Gratuit – Combiner PDF | LintelPDF',
      seoDescription:
        'Assemblez plusieurs fichiers PDF gratuitement et sans envoi serveur directement dans votre navigateur.',
    },
    split: {
      slug: 'diviser-pdf',
      label: 'Diviser PDF',
      description:
        'Séparez une page ou des plages personnalisées en PDF distincts ou en archive ZIP.',
      headline: 'Divisez un PDF en pages séparées ou plages sur mesure',
      workspaceSubtitle:
        'Extrayez des pages précises ou découpez par intervalles fixes sans aucun téléversement.',
      seoTitle: 'Diviser PDF en Ligne Gratuit – Extraire Pages PDF | LintelPDF',
      seoDescription:
        'Découpez un fichier PDF par plages de pages ou intervalles fixes directement dans votre navigateur.',
    },
    compress: {
      slug: 'compresser-pdf',
      label: 'Compresser PDF',
      description:
        'Réduisez la taille du fichier tout en préservant la lisibilité avec 3 niveaux d’optimisation.',
      headline: 'Réduisez le poids de vos PDF en gardant la netteté',
      workspaceSubtitle:
        'Compressez vos PDF localement avec comparaison visuelle avant/après.',
      seoTitle: 'Compresser PDF en Ligne Gratuit – Réduire Taille PDF | LintelPDF',
      seoDescription:
        'Allégez vos fichiers PDF dans votre navigateur avec contrôle visuel de la qualité.',
    },
    sign: {
      slug: 'signer-pdf',
      label: 'Signer PDF',
      description:
        'Dessinez, saisissez ou importez votre signature et placez-la sur n’importe quelle page.',
      headline: 'Signez vos documents PDF directement dans le navigateur',
      workspaceSubtitle:
        'Créez une signature manuscrite ou tapée et apposez-la sans envoyer vos contrats.',
      seoTitle: 'Signer PDF en Ligne Gratuit – Signature Locale | LintelPDF',
      seoDescription:
        'Signez vos PDF localement dans votre navigateur sans créer de compte ni envoyer de fichiers.',
    },
    organize: {
      slug: 'organiser-pdf',
      label: 'Organiser PDF',
      description:
        'Réorganisez, pivotez ou supprimez les pages d’un PDF à partir des vignettes visuelles.',
      headline: 'Organisez, réordonnez et nettoyez vos pages PDF',
      workspaceSubtitle:
        'Faites glisser les pages pour modifier l’ordre, pivoter ou retirer des feuillets.',
      seoTitle: 'Organiser Pages PDF en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Réordonnez, pivotez et supprimez les pages d’un PDF localement dans votre navigateur.',
    },
    rotate: {
      slug: 'pivoter-pdf',
      label: 'Pivoter PDF',
      description:
        'Redressez vos scans ou faites pivoter une ou plusieurs pages par pas de 90 degrés.',
      headline: 'Faites pivoter vos pages PDF dans le bon sens',
      workspaceSubtitle:
        'Pivotez chaque page ou tout le document par tranches de 90° en local.',
      seoTitle: 'Pivoter PDF en Ligne Gratuit – Rotation Pages | LintelPDF',
      seoDescription:
        'Faites pivoter vos pages PDF à 90, 180 ou 270 degrés directement dans votre navigateur.',
    },
    'remove-pages': {
      slug: 'supprimer-pages-pdf',
      label: 'Supprimer Pages',
      description:
        'Cliquez sur les pages superflues pour les retirer et exporter un PDF épuré.',
      headline: 'Supprimez les pages inutiles d’un PDF',
      workspaceSubtitle:
        'Sélectionnez les pages à retirer sur la grille visuelle et enregistrez aussitôt.',
      seoTitle: 'Supprimer des Pages PDF en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Retirez facilement des pages d’un document PDF dans votre navigateur.',
    },
    'pdf-to-jpg': {
      slug: 'pdf-en-jpg',
      label: 'PDF en JPG',
      description:
        'Convertissez chaque page PDF en image JPG nette, téléchargeable à l’unité ou en ZIP.',
      headline: 'Convertissez vos pages PDF en images JPG haute résolution',
      workspaceSubtitle:
        'Rendez chaque page sur canvas local et exportez des fichiers JPG nets.',
      seoTitle: 'Convertir PDF en JPG en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Transformez les pages d’un PDF en images JPG haute qualité dans votre navigateur.',
    },
    'jpg-to-pdf': {
      slug: 'jpg-en-pdf',
      label: 'JPG en PDF',
      description:
        'Convertissez vos images JPG et PNG en PDF avec format A4, Lettre et marges réglables.',
      headline: 'Convertissez vos images JPG et PNG en document PDF',
      workspaceSubtitle:
        'Classez vos images, choisissez l’orientation et générez votre PDF en local.',
      seoTitle: 'Convertir JPG en PDF en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Rassemblez vos images JPG et PNG en un PDF personnalisé directement dans votre navigateur.',
    },
    'pdf-to-markdown': {
      slug: 'pdf-en-markdown',
      label: 'PDF en Markdown',
      description:
        'Extrayez titres, paragraphes et texte brut depuis un PDF vers un fichier .md ou .txt.',
      headline: 'Extrayez du Markdown et du texte propre d’un PDF',
      workspaceSubtitle:
        'Analysez la structure du texte localement pour copier ou télécharger en .md.',
      seoTitle: 'Convertir PDF en Markdown en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Convertissez vos PDF en Markdown (.md) ou texte brut localement sans envoi serveur.',
    },
    redact: {
      slug: 'biffer-pdf',
      label: 'Biffer PDF',
      description:
        'Tracez des caches noirs permanents sur les données sensibles pour détruire le texte.',
      headline: 'Biffez définitivement les zones sensibles d’un PDF',
      workspaceSubtitle:
        'Masquez les informations confidentielles et aplatissez les pages pour empêcher toute copie.',
      seoTitle: 'Biffer PDF en Ligne Gratuit – Masquer Texte | LintelPDF',
      seoDescription:
        'Masquez définitivement les informations confidentielles de vos PDF dans le navigateur.',
    },
    compare: {
      slug: 'comparer-pdf',
      label: 'Comparer PDF',
      description:
        'Comparez deux versions PDF côte à côte ou par mise en évidence visuelle des écarts.',
      headline: 'Comparez deux documents PDF côte à côte',
      workspaceSubtitle:
        'Visualisez les modifications page par page avec calque de différence pixel.',
      seoTitle: 'Comparer PDF en Ligne Gratuit – Diff Visuel | LintelPDF',
      seoDescription:
        'Comparez deux versions d’un PDF et repérez les différences visuelles en local.',
    },
    grayscale: {
      slug: 'niveaux-de-gris-pdf',
      label: 'Niveaux de Gris',
      description:
        'Convertissez un PDF couleur en noir et blanc net pour l’impression et l’archivage.',
      headline: 'Convertissez un PDF couleur en niveaux de gris',
      workspaceSubtitle:
        'Transformez chaque page en monochrome équilibré localement dans votre navigateur.',
      seoTitle: 'PDF en Niveaux de Gris en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Passez un document PDF couleur en noir et blanc directement dans votre navigateur.',
    },
    watermark: {
      slug: 'filigrane-pdf',
      label: 'Filigrane',
      description:
        'Ajoutez un filigrane texte sur tout le PDF en réglant police, angle et opacité.',
      headline: 'Ajoutez un filigrane texte sur votre PDF',
      workspaceSubtitle:
        'Prévisualisez et appliquez une mention CONFIDENTIEL sur chaque page sans upload.',
      seoTitle: 'Ajouter un Filigrane PDF en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Apposez un filigrane texte personnalisé sur vos fichiers PDF dans votre navigateur.',
    },
    'page-numbers': {
      slug: 'numeros-de-page-pdf',
      label: 'Numéros de Page',
      description:
        'Insérez une numérotation automatique en haut ou en bas de chaque page du PDF.',
      headline: 'Ajoutez des numéros de page à votre PDF',
      workspaceSubtitle:
        'Choisissez la position, le format et le numéro de départ en quelques secondes.',
      seoTitle: 'Numéroter Pages PDF en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Ajoutez facilement des numéros de page à vos documents PDF dans le navigateur.',
    },
    crop: {
      slug: 'recadrer-pdf',
      label: 'Recadrer PDF',
      description:
        'Rognez les marges blanches d’un PDF avec aperçu direct sur n’importe quelle page.',
      headline: 'Recadrez les marges de vos pages PDF',
      workspaceSubtitle:
        'Définissez les marges de coupe et appliquez-les uniformément à tout le document.',
      seoTitle: 'Recadrer PDF en Ligne Gratuit – Rogner Marges | LintelPDF',
      seoDescription:
        'Rognez les marges blanches de vos fichiers PDF directement dans votre navigateur.',
    },
    metadata: {
      slug: 'nettoyer-metadonnees-pdf',
      label: 'Métadonnées',
      description:
        'Consultez, modifiez ou effacez les métadonnées cachées (Auteur, Titre, Logiciel).',
      headline: 'Modifiez ou supprimez les métadonnées cachées d’un PDF',
      workspaceSubtitle:
        'Effacez toutes les traces d’auteur et de logiciel avant de partager un document.',
      seoTitle: 'Supprimer Métadonnées PDF en Ligne Gratuit | LintelPDF',
      seoDescription:
        'Modifiez ou effacez les métadonnées cachées d’un PDF en local dans votre navigateur.',
    },
  },
  de: {
    merge: {
      slug: 'pdf-zusammenfuegen',
      label: 'PDF zusammenfügen',
      description:
        'Fügen Sie mehrere PDF-Dateien per Drag-and-Drop in der gewünschten Reihenfolge zusammen.',
      headline: 'PDF-Dateien in der gewünschten Reihenfolge zusammenfügen',
      workspaceSubtitle:
        'Kombinieren Sie mehrere PDFs lokal im Browser inklusive Sortierung und Seitendrehung.',
      seoTitle: 'PDF zusammenfügen kostenlos – Ohne Upload im Browser | LintelPDF',
      seoDescription:
        'Mehrere PDF-Dateien kostenlos und ohne Server-Upload direkt im Browser zusammenfügen.',
    },
    split: {
      slug: 'pdf-teilen',
      label: 'PDF teilen',
      description:
        'Trennen Sie einzelne Seiten oder benutzerdefinierte Bereiche als PDF oder ZIP-Archiv.',
      headline: 'PDF in einzelne Seiten oder Bereiche teilen',
      workspaceSubtitle:
        'Extrahieren Sie Seitenbereiche oder teilen Sie in festen Intervallen komplett lokal.',
      seoTitle: 'PDF teilen kostenlos – Seiten extrahieren ohne Upload | LintelPDF',
      seoDescription:
        'PDF-Dateien kostenlos im Browser in Einzelseiten oder Bereiche aufteilen.',
    },
    compress: {
      slug: 'pdf-komprimieren',
      label: 'PDF komprimieren',
      description:
        'Verkleinern Sie PDF-Dateien bei hoher Lesbarkeit in den Stufen Extrem, Empfohlen oder Verlustfrei.',
      headline: 'PDF-Dateigröße reduzieren und Lesbarkeit bewahren',
      workspaceSubtitle:
        'Optimieren Sie große PDFs direkt im Browser inklusive Vorher-Nachher-Qualitätsprüfung.',
      seoTitle: 'PDF komprimieren kostenlos – Dateigröße lokal verkleinern | LintelPDF',
      seoDescription:
        'PDF-Dateien direkt im Browser verkleinern mit Qualitätsvergleich und ohne Server-Upload.',
    },
    sign: {
      slug: 'pdf-unterschreiben',
      label: 'PDF unterschreiben',
      description:
        'Zeichnen, tippen oder laden Sie eine Unterschrift und platzieren Sie sie auf jeder Seite.',
      headline: 'PDF-Dokumente direkt im Browser unterschreiben',
      workspaceSubtitle:
        'Erstellen Sie eine Signatur und stempeln Sie diese lokal auf vertrauliche Verträge.',
      seoTitle: 'PDF unterschreiben kostenlos – Signatur lokal einfügen | LintelPDF',
      seoDescription:
        'PDFs kostenlos und privat direkt im Browser unterschreiben ohne Dateien hochzuladen.',
    },
    organize: {
      slug: 'pdf-organisieren',
      label: 'PDF organisieren',
      description:
        'Sortieren, drehen oder löschen Sie einzelne PDF-Seiten bequem in der Miniaturansicht.',
      headline: 'PDF-Seiten organisieren, neu ordnen und bereinigen',
      workspaceSubtitle:
        'Ziehen Sie Seitenvorschauen per Drag-and-Drop an die richtige Stelle.',
      seoTitle: 'PDF-Seiten organisieren & sortieren kostenlos | LintelPDF',
      seoDescription:
        'PDF-Seiten im Browser neu anordnen, drehen und unerwünschte Seiten löschen.',
    },
    rotate: {
      slug: 'pdf-drehen',
      label: 'PDF drehen',
      description:
        'Drehen Sie einzelne Seiten oder ganze Dokumente um 90°, 180° oder 270°.',
      headline: 'PDF-Seiten richtig ausrichten und drehen',
      workspaceSubtitle:
        'Korrigieren Sie verdrehte Scans seitenweise oder für das gesamte Dokument lokal.',
      seoTitle: 'PDF drehen kostenlos – Seiten dauerhaft ausrichten | LintelPDF',
      seoDescription:
        'PDF-Seiten direkt im Browser um 90, 180 oder 270 Grad drehen und speichern.',
    },
    'remove-pages': {
      slug: 'pdf-seiten-entfernen',
      label: 'Seiten entfernen',
      description:
        'Klicken Sie unerwünschte Seiten einfach weg und laden Sie das bereinigte PDF herunter.',
      headline: 'Unerwünschte Seiten aus einem PDF entfernen',
      workspaceSubtitle:
        'Wählen Sie zu löschende Seiten visuell aus und speichern Sie sofort lokal.',
      seoTitle: 'PDF-Seiten entfernen kostenlos im Browser | LintelPDF',
      seoDescription:
        'Einzelne Seiten aus jeder PDF-Datei kostenlos und ohne Upload löschen.',
    },
    'pdf-to-jpg': {
      slug: 'pdf-in-jpg',
      label: 'PDF in JPG',
      description:
        'Wandeln Sie jede PDF-Seite in scharfe JPG-Bilder um – einzeln oder als ZIP-Download.',
      headline: 'PDF-Seiten in hochauflösende JPG-Bilder umwandeln',
      workspaceSubtitle:
        'Rendern Sie Seiten lokal auf Canvas und exportieren Sie gestochen scharfe JPGs.',
      seoTitle: 'PDF in JPG umwandeln kostenlos | LintelPDF',
      seoDescription:
        'PDF-Seiten kostenlos im Browser als hochauflösende JPG-Bilder exportieren.',
    },
    'jpg-to-pdf': {
      slug: 'jpg-in-pdf',
      label: 'JPG in PDF',
      description:
        'Kombinieren Sie JPG- und PNG-Bilder in ein PDF mit A4-, Letter-Format und Rändern.',
      headline: 'JPG- und PNG-Bilder in ein PDF umwandeln',
      workspaceSubtitle:
        'Ordnen Sie Bilder an, wählen Sie Seitengröße und Ausrichtung und erstellen Sie das PDF.',
      seoTitle: 'JPG in PDF umwandeln kostenlos | LintelPDF',
      seoDescription:
        'JPG- und PNG-Bilder direkt im Browser in ein PDF-Dokument konvertieren.',
    },
    'pdf-to-markdown': {
      slug: 'pdf-in-markdown',
      label: 'PDF in Markdown',
      description:
        'Extrahieren Sie Überschriften, Absätze und Klartext lokal als .md- oder .txt-Datei.',
      headline: 'Sauberes Markdown und Text aus PDFs extrahieren',
      workspaceSubtitle:
        'Strukturierte Textextraktion direkt im Browser zum Kopieren oder Herunterladen.',
      seoTitle: 'PDF in Markdown umwandeln kostenlos | LintelPDF',
      seoDescription:
        'PDFs lokal im Browser in sauberes Markdown (.md) oder Klartext konvertieren.',
    },
    redact: {
      slug: 'pdf-schwaerzen',
      label: 'PDF schwärzen',
      description:
        'Überdecken Sie sensible Daten mit schwarzen Balken, sodass Text dauerhaft unlesbar wird.',
      headline: 'Vertrauliche Inhalte in PDFs dauerhaft schwärzen',
      workspaceSubtitle:
        'Zeichnen Sie Schwärzungsfelder auf und reduzieren Sie Seiten so, dass nichts kopierbar bleibt.',
      seoTitle: 'PDF schwärzen kostenlos – Sensible Daten entfernen | LintelPDF',
      seoDescription:
        'Vertrauliche Texte in PDF-Dateien dauerhaft und lokal im Browser schwärzen.',
    },
    compare: {
      slug: 'pdf-vergleichen',
      label: 'PDF vergleichen',
      description:
        'Vergleichen Sie zwei PDF-Entwürfe nebeneinander oder mit visueller Pixel-Differenz.',
      headline: 'Zwei PDF-Dokumente direkt vergleichen',
      workspaceSubtitle:
        'Synchronisierte Seitenansicht mit automatischer Hervorhebung geänderter Bereiche.',
      seoTitle: 'PDF vergleichen kostenlos – Visueller Diff-Check | LintelPDF',
      seoDescription:
        'Zwei PDF-Dateien im Browser nebeneinander vergleichen und Unterschiede markieren.',
    },
    grayscale: {
      slug: 'pdf-graustufen',
      label: 'Graustufen-PDF',
      description:
        'Wandeln Sie farbige PDFs in klares Schwarz-Weiß für Druck und kompakte Archivierung um.',
      headline: 'Farbiges PDF in Graustufen umwandeln',
      workspaceSubtitle:
        'Konvertieren Sie Seiten lokal in ausgewogene Graustufen für sparsames Drucken.',
      seoTitle: 'PDF in Graustufen / Schwarz-Weiß umwandeln | LintelPDF',
      seoDescription:
        'Farbige PDF-Dokumente lokal im Browser in Schwarz-Weiß umwandeln.',
    },
    watermark: {
      slug: 'pdf-wasserzeichen',
      label: 'Wasserzeichen',
      description:
        'Stempeln Sie Text-Wasserzeichen mit frei wählbarer Größe, Winkel und Transparenz.',
      headline: 'Text-Wasserzeichen auf PDF-Seiten einfügen',
      workspaceSubtitle:
        'Vorschau und Stempel für Vertraulich- oder Entwurfshinweise ohne Upload.',
      seoTitle: 'Wasserzeichen in PDF einfügen kostenlos | LintelPDF',
      seoDescription:
        'Eigene Text-Wasserzeichen direkt im Browser auf alle PDF-Seiten setzen.',
    },
    'page-numbers': {
      slug: 'pdf-seitenzahlen',
      label: 'Seitenzahlen',
      description:
        'Fügen Sie automatische Seitenzahlen in Kopf- oder Fußzeilen aller PDF-Seiten ein.',
      headline: 'Saubere Seitenzahlen in Ihr PDF einfügen',
      workspaceSubtitle:
        'Wählen Sie Position, Format und Startnummer für alle Seiten in Sekunden.',
      seoTitle: 'Seitenzahlen in PDF einfügen kostenlos | LintelPDF',
      seoDescription:
        'PDF-Dateien direkt im Browser automatisch mit Seitenzahlen versehen.',
    },
    crop: {
      slug: 'pdf-zuschneiden',
      label: 'PDF zuschneiden',
      description:
        'Schneiden Sie weiße Seitenränder mit Live-Vorschau gleichmäßig auf allen Seiten zu.',
      headline: 'Ränder von PDF-Seiten zuschneiden',
      workspaceSubtitle:
        'Definieren Sie Beschnittabstände in Punkt und wenden Sie sie lokal an.',
      seoTitle: 'PDF zuschneiden kostenlos – Seitenränder kürzen | LintelPDF',
      seoDescription:
        'Weiße Ränder in PDF-Dokumenten kostenlos im Browser zuschneiden.',
    },
    metadata: {
      slug: 'pdf-metadaten-bereinigen',
      label: 'Metadaten',
      description:
        'Prüfen, bearbeiten oder löschen Sie versteckte Autor-, Titel- und Software-Metadaten.',
      headline: 'Versteckte PDF-Metadaten bearbeiten oder löschen',
      workspaceSubtitle:
        'Entfernen Sie alle versteckten Autoreninfos vor dem Versand.',
      seoTitle: 'PDF-Metadaten löschen & bearbeiten kostenlos | LintelPDF',
      seoDescription:
        'Versteckte PDF-Metadaten lokal im Browser einsehen, ändern oder komplett entfernen.',
    },
  },
  pt: {
    merge: {
      slug: 'juntar-pdf',
      label: 'Juntar PDF',
      description:
        'Combine arquivos PDF na ordem que desejar arrastando e soltando direto no navegador.',
      headline: 'Junte arquivos PDF na ordem exata que você precisa',
      workspaceSubtitle:
        'Combine vários PDFs em um único arquivo localmente com ordenação e rotação visual.',
      seoTitle: 'Juntar PDF Online Grátis – Unir Arquivos PDF | LintelPDF',
      seoDescription:
        'Junte vários arquivos PDF gratuitamente direto no navegador com total privacidade e zero uploads.',
    },
    split: {
      slug: 'dividir-pdf',
      label: 'Dividir PDF',
      description:
        'Separe páginas únicas ou intervalos personalizados em PDFs independentes ou em ZIP.',
      headline: 'Divida um PDF em páginas separadas ou intervalos',
      workspaceSubtitle:
        'Extraia páginas exatas, divida em intervalos fixos ou selecione miniaturas sem enviar arquivos.',
      seoTitle: 'Dividir PDF Online Grátis – Extrair Páginas PDF | LintelPDF',
      seoDescription:
        'Divida PDFs por intervalos personalizados ou páginas avulsas localmente no navegador.',
    },
    compress: {
      slug: 'comprimir-pdf',
      label: 'Comprimir PDF',
      description:
        'Reduza o tamanho do PDF preservando a nitidez com modos Extremo, Recomendado ou Sem Perdas.',
      headline: 'Reduza o tamanho do PDF mantendo a leitura nítida',
      workspaceSubtitle:
        'Otimize PDFs pesados no navegador com comparação visual antes e depois.',
      seoTitle: 'Comprimir PDF Online Grátis – Diminuir Tamanho PDF | LintelPDF',
      seoDescription:
        'Comprima arquivos PDF direto no navegador com verificação visual de qualidade e zero uploads.',
    },
    sign: {
      slug: 'assinar-pdf',
      label: 'Assinar PDF',
      description:
        'Desenhe, digite ou envie sua assinatura e posicione em qualquer página do PDF.',
      headline: 'Assine documentos PDF diretamente no navegador',
      workspaceSubtitle:
        'Crie sua assinatura digital visual e aplique em contratos sem enviar arquivos.',
      seoTitle: 'Assinar PDF Online Grátis – Assinatura Local | LintelPDF',
      seoDescription:
        'Assine documentos PDF gratuitamente direto no navegador com privacidade total.',
    },
    organize: {
      slug: 'organizar-pdf',
      label: 'Organizar PDF',
      description:
        'Reordene, gire ou exclua páginas individuais do PDF usando miniaturas visuais.',
      headline: 'Organize, reordene e limpe páginas do PDF',
      workspaceSubtitle:
        'Arraste miniaturas para mudar a ordem das páginas, girar ou excluir folhas.',
      seoTitle: 'Organizar Páginas PDF Online Grátis | LintelPDF',
      seoDescription:
        'Reordene, gire e remova páginas de arquivos PDF visualmente no navegador.',
    },
    rotate: {
      slug: 'girar-pdf',
      label: 'Girar PDF',
      description:
        'Gire páginas específicas ou todo o PDF em incrementos de 90° para corrigir digitalizações.',
      headline: 'Gire páginas do PDF para a orientação correta',
      workspaceSubtitle:
        'Ajuste qualquer página em passos de 90 graus localmente na memória do navegador.',
      seoTitle: 'Girar PDF Online Grátis – Rotacionar Páginas | LintelPDF',
      seoDescription:
        'Gire páginas PDF em 90, 180 ou 270 graus gratuitamente no navegador.',
    },
    'remove-pages': {
      slug: 'remover-paginas-pdf',
      label: 'Remover Páginas',
      description:
        'Clique nas páginas indesejadas para removê-las e baixar um PDF limpo na hora.',
      headline: 'Remova páginas indesejadas de qualquer PDF',
      workspaceSubtitle:
        'Selecione visualmente as páginas para excluir e baixe o documento atualizado.',
      seoTitle: 'Remover Páginas de PDF Online Grátis | LintelPDF',
      seoDescription:
        'Exclua páginas específicas de qualquer PDF diretamente no navegador.',
    },
    'pdf-to-jpg': {
      slug: 'pdf-para-jpg',
      label: 'PDF para JPG',
      description:
        'Converta cada página do PDF em imagem JPG nítida e baixe individualmente ou em ZIP.',
      headline: 'Converta páginas PDF em imagens JPG de alta resolução',
      workspaceSubtitle:
        'Renderize cada página localmente e exporte arquivos JPG prontos para compartilhar.',
      seoTitle: 'Converter PDF para JPG Online Grátis | LintelPDF',
      seoDescription:
        'Transforme páginas de arquivos PDF em imagens JPG de alta qualidade no navegador.',
    },
    'jpg-to-pdf': {
      slug: 'jpg-para-pdf',
      label: 'JPG para PDF',
      description:
        'Converta imagens JPG e PNG em PDF com tamanho A4, Carta, orientação e margens.',
      headline: 'Converta imagens JPG e PNG em documento PDF',
      workspaceSubtitle:
        'Ordene suas fotos, defina margens e gere seu PDF instantaneamente no navegador.',
      seoTitle: 'Converter JPG para PDF Online Grátis | LintelPDF',
      seoDescription:
        'Junte imagens JPG e PNG em um único arquivo PDF direto no navegador.',
    },
    'pdf-to-markdown': {
      slug: 'pdf-para-markdown',
      label: 'PDF para Markdown',
      description:
        'Extraia títulos, parágrafos e texto limpo de qualquer PDF para .md ou .txt.',
      headline: 'Extraia Markdown e texto limpo de qualquer PDF',
      workspaceSubtitle:
        'Converta PDFs em texto estruturado pronto para copiar ou baixar em .md.',
      seoTitle: 'Converter PDF para Markdown Online Grátis | LintelPDF',
      seoDescription:
        'Extraia texto estruturado em Markdown (.md) de PDFs localmente no navegador.',
    },
    redact: {
      slug: 'ocultar-dados-pdf',
      label: 'Ocultar Dados',
      description:
        'Desenhe tarjas pretas permanentes sobre dados sensíveis para destruir o texto oculto.',
      headline: 'Oculte informações sensíveis do PDF permanentemente',
      workspaceSubtitle:
        'Aplique tarjas opacas e achate as páginas para impedir cópia do conteúdo ocultado.',
      seoTitle: 'Ocultar Dados em PDF Online Grátis | LintelPDF',
      seoDescription:
        'Oculte e remova permanentemente dados confidenciais de PDFs direto no navegador.',
    },
    compare: {
      slug: 'comparar-pdf',
      label: 'Comparar PDF',
      description:
        'Compare duas versões de um PDF lado a lado ou com destaque visual de diferenças.',
      headline: 'Compare dois documentos PDF lado a lado',
      workspaceSubtitle:
        'Analise revisões página a página com sobreposição automática de diferenças.',
      seoTitle: 'Comparar PDF Online Grátis – Verificar Diferenças | LintelPDF',
      seoDescription:
        'Compare dois arquivos PDF lado a lado e destaque mudanças visuais no navegador.',
    },
    grayscale: {
      slug: 'escala-de-cinza-pdf',
      label: 'Escala de Cinza',
      description:
        'Converta PDFs coloridos em preto e branco nítido para impressão econômica e arquivo.',
      headline: 'Converta um PDF colorido para escala de cinza',
      workspaceSubtitle:
        'Transforme páginas em monocromático equilibrado localmente no navegador.',
      seoTitle: 'PDF em Escala de Cinza Online Grátis | LintelPDF',
      seoDescription:
        'Converta PDFs coloridos para preto e branco localmente para imprimir.',
    },
    watermark: {
      slug: 'marca-dagua-pdf',
      label: 'Marca d’Água',
      description:
        'Adicione marcas d’água de texto em todas as páginas escolhendo tamanho, ângulo e opacidade.',
      headline: 'Adicione uma marca d’água de texto ao seu PDF',
      workspaceSubtitle:
        'Visualize e aplique avisos como CONFIDENCIAL em todas as páginas sem uploads.',
      seoTitle: 'Adicionar Marca d’Água em PDF Online Grátis | LintelPDF',
      seoDescription:
        'Insira marcas d’água personalizadas em arquivos PDF direto no navegador.',
    },
    'page-numbers': {
      slug: 'numeros-de-pagina-pdf',
      label: 'Números de Página',
      description:
        'Adicione numeração automática no cabeçalho ou rodapé de cada página do PDF.',
      headline: 'Insira números de página no seu PDF',
      workspaceSubtitle:
        'Numere todo o documento em segundos escolhendo posição e formato.',
      seoTitle: 'Numerar Páginas PDF Online Grátis | LintelPDF',
      seoDescription:
        'Adicione números de página a documentos PDF facilmente no navegador.',
    },
    crop: {
      slug: 'recortar-pdf',
      label: 'Recortar PDF',
      description:
        'Corte margens brancas do PDF com visualização ao vivo em qualquer página.',
      headline: 'Recorte as margens das páginas do PDF',
      workspaceSubtitle:
        'Defina o recorte das bordas e aplique uniformemente em todo o documento.',
      seoTitle: 'Recortar PDF Online Grátis – Ajustar Margens | LintelPDF',
      seoDescription:
        'Recorte margens de páginas PDF diretamente no navegador.',
    },
    metadata: {
      slug: 'limpar-metadados-pdf',
      label: 'Limpar Metadados',
      description:
        'Veja, edite ou apague metadados ocultos de Autor, Título e Software por privacidade.',
      headline: 'Edite ou remova metadados ocultos de um PDF',
      workspaceSubtitle:
        'Remova informações ocultas de autoria e programa antes de compartilhar o PDF.',
      seoTitle: 'Remover Metadados PDF Online Grátis | LintelPDF',
      seoDescription:
        'Edite ou apague metadados ocultos de arquivos PDF localmente no navegador.',
    },
  },
  sv: {
    merge: {
      slug: 'sla-ihop-pdf',
      label: 'Slå ihop PDF',
      description:
        'Kombinera flera PDF-filer i exakt den ordning du vill med snabb dra-och-släpp direkt i webbläsaren.',
      headline: 'Slå ihop PDF-filer i exakt den ordning du vill',
      workspaceSubtitle:
        'Sammanfoga flera PDF-dokument till en enda fil lokalt med visuell sortering och rotation.',
      seoTitle: 'Slå ihop PDF gratis online – Sammanfoga PDF privat | LintelPDF',
      seoDescription:
        'Slå ihop flera PDF-filer i valfri ordning direkt i webbläsaren. 100% privat utan uppladdningar.',
    },
    split: {
      slug: 'dela-pdf',
      label: 'Dela PDF',
      description:
        'Separera enskilda sidor eller egna intervall till fristående PDF-filer eller ett ZIP-arkiv.',
      headline: 'Dela upp en PDF i enskilda sidor eller intervall',
      workspaceSubtitle:
        'Extrahera valda sidor, dela i fasta intervall eller spara enskilda sidor lokalt utan serveruppladdning.',
      seoTitle: 'Dela PDF gratis online – Extrahera PDF-sidor | LintelPDF',
      seoDescription:
        'Dela PDF-dokument efter egna sidintervall eller extrahera sidor lokalt i webbläsaren.',
    },
    compress: {
      slug: 'komprimera-pdf',
      label: 'Komprimera PDF',
      description:
        'Minska filstorleken och behåll hög läsbarhet med lägena Extrem, Rekommenderad eller Förlustfri.',
      headline: 'Minska PDF-filens storlek med bibehållen skärpa',
      workspaceSubtitle:
        'Optimera tunga PDF-filer direkt i webbläsaren med före- och efterjämförelse.',
      seoTitle: 'Komprimera PDF gratis online – Minska PDF-storlek | LintelPDF',
      seoDescription:
        'Minska storleken på PDF-filer direkt i webbläsaren med visuell kvalitetskontroll och noll uppladdning.',
    },
    sign: {
      slug: 'signera-pdf',
      label: 'Signera PDF',
      description:
        'Rita, skriv eller ladda upp din signatur och placera den på valfri PDF-sida lokalt.',
      headline: 'Signera PDF-dokument direkt i din webbläsare',
      workspaceSubtitle:
        'Skapa en egen signatur och stämpla den exakt på avtal utan att ladda upp konfidentiella filer.',
      seoTitle: 'Signera PDF gratis online – Skriv under PDF privat | LintelPDF',
      seoDescription:
        'Rita eller ladda upp en signatur och signera PDF-filer lokalt i webbläsaren.',
    },
    organize: {
      slug: 'organisera-pdf',
      label: 'Organisera PDF',
      description:
        'Sortera sidorna i din PDF som du vill. Ändra ordning, rotera eller ta bort PDF-sidor visuellt.',
      headline: 'Organisera, sortera och rensa PDF-sidor',
      workspaceSubtitle:
        'Dra sidminiatyrer för att ändra ordning, rotera eller radera oönskade sidor.',
      seoTitle: 'Organisera PDF-sidor gratis online | LintelPDF',
      seoDescription:
        'Ändra ordning, rotera och ta bort enskilda PDF-sidor visuellt i webbläsaren.',
    },
    rotate: {
      slug: 'rotera-pdf',
      label: 'Rotera PDF',
      description:
        'Rotera upp-och-ner-skanningar eller flera sidor samtidigt i steg om 90° direkt i webbläsaren.',
      headline: 'Rotera PDF-sidor till rätt orientering',
      workspaceSubtitle:
        'Vrid enstaka sidor eller hela dokumentet i steg om 90 grader lokalt.',
      seoTitle: 'Rotera PDF gratis online – Vänd PDF-sidor | LintelPDF',
      seoDescription:
        'Rotera enskilda PDF-sidor eller hela dokumentet 90, 180 eller 270 grader i webbläsaren.',
    },
    'remove-pages': {
      slug: 'ta-bort-sidor-pdf',
      label: 'Ta bort sidor',
      description:
        'Klicka på oönskade sidor i dokumentet för att radera dem och exportera en ren PDF direkt.',
      headline: 'Ta bort oönskade sidor från valfri PDF',
      workspaceSubtitle:
        'Markera sidor att radera med visuell förhandsvisning och spara resultatet lokalt.',
      seoTitle: 'Ta bort sidor från PDF gratis online | LintelPDF',
      seoDescription:
        'Radera oönskade sidor från PDF-filer visuellt i webbläsaren utan filuppladdning.',
    },
    'pdf-to-jpg': {
      slug: 'pdf-till-jpg',
      label: 'PDF till JPG',
      description:
        'Konvertera varje PDF-sida till en skarp JPG-bild och ladda ner enskilt eller som ZIP.',
      headline: 'Konvertera PDF-sidor till högupplösta JPG-bilder',
      workspaceSubtitle:
        'Rendera varje sida lokalt och exportera skarpa JPG-filer direkt från webbläsaren.',
      seoTitle: 'Konvertera PDF till JPG gratis online | LintelPDF',
      seoDescription:
        'Gör om PDF-sidor till högupplösta JPG-bilder direkt i webbläsaren.',
    },
    'jpg-to-pdf': {
      slug: 'jpg-till-pdf',
      label: 'JPG till PDF',
      description:
        'Konvertera JPG- och PNG-bilder till PDF på sekunder med valfri sidstorlek och marginaler.',
      headline: 'Konvertera JPG- och PNG-bilder till ett PDF-dokument',
      workspaceSubtitle:
        'Ordna bilder i rätt följd, välj A4, Letter eller Anpassad och skapa PDF lokalt.',
      seoTitle: 'Konvertera JPG till PDF gratis online | LintelPDF',
      seoDescription:
        'Samla JPG- och PNG-bilder i en enhetlig PDF direkt i webbläsaren.',
    },
    'pdf-to-markdown': {
      slug: 'pdf-till-markdown',
      label: 'PDF till Markdown',
      description:
        'Omvandla PDF-filer till strukturerad Markdown och ren text lokalt för anteckningar och AI.',
      headline: 'Extrahera ren Markdown och text från valfri PDF',
      workspaceSubtitle:
        'Tolka rubriker och stycken direkt i webbläsaren för snabb kopiering eller .md-nedladdning.',
      seoTitle: 'Konvertera PDF till Markdown gratis online | LintelPDF',
      seoDescription:
        'Extrahera strukturerad Markdown (.md) och text från PDF-filer lokalt i webbläsaren.',
    },
    redact: {
      slug: 'maskera-pdf',
      label: 'Maskera PDF',
      description:
        'Rita permanenta svarta block över känsliga namn eller belopp så att texten förstörs helt.',
      headline: 'Maskera känsligt innehåll i PDF permanent',
      workspaceSubtitle:
        'Täck över konfidentiella uppgifter och platta till sidorna lokalt så att dold text raderas.',
      seoTitle: 'Maskera PDF gratis online – Dölj känslig text permanent | LintelPDF',
      seoDescription:
        'Maskera konfidentiell text i PDF-dokument permanent direkt i webbläsaren.',
    },
    compare: {
      slug: 'jamfor-pdf',
      label: 'Jämför PDF',
      description:
        'Jämför två PDF-versioner sida vid sida eller med visuell pixelmarkering av ändringar.',
      headline: 'Jämför två PDF-dokument sida vid sida',
      workspaceSubtitle:
        'Granska revisioner sida för sida med synkroniserade vyer och skillnadsmarkering.',
      seoTitle: 'Jämför PDF gratis online – Hitta ändringar i PDF | LintelPDF',
      seoDescription:
        'Jämför två PDF-filer sida vid sida och se visuella skillnader direkt i webbläsaren.',
    },
    grayscale: {
      slug: 'graskala-pdf',
      label: 'Gråskala PDF',
      description:
        'Omvandla färg-PDF till skarp svartvit gråskala för ekonomisk utskrift och arkivering.',
      headline: 'Konvertera en färg-PDF till skarp gråskala',
      workspaceSubtitle:
        'Rendera sidor i balanserad svartvit gråskala lokalt för att spara färgbläck.',
      seoTitle: 'PDF till Gråskala gratis online – Svartvit PDF | LintelPDF',
      seoDescription:
        'Konvertera PDF-filer i färg till svartvit gråskala lokalt i webbläsaren.',
    },
    watermark: {
      slug: 'vattenstampel-pdf',
      label: 'Vattenstämpel',
      description:
        'Stämpla textvattenstämplar på alla PDF-sidor med valfri storlek, vinkel och opacitet.',
      headline: 'Lägg till en egen vattenstämpel på din PDF',
      workspaceSubtitle:
        'Förhandsgranska och lägg till stämplar som KONFIDENTIELLT över hela dokumentet lokalt.',
      seoTitle: 'Lägg till vattenstämpel i PDF gratis online | LintelPDF',
      seoDescription:
        'Infoga textvattenstämplar med anpassad opacitet och vinkel i PDF-filer lokalt.',
    },
    'page-numbers': {
      slug: 'sidnummer-pdf',
      label: 'Sidnummer',
      description:
        'Lägg till automatisk sidnumrering i sidhuvud eller sidfot med valfritt format.',
      headline: 'Lägg till tydliga sidnummer i din PDF',
      workspaceSubtitle:
        'Infoga automatiska sidnummer i sidhuvud eller sidfot på några sekunder.',
      seoTitle: 'Lägg till sidnummer i PDF gratis online | LintelPDF',
      seoDescription:
        'Numrera PDF-sidor automatiskt i sidhuvud eller sidfot direkt i webbläsaren.',
    },
    crop: {
      slug: 'beskar-pdf',
      label: 'Beskär PDF',
      description:
        'Trimma vita marginaler på PDF-sidor med direktexempel och enhetlig beskärning.',
      headline: 'Beskär marginaler från PDF-sidor',
      workspaceSubtitle:
        'Förhandsgranska beskärningsmått på valfri sida och applicera på hela PDF-filen lokalt.',
      seoTitle: 'Beskär PDF gratis online – Trimma sidmarginaler | LintelPDF',
      seoDescription:
        'Beskär och trimma vita marginaler från PDF-sidor direkt i webbläsaren.',
    },
    metadata: {
      slug: 'rensa-metadata-pdf',
      label: 'Rensa Metadata',
      description:
        'Granska, ändra eller radera dold metadata om författare och programvara för ökad integritet.',
      headline: 'Redigera eller rensa dold PDF-metadata',
      workspaceSubtitle:
        'Ta bort identifierande uppgifter om författare och program innan du delar PDF-filen.',
      seoTitle: 'Rensa och ändra PDF-metadata gratis online | LintelPDF',
      seoDescription:
        'Inspektera eller ta bort dold metadata om titel och författare i PDF lokalt.',
    },
  },
  ar: {
    merge: {
      slug: 'damj-pdf',
      label: 'دمج PDF',
      description:
        'ادمج عدة ملفات PDF بالترتيب الذي تريده عبر السحب والإفلات السريع مباشرة داخل المتصفح.',
      headline: 'ادمج ملفات PDF بالترتيب الدقيق الذي تريده',
      workspaceSubtitle:
        'اجمع عدة مستندات PDF في ملف واحد متكامل محلياً مع إعادة الترتيب والتدوير المرئي.',
      seoTitle: 'دمج ملفات PDF مجاناً – جمع ملفات PDF بخصوصية | LintelPDF',
      seoDescription:
        'ادمج عدة ملفات PDF بأي ترتيب مباشرة داخل المتصفح مجاناً وبخصوصية تامة دون رفع الملفات.',
    },
    split: {
      slug: 'taqsim-pdf',
      label: 'تقسيم PDF',
      description:
        'افصل صفحة واحدة أو نطاقات صفحات مخصصة إلى ملفات PDF مستقلة أو داخل ملف ZIP.',
      headline: 'قسّم ملف PDF إلى صفحات منفصلة أو نطاقات مخصصة',
      workspaceSubtitle:
        'استخرج صفحات محددة أو قسّم بفواصل ثابتة محلياً دون إرسال بايت واحد إلى أي خادم.',
      seoTitle: 'تقسيم PDF مجاناً – استخراج صفحات PDF أونلاين | LintelPDF',
      seoDescription:
        'قسّم مستندات PDF حسب نطاقات الصفحات أو استخرج صفحات فردية محلياً داخل متصفحك.',
    },
    compress: {
      slug: 'daght-pdf',
      label: 'ضغط PDF',
      description:
        'قلّل حجم ملف PDF مع الحفاظ على وضوح القراءة بأوضاع الضغط الفائق أو الموصى به أو دون فقدان.',
      headline: 'قلّل حجم ملف PDF مع إبقاء الصفحات واضحة',
      workspaceSubtitle:
        'اضغط ملفات PDF الكبيرة داخل المتصفح مع معاينة فورية للمقارنة قبل التنزيل.',
      seoTitle: 'ضغط PDF مجاناً – تصغير حجم ملف PDF محلياً | LintelPDF',
      seoDescription:
        'صغّر حجم ملفات PDF الكبيرة مباشرة في المتصفح مع التحقق البصري من الجودة ودون رفع.',
    },
    sign: {
      slug: 'tawqi-pdf',
      label: 'توقيع PDF',
      description:
        'ارسم توقيعك أو اكتبه أو ارفع صورته وضعه مباشرة على أي صفحة PDF محلياً.',
      headline: 'وقّع مستندات PDF مباشرة داخل المتصفح',
      workspaceSubtitle:
        'أنشئ توقيعاً مرسوماً أو مكتوباً وختمه بدقة على أي صفحة دون رفع عقودك السرية.',
      seoTitle: 'توقيع PDF مجاناً – إضافة توقيع إلكتروني على PDF | LintelPDF',
      seoDescription:
        'وقّع ملفات PDF بالرسم أو الكتابة أو الصورة محلياً داخل متصفحك مجاناً وبخصوصية كاملة.',
    },
    organize: {
      slug: 'tanzim-pdf',
      label: 'تنظيم PDF',
      description:
        'رتّب صفحات PDF كما تشاء. اسحب المصغرات لإعادة الترتيب أو التدوير أو الحذف بسهولة.',
      headline: 'تنظيم وإعادة ترتيب وحذف صفحات PDF',
      workspaceSubtitle:
        'اسحب مصغرات الصفحات لتغيير ترتيب المستند أو تدويرها أو إزالة الصفحات غير المرغوبة.',
      seoTitle: 'تنظيم صفحات PDF مجاناً – ترتيب وحذف الصفحات | LintelPDF',
      seoDescription:
        'أعد ترتيب وتدوير وحذف صفحات PDF بصرياً داخل المتصفح دون رفع أي ملفات.',
    },
    rotate: {
      slug: 'tadwir-pdf',
      label: 'تدوير PDF',
      description:
        'أدر صفحات PDF بالاتجاه الصحيح. أصلح المستندات الممسوحة المقلوبة بزاوية 90 أو 180 درجة.',
      headline: 'تدوير صفحات PDF إلى الاتجاه الصحيح',
      workspaceSubtitle:
        'دوّر صفحات فردية أو المستند بالكامل بمقدار 90 درجة محلياً في ذاكرة المتصفح.',
      seoTitle: 'تدوير PDF مجاناً – تعديل اتجاه صفحات PDF | LintelPDF',
      seoDescription:
        'دوّر صفحات PDF فردياً أو بالكامل بزاوية 90 أو 180 أو 270 درجة بخصوصية تامة.',
    },
    'remove-pages': {
      slug: 'hadhf-safahat-pdf',
      label: 'حذف الصفحات',
      description:
        'انقر على الصفحات غير المرغوب فيها لحذفها وتصدير ملف PDF نظيف فوراً.',
      headline: 'احذف الصفحات غير المرغوبة من أي ملف PDF',
      workspaceSubtitle:
        'اختر الصفحات المطلوب حذفها عبر المعاينة المرئية واحفظ النسخة المحدثة محلياً.',
      seoTitle: 'حذف صفحات من PDF مجاناً أونلاين | LintelPDF',
      seoDescription:
        'احذف صفحات محددة من أي ملف PDF بصرياً داخل المتصفح دون رفع الملفات.',
    },
    'pdf-to-jpg': {
      slug: 'pdf-ila-jpg',
      label: 'PDF إلى JPG',
      description:
        'حوّل كل صفحة PDF إلى صورة JPG عالية الوضوح وحمّلها مفردة أو داخل أرشيف ZIP.',
      headline: 'حوّل صفحات PDF إلى صور JPG عالية الدقة',
      workspaceSubtitle:
        'اعرض كل صفحة بدقة محلياً وصدّر صوراً جاهزة للمشاركة مباشرة من المتصفح.',
      seoTitle: 'تحويل PDF إلى JPG مجاناً – صور عالية الجودة | LintelPDF',
      seoDescription:
        'حوّل صفحات PDF إلى صور JPG عالية الدقة داخل المتصفح مع تنزيل فردي أو ZIP.',
    },
    'jpg-to-pdf': {
      slug: 'jpg-ila-pdf',
      label: 'JPG إلى PDF',
      description:
        'حوّل صور JPG وPNG إلى PDF خلال ثوانٍ مع ضبط مقاس الصفحة والاتجاه والهوامش.',
      headline: 'حوّل صور JPG وPNG إلى مستند PDF واحد',
      workspaceSubtitle:
        'رتّب الصور بالتسلسل واختر مقاس A4 أو Letter وأنشئ ملف PDF محلياً.',
      seoTitle: 'تحويل JPG إلى PDF مجاناً – دمج الصور في PDF | LintelPDF',
      seoDescription:
        'حوّل صور JPG وPNG إلى ملف PDF موحد مع تخصيص المقاس والهوامش داخل المتصفح.',
    },
    'pdf-to-markdown': {
      slug: 'pdf-ila-markdown',
      label: 'PDF إلى Markdown',
      description:
        'استخرج نصوصاً منظمة بصيغة Markdown ونصاً عادياً من أي PDF للنسخ أو التنزيل كملف .md.',
      headline: 'استخرج Markdown ونصاً نظيفاً من أي ملف PDF',
      workspaceSubtitle:
        'حلّل العناوين والفقرات داخل المتصفح للنسخ الفوري أو التنزيل بصيغة .md.',
      seoTitle: 'تحويل PDF إلى Markdown مجاناً – استخراج النصوص | LintelPDF',
      seoDescription:
        'حوّل مستندات PDF إلى Markdown (.md) ونص نظيف مباشرة في المتصفح دون رفع.',
    },
    redact: {
      slug: 'tams-pdf',
      label: 'طمس البيانات',
      description:
        'ارسم مربعات حجب سوداء دائمة فوق الأسماء والأرقام السرية لتدمير النص المخفي نهائياً.',
      headline: 'اطمس المحتوى الحساس في PDF بشكل دائم',
      workspaceSubtitle:
        'ارسم مربعات الطمس فوق البيانات الخاصة وادمج الطبقات محلياً لمنع نسخ النص أبداً.',
      seoTitle: 'طمس وإخفاء النصوص في PDF مجاناً وبشكل دائم | LintelPDF',
      seoDescription:
        'اطمس البيانات السرية في ملفات PDF نهائياً داخل المتصفح دون إرسال أي بيانات لخادم.',
    },
    compare: {
      slug: 'muqaranat-pdf',
      label: 'مقارنة PDF',
      description:
        'قارن نسختين من PDF جنباً إلى جنب أو عبر تظليل الاختلافات البصرية لاكتشاف التعديلات.',
      headline: 'قارن مستندَي PDF جنباً إلى جنب',
      workspaceSubtitle:
        'افحص المراجعات صفحة بصفحة مع عرض متزامن وتظليل تلقائي للفروقات البصرية.',
      seoTitle: 'مقارنة ملفات PDF مجاناً – كشف الفروقات البصرية | LintelPDF',
      seoDescription:
        'قارن بين نسختين من ملفات PDF واكتشف الاختلافات البصرية بخصوصية داخل المتصفح.',
    },
    grayscale: {
      slug: 'ramadi-pdf',
      label: 'أبيض وأسود PDF',
      description:
        'حوّل ملفات PDF الملونة إلى تدرج رمادي واضح للطباعة الاقتصادية والأرشفة الخفيفة.',
      headline: 'حوّل ملف PDF ملوناً إلى تدرج رمادي واضح',
      workspaceSubtitle:
        'حوّل الصفحات إلى تدرج رمادي متوازن محلياً لتوفير الحبر وتقليل حجم الصور.',
      seoTitle: 'تحويل PDF إلى أبيض وأسود (تدرج رمادي) مجاناً | LintelPDF',
      seoDescription:
        'حوّل ملفات PDF الملونة إلى تدرج رمادي أبيض وأسود محلياً داخل المتصفح.',
    },
    watermark: {
      slug: 'alama-maiya-pdf',
      label: 'علامة مائية',
      description:
        'أضف علامة مائية نصية مخصصة على جميع صفحات PDF مع تحديد الحجم والزاوية والشفافية.',
      headline: 'أضف علامة مائية نصية مخصصة على ملف PDF',
      workspaceSubtitle:
        'عاين أي صفحة وأضف ختم «سري» أو «مسودة» على كل الصفحات دون رفع الملف.',
      seoTitle: 'إضافة علامة مائية على PDF مجاناً | LintelPDF',
      seoDescription:
        'أضف علامات مائية نصية على مستندات PDF مع التحكم بالشفافية والزاوية داخل المتصفح.',
    },
    'page-numbers': {
      slug: 'tarqim-pdf',
      label: 'ترقيم الصفحات',
      description:
        'أضف أرقام الصفحات إلى ملفات PDF بسهولة مع اختيار الموضع والتنسيق ورقم البداية.',
      headline: 'أضف أرقام صفحات مرتبة إلى ملف PDF',
      workspaceSubtitle:
        'أدرج ترقيماً تلقائياً في أعلى أو أسفل كل صفحة خلال ثوانٍ معدودة.',
      seoTitle: 'ترقيم صفحات PDF مجاناً أونلاين | LintelPDF',
      seoDescription:
        'أضف أرقام صفحات قابلة للتخصيص إلى مستندات PDF مباشرة داخل المتصفح.',
    },
    crop: {
      slug: 'qass-pdf',
      label: 'قص الهوامش',
      description:
        'قص الهوامش البيضاء من صفحات PDF بنظافة مع معاينة فورية وتطبيق موحد على كل الصفحات.',
      headline: 'قص الهوامش البيضاء من صفحات PDF',
      workspaceSubtitle:
        'عاين أبعاد القص على أي صفحة وأزل الفراغات الزائدة من ملف PDF محلياً.',
      seoTitle: 'قص هوامش صفحات PDF مجاناً | LintelPDF',
      seoDescription:
        'قص واقتطع الهوامش الزائدة من صفحات PDF مباشرة داخل المتصفح مع معاينة حية.',
    },
    metadata: {
      slug: 'izalat-metadata-pdf',
      label: 'مسح البيانات الوصفية',
      description:
        'افحص أو عدّل أو امسح البيانات المخفية مثل المؤلف والبرنامج لحماية خصوصيتك.',
      headline: 'تعديل أو مسح بيانات التعريف المخفية في PDF',
      workspaceSubtitle:
        'راجع خصائص المستند أو احذف اسم المؤلف والبرنامج المنشئ قبل مشاركة الملف.',
      seoTitle: 'مسح وتعديل بيانات التعريف PDF مجاناً | LintelPDF',
      seoDescription:
        'افحص وعدّل أو احذف بيانات العنوان والمؤلف المخفية من ملفات PDF محلياً.',
    },
  },
};

export const UI_COPY: Record<LocaleCode, UiCopy> = {
  ...CORE_UI_COPY,
  ...(Object.fromEntries(
    Object.entries(LANGS_EUROPE_ASIA_1).map(([k, v]) => [k, v.ui])
  ) as Record<EuropeAsia1Code, UiCopy>),
  ...(Object.fromEntries(
    Object.entries(LANGS_GLOBAL_2).map(([k, v]) => [k, v.ui])
  ) as Record<Global2Code, UiCopy>),
};

const EXTRA_CORE_LOCALIZED: Record<NewExtraToolId, LocalizedToolText> = Object.fromEntries(
  (Object.keys(EXTRA_TOOL_INPUT_DEFAULTS) as NewExtraToolId[]).map((id) => {
    const t = EXTRA_TOOL_INPUT_DEFAULTS[id];
    return [
      id,
      {
        ...t,
        seoTitle: `${t.label} Online Free | LintelPDF`,
        seoDescription: t.description,
      },
    ];
  })
) as Record<NewExtraToolId, LocalizedToolText>;

const MERGED_CORE_TOOLS = Object.fromEntries(
  Object.entries(CORE_TOOL_TRANSLATIONS).map(([loc, map]) => [
    loc,
    { ...EXTRA_CORE_LOCALIZED, ...map },
  ])
) as Record<CoreLocaleCode, Record<ToolId, LocalizedToolText>>;

export const TOOL_TRANSLATIONS: Record<LocaleCode, Record<ToolId, LocalizedToolText>> = {
  ...MERGED_CORE_TOOLS,
  ...(Object.fromEntries(
    Object.entries(LANGS_EUROPE_ASIA_1).map(([k, v]) => [k, v.tools])
  ) as Record<EuropeAsia1Code, Record<ToolId, LocalizedToolText>>),
  ...(Object.fromEntries(
    Object.entries(LANGS_GLOBAL_2).map(([k, v]) => [k, v.tools])
  ) as Record<Global2Code, Record<ToolId, LocalizedToolText>>),
};

export interface BlogRouteOpts {
  clusterId?: BlogClusterId | null;
  slug?: string | null;
}

export type AppRouteId =
  | ToolId
  | 'workflows'
  | 'blog'
  | 'about'
  | 'privacy-policy'
  | 'terms'
  | 'sitemap';

export function buildToolPath(
  locale: LocaleCode,
  toolId: AppRouteId | null,
  blogOpts?: BlogRouteOpts
): string {
  const prefix = SUPPORTED_LOCALES.find((l) => l.code === locale)?.urlPrefix ?? '';
  if (!toolId) {
    return prefix || '/';
  }
  if (toolId === 'workflows') {
    return `${prefix}/workflows`;
  }
  if (
    toolId === 'about' ||
    toolId === 'privacy-policy' ||
    toolId === 'terms' ||
    toolId === 'sitemap'
  ) {
    return `${prefix}/${toolId}`;
  }
  if (toolId === 'blog') {
    if (blogOpts?.slug) {
      return `${prefix}/blog/${blogOpts.slug}`;
    }
    if (blogOpts?.clusterId) {
      return `${prefix}/blog/${blogOpts.clusterId}`;
    }
    return `${prefix}/blog`;
  }
  const slug = TOOL_TRANSLATIONS[locale][toolId].slug;
  return `${prefix}/${slug}`;
}

export function resolveRouteFromPath(pathname: string): {
  locale: LocaleCode;
  toolId: AppRouteId | null;
  blogClusterId: BlogClusterId | null;
  blogSlug: string | null;
} {
  const segments = pathname
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase()
    .split('/')
    .filter(Boolean);

  if (segments.length === 0) {
    return { locale: 'en', toolId: null, blogClusterId: null, blogSlug: null };
  }

  let locale: LocaleCode = 'en';
  let routeSegments = segments;

  const matchedPrefix = SUPPORTED_LOCALES.find(
    (l) => l.code !== 'en' && l.urlPrefix === `/${segments[0]}`
  );

  if (matchedPrefix) {
    locale = matchedPrefix.code;
    if (segments.length === 1) {
      return { locale, toolId: null, blogClusterId: null, blogSlug: null };
    }
    routeSegments = segments.slice(1);
  }

  const slugPart = routeSegments[0];

  if (slugPart === 'workflows') {
    return { locale, toolId: 'workflows', blogClusterId: null, blogSlug: null };
  }

  if (
    slugPart === 'about' ||
    slugPart === 'privacy-policy' ||
    slugPart === 'terms' ||
    slugPart === 'sitemap'
  ) {
    return { locale, toolId: slugPart, blogClusterId: null, blogSlug: null };
  }

  if (
    slugPart === 'file-cover-tag-maker' ||
    slugPart === 'admission-file-cover' ||
    slugPart === 'folder-tags' ||
    slugPart === 'file-cover'
  ) {
    return { locale, toolId: 'admission-file-cover', blogClusterId: null, blogSlug: null };
  }

  if (slugPart === 'blog') {
    const sub = routeSegments[1];
    if (sub) {
      const matchedArticle = getBlogArticleBySlug(sub);
      if (matchedArticle) {
        return {
          locale,
          toolId: 'blog',
          blogClusterId: matchedArticle.clusterId,
          blogSlug: matchedArticle.slug,
        };
      }
      const matchedCluster = getBlogClusterBySlug(sub);
      if (matchedCluster) {
        return {
          locale,
          toolId: 'blog',
          blogClusterId: matchedCluster.id,
          blogSlug: null,
        };
      }
    }
    return { locale, toolId: 'blog', blogClusterId: null, blogSlug: null };
  }

  // Match slug in target locale first, then fallback across all 26 locales
  const targetEntries = Object.entries(TOOL_TRANSLATIONS[locale]) as [ToolId, LocalizedToolText][];
  const direct = targetEntries.find(([, val]) => val.slug === slugPart);
  if (direct) return { locale, toolId: direct[0], blogClusterId: null, blogSlug: null };

  for (const locMeta of SUPPORTED_LOCALES) {
    const entries = Object.entries(TOOL_TRANSLATIONS[locMeta.code]) as [ToolId, LocalizedToolText][];
    const match = entries.find(([id, val]) => val.slug === slugPart || id === slugPart);
    if (match) return { locale, toolId: match[0], blogClusterId: null, blogSlug: null };
  }

  return { locale, toolId: null, blogClusterId: null, blogSlug: null };
}

