import { LocaleCode } from './types';

export interface WorkflowUiCopy {
  navLabel: string;
  seoTitle: string;
  seoDescription: string;
  pageKicker: string;
  pageTitle: string;
  pageSubtitle: string;
  savedBanner: string;
  deletedBanner: string;
  templatesHeading: string;
  useTemplate: string;
  myWorkflows: string;
  createNew: string;
  colName: string;
  colTools: string;
  colStatus: string;
  statusActive: string;
  statusPaused: string;
  stepsWord: string;
  runsWord: string;
  runAction: string;
  editAction: string;
  deleteAction: string;
  emptyHeading: string;
  emptyBody: string;
  loadStarters: string;
  builderCreateTitle: string;
  builderEditTitle: string;
  workflowNameLabel: string;
  workflowNamePlaceholder: string;
  workflowDescLabel: string;
  workflowDescPlaceholder: string;
  pipelineStepsHeading: string;
  addStepHeading: string;
  terminalHint: string;
  moveUp: string;
  moveDown: string;
  removeStep: string;
  saveWorkflow: string;
  cancel: string;
  backToWorkflows: string;
  runnerDropTitle: string;
  runnerDropSubtitle: string;
  loadSamplePdfs: string;
  runWorkflowBtn: string;
  runningStepPrefix: string;
  completedHeading: string;
  downloadResult: string;
  runAnother: string;
  filesProcessed: string;
  originalSize: string;
  finalSize: string;
  homeCardTitle: string;
  homeCardDesc: string;
}

const EN_WORKFLOW_COPY: WorkflowUiCopy = {
  navLabel: 'Workflows',
  seoTitle: 'PDF Workflows – Automate Multi-Step PDF Pipelines Locally | LintelPDF',
  seoDescription:
    'Connect Merge, Watermark, Sign, Compress, Rotate, Grayscale, and Metadata tools into reusable automated PDF workflows inside your browser.',
  pageKicker: 'Automation Studio',
  pageTitle: 'Workflows',
  pageSubtitle:
    'Simplify repetitive document tasks by connecting tools into one automated browser pipeline. Configure each step, fine-tune settings, and run anytime with zero server uploads.',
  savedBanner: 'Workflow saved successfully!',
  deletedBanner: 'Workflow removed.',
  templatesHeading: 'Quick starter templates',
  useTemplate: 'Use template',
  myWorkflows: 'My workflows',
  createNew: 'Create new workflow',
  colName: 'Name',
  colTools: 'Tools',
  colStatus: 'Status',
  statusActive: 'Active',
  statusPaused: 'Paused',
  stepsWord: 'steps',
  runsWord: 'runs',
  runAction: 'Run workflow',
  editAction: 'Edit workflow',
  deleteAction: 'Delete workflow',
  emptyHeading: 'No custom workflows yet',
  emptyBody:
    'Create your own multi-step PDF pipeline or restore starter templates to automate merging, watermarking, signing, and compression.',
  loadStarters: 'Restore starter workflows',
  builderCreateTitle: 'Create new workflow',
  builderEditTitle: 'Edit workflow',
  workflowNameLabel: 'Workflow name',
  workflowNamePlaceholder: 'e.g. Monthly Contract Pack',
  workflowDescLabel: 'Short note (optional)',
  workflowDescPlaceholder: 'Describe what this automation prepares',
  pipelineStepsHeading: 'Pipeline sequence',
  addStepHeading: 'Add a PDF tool step',
  terminalHint: 'Output step (produces final export)',
  moveUp: 'Move step up',
  moveDown: 'Move step down',
  removeStep: 'Remove step',
  saveWorkflow: 'Save workflow',
  cancel: 'Cancel',
  backToWorkflows: 'Back to My workflows',
  runnerDropTitle: 'Drop PDF files to run this workflow',
  runnerDropSubtitle:
    'Runs every step sequentially inside browser memory · Drop multiple PDFs to merge or batch process',
  loadSamplePdfs: 'Load sample PDFs',
  runWorkflowBtn: 'Run workflow',
  runningStepPrefix: 'Step',
  completedHeading: 'Workflow completed locally',
  downloadResult: 'Download output',
  runAnother: 'Run with other files',
  filesProcessed: 'Input files',
  originalSize: 'Input size',
  finalSize: 'Output size',
  homeCardTitle: 'Automate multi-step PDF workflows',
  homeCardDesc:
    'Connect Merge, Watermark, Sign, Grayscale, and Compress into reusable one-click pipelines saved locally.',
};

