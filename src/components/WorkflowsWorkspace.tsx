import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Workflow,
  X,
} from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import { TOOL_TRANSLATIONS } from '../i18n/translations';
import { getWorkflowCopy } from '../i18n/workflowTranslations';
import { ToolId } from '../types/pdf';
import {
  PdfWorkflow,
  WorkflowRunProgress,
  WorkflowRunResult,
  WorkflowStep,
  WorkflowToolId,
} from '../types/workflow';
import { createId, formatBytes, triggerBlobDownload } from '../utils/format';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import {
  createStarterWorkflows,
  createWorkflowStep,
  executeWorkflowPipeline,
  loadSavedWorkflows,
  persistWorkflows,
  WORKFLOW_TOOL_OPTIONS,
} from '../utils/workflowEngine';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';
import { ToolIcon3D } from './ToolIcon3D';

interface WorkflowsWorkspaceProps {
  onProcessedFile: (payload: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

type StudioMode = 'list' | 'builder' | 'runner';

export const WorkflowsWorkspace: React.FC<WorkflowsWorkspaceProps> = ({ onProcessedFile }) => {
  const locale = useLocale();
  const wfCopy = getWorkflowCopy(locale);
  const toolTexts = TOOL_TRANSLATIONS[locale];

  const [workflows, setWorkflows] = useState<PdfWorkflow[]>(() => loadSavedWorkflows());
  const [mode, setMode] = useState<StudioMode>('list');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Builder state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftSteps, setDraftSteps] = useState<WorkflowStep[]>([]);
  const [builderError, setBuilderError] = useState<string | null>(null);

  // Runner state
  const [runningWorkflowId, setRunningWorkflowId] = useState<string | null>(null);
  const [runnerFiles, setRunnerFiles] = useState<File[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [runProgress, setRunProgress] = useState<WorkflowRunProgress | null>(null);
  const [runResult, setRunResult] = useState<WorkflowRunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  useEffect(() => {
    persistWorkflows(workflows);
  }, [workflows]);

  const activeRunnerWorkflow =
    workflows.find((w) => w.id === runningWorkflowId) ?? null;

  const openCreateBuilder = () => {
    setEditingId(null);
    setDraftName('');
    setDraftDesc('');
    setDraftSteps([
      createWorkflowStep('merge'),
      createWorkflowStep('compress'),
      createWorkflowStep('sign'),
    ]);
    setBuilderError(null);
    setBannerMessage(null);
    setMode('builder');
  };

  const openEditBuilder = (wf: PdfWorkflow) => {
    setEditingId(wf.id);
    setDraftName(wf.name);
    setDraftDesc(wf.description);
    setDraftSteps(wf.steps.map((s) => ({ ...s, config: { ...s.config } })));
    setBuilderError(null);
    setBannerMessage(null);
    setMode('builder');
  };

  const cloneTemplateIntoBuilder = (template: PdfWorkflow) => {
    setEditingId(null);
    setDraftName(template.name);
    setDraftDesc(template.description);
    setDraftSteps(
      template.steps.map((s) => ({
        id: createId(),
        toolId: s.toolId,
        config: { ...s.config },
      }))
    );
    setBuilderError(null);
    setBannerMessage(null);
    setMode('builder');
  };

  const handleSaveWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim();
    if (!cleanName) {
      setBuilderError('Enter a workflow name before saving.');
      return;
    }
    if (draftSteps.length === 0) {
      setBuilderError('Add at least one PDF tool step to the pipeline.');
      return;
    }

    const now = Date.now();
    if (editingId) {
      setWorkflows((prev) =>
        prev.map((w) =>
          w.id === editingId
            ? {
                ...w,
                name: cleanName,
                description: draftDesc.trim(),
                steps: draftSteps,
                updatedAt: now,
              }
            : w
        )
      );
    } else {
      const created: PdfWorkflow = {
        id: createId(),
        name: cleanName,
        description: draftDesc.trim(),
        steps: draftSteps,
        enabled: true,
        createdAt: now,
        updatedAt: now,
        runCount: 0,
      };
      setWorkflows((prev) => [created, ...prev]);
    }

    setMode('list');
    setBannerMessage(wfCopy.savedBanner);
  };

  const toggleWorkflowStatus = (id: string) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled, updatedAt: Date.now() } : w))
    );
  };

  const deleteWorkflow = (id: string) => {
    setWorkflows((prev) => prev.filter((w) => w.id !== id));
    setBannerMessage(wfCopy.deletedBanner);
  };

  const restoreStarters = () => {
    setWorkflows(createStarterWorkflows());
    setBannerMessage(wfCopy.savedBanner);
  };

  const addBuilderStep = (toolId: WorkflowToolId) => {
    setDraftSteps((prev) => [...prev, createWorkflowStep(toolId)]);
    setBuilderError(null);
  };

  const moveStep = (index: number, delta: -1 | 1) => {
    setDraftSteps((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removeStep = (index: number) => {
    setDraftSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const updateStepConfig = (stepId: string, updater: (prev: WorkflowStep) => WorkflowStep) => {
    setDraftSteps((prev) => prev.map((s) => (s.id === stepId ? updater(s) : s)));
  };

  const openRunner = (wf: PdfWorkflow) => {
    if (!wf.enabled) {
      toggleWorkflowStatus(wf.id);
    }
    setRunningWorkflowId(wf.id);
    setRunnerFiles([]);
    setRunResult(null);
    setRunError(null);
    setRunProgress(null);
    setMode('runner');
  };

  const handleLoadSamples = async () => {
    const needsMultiple = activeRunnerWorkflow?.steps[0]?.toolId === 'merge';
    const specs = needsMultiple
      ? [
          {
            fileName: 'agreement_main.pdf',
            title: 'Master Services Agreement',
            pages: 2,
            accentRgb: [0.9, 0.2, 0.18] as [number, number, number],
          },
          {
            fileName: 'statement_exhibit_a.pdf',
            title: 'Exhibit A — Delivery Schedule',
            pages: 2,
            accentRgb: [0.15, 0.39, 0.92] as [number, number, number],
          },
        ]
      : [
          {
            fileName: 'quarterly_brief_sample.pdf',
            title: 'Quarterly Operations Brief',
            pages: 3,
            accentRgb: [0.9, 0.2, 0.18] as [number, number, number],
          },
        ];
    const generated = await generateSamplePdfFiles(specs);
    setRunnerFiles(generated);
    setRunResult(null);
    setRunError(null);
  };

  const handleExecuteWorkflow = async () => {
    if (!activeRunnerWorkflow || runnerFiles.length === 0) return;
    setIsExecuting(true);
    setRunError(null);
    setRunResult(null);

    try {
      const result = await executeWorkflowPipeline(
        activeRunnerWorkflow,
        runnerFiles,
        (prog) => setRunProgress(prog)
      );
      setRunResult(result);
      setWorkflows((prev) =>
        prev.map((w) =>
          w.id === activeRunnerWorkflow.id
            ? {
                ...w,
                lastRunAt: Date.now(),
                runCount: (w.runCount ?? 0) + 1,
              }
            : w
        )
      );
      if (result.isPdf) {
        onProcessedFile({
          name: result.fileName,
          bytes: result.bytes,
          sourceTool: activeRunnerWorkflow.steps[activeRunnerWorkflow.steps.length - 1].toolId,
        });
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : 'Workflow execution failed.');
    } finally {
      setIsExecuting(false);
    }
  };

  const renderStepSettings = (step: WorkflowStep) => {
    const cfg = step.config;
    switch (cfg.kind) {
      case 'merge':
        return (
          <p className="text-xs text-neutral-500">
            Combines all dropped PDFs sequentially before running subsequent steps.
          </p>
        );
      case 'compress':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral-600">Level:</span>
            {(['recommended', 'extreme', 'lossless'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { kind: 'compress', level: lvl },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  cfg.level === lvl
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        );
      case 'rotate':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral-600">Rotation:</span>
            {([90, 180, 270] as const).map((ang) => (
              <button
                key={ang}
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { kind: 'rotate', angle: ang },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-mono font-medium transition-colors cursor-pointer ${
                  cfg.angle === ang
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {ang}°
              </button>
            ))}
          </div>
        );
      case 'watermark':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">Text</span>
              <input
                type="text"
                value={cfg.text}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, text: e.target.value },
                  }))
                }
                className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">
                Opacity ({Math.round(cfg.opacity * 100)}%)
              </span>
              <input
                type="range"
                min={0.1}
                max={0.7}
                step={0.05}
                value={cfg.opacity}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, opacity: Number(e.target.value) },
                  }))
                }
                className="w-full accent-[#E5322D]"
              />
            </label>
            <div>
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">Color</span>
              <div className="flex items-center gap-2 pt-1">
                {['#E5322D', '#111827', '#2563EB'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Color ${hex}`}
                    onClick={() =>
                      updateStepConfig(step.id, (s) => ({
                        ...s,
                        config: { ...cfg, colorHex: hex },
                      }))
                    }
                    className={`h-6 w-6 rounded-md border transition-transform cursor-pointer ${
                      cfg.colorHex === hex
                        ? 'scale-110 ring-2 ring-neutral-900 ring-offset-1 border-white'
                        : 'border-neutral-200'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        );
      case 'page-numbers':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">Position</span>
              <select
                value={cfg.position}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: {
                      ...cfg,
                      position: e.target.value as typeof cfg.position,
                    },
                  }))
                }
                className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900"
              >
                <option value="bottom-center">Bottom center</option>
                <option value="bottom-right">Bottom right</option>
                <option value="bottom-left">Bottom left</option>
                <option value="top-center">Top center</option>
                <option value="top-right">Top right</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">Format</span>
              <select
                value={cfg.format}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, format: e.target.value as typeof cfg.format },
                  }))
                }
                className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900"
              >
                <option value="page-of-total">Page 1 of N</option>
                <option value="number">1, 2, 3</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">
                Start number
              </span>
              <input
                type="number"
                min={1}
                max={999}
                value={cfg.startFrom}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, startFrom: Math.max(1, Number(e.target.value) || 1) },
                  }))
                }
                className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-mono text-neutral-900"
              />
            </label>
          </div>
        );
      case 'crop':
        return (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-neutral-600">Uniform trim margin:</span>
            {[12, 18, 28, 42].map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { kind: 'crop', marginPt: pt },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-mono cursor-pointer ${
                  cfg.marginPt === pt
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700'
                }`}
              >
                {pt} pt
              </button>
            ))}
          </div>
        );
      case 'grayscale':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral-600">Render clarity:</span>
            {[
              { label: 'Compact (1.2x)', val: 1.2 },
              { label: 'Balanced (1.5x)', val: 1.5 },
              { label: 'Crisp (2.0x)', val: 2.0 },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { kind: 'grayscale', dpiScale: opt.val },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  cfg.dpiScale === opt.val
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );
      case 'metadata':
        return (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, stripAll: true },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  cfg.stripAll
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700'
                }`}
              >
                Scrub all metadata
              </button>
              <button
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, stripAll: false },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  !cfg.stripAll
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700'
                }`}
              >
                Set custom Title & Author
              </button>
            </div>
            {!cfg.stripAll && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="Document Title"
                  value={cfg.title}
                  onChange={(e) =>
                    updateStepConfig(step.id, (s) => ({
                      ...s,
                      config: { ...cfg, title: e.target.value },
                    }))
                  }
                  className="rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Author"
                  value={cfg.author}
                  onChange={(e) =>
                    updateStepConfig(step.id, (s) => ({
                      ...s,
                      config: { ...cfg, author: e.target.value },
                    }))
                  }
                  className="rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            )}
          </div>
        );
      case 'sign':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">
                Signer name
              </span>
              <input
                type="text"
                value={cfg.signerName}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, signerName: e.target.value },
                  }))
                }
                className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900"
              />
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">
                Placement
              </span>
              <select
                value={cfg.position}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, position: e.target.value as typeof cfg.position },
                  }))
                }
                className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900"
              >
                <option value="bottom-right">Bottom right</option>
                <option value="bottom-center">Bottom center</option>
                <option value="bottom-left">Bottom left</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-[11px] font-medium text-neutral-600 mb-1">Pages</span>
              <select
                value={cfg.pages}
                onChange={(e) =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { ...cfg, pages: e.target.value as typeof cfg.pages },
                  }))
                }
                className="w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-900"
              >
                <option value="last">Last page</option>
                <option value="first">First page</option>
                <option value="all">Every page</option>
              </select>
            </label>
          </div>
        );
      case 'split':
        return (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-neutral-600">Split every:</span>
            {[1, 2, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { kind: 'split', interval: n },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-mono cursor-pointer ${
                  cfg.interval === n
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700'
                }`}
              >
                {n} {n === 1 ? 'page' : 'pages'}
              </button>
            ))}
          </div>
        );
      case 'pdf-to-jpg':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral-600">Resolution:</span>
            {[
              { label: 'Standard (1.5x)', val: 1.5 },
              { label: 'High (2.0x)', val: 2.0 },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() =>
                  updateStepConfig(step.id, (s) => ({
                    ...s,
                    config: { kind: 'pdf-to-jpg', dpiScale: opt.val },
                  }))
                }
                className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  cfg.dpiScale === opt.val
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );
      case 'pdf-to-markdown':
        return (
          <p className="text-xs text-neutral-500">
            Extracts structured headings and clean text into a downloadable .md file.
          </p>
        );
    }
  };

  if (mode === 'builder') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMode('list')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{wfCopy.backToWorkflows}</span>
          </button>
        </div>

        <form onSubmit={handleSaveWorkflow} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Name + Sequential Steps */}
          <div className="lg:col-span-8 space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <h2 className="font-display text-xl font-bold text-neutral-900">
                {editingId ? wfCopy.builderEditTitle : wfCopy.builderCreateTitle}
              </h2>
              <span className="text-xs font-mono tabular-nums text-neutral-500">
                {draftSteps.length} {wfCopy.stepsWord}
              </span>
            </div>

            {builderError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {builderError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  {wfCopy.workflowNameLabel}
                </span>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder={wfCopy.workflowNamePlaceholder}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  {wfCopy.workflowDescLabel}
                </span>
                <input
                  type="text"
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  placeholder={wfCopy.workflowDescPlaceholder}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
                />
              </label>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {wfCopy.pipelineStepsHeading}
              </h3>

              {draftSteps.length === 0 ? (
                <div className="rounded-lg border border-dashed border-neutral-300 p-8 text-center text-xs text-neutral-500">
                  Pick a tool from the right panel to add your first workflow step.
                </div>
              ) : (
                <div className="space-y-3">
                  {draftSteps.map((step, idx) => {
                    const isTerminal =
                      step.toolId === 'split' ||
                      step.toolId === 'pdf-to-jpg' ||
                      step.toolId === 'pdf-to-markdown';
                    return (
                      <div
                        key={step.id}
                        className="rounded-xl border border-neutral-200 bg-[#FAFAFA] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono tabular-nums text-xs font-bold text-neutral-400 w-5">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <ToolIcon3D toolId={step.toolId} size="md" />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-neutral-900 truncate">
                                {toolTexts[step.toolId].label}
                              </p>
                              {isTerminal && (
                                <p className="text-[11px] text-amber-700">{wfCopy.terminalHint}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveStep(idx, -1)}
                              aria-label={wfCopy.moveUp}
                              className="rounded-md p-1.5 text-neutral-500 hover:bg-white hover:text-neutral-900 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === draftSteps.length - 1}
                              onClick={() => moveStep(idx, 1)}
                              aria-label={wfCopy.moveDown}
                              className="rounded-md p-1.5 text-neutral-500 hover:bg-white hover:text-neutral-900 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeStep(idx)}
                              aria-label={wfCopy.removeStep}
                              className="rounded-md p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-neutral-200/70">
                          {renderStepSettings(step)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-neutral-100 pt-4">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
              >
                {wfCopy.cancel}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{wfCopy.saveWorkflow}</span>
              </button>
            </div>
          </div>

          {/* Right 4 cols: Tool Picker */}
          <div className="lg:col-span-4 rounded-xl border border-neutral-200 bg-white p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-neutral-900">
              {wfCopy.addStepHeading}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {WORKFLOW_TOOL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => addBuilderStep(opt.id)}
                  className="flex items-center justify-between gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-start hover:border-neutral-400 hover:bg-neutral-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ToolIcon3D toolId={opt.id} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-neutral-900 truncate">
                        {toolTexts[opt.id].label}
                      </p>
                      {opt.terminalOnly && (
                        <p className="text-[10px] text-neutral-500 truncate">Export step</p>
                      )}
                    </div>
                  </div>
                  <Plus className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>
    );
  }

  if (mode === 'runner' && activeRunnerWorkflow) {
    return (
      <div className="space-y-6">
        {isExecuting && (
          <ProcessingOverlay
            title={
              runProgress
                ? `${wfCopy.runningStepPrefix} ${runProgress.stepIndex + 1}/${runProgress.totalSteps}: ${toolTexts[runProgress.toolId].label}`
                : activeRunnerWorkflow.name
            }
            detail={runProgress?.detail ?? ''}
            progress={runProgress?.percent ?? 12}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMode('list')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>{wfCopy.backToWorkflows}</span>
          </button>

          <button
            type="button"
            onClick={() => openEditBuilder(activeRunnerWorkflow)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{wfCopy.editAction}</span>
          </button>
        </div>

        {/* Active Workflow Pipeline Strip */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-neutral-900">
                {activeRunnerWorkflow.name}
              </h2>
              {activeRunnerWorkflow.description && (
                <p className="mt-1 text-sm text-neutral-600">{activeRunnerWorkflow.description}</p>
              )}
            </div>
            <span className="text-xs font-mono tabular-nums text-neutral-500">
              {activeRunnerWorkflow.steps.length} {wfCopy.stepsWord}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {activeRunnerWorkflow.steps.map((step, idx) => (
              <React.Fragment key={step.id}>
                <div className="inline-flex items-center gap-2 rounded-md border border-blue-200/80 bg-blue-50/70 px-2.5 py-1 text-xs font-medium text-blue-900">
                  <span className="font-mono text-[10px] text-blue-600">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{toolTexts[step.toolId].label}</span>
                </div>
                {idx < activeRunnerWorkflow.steps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-neutral-400 rtl:rotate-180 shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {runError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {runError}
          </div>
        )}

        {/* Result Summary or DropZone */}
        {runResult ? (
          <div className="rounded-xl border border-neutral-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-[#16A34A] shrink-0" />
                <div>
                  <h3 className="font-display text-lg font-bold text-neutral-900">
                    {wfCopy.completedHeading}
                  </h3>
                  <p className="text-xs text-neutral-600 font-mono">{runResult.fileName}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(runResult.bytes, runResult.fileName)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{wfCopy.downloadResult}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunResult(null);
                    setRunnerFiles([]);
                  }}
                  className="rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                >
                  {wfCopy.runAnother}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg border border-neutral-200 bg-[#FAFAFA] p-3">
                <span className="block text-neutral-500">{wfCopy.filesProcessed}</span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-bold text-neutral-900">
                  {runResult.processedFilesCount}
                </span>
              </div>
              <div className="rounded-lg border border-neutral-200 bg-[#FAFAFA] p-3">
                <span className="block text-neutral-500">{wfCopy.originalSize}</span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-bold text-neutral-900">
                  {formatBytes(runResult.inputBytes)}
                </span>
              </div>
              <div className="rounded-lg border border-neutral-200 bg-[#FAFAFA] p-3">
                <span className="block text-neutral-500">{wfCopy.finalSize}</span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-bold text-[#16A34A]">
                  {formatBytes(runResult.outputBytes)}
                </span>
              </div>
              <div className="rounded-lg border border-neutral-200 bg-[#FAFAFA] p-3">
                <span className="block text-neutral-500">Pages</span>
                <span className="mt-0.5 block font-mono tabular-nums text-sm font-bold text-neutral-900">
                  {runResult.pageCount}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {runResult.stepLogs.map((log, i) => (
                <div
                  key={log.stepId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-neutral-100 bg-[#FAFAFA] px-3.5 py-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" />
                    <span className="font-mono text-neutral-400">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="font-semibold text-neutral-900">
                      {toolTexts[log.toolId].label}
                    </span>
                  </div>
                  <span className="text-neutral-600">{log.summary}</span>
                </div>
              ))}
            </div>
          </div>
        ) : runnerFiles.length === 0 ? (
          <DropZone
            title={wfCopy.runnerDropTitle}
            subtitle={wfCopy.runnerDropSubtitle}
            buttonLabel="Select PDF files"
            multiple={true}
            onFilesSelected={(files) => setRunnerFiles(files)}
            onLoadSample={handleLoadSamples}
            sampleLabel={wfCopy.loadSamplePdfs}
          />
        ) : (
          <div className="rounded-xl border border-neutral-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-neutral-900 font-mono tabular-nums">
                {runnerFiles.length} {runnerFiles.length === 1 ? 'PDF ready' : 'PDFs ready'} ·{' '}
                {formatBytes(runnerFiles.reduce((s, f) => s + f.size, 0))}
              </p>
              <button
                type="button"
                onClick={() => setRunnerFiles([])}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                Clear files
              </button>
            </div>

            <div className="divide-y divide-neutral-100 rounded-lg border border-neutral-200">
              {runnerFiles.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-4 w-4 text-[#E5322D] shrink-0" />
                    <span className="truncate font-medium text-neutral-900">{file.name}</span>
                    <span className="font-mono tabular-nums text-neutral-500 shrink-0">
                      {formatBytes(file.size)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setRunnerFiles((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded p-1 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    aria-label="Remove file"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleExecuteWorkflow}
                disabled={isExecuting}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] cursor-pointer"
              >
                <Play className="h-4 w-4" />
                <span>{wfCopy.runWorkflowBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default: My Workflows List + Quick Templates
  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-neutral-500">{wfCopy.pageKicker}</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-neutral-900">
            {wfCopy.pageTitle}
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreateBuilder}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#C92520] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{wfCopy.createNew}</span>
        </button>
      </div>

      {/* Confirmation Banner */}
      {bannerMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
            <span>{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="rounded p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main My Workflows Card (matching competitor table clarity) */}
      <section className="rounded-xl border border-neutral-200 bg-white p-6 space-y-5">
        <p className="text-sm text-neutral-600 leading-relaxed max-w-3xl">{wfCopy.pageSubtitle}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <h2 className="font-display text-lg font-bold text-neutral-900">{wfCopy.myWorkflows}</h2>
          <button
            type="button"
            onClick={openCreateBuilder}
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {wfCopy.createNew}
          </button>
        </div>

        {workflows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-[#FAFAFA] p-10 text-center space-y-3">
            <h3 className="font-display text-base font-bold text-neutral-900">
              {wfCopy.emptyHeading}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 max-w-md mx-auto">
              {wfCopy.emptyBody}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={openCreateBuilder}
                className="rounded-lg bg-[#E5322D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
              >
                {wfCopy.createNew}
              </button>
              <button
                type="button"
                onClick={restoreStarters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{wfCopy.loadStarters}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-neutral-200">
              <table className="w-full min-w-[640px] border-collapse text-start">
                <thead>
                  <tr className="border-b border-neutral-200 bg-[#FAFAFA] text-xs font-semibold text-neutral-700">
                    <th className="px-4 py-3 text-start">{wfCopy.colName}</th>
                    <th className="px-4 py-3 text-start">{wfCopy.colTools}</th>
                    <th className="px-4 py-3 text-start">{wfCopy.colStatus}</th>
                    <th className="px-4 py-3 text-end">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 text-sm">
                  {workflows.map((wf) => (
                    <tr key={wf.id} className="hover:bg-neutral-50/70 transition-colors">
                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex items-center gap-2.5">
                          <Workflow className="h-4 w-4 text-neutral-500 shrink-0" />
                          <div>
                            <p className="font-semibold text-neutral-900">{wf.name}</p>
                            <p className="text-[11px] font-mono tabular-nums text-neutral-500">
                              {wf.steps.length} {wfCopy.stepsWord} · {wf.runCount ?? 0}{' '}
                              {wfCopy.runsWord}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-middle">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {wf.steps.map((step, idx) => (
                            <React.Fragment key={step.id}>
                              <span className="rounded-md border border-blue-200/80 bg-blue-50/70 px-2 py-0.5 text-xs font-medium text-blue-900 whitespace-nowrap">
                                {toolTexts[step.toolId].label}
                              </span>
                              {idx < wf.steps.length - 1 && (
                                <ArrowRight className="h-3 w-3 text-neutral-400 rtl:rotate-180 shrink-0" />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-middle">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={wf.enabled}
                            aria-label={`${wf.name} ${wfCopy.colStatus}`}
                            onClick={() => toggleWorkflowStatus(wf.id)}
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                              wf.enabled ? 'bg-[#16A34A]' : 'bg-neutral-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                                wf.enabled
                                  ? 'translate-x-[18px] rtl:-translate-x-[18px]'
                                  : 'translate-x-[3px] rtl:-translate-x-[3px]'
                              }`}
                            />
                          </button>
                          <span className="text-xs font-medium text-neutral-600">
                            {wf.enabled ? wfCopy.statusActive : wfCopy.statusPaused}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-middle text-end">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openRunner(wf)}
                            title={wfCopy.runAction}
                            aria-label={wfCopy.runAction}
                            className="rounded-md p-2 text-neutral-700 hover:bg-[#FEE2E2] hover:text-[#E5322D] transition-colors cursor-pointer"
                          >
                            <Play className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditBuilder(wf)}
                            title={wfCopy.editAction}
                            aria-label={wfCopy.editAction}
                            className="rounded-md p-2 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteWorkflow(wf.id)}
                            title={wfCopy.deleteAction}
                            aria-label={wfCopy.deleteAction}
                            className="rounded-md p-2 text-neutral-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs font-mono tabular-nums text-neutral-500">
              {workflows.length} of {workflows.length}
            </p>
          </>
        )}
      </section>

      {/* Quick Starter Templates */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-bold text-neutral-900">
          {wfCopy.templatesHeading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {createStarterWorkflows().map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 space-y-4"
            >
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-neutral-900">{tpl.name}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{tpl.description}</p>
                <div className="flex flex-wrap items-center gap-1 pt-1">
                  {tpl.steps.map((s, idx) => (
                    <React.Fragment key={s.id}>
                      <span className="text-[11px] font-medium text-neutral-800">
                        {toolTexts[s.toolId].label}
                      </span>
                      {idx < tpl.steps.length - 1 && (
                        <ArrowRight className="h-3 w-3 text-neutral-400 rtl:rotate-180" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => cloneTemplateIntoBuilder(tpl)}
                className="self-start rounded-lg border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-800 hover:border-neutral-900 hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                {wfCopy.useTemplate}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
