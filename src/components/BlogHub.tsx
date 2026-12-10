import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Search,
  X,
} from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CLUSTERS,
  BlogArticle,
  BlogClusterId,
  getBlogArticleBySlug,
  getBlogCluster,
} from '../data/blogData';
import { useLocale } from '../i18n/LocaleContext';
import { getBlogCopy } from '../i18n/blogTranslations';
import { TOOL_TRANSLATIONS } from '../i18n/translations';
import { getWorkflowCopy } from '../i18n/workflowTranslations';
import { ToolId } from '../types/pdf';

interface BlogHubProps {
  activeClusterId: BlogClusterId | null;
  activeArticleSlug: string | null;
  onNavigateBlog: (opts: { clusterId?: BlogClusterId | null; slug?: string | null }) => void;
  onSelectTool: (tool: ToolId | 'workflows' | null) => void;
}

const ArticleSvgArtwork: React.FC<{ motif: BlogArticle['svgMotif'] }> = ({ motif }) => {
  switch (motif) {
    case 'convert':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F5F7" />
          <rect x="44" y="48" width="94" height="128" rx="8" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="58" y="66" width="66" height="44" rx="4" fill="#DBEAFE" />
          <circle cx="78" cy="84" r="9" fill="#2563EB" opacity="0.75" />
          <path d="M62 104 L82 88 L98 99 L110 91 L120 104 Z" fill="#1D4ED8" opacity="0.6" />
          <rect x="58" y="124" width="56" height="6" rx="3" fill="#E4E4E7" />
          <rect x="58" y="138" width="40" height="6" rx="3" fill="#E4E4E7" />
          <path d="M148 112 H174" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
          <path d="M167 105 L175 112 L167 119" fill="none" stroke="#18181B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="184" y="40" width="96" height="142" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="198" y="56" width="34" height="14" rx="3" fill="#FEE2E2" />
          <rect x="198" y="82" width="68" height="7" rx="3" fill="#E4E4E7" />
          <rect x="198" y="96" width="54" height="7" rx="3" fill="#E4E4E7" />
          <rect x="198" y="114" width="68" height="46" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" />
          <circle cx="258" cy="58" r="5" fill="#E5322D" />
        </svg>
      );
    case 'print':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F3F4F2" />
          <rect x="68" y="34" width="184" height="172" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="88" y="54" width="144" height="132" fill="none" stroke="#E5322D" strokeWidth="1.2" strokeDasharray="4 4" />
          <rect x="102" y="70" width="116" height="12" rx="2" fill="#27272A" />
          <rect x="102" y="92" width="116" height="8" rx="2" fill="#A1A1AA" />
          <rect x="102" y="106" width="92" height="8" rx="2" fill="#D4D4D8" />
          <rect x="102" y="126" width="52" height="36" rx="3" fill="#E4E4E7" />
          <rect x="164" y="126" width="54" height="36" rx="3" fill="#F4F4F5" stroke="#D4D4D8" />
          <rect x="150" y="170" width="20" height="8" rx="2" fill="#18181B" />
        </svg>
      );
    case 'assemble':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F6F4EF" />
          <rect x="44" y="56" width="64" height="84" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="54" y="70" width="44" height="6" rx="2" fill="#E4E4E7" />
          <rect x="54" y="84" width="32" height="6" rx="2" fill="#E4E4E7" />
          <rect x="54" y="114" width="18" height="14" rx="2" fill="#FEE2E2" />
          <rect x="128" y="42" width="68" height="90" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="138" y="56" width="48" height="6" rx="2" fill="#27272A" />
          <rect x="138" y="70" width="40" height="6" rx="2" fill="#A1A1AA" />
          <rect x="138" y="84" width="48" height="24" rx="3" fill="#F4F4F5" />
          <circle cx="182" cy="54" r="4" fill="#E5322D" />
          <rect x="214" y="64" width="64" height="84" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M236 106 L256 106 M246 96 L246 116" stroke="#A1A1AA" strokeWidth="2" strokeLinecap="round" />
          <path d="M84 166 H238" stroke="#18181B" strokeWidth="1.5" />
          <circle cx="84" cy="166" r="4" fill="#18181B" />
          <circle cx="162" cy="166" r="5" fill="#E5322D" />
          <circle cx="238" cy="166" r="4" fill="#18181B" />
        </svg>
      );
    case 'sign':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F5F3" />
          <rect x="52" y="34" width="160" height="172" rx="8" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="72" y="54" width="90" height="9" rx="2" fill="#18181B" />
          <rect x="72" y="74" width="120" height="6" rx="2" fill="#E4E4E7" />
          <rect x="72" y="88" width="108" height="6" rx="2" fill="#E4E4E7" />
          <rect x="72" y="102" width="114" height="6" rx="2" fill="#E4E4E7" />
          <rect x="72" y="128" width="120" height="44" rx="5" fill="#FAFAFA" stroke="#D4D4D8" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M84 156 C96 138, 108 164, 122 146 C134 132, 142 158, 158 148 C166 143, 172 152, 180 150" fill="none" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="242" cy="118" r="28" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <path d="M231 118 L239 126 L254 110" fill="none" stroke="#E5322D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="222" y="156" width="40" height="8" rx="3" fill="#FEE2E2" />
        </svg>
      );
    case 'metadata':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F5F7" />
          <rect x="54" y="38" width="212" height="164" rx="8" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="54" y="38" width="212" height="28" rx="8" fill="#18181B" />
          <rect x="54" y="54" width="212" height="12" fill="#18181B" />
          <circle cx="72" cy="52" r="3.5" fill="#E5322D" />
          <circle cx="84" cy="52" r="3.5" fill="#71717A" />
          <rect x="74" y="84" width="54" height="8" rx="2" fill="#A1A1AA" />
          <rect x="142" y="84" width="96" height="8" rx="2" fill="#FEE2E2" />
          <line x1="142" y1="88" x2="234" y2="88" stroke="#E5322D" strokeWidth="1.6" />
          <rect x="74" y="108" width="60" height="8" rx="2" fill="#A1A1AA" />
          <rect x="142" y="108" width="84" height="8" rx="2" fill="#FEE2E2" />
          <line x1="142" y1="112" x2="222" y2="112" stroke="#E5322D" strokeWidth="1.6" />
          <rect x="74" y="132" width="48" height="8" rx="2" fill="#A1A1AA" />
          <rect x="142" y="132" width="104" height="8" rx="2" fill="#E4E4E7" />
          <rect x="74" y="158" width="164" height="24" rx="4" fill="#DCFCE7" />
          <path d="M88 170 L94 176 L104 164" fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="114" y="166" width="96" height="7" rx="2" fill="#16A34A" opacity="0.7" />
        </svg>
      );
    case 'ai':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F5F4" />
          <rect x="38" y="48" width="88" height="144" rx="7" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="52" y="66" width="60" height="7" rx="2" fill="#18181B" />
          <rect x="52" y="84" width="60" height="12" rx="2" fill="#18181B" />
          <rect x="52" y="106" width="54" height="6" rx="2" fill="#E4E4E7" />
          <rect x="52" y="120" width="48" height="6" rx="2" fill="#E4E4E7" />
          <rect x="52" y="138" width="60" height="12" rx="2" fill="#18181B" />
          <path d="M138 120 H178" stroke="#E5322D" strokeWidth="2" strokeLinecap="round" />
          <path d="M171 113 L179 120 L171 127" fill="none" stroke="#E5322D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="190" y="44" width="92" height="152" rx="7" fill="#18181B" />
          <rect x="206" y="64" width="22" height="7" rx="2" fill="#E5322D" />
          <rect x="234" y="64" width="34" height="7" rx="2" fill="#71717A" />
          <rect x="206" y="84" width="60" height="6" rx="2" fill="#E4E4E7" />
          <rect x="206" y="98" width="48" height="6" rx="2" fill="#A1A1AA" />
          <rect x="206" y="118" width="26" height="6" rx="2" fill="#E5322D" />
          <rect x="206" y="132" width="58" height="6" rx="2" fill="#E4E4E7" />
          <rect x="206" y="146" width="42" height="6" rx="2" fill="#A1A1AA" />
        </svg>
      );
    case 'bates':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F4F2" />
          <rect x="54" y="48" width="132" height="148" rx="6" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.2" />
          <rect x="74" y="38" width="144" height="156" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="94" y="28" width="154" height="166" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="112" y="50" width="96" height="9" rx="2" fill="#27272A" />
          <rect x="112" y="70" width="118" height="6" rx="2" fill="#E4E4E7" />
          <rect x="112" y="84" width="108" height="6" rx="2" fill="#E4E4E7" />
          <rect x="112" y="98" width="114" height="6" rx="2" fill="#E4E4E7" />
          <rect x="112" y="112" width="90" height="6" rx="2" fill="#E4E4E7" />
          <rect x="156" y="160" width="76" height="20" rx="3" fill="#FEE2E2" stroke="#E5322D" strokeWidth="1.2" />
          <rect x="166" y="167" width="56" height="6" rx="2" fill="#E5322D" />
        </svg>
      );
    case 'mix':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F6F4EF" />
          <rect x="38" y="46" width="66" height="84" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="48" y="58" width="46" height="34" rx="3" fill="#FEF3C7" />
          <circle cx="62" cy="70" r="5" fill="#D97706" />
          <path d="M51 89 L64 78 L75 86 L83 80 L91 89 Z" fill="#B45309" opacity="0.6" />
          <rect x="48" y="102" width="38" height="6" rx="2" fill="#E4E4E7" />
          <rect x="38" y="140" width="66" height="58" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="48" y="154" width="24" height="9" rx="2" fill="#FEE2E2" />
          <rect x="48" y="170" width="46" height="6" rx="2" fill="#E4E4E7" />
          <path d="M118 118 H158" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
          <path d="M151 111 L159 118 L151 125" fill="none" stroke="#18181B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="174" y="42" width="108" height="156" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="190" y="60" width="34" height="10" rx="2" fill="#E5322D" />
          <rect x="190" y="80" width="76" height="44" rx="4" fill="#FEF3C7" />
          <rect x="190" y="136" width="76" height="7" rx="2" fill="#E4E4E7" />
          <rect x="190" y="150" width="62" height="7" rx="2" fill="#E4E4E7" />
          <rect x="190" y="164" width="70" height="7" rx="2" fill="#E4E4E7" />
        </svg>
      );
    case 'watermark':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F5F4" />
          <rect x="78" y="34" width="164" height="172" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="98" y="54" width="82" height="8" rx="2" fill="#27272A" />
          <rect x="98" y="72" width="124" height="6" rx="2" fill="#E4E4E7" />
          <rect x="98" y="86" width="112" height="6" rx="2" fill="#E4E4E7" />
          <rect x="98" y="148" width="120" height="6" rx="2" fill="#E4E4E7" />
          <rect x="98" y="162" width="94" height="6" rx="2" fill="#E4E4E7" />
          <g transform="rotate(-24 160 120)">
            <rect x="96" y="106" width="128" height="28" rx="4" fill="#FEE2E2" opacity="0.85" stroke="#E5322D" strokeWidth="1.2" />
            <rect x="114" y="117" width="92" height="6" rx="2" fill="#E5322D" />
          </g>
          <rect x="148" y="182" width="24" height="8" rx="2" fill="#18181B" />
        </svg>
      );
    case 'legal':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F5F6" />
          <rect x="64" y="34" width="192" height="172" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="86" y="54" width="96" height="9" rx="2" fill="#18181B" />
          <rect x="86" y="78" width="16" height="16" rx="3" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.2" />
          <path d="M90 86 L93 89 L99 82" fill="none" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="112" y="82" width="120" height="7" rx="2" fill="#27272A" />
          <rect x="86" y="108" width="16" height="16" rx="3" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.2" />
          <path d="M90 116 L93 119 L99 112" fill="none" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="112" y="112" width="108" height="7" rx="2" fill="#A1A1AA" />
          <rect x="86" y="138" width="16" height="16" rx="3" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.2" />
          <path d="M90 146 L93 149 L99 142" fill="none" stroke="#16A34A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="112" y="142" width="124" height="7" rx="2" fill="#A1A1AA" />
          <rect x="86" y="168" width="68" height="16" rx="3" fill="#FEE2E2" />
          <circle cx="236" cy="176" r="8" fill="#E5322D" />
        </svg>
      );
    case 'rotate':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F4F1" />
          <rect x="48" y="72" width="108" height="76" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" strokeDasharray="4 3" />
          <rect x="64" y="92" width="10" height="40" rx="2" fill="#D4D4D8" />
          <rect x="82" y="92" width="8" height="32" rx="2" fill="#E4E4E7" />
          <path d="M168 96 A34 34 0 0 1 198 76" fill="none" stroke="#E5322D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M192 70 L201 76 L193 83" fill="none" stroke="#E5322D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="178" y="42" width="96" height="148" rx="7" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="194" y="60" width="64" height="8" rx="2" fill="#18181B" />
          <rect x="194" y="78" width="54" height="6" rx="2" fill="#E4E4E7" />
          <rect x="194" y="92" width="64" height="6" rx="2" fill="#E4E4E7" />
          <rect x="194" y="112" width="64" height="50" rx="4" fill="#FEE2E2" opacity="0.65" />
        </svg>
      );
    case 'split':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F4F5F7" />
          <rect x="40" y="48" width="84" height="144" rx="7" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="54" y="66" width="56" height="8" rx="2" fill="#18181B" />
          <rect x="54" y="84" width="46" height="6" rx="2" fill="#E4E4E7" />
          <rect x="54" y="98" width="52" height="6" rx="2" fill="#E4E4E7" />
          <line x1="150" y1="36" x2="150" y2="204" stroke="#E5322D" strokeWidth="1.6" strokeDasharray="5 4" />
          <circle cx="150" cy="120" r="10" fill="#E5322D" />
          <rect x="180" y="40" width="96" height="72" rx="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="194" y="56" width="48" height="7" rx="2" fill="#27272A" />
          <rect x="194" y="72" width="64" height="6" rx="2" fill="#E4E4E7" />
          <rect x="180" y="128" width="96" height="72" rx="6" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="194" y="144" width="40" height="7" rx="2" fill="#A1A1AA" />
          <rect x="194" y="160" width="60" height="6" rx="2" fill="#E4E4E7" />
        </svg>
      );
    case 'scale':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F5F3" />
          <rect x="44" y="40" width="232" height="160" rx="8" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="68" y="64" width="42" height="112" rx="4" fill="#FEE2E2" stroke="#E5322D" strokeWidth="1.2" />
          <rect x="130" y="96" width="42" height="80" rx="4" fill="#18181B" />
          <rect x="192" y="128" width="42" height="48" rx="4" fill="#16A34A" />
          <line x1="58" y1="176" x2="262" y2="176" stroke="#D4D4D8" strokeWidth="1.5" />
        </svg>
      );
    case 'form':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F3FF" />
          <rect x="62" y="34" width="196" height="172" rx="8" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="86" y="56" width="148" height="26" rx="4" fill="#F5F3FF" stroke="#6D28D9" strokeWidth="1.2" />
          <rect x="96" y="66" width="84" height="6" rx="2" fill="#6D28D9" opacity="0.55" />
          <rect x="86" y="98" width="148" height="26" rx="4" fill="#FAFAFA" stroke="#D4D4D8" strokeWidth="1.2" />
          <rect x="86" y="142" width="22" height="22" rx="4" fill="#6D28D9" />
          <path d="M92 153 L96 157 L103 149" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="120" y="149" width="108" height="8" rx="2" fill="#27272A" />
        </svg>
      );
    case 'scan':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#FFFBEB" />
          <rect x="74" y="34" width="172" height="172" rx="8" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <rect x="96" y="58" width="108" height="9" rx="2" fill="#27272A" />
          <rect x="96" y="78" width="128" height="6" rx="2" fill="#D4D4D8" />
          <rect x="96" y="92" width="112" height="6" rx="2" fill="#D4D4D8" />
          <rect x="96" y="144" width="120" height="6" rx="2" fill="#E4E4E7" />
          <rect x="96" y="158" width="90" height="6" rx="2" fill="#E4E4E7" />
          <line x1="56" y1="120" x2="264" y2="120" stroke="#E5322D" strokeWidth="3" strokeLinecap="round" />
          <rect x="74" y="106" width="172" height="14" fill="#E5322D" opacity="0.12" />
        </svg>
      );
    case 'html':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F0F9FF" />
          <rect x="44" y="48" width="108" height="144" rx="8" fill="#18181B" />
          <text x="98" y="128" textAnchor="middle" fill="#38BDF8" fontSize="26" fontWeight="800" fontFamily="JetBrains Mono, monospace">
            &lt;/&gt;
          </text>
          <path d="M162 120 H188" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M181 113 L189 120 L181 127" fill="none" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="198" y="44" width="84" height="152" rx="7" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.5" />
          <rect x="212" y="64" width="56" height="8" rx="2" fill="#18181B" />
          <rect x="212" y="84" width="56" height="6" rx="2" fill="#CBD5E1" />
          <rect x="212" y="98" width="44" height="6" rx="2" fill="#CBD5E1" />
        </svg>
      );
    case 'repair':
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#ECFDF5" />
          <rect x="76" y="36" width="168" height="168" rx="8" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="98" y="60" width="96" height="9" rx="2" fill="#27272A" />
          <rect x="98" y="80" width="124" height="6" rx="2" fill="#E4E4E7" />
          <rect x="98" y="94" width="110" height="6" rx="2" fill="#E4E4E7" />
          <circle cx="212" cy="162" r="28" fill="#16A34A" />
          <path d="M200 162 L208 170 L225 153" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="240" fill="#F5F5F4" />
          <rect x="86" y="42" width="148" height="156" rx="8" fill="#FFFFFF" stroke="#D4D4D8" strokeWidth="1.5" />
          <rect x="106" y="64" width="108" height="10" rx="2" fill="#18181B" />
          <rect x="106" y="84" width="88" height="7" rx="2" fill="#D4D4D8" />
          <rect x="106" y="98" width="96" height="7" rx="2" fill="#D4D4D8" />
          <rect x="106" y="120" width="108" height="44" rx="4" fill="#FEE2E2" />
          <circle cx="204" cy="142" r="10" fill="#E5322D" />
        </svg>
      );
  }
};

