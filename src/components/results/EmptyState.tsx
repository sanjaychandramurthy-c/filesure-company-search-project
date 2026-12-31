import { RotateCcw, SearchX, Sparkles } from 'lucide-react';
import type { Company } from '@/types';

interface EmptyStateProps {
  query: string;
  hasFilters: boolean;
  suggestions: readonly Company[];
  onApplySuggestion: (name: string) => void;
  onClearFilters?: () => void;
  onResetAll: () => void;
}

export function EmptyState({
  query,
  hasFilters,
  suggestions,
  onApplySuggestion,
  onClearFilters,
  onResetAll,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <SearchX className="h-6 w-6" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-slate-900">No matching companies found</h3>
      <p className="mx-auto mt-1.5 max-w-md break-words text-xs leading-relaxed text-slate-500 sm:text-sm">
        {query.trim()
          ? `No entities matched “${
              query.trim().length > 80 ? `${query.trim().slice(0, 80)}…` : query.trim()
            }”${hasFilters ? ' with the currently selected filters' : ''}. Try broadening your spelling, removing state/status filters, or searching a former company name.`
          : 'No companies match your currently selected state and status filters.'}
      </p>

      {suggestions.length > 0 && (
        <div className="mx-auto mt-5 max-w-lg rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-800">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Did you mean?
          </div>
          <div className="mt-2.5 flex flex-wrap justify-center gap-2">
            {suggestions.map((company) => (
              <button
                key={company.id}
                type="button"
                onClick={() => onApplySuggestion(company.registeredName)}
                className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-medium text-indigo-900 transition-colors hover:bg-indigo-100"
              >
                {company.registeredName}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {query.trim() && hasFilters && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100"
          >
            Clear filters (keep search)
          </button>
        )}
        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset search &amp; filters
        </button>
      </div>
    </div>
  );
}