const WORKFLOW_OVERRIDES: Partial<Record<LocaleCode, Partial<WorkflowUiCopy>>> = {
  es: {
    navLabel: 'Flujos',
    pageKicker: 'Automatización',
    pageTitle: 'Flujos de trabajo',
    pageSubtitle:
      'Simplifica tus tareas conectando herramientas PDF en un flujo automatizado en tu navegador. Configura cada paso y ejecútalo cuando lo necesites sin subir archivos.',
    savedBanner: '¡Flujo guardado correctamente!',
    deletedBanner: 'Flujo eliminado.',
    templatesHeading: 'Plantillas rápidas',
    useTemplate: 'Usar plantilla',
    myWorkflows: 'Mis flujos de trabajo',
    createNew: 'Crear nuevo flujo',
    colName: 'Nombre',
    colTools: 'Herramientas',
    colStatus: 'Estado',
    statusActive: 'Activo',
    statusPaused: 'Pausado',
    saveWorkflow: 'Guardar flujo',
    cancel: 'Cancelar',
    backToWorkflows: 'Volver a Mis flujos',
    runWorkflowBtn: 'Ejecutar flujo',
    downloadResult: 'Descargar resultado',
    homeCardTitle: 'Automatiza flujos PDF multipaso',
    homeCardDesc:
      'Conecta Unir, Marca de agua, Firmar y Comprimir en flujos reutilizables con un clic.',
  },
  fr: {
    navLabel: 'Workflows',
    pageKicker: 'Automatisation',
    pageTitle: 'Workflows PDF',
    pageSubtitle:
      'Simplifiez vos tâches en reliant plusieurs outils PDF en un workflow automatisé dans votre navigateur, sans aucun envoi vers un serveur.',
    savedBanner: 'Workflow enregistré avec succès !',
    myWorkflows: 'Mes workflows',
    createNew: 'Créer un workflow',
    colName: 'Nom',
    colTools: 'Outils',
    colStatus: 'Statut',
    statusActive: 'Actif',
    statusPaused: 'En pause',
    saveWorkflow: 'Enregistrer',
    cancel: 'Annuler',
    runWorkflowBtn: 'Lancer le workflow',
    downloadResult: 'Télécharger le résultat',
    homeCardTitle: 'Automatisez vos chaînes PDF',
    homeCardDesc:
      'Reliez Fusionner, Filigrane, Signer et Compresser en un flux réutilisable en local.',
  },
  de: {
    navLabel: 'Workflows',
    pageKicker: 'Automatisierung',
    pageTitle: 'Workflows',
    pageSubtitle:
      'Verbinden Sie PDF-Werkzeuge zu einem automatisierten Ablauf direkt im Browser. Richten Sie jeden Schritt ein und speichern Sie Ihre Vorlagen lokal.',
    savedBanner: 'Workflow erfolgreich gespeichert!',
    myWorkflows: 'Meine Workflows',
    createNew: 'Neuen Workflow erstellen',
    colName: 'Name',
    colTools: 'Werkzeuge',
    colStatus: 'Status',
    statusActive: 'Aktiv',
    statusPaused: 'Pausiert',
    saveWorkflow: 'Workflow speichern',
    cancel: 'Abbrechen',
    runWorkflowBtn: 'Workflow starten',
    downloadResult: 'Ergebnis herunterladen',
    homeCardTitle: 'Mehrstufige PDF-Workflows automatisieren',
    homeCardDesc:
      'Verknüpfen Sie Zusammenfügen, Wasserzeichen, Signieren und Komprimieren mit einem Klick.',
  },
  pt: {
    navLabel: 'Fluxos',
    pageKicker: 'Automação',
    pageTitle: 'Fluxos de trabalho',
    pageSubtitle:
      'Conecte ferramentas PDF em um fluxo automatizado no navegador. Configure cada etapa e salve seus fluxos localmente.',
    savedBanner: 'Fluxo salvo com sucesso!',
    myWorkflows: 'Meus fluxos',
    createNew: 'Criar novo fluxo',
    colName: 'Nome',
    colTools: 'Ferramentas',
    colStatus: 'Status',
    statusActive: 'Ativo',
    statusPaused: 'Pausado',
    saveWorkflow: 'Salvar fluxo',
    cancel: 'Cancelar',
    runWorkflowBtn: 'Executar fluxo',
    downloadResult: 'Baixar resultado',
    homeCardTitle: 'Automatize fluxos PDF em etapas',
    homeCardDesc:
      'Conecte Juntar, Marca d’água, Assinar e Comprimir em pipelines reutilizáveis.',
  },
  ar: {
    navLabel: 'سير العمل',
    pageKicker: 'الأتمتة المحلية',
    pageTitle: 'سير العمل',
    pageSubtitle:
      'بسّط مهامك بربط أدوات PDF في مسار عمل آلي واحد داخل متصفحك. اضبط إعدادات كل خطوة واحفظ مساراتك محلياً دون رفع ملفات.',
    savedBanner: 'تم حفظ سير العمل بنجاح!',
    deletedBanner: 'تم حذف سير العمل.',
    templatesHeading: 'قوالب سريعة جاهزة',
    useTemplate: 'استخدام القالب',
    myWorkflows: 'مسارات عملي',
    createNew: 'إنشاء سير عمل جديد',
    colName: 'الاسم',
    colTools: 'الأدوات',
    colStatus: 'الحالة',
    statusActive: 'نشط',
    statusPaused: 'متوقف',
    saveWorkflow: 'حفظ سير العمل',
    cancel: 'إلغاء',
    backToWorkflows: 'العودة إلى مسارات عملي',
    runWorkflowBtn: 'تشغيل سير العمل',
    downloadResult: 'تنزيل الملف الناتج',
    homeCardTitle: 'أتمتة مسارات عمل PDF متعددة الخطوات',
    homeCardDesc:
      'اربط الدمج والعلامة المائية والتوقيع والضغط في مسار عمل بنقرة واحدة.',
  },
  sv: {
    navLabel: 'Arbetsflöden',
    pageKicker: 'Automatisering',
    pageTitle: 'Arbetsflöden',
    pageSubtitle:
      'Förenkla återkommande dokumentjobb genom att koppla ihop PDF-verktyg i ett automatiserat flöde direkt i webbläsaren.',
    savedBanner: 'Arbetsflödet har sparats!',
    myWorkflows: 'Mina arbetsflöden',
    createNew: 'Skapa nytt arbetsflöde',
    colName: 'Namn',
    colTools: 'Verktyg',
    colStatus: 'Status',
    statusActive: 'Aktiv',
    statusPaused: 'Pausad',
    saveWorkflow: 'Spara arbetsflöde',
    cancel: 'Avbryt',
    runWorkflowBtn: 'Kör arbetsflöde',
    downloadResult: 'Ladda ner resultat',
    homeCardTitle: 'Automatisera flerstegsflöden för PDF',
    homeCardDesc:
      'Koppla samman Slå ihop, Vattenstämpel, Signera och Komprimera lokalt.',
  },
  it: {
    navLabel: 'Flussi',
    pageTitle: 'Flussi di lavoro',
    savedBanner: 'Flusso salvato con successo!',
    myWorkflows: 'I miei flussi',
    createNew: 'Crea nuovo flusso',
    colName: 'Nome',
    colTools: 'Strumenti',
    colStatus: 'Stato',
    saveWorkflow: 'Salva flusso',
    runWorkflowBtn: 'Avvia flusso',
  },
  ja: {
    navLabel: 'ワークフロー',
    pageTitle: 'ワークフロー',
    savedBanner: 'ワークフローを保存しました！',
    myWorkflows: 'マイワークフロー',
    createNew: '新規ワークフロー作成',
    colName: '名前',
    colTools: 'ツール',
    colStatus: 'ステータス',
    saveWorkflow: 'ワークフローを保存',
    runWorkflowBtn: 'ワークフローを実行',
  },
  'zh-cn': {
    navLabel: '工作流',
    pageTitle: '工作流',
    savedBanner: '工作流保存成功！',
    myWorkflows: '我的工作流',
    createNew: '创建新工作流',
    colName: '名称',
    colTools: '工具',
    colStatus: '状态',
    saveWorkflow: '保存工作流',
    runWorkflowBtn: '运行工作流',
  },
  'zh-tw': {
    navLabel: '工作流程',
    pageTitle: '工作流程',
    savedBanner: '工作流程已儲存！',
    myWorkflows: '我的工作流程',
    createNew: '建立新工作流程',
    colName: '名稱',
    colTools: '工具',
    colStatus: '狀態',
    saveWorkflow: '儲存工作流程',
    runWorkflowBtn: '執行工作流程',
  },
  ko: {
    navLabel: '워크플로',
    pageTitle: '워크플로',
    savedBanner: '워크플로가 저장되었습니다!',
    myWorkflows: '내 워크플로',
    createNew: '새 워크플로 만들기',
    saveWorkflow: '워크플로 저장',
    runWorkflowBtn: '워크플로 실행',
  },
  hi: {
    navLabel: 'वर्कफ़्लो',
    pageTitle: 'PDF वर्कफ़्लो',
    savedBanner: 'वर्कफ़्लो सफलतापूर्वक सहेजा गया!',
    myWorkflows: 'मेरे वर्कफ़्लो',
    createNew: 'नया वर्कफ़्लो बनाएँ',
    saveWorkflow: 'वर्कफ़्लो सहेजें',
    runWorkflowBtn: 'वर्कफ़्लो चलाएँ',
  },
};

export function getWorkflowCopy(locale: LocaleCode): WorkflowUiCopy {
  return {
    ...EN_WORKFLOW_COPY,
    ...(WORKFLOW_OVERRIDES[locale] ?? {}),
  };
}
