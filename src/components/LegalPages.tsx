import React from 'react';
import { ArrowLeft, CheckCircle2, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { ToolId } from '../types/pdf';

export type LegalPageId = 'about' | 'privacy-policy' | 'terms';

interface LegalPagesProps {
  page: LegalPageId;
  onBackHome: () => void;
  onSelectTool: (tool: ToolId | 'workflows') => void;
  onNavigateLegal: (page: LegalPageId) => void;
}

export const LegalPages: React.FC<LegalPagesProps> = ({
  page,
  onBackHome,
  onSelectTool,
  onNavigateLegal,
}) => {
  return (
    <article className="bg-[#F7F7F5] py-10 sm:py-14">
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-200">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-[#E5322D] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            <span>Back to All Tools</span>
          </button>

          <nav aria-label="Trust and legal pages" className="flex items-center gap-4 text-xs font-medium">
            {(['about', 'privacy-policy', 'terms'] as LegalPageId[]).map((id) => {
              const label =
                id === 'about'
                  ? 'About LintelPDF'
                  : id === 'privacy-policy'
                    ? 'Privacy Policy'
                    : 'Terms of Service';
              const active = page === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigateLegal(id)}
                  className={`cursor-pointer transition-colors ${
                    active ? 'text-[#E5322D] font-semibold' : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        {page === 'about' && (
          <div className="space-y-8">
            <header className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E5322D]">
                About LintelPDF
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900">
                Built so confidential PDFs never have to leave your device
              </h1>
              <p className="text-base text-neutral-600 leading-relaxed">
                LintelPDF is a 100% browser-executed PDF utility suite covering 22 specialized document
                tools and reusable local Workflows. Unlike legacy web converters that upload contracts,
                IDs, and medical records to remote cloud queues, every operation executes locally in
                your browser tab.
              </p>
            </header>

            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-2">
                <Lock className="h-5 w-5 text-[#E5322D]" />
                <h2 className="font-display text-sm font-bold text-neutral-900">
                  Zero-Upload Architecture
                </h2>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Files load directly into local JavaScript &amp; Canvas memory. Open DevTools →
                  Network while merging or redacting to verify zero file bytes are uploaded.
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-2">
                <ShieldCheck className="h-5 w-5 text-[#16A34A]" />
                <h2 className="font-display text-sm font-bold text-neutral-900">
                  Verifiable Privacy Tools
                </h2>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Permanent pixel-flattened redaction, visual side-by-side comparison, and hidden
                  DocInfo metadata scrubbing give compliance teams real control.
                </p>
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-2">
                <Sparkles className="h-5 w-5 text-[#2563EB]" />
                <h2 className="font-display text-sm font-bold text-neutral-900">
                  Built-In Automation
                </h2>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  In-session file chaining and local Workflows Studio let teams chain Merge,
                  Watermark, Sign, Metadata, and Compress without re-uploading.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-xl font-bold text-neutral-900">
                Editorial &amp; Technical Standards
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Every guide in the LintelPDF Knowledge Hub is tested directly against our local PDF
                engine (`pdf-lib`, `pdfjs-dist`, Canvas rendering, and browser compression pipelines).
                We never recommend workflows or claim server conversions that are not natively
                supported inside your browser.
              </p>
              <ul className="space-y-2 text-sm text-neutral-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>22 dedicated local PDF tools across Organize, Optimize, Convert, Edit, and Privacy.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>Available across 26 localized languages and regional routes.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>No mandatory signups, watermarks on exports, or artificial daily file paywalls.</span>
                </li>
              </ul>

              <div className="pt-4 border-t border-neutral-100 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onSelectTool('merge')}
                  className="rounded-lg bg-[#E5322D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
                >
                  Open Merge PDF
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTool('workflows')}
                  className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 cursor-pointer"
                >
                  Explore Workflows Studio
                </button>
              </div>
            </section>

            <section className="rounded-xl border border-neutral-200 bg-white p-6">
              <h2 className="font-display text-base font-bold text-neutral-900">Contact &amp; Feedback</h2>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                Have a security audit question, translation correction, or bug report? Reach the
                LintelPDF engineering team at{' '}
                <a
                  href="mailto:hello@lintelpdf.com"
                  className="font-semibold text-[#E5322D] hover:underline"
                >
                  hello@lintelpdf.com
                </a>
                .
              </p>
            </section>
          </div>
        )}

        {page === 'privacy-policy' && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-10 space-y-6">
            <header className="space-y-2 border-b border-neutral-100 pb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E5322D]">
                Privacy Policy
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-neutral-900">
                Zero-Upload PDF Processing &amp; Data Privacy
              </h1>
              <p className="text-xs font-mono text-neutral-500">Last updated: December 10, 2026</p>
            </header>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                1. Your Documents Never Leave Your Device
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                LintelPDF processes all PDF files, images, form inputs, annotations, signatures,
                and HTML snippets strictly client-side inside your web browser&apos;s temporary memory.
                We do not upload, transmit, log, inspect, store, or retain your documents on any
                remote server.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                2. Local Browser Storage (localStorage)
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                When you save custom multi-step pipelines inside Workflows Studio, those workflow
                configuration settings (step names and parameters—never document files) are stored
                locally in your browser&apos;s <code>localStorage</code> so they persist across visits.
                You can clear them anytime via your browser settings or inside Workflows Studio.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                3. Camera Access (Scan to PDF)
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                If you choose to use the live camera capture mode in Scan to PDF, your browser asks
                explicit permission to access your camera feed. Captured frames remain inside local
                page memory to assemble your PDF and are discarded as soon as you remove them or
                close the tab.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                4. Cookies, Analytics &amp; Advertising Disclosures
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                LintelPDF does not require user accounts or login cookies. Static web hosting
                providers (such as Vercel CDN) may log standard aggregate HTTP request metadata
                (requested URL path, timestamp, browser user-agent) needed for security and page
                delivery. If advertising partners such as Google AdSense are enabled on informational
                pages, third-party vendors may use cookies to serve relevant ads subject to your
                regional consent choices and browser cookie controls.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                5. Privacy Inquiries
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Questions regarding GDPR, CCPA, or LintelPDF&apos;s client-side architecture can be
                directed to{' '}
                <a
                  href="mailto:hello@lintelpdf.com"
                  className="font-semibold text-[#E5322D] hover:underline"
                >
                  hello@lintelpdf.com
                </a>
                .
              </p>
            </section>
          </div>
        )}

        {page === 'terms' && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-10 space-y-6">
            <header className="space-y-2 border-b border-neutral-100 pb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E5322D]">
                Terms of Service
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-neutral-900">
                Terms of Use for LintelPDF Browser Tools
              </h1>
              <p className="text-xs font-mono text-neutral-500">Last updated: December 10, 2026</p>
            </header>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                1. Permitted Personal &amp; Commercial Use
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                You may use LintelPDF&apos;s browser-based PDF tools and educational guides free of
                charge for both personal and internal business document tasks, provided you do not
                attempt to disrupt service availability, scrape infrastructure abusively, or use the
                service for unlawful activity.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                2. Document Backups &amp; Electronic Signature Scope
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Because processing happens directly on your device with zero server copies, always
                retain original source backups before replacing critical files—especially when
                running irreversible operations such as Redact PDF, Repair PDF, or visual
                compression. Visual signatures created with Sign PDF do not include third-party
                Certificate Authority (PKI/QES) cryptographic trust seals; consult legal counsel when
                statute requires a Qualified Electronic Signature.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-lg font-bold text-neutral-900">
                3. Disclaimer &amp; Limitation of Liability
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                LintelPDF is provided &ldquo;as is&rdquo; without warranties of merchantability,
                fitness for a particular purpose, or uninterrupted availability. Always inspect
                downloaded PDFs visually before submitting regulated, legal, or financial filings.
              </p>
            </section>
          </div>
        )}
      </div>
    </article>
  );
};
