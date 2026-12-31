import {
  FileSpreadsheet,
  Filter,
  Fingerprint,
  History,
  Layers,
  SearchCheck,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const CAPABILITIES = [
  {
    icon: SearchCheck,
    title: 'Typo-Tolerant Fuzzy Search',
    description:
      'Handles dropped letters, transpositions, and phonetic spelling variants such as “Kaveri” vs. “Cauvery” without sacrificing precision.',
  },
  {
    icon: History,
    title: 'Previous Name Attribution',
    description:
      'Every historical rename is indexed alongside the current legal name and clearly flagged in results so due diligence teams never miss rebranded entities.',
  },
  {
    icon: Fingerprint,
    title: 'Exact & Prefix CIN Boosting',
    description:
      '21-character Indian CIN numbers receive priority exact/prefix ranking ahead of fuzzy matches, ensuring immediate verification.',
  },
  {
    icon: Filter,
    title: 'Multi-Facet State & Status Filters',
    description:
      'Combine 10 Indian jurisdictions and 4 corporate compliance statuses with live facet counts and shareable URL parameters.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Excel-Ready CSV Export',
    description:
      'Download filtered results or single entities as RFC 4180 CSV files with UTF-8 BOM encoding and formula-injection sanitization.',
  },
  {
    icon: Zap,
    title: 'Zero-Latency Client Engine',
    description:
      'All 600 records are indexed locally in memory using Fuse.js — zero server cold starts, instant keystroke feedback, and offline-friendly operation.',
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Normalization & Tokenization',
    detail: 'Case-insensitive, whitespace-normalized tokens preserve exact character offsets for highlighting.',
  },
  {
    step: '02',
    title: 'Exact & Prefix Priority Tier',
    detail: 'Exact CIN, exact name, exact former name, and CIN prefixes always outrank approximate matches.',
  },
  {
    step: '03',
    title: 'Damerau-Levenshtein Fuzzy Core',
    detail: 'Tolerates insertions, deletions, substitutions, and adjacent transpositions while rejecting unrelated noise.',
  },
  {
    step: '04',
    title: 'Transparent Match Attribution',
    detail: 'Every result carries inline highlight spans, a match-type badge, and a clear explanation.',
  },
];

export function InfoSections() {
  return (
    <>
      <section id="capabilities" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
            Purpose-Built for Due Diligence
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Everything needed for fast entity screening
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Designed around the workflows of chartered accountants, corporate lawyers, and
            business owners verifying counterparties before onboarding or filing.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="methodology" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 px-6 py-10 text-white shadow-xl shadow-slate-900/10 sm:px-10 sm:py-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium text-indigo-300">
                <Layers className="h-3.5 w-3.5" />
                Search Engine Architecture
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Hybrid ranking balances recall and precision
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Pure fuzzy search often buries exact registration numbers under noisy name
                matches. Filesure pairs tiered exact/prefix boosting with Damerau-Levenshtein
                transposition-aware scoring and Fuse.js suggestions.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              100% Client-Side · Privacy First
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
              >
                <span className="font-mono text-xs font-semibold text-indigo-400">
                  {item.step}
                </span>
                <h3 className="mt-2 text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
