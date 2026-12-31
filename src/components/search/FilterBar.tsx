import { useMemo, useState } from 'react';
import { Check, Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  COMPANY_STATUSES,
  INDIAN_STATES,
  type CompanyStatus,
  type IndianState,
} from '@/types';

interface FilterBarProps {
  selectedStates: IndianState[];
  selectedStatuses: CompanyStatus[];
  stateCounts: Record<IndianState, number>;
  statusCounts: Record<CompanyStatus, number>;
  onToggleState: (state: IndianState) => void;
  onToggleStatus: (status: CompanyStatus) => void;
  onClearStates: () => void;
  onClearStatuses: () => void;
  onClearFilters: () => void;
  onResetAll: () => void;
  hasAnyFilter: boolean;
}

const STATUS_DOT: Record<CompanyStatus, string> = {
  Active: 'bg-emerald-500',
  'Strike Off': 'bg-rose-500',
  'Under Liquidation': 'bg-orange-500',
  Amalgamated: 'bg-indigo-500',
};

export function FilterBar({
  selectedStates,
  selectedStatuses,
  stateCounts,
  statusCounts,
  onToggleState,
  onToggleStatus,
  onClearStates,
  onClearStatuses,
  onClearFilters,
  onResetAll,
  hasAnyFilter,
}: FilterBarProps) {
  const [stateSearch, setStateSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleStates = useMemo(() => {
    const q = stateSearch.trim().toLowerCase();
    return [...INDIAN_STATES]
      .filter((s) => !q || s.toLowerCase().includes(q))
      .sort((a, b) => stateCounts[b] - stateCounts[a] || a.localeCompare(b));
  }, [stateSearch, stateCounts]);

  const activeFilterCount = selectedStates.length + selectedStatuses.length;

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Status Section */}
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
            Company Status
          </h3>
          {selectedStatuses.length > 0 && (
            <button
              type="button"
              onClick={onClearStatuses}
              className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800"
            >
              Clear ({selectedStatuses.length})
            </button>
          )}
        </div>

        <ul className="mt-3 space-y-1">
          {COMPANY_STATUSES.map((status) => {
            const checked = selectedStatuses.includes(status);
            const count = statusCounts[status];
            return (
              <li key={status}>
                <button
                  type="button"
                  onClick={() => onToggleStatus(status)}
                  aria-pressed={checked}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    checked
                      ? 'bg-indigo-50 font-semibold text-indigo-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span className={`h-2 w-2 rounded-full ${STATUS_DOT[status]}`} aria-hidden="true" />
                    <span className="truncate">{status}</span>
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      checked ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <hr className="border-slate-100" />

      {/* State Section */}
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
            State / Jurisdiction
          </h3>
          {selectedStates.length > 0 && (
            <button
              type="button"
              onClick={onClearStates}
              className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800"
            >
              Clear ({selectedStates.length})
            </button>
          )}
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={stateSearch}
            onChange={(e) => setStateSearch(e.target.value)}
            placeholder="Filter states…"
            aria-label="Filter Indian states list"
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pr-7 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {stateSearch && (
            <button
              type="button"
              onClick={() => setStateSearch('')}
              aria-label="Clear state filter input"
              className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <ul className="scrollbar-thin mt-2.5 max-h-64 space-y-0.5 overflow-y-auto pr-1">
          {visibleStates.map((state) => {
            const checked = selectedStates.includes(state);
            const count = stateCounts[state];
            return (
              <li key={state}>
                <button
                  type="button"
                  onClick={() => onToggleState(state)}
                  aria-pressed={checked}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    checked
                      ? 'bg-indigo-50 font-semibold text-indigo-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span className="truncate">{state}</span>
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      checked ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
          {visibleStates.length === 0 && (
            <li className="py-3 text-center text-xs text-slate-400">No matching states</li>
          )}
        </ul>
      </div>

      {(activeFilterCount > 0 || hasAnyFilter) && (
        <div className="space-y-2">
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-100"
            >
              <X className="h-3.5 w-3.5" />
              Clear all filters ({activeFilterCount})
            </button>
          )}
          {hasAnyFilter && (
            <button
              type="button"
              onClick={onResetAll}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset search &amp; filters
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile Filter Trigger */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
        >
          <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
          Filters
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Company filters"
        className="hidden lg:sticky lg:top-22 lg:block lg:self-start"
      >
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Refine Results</h2>
            </div>
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 tabular-nums">
                {activeFilterCount} active
              </span>
            )}
          </div>
          {filterPanelContent}
        </div>
      </aside>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter companies"
        >
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="animate-drawer-in relative flex h-full w-full max-w-xs flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="scrollbar-thin flex-1 overflow-y-auto px-5 py-5">
              {filterPanelContent}
            </div>
            <div className="border-t border-slate-200 bg-slate-50 p-4">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
