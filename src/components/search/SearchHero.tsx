import { Building2, CheckCircle2, FileClock, Sparkles } from 'lucide-react';
import { COMPANIES, DATASET_METADATA } from '@/data';
import { INDIAN_STATES, type CompanyStatus } from '@/types';
import { SearchBar } from './SearchBar';

interface SearchHeroProps {
  query: string;
  onQueryChange: (value: string) => void;
  isSearching: boolean;
  activeCount: number;
  onQuickFilterStatus: (status: CompanyStatus) => void;
  onResetAll: () => void;
}

const SAMPLE_CIN = COMPANIES[0]?.registrationNumber ?? 'U63241UP2023PTC100000';

const QUICK_EXAMPLES = [
  { label: 'Kaveriya Tradng', tag: 'Typo test', value: 'Kaveriya Tradng' },
  { label: 'Everline Foods Pvt Ltd', tag: 'Previous name', value: 'Everline Foods Pvt Ltd' },
  { label: 'Manthan Logistics', tag: 'Similar entities', value: 'Manthan Logistics' },
  { label: SAMPLE_CIN, tag: 'CIN lookup', value: SAMPLE_CIN, mono: true },
];

export function SearchHero({
  query,
  onQueryChange,
  isSearching,
  activeCount,
  onQuickFilterStatus,
  onResetAll,
}: SearchHeroProps) {
  const scrollToRegistry = () => {
    const el = document.getElementById('registry');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
      {/* Subtle architectural background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-indigo-50/70 via-white/30 to-transparent"
      />

      <div className="relative mx-auto max-w-5xl px-4 pt-10 pb-10 sm:px-6 sm:pt-14 sm:pb-12 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/90 px-3 py-1 text-xs font-medium text-indigo-800 shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Built for CAs, Legal Counsel &amp; Compliance Teams</span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
            Verify any entity in milliseconds —{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-slate-900 bg-clip-text text-transparent">
              even with typos or old names.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Intelligent fuzzy company search across all {DATASET_METADATA.totalRecords} Indian
            corporate records in the provided dataset. Look up registered names, former names, and
            21-character CINs with instant state and status filtering.
          </p>
        </div>

        {/* Search Omnibox */}
        <div className="mx-auto mt-8 max-w-3xl">
          <SearchBar value={query} onChange={onQueryChange} isSearching={isSearching} />

          {/* Quick Try Examples */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">
              Try:
            </span>
            {QUICK_EXAMPLES.map((example) => (
              <button
                key={example.value}
                type="button"
                onClick={() => {
                  onQueryChange(example.value);
                  scrollToRegistry();
                }}
                className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 shadow-2xs transition-all hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <span className={example.mono ? 'font-mono text-[11px]' : 'font-medium'}>
                  {example.label}
                </span>
                <span className="hidden rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-700 sm:inline">
                  {example.tag}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive KPI Summary Strip */}
        <div className="mx-auto mt-9 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              onResetAll();
              scrollToRegistry();
            }}
            className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 text-left shadow-2xs transition-all hover:border-slate-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              Total Entities
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {DATASET_METADATA.totalRecords}
            </p>
            <p className="text-[11px] text-slate-400">{INDIAN_STATES.length} Indian states</p>
          </button>

          <button
            type="button"
            onClick={() => {
              onQuickFilterStatus('Active');
              scrollToRegistry();
            }}
            className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 text-left shadow-2xs transition-all hover:border-emerald-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Active Companies
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">{activeCount}</p>
            <p className="text-[11px] text-emerald-700">Click to filter</p>
          </button>

          <button
            type="button"
            onClick={() => {
              onQueryChange('Private Limited');
              scrollToRegistry();
            }}
            className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 text-left shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <FileClock className="h-3.5 w-3.5 text-indigo-500" />
              Rename Histories
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {DATASET_METADATA.recordsWithPreviousNames}
            </p>
            <p className="text-[11px] text-slate-400">Indexed old names</p>
          </button>

          <button
            type="button"
            onClick={() => {
              onQueryChange('Kaveriya');
              scrollToRegistry();
            }}
            className="rounded-xl border border-slate-200/80 bg-white/95 p-3.5 text-left shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Unique Names
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">
              {DATASET_METADATA.uniqueNamesCount}
            </p>
            <p className="text-[11px] text-slate-400">Across {DATASET_METADATA.totalRecords} CINs</p>
          </button>
        </div>
      </div>
    </section>
  );
}