const ArticleVisual: React.FC<{ article: BlogArticle; className?: string }> = ({
  article,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (article.coverImage && !imgFailed) {
    return (
      <img
        src={article.coverImage}
        alt={article.coverAlt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return <ArticleSvgArtwork motif={article.svgMotif} />;
};

export const BlogHub: React.FC<BlogHubProps> = ({
  activeClusterId,
  activeArticleSlug,
  onNavigateBlog,
  onSelectTool,
}) => {
  const locale = useLocale();
  const blogCopy = getBlogCopy(locale);
  const toolTexts = TOOL_TRANSLATIONS[locale];
  const wfCopy = getWorkflowCopy(locale);

  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const getToolLabel = (toolId: ToolId | 'workflows') =>
    toolId === 'workflows' ? wfCopy.navLabel : toolTexts[toolId].label;

  const activeArticle = activeArticleSlug ? getBlogArticleBySlug(activeArticleSlug) : undefined;
  const activeCluster = activeClusterId ? getBlogCluster(activeClusterId) : null;

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BLOG_ARTICLES.filter((article) => {
      if (activeClusterId && article.clusterId !== activeClusterId) return false;
      if (!q) return true;
      const cluster = getBlogCluster(article.clusterId);
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        cluster.label.toLowerCase().includes(q) ||
        article.relatedTools.some((t) => getToolLabel(t).toLowerCase().includes(q))
      );
    }).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }, [activeClusterId, searchQuery]);

  if (activeArticle) {
    const cluster = getBlogCluster(activeArticle.clusterId);
    const sameClusterArticles = BLOG_ARTICLES.filter(
      (a) => a.clusterId === activeArticle.clusterId && a.slug !== activeArticle.slug
    );
    const otherArticles = BLOG_ARTICLES.filter((a) => a.slug !== activeArticle.slug).slice(0, 3);
    const relatedList = sameClusterArticles.length > 0 ? sameClusterArticles : otherArticles;

    return (
      <article className="bg-[#F7F7F5] py-8 sm:py-12">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          {/* Breadcrumb Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-200">
            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
              <button
                type="button"
                onClick={() => onNavigateBlog({ clusterId: null, slug: null })}
                className="inline-flex items-center gap-1.5 font-semibold text-neutral-800 hover:text-[#E5322D] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                <span>{blogCopy.backToBlog}</span>
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onNavigateBlog({ clusterId: cluster.id, slug: null })}
                className="font-medium text-neutral-600 hover:text-neutral-900 hover:underline underline-offset-4 cursor-pointer"
              >
                {cluster.label}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSelectTool(null)}
              className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
            >
              {blogCopy.backToHome}
            </button>
          </div>

          {/* Article Header */}
          <header className="mt-8 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
              <span className="text-[#E5322D] font-semibold">{cluster.label}</span>
              {activeArticle.isPillar && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-neutral-800 font-semibold">{blogCopy.pillarBadge}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <time dateTime={activeArticle.publishedAt}>{activeArticle.publishedLabel}</time>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {activeArticle.readTimeMinutes} {blogCopy.minRead}
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 leading-[1.15] text-balance">
              {activeArticle.title}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
              {activeArticle.excerpt}
            </p>
          </header>

          {/* Editorial Cover Frame */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-neutral-200 bg-white aspect-[16/9] max-h-[440px] w-full">
            <ArticleVisual article={activeArticle} />
          </div>

          {/* 2-Column Reading Grid */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Main Prose Column */}
            <div className="lg:col-span-8 space-y-10">
              {/* Key Takeaways (Clean Hairline Surface — No Thick Left Stripes) */}
              <section className="rounded-xl border border-neutral-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-neutral-900">
                  {blogCopy.keyTakeawaysHeading}
                </h2>
                <ul className="mt-3 space-y-2.5 text-sm text-neutral-700 leading-relaxed">
                  {activeArticle.keyTakeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Sections */}
              {activeArticle.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-8 space-y-4">
                  <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 text-balance">
                    {section.heading}
                  </h2>

                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-[15px] sm:text-base text-neutral-700 leading-[1.7]">
                      {p}
                    </p>
                  ))}

                  {section.bullets && (
                    <ul className="space-y-2 pt-1 text-[15px] text-neutral-700 leading-relaxed">
                      {section.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#E5322D] shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.comparisonRows && (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 bg-white">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-neutral-200 bg-[#FAFAFA] text-xs font-semibold text-neutral-600">
                            <th className="px-4 py-3">{blogCopy.comparisonFeatureCol}</th>
                            <th className="px-4 py-3 text-neutral-900">
                              {blogCopy.comparisonLocalCol}
                            </th>
                            <th className="px-4 py-3">{blogCopy.comparisonCloudCol}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {section.comparisonRows.map((row) => (
                            <tr key={row.label}>
                              <td className="px-4 py-3 font-medium text-neutral-900">
                                {row.label}
                              </td>
                              <td className="px-4 py-3 text-neutral-800 font-medium tabular-nums">
                                {row.localValue}
                              </td>
                              <td className="px-4 py-3 text-neutral-500 tabular-nums">
                                {row.cloudValue}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.toolCta && (
                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-neutral-900">
                          {getToolLabel(section.toolCta.toolId)}
                        </p>
                        <p className="text-xs sm:text-sm text-neutral-600">
                          {section.toolCta.note}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectTool(section.toolCta!.toolId)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E5322D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C92520] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{section.toolCta.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </button>
                    </div>
                  )}
                </section>
              ))}

              {/* Step-by-Step HowTo Section */}
              <section className="rounded-xl border border-neutral-200 bg-white p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-neutral-900">
                  {blogCopy.howToHeading}
                </h2>
                <ol className="divide-y divide-neutral-100">
                  {activeArticle.howToSteps.map((step, index) => (
                    <li key={step.name} className="py-3.5 first:pt-1 last:pb-0 flex items-start gap-4">
                      <span className="font-mono text-xs font-semibold text-[#E5322D] tabular-nums pt-0.5 shrink-0">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      <div>
                        <p className="text-sm font-bold text-neutral-900">{step.name}</p>
                        <p className="mt-1 text-sm text-neutral-600 leading-relaxed">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Article FAQ Accordion */}
              {activeArticle.faqs.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-neutral-900">
                    {blogCopy.faqHeading}
                  </h2>
                  <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white px-5">
                    {activeArticle.faqs.map((faq, idx) => {
                      const isOpen = openFaq === idx;
                      return (
                        <div key={faq.q} className="py-4">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                            className="flex w-full items-center justify-between gap-4 text-start cursor-pointer"
                          >
                            <span className="text-sm sm:text-base font-semibold text-neutral-900">
                              {faq.q}
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform duration-150 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <p className="mt-2.5 text-sm text-neutral-600 leading-relaxed pr-6">
                              {faq.a}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* Sticky Semantic Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
              {/* Table of Contents */}
              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <h3 className="font-display text-sm font-bold text-neutral-900">
                  {blogCopy.tableOfContents}
                </h3>
                <nav aria-label={blogCopy.tableOfContents} className="mt-3 space-y-2">
                  {activeArticle.sections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="block text-xs sm:text-sm text-neutral-600 hover:text-[#E5322D] leading-snug transition-colors"
                    >
                      {sec.heading}
                    </a>
                  ))}
                </nav>
              </div>

              {/* Direct Local Tools Launcher */}
              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <h3 className="font-display text-sm font-bold text-neutral-900">
                  {blogCopy.relatedToolsHeading}
                </h3>
                <div className="mt-3 space-y-2">
                  {activeArticle.relatedTools.map((toolId) => (
                    <button
                      key={toolId}
                      type="button"
                      onClick={() => onSelectTool(toolId)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-[#FAFAFA] px-3.5 py-2.5 text-start text-xs font-semibold text-neutral-900 hover:border-neutral-300 hover:bg-white transition-colors cursor-pointer"
                    >
                      <span className="truncate">{getToolLabel(toolId)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#E5322D] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Related Articles in Topic Cluster */}
              <div className="rounded-xl border border-neutral-200 bg-white p-5">
                <h3 className="font-display text-sm font-bold text-neutral-900">
                  {blogCopy.relatedArticlesHeading}
                </h3>
                <div className="mt-3 divide-y divide-neutral-100">
                  {relatedList.map((rel) => (
                    <button
                      key={rel.slug}
                      type="button"
                      onClick={() => onNavigateBlog({ slug: rel.slug })}
                      className="block w-full py-3 first:pt-1 last:pb-0 text-start group cursor-pointer"
                    >
                      <p className="text-xs text-neutral-500 tabular-nums">
                        {rel.publishedLabel} · {rel.readTimeMinutes} {blogCopy.minRead}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-neutral-900 group-hover:text-[#E5322D] leading-snug transition-colors">
                        {rel.title}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>
    );
  }

  // Hub / Topic Cluster View
  const featuredPillar = filteredArticles.find((a) => a.isPillar) ?? filteredArticles[0];
  const gridArticles = featuredPillar
    ? filteredArticles.filter((a) => a.slug !== featuredPillar.slug)
    : [];

  return (
    <div className="bg-[#F7F7F5]">
      {/* Hub Header + Filter Tabs */}
      <section className="border-b border-neutral-200 bg-white pt-10 pb-10 sm:pt-12 sm:pb-12">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#E5322D]">{blogCopy.hubKicker}</p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 leading-[1.12] text-balance">
              {activeCluster ? activeCluster.label : blogCopy.hubTitle}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-neutral-600 leading-relaxed max-w-2xl">
              {activeCluster ? activeCluster.description : blogCopy.hubSubtitle}
            </p>
          </div>

          {/* Cluster Filter Bar + Search */}
          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter guides by topic cluster"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                role="tab"
                type="button"
                aria-selected={activeClusterId === null}
                onClick={() => onNavigateBlog({ clusterId: null, slug: null })}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  activeClusterId === null
                    ? 'bg-neutral-900 text-white'
                    : 'border border-neutral-200 bg-[#FAFAFA] text-neutral-700 hover:border-neutral-300 hover:text-neutral-900'
                }`}
              >
                {blogCopy.allTopicsLabel} · {BLOG_ARTICLES.length}
              </button>
              {BLOG_CLUSTERS.map((cluster) => {
                const active = activeClusterId === cluster.id;
                const clusterCount = BLOG_ARTICLES.filter((a) => a.clusterId === cluster.id).length;
                return (
                  <button
                    key={cluster.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => onNavigateBlog({ clusterId: cluster.id, slug: null })}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-neutral-900 text-white'
                        : 'border border-neutral-200 bg-[#FAFAFA] text-neutral-700 hover:border-neutral-300 hover:text-neutral-900'
                    }`}
                  >
                    {cluster.label} · {clusterCount}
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
                placeholder={blogCopy.searchPlaceholder}
                aria-label={blogCopy.searchPlaceholder}
                className="w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-8 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  aria-label="Clear guide search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Hub Articles */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        {filteredArticles.length === 0 ? (
          <div className="rounded-xl border border-neutral-200 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-neutral-900">
              {blogCopy.noMatches} &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onNavigateBlog({ clusterId: null, slug: null });
              }}
              className="mt-3 text-xs font-semibold text-[#E5322D] hover:underline cursor-pointer"
            >
              {blogCopy.resetFilters}
            </button>
          </div>
        ) : (
          <>
            {/* Featured Pillar Spotlight (2-Column Equal-Height Split) */}
            {featuredPillar && (
              <div className="group grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-2xl border border-neutral-200 bg-white items-stretch">
                <button
                  type="button"
                  onClick={() => onNavigateBlog({ slug: featuredPillar.slug })}
                  className="lg:col-span-6 relative min-h-[240px] lg:min-h-[340px] overflow-hidden bg-neutral-100 cursor-pointer text-start"
                >
                  <ArticleVisual
                    article={featuredPillar}
                    className="lg:h-full transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                </button>
                <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                      <span className="font-semibold text-[#E5322D]">
                        {getBlogCluster(featuredPillar.clusterId).label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-neutral-800">
                        {blogCopy.pillarBadge}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={featuredPillar.publishedAt}>
                        {featuredPillar.publishedLabel}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {featuredPillar.readTimeMinutes} {blogCopy.minRead}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 leading-tight text-balance">
                      <button
                        type="button"
                        onClick={() => onNavigateBlog({ slug: featuredPillar.slug })}
                        className="text-start hover:text-[#E5322D] transition-colors cursor-pointer"
                      >
                        {featuredPillar.title}
                      </button>
                    </h2>

                    <p className="mt-3 text-sm sm:text-base text-neutral-600 leading-relaxed">
                      {featuredPillar.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigateBlog({ slug: featuredPillar.slug })}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E5322D] hover:underline underline-offset-4 cursor-pointer"
                    >
                      <span>{blogCopy.readArticle}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectTool(featuredPillar.relatedTools[0])}
                      className="rounded-lg border border-neutral-200 bg-[#FAFAFA] px-3.5 py-2 text-xs font-semibold text-neutral-900 hover:border-neutral-300 hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {blogCopy.openToolLabel}: {getToolLabel(featuredPillar.relatedTools[0])}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Semantic Guide Grid */}
            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridArticles.map((article) => {
                  const cluster = getBlogCluster(article.clusterId);
                  return (
                    <article
                      key={article.slug}
                      className="group flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigateBlog({ slug: article.slug })}
                        className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 cursor-pointer text-start"
                      >
                        <ArticleVisual
                          article={article}
                          className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                        />
                      </button>

                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                            <button
                              type="button"
                              onClick={() =>
                                onNavigateBlog({ clusterId: cluster.id, slug: null })
                              }
                              className="font-semibold text-[#E5322D] hover:underline cursor-pointer"
                            >
                              {cluster.label}
                            </button>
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
                              onClick={() => onNavigateBlog({ slug: article.slug })}
                              className="text-start hover:text-[#E5322D] transition-colors cursor-pointer"
                            >
                              {article.title}
                            </button>
                          </h3>

                          <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                            {article.excerpt}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => onNavigateBlog({ slug: article.slug })}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5322D] hover:underline underline-offset-4 cursor-pointer"
                          >
                            <span>{blogCopy.readArticle}</span>
                            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectTool(article.relatedTools[0])}
                            className="text-xs font-medium text-neutral-600 hover:text-neutral-900 truncate cursor-pointer"
                          >
                            {getToolLabel(article.relatedTools[0])}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Semantic Topic Cluster Index Directory */}
        <section className="pt-6 border-t border-neutral-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BLOG_CLUSTERS.map((cluster, idx) => {
              const count = BLOG_ARTICLES.filter((a) => a.clusterId === cluster.id).length;
              return (
                <div
                  key={cluster.id}
                  className="rounded-xl border border-neutral-200 bg-white p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="font-mono text-xs text-neutral-400 tabular-nums">
                      0{idx + 1}. · {count} guides
                    </p>
                    <h3 className="mt-1.5 font-display text-base font-bold text-neutral-900">
                      {cluster.label}
                    </h3>
                    <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                      {cluster.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateBlog({ clusterId: cluster.id, slug: null })}
                      className="text-xs font-semibold text-[#E5322D] hover:underline cursor-pointer"
                    >
                      {cluster.label}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTool(cluster.primaryTool)}
                      className="text-xs font-medium text-neutral-600 hover:text-neutral-900 truncate cursor-pointer"
                    >
                      {getToolLabel(cluster.primaryTool)}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </section>
    </div>
  );
};
