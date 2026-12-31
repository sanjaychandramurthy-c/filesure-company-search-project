import { Download, LayoutGrid, List, X } from 'lucide-react';
import type { CompanyStatus, IndianState, SortOption } from '@/types';

export type ViewMode = 'table' | 'cards';

interface ResultsHeaderProps {
  resultCount: number;
  totalRecords: number;
  debouncedQuery: string;
  selectedStates: IndianState[];
  selectedStatuses: CompanyStatus[];
  sortBy: SortOption;
  viewMode: ViewMode;
  isFiltered: boolean;
  onSortChange: (sort: SortOption) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onRemoveQuery: () => void;
  onRemoveState: (state: IndianState) => void;
  onRemoveStatus: (status: CompanyStatus) => void;
  onClearFilters: () => void;
  onResetAll: () => void;
  onExportFilteredCsv: () => void;
  onExportAllCsv: () => void;
}

export function ResultsHeader({
  resultCount,
  totalRecords,
  debouncedQuery,
  selectedStates,
  selectedStatuses,
  sortBy,
  viewMode,
  isFiltered,
  onSortChange,
  onViewModeChange,
  onRemoveQuery,
  onRemoveState,
  onRemoveStatus,
  onClearFilters,
  onResetAll,
  onExportFilteredCsv,
  onExportAllCsv,
}: ResultsHeaderProps) {
  const hasQuery = debouncedQuery.trim().length > 0;
  const hasFacetFilters = selectedStates.length > 0 || selectedStatuses.length > 0;
  const hasChips = hasQuery || hasFacetFilters;

  return (
    <div className="space-y-3">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-slate-900" aria-live="polite">
            <span className="tabular-nums">{resultCount}</span>{' '}
            {resultCount === 1 ? 'company' : 'companies'} found
            {hasChips && (
              <span className="font-normal text-slate-500"> of {totalRecords} total</span>
            )}
          </p>
          {hasQuery && (
            <p className="mt-0.5 text-xs text-slate-500">
              Fuzzy &amp; exact search active across registered names, previous names, and CINs
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sort Select */}
          <label className="sr-only" htmlFor="sort-companies">
            Sort results
          </label>
          <select
            id="sort-companies"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-2xs focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          >
            <option value="relevance">{hasQuery ? 'Sort: Best Match' : 'Sort: Name (A–Z)'}</option>
            <option value="name-asc">Name (A–Z)</option>
            <option value="name-desc">Name (Z–A)</option>
            <option value="date-desc">Newest Incorporated</option>
            <option value="date-asc">Oldest Incorporated</option>
            <option value="capital-desc">Highest Paid-up Capital</option>
            <option value="cin-asc">CIN (Ascending)</option>
          </select>

          {/* View Mode Toggle (laptop/desktop >= lg) */}
          <div
            className="hidden items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs lg:inline-flex"
            role="group"
            aria-label="Result view layout"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              aria-pressed={viewMode === 'table'}
              title="Table view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('cards')}
              aria-pressed={viewMode === 'cards'}
              title="Card view"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                viewMode === 'cards'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

          {/* CSV Export Controls */}
          {isFiltered ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onExportFilteredCsv}
                disabled={resultCount === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Download className="h-3.5 w-3.5 text-indigo-300" />
                Export Filtered ({resultCount})
              </button>
              <button
                type="button"
                onClick={onExportAllCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-indigo-600" />
                All ({totalRecords})
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onExportAllCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-indigo-600" />
              Download All CSV ({totalRecords})
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasChips && (
        <div className="flex flex-wrap items-center gap-1.5">
          {hasQuery && (
            <button
              type="button"
              onClick={onRemoveQuery}
              title={`Remove search filter: ${debouncedQuery}`}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800 hover:bg-indigo-100"
            >
              <span className="truncate max-w-[200px] sm:max-w-[280px]">
                Search: &ldquo;{debouncedQuery}&rdquo;
              </span>
              <X className="h-3 w-3 shrink-0" />
            </button>
          )}
          {selectedStatuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onRemoveStatus(status)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <span>Status: {status}</span>
              <X className="h-3 w-3 text-slate-400" />
            </button>
          ))}
          {selectedStates.map((state) => (
            <button
              key={state}
              type="button"
              onClick={() => onRemoveState(state)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <span>State: {state}</span>
              <X className="h-3 w-3 text-slate-400" />
            </button>
          ))}
          {hasFacetFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="ml-1 text-xs font-semibold text-indigo-600 underline-offset-2 hover:text-indigo-800 hover:underline"
            >
              Clear filters
            </button>
          )}
          <button
            type="button"
            onClick={onResetAll}
            className="ml-1 text-xs font-medium text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline"
          >
            {hasQuery && hasFacetFilters ? 'Reset all' : 'Clear all'}
          </button>
        </div>
      )}
    </div>
  );
}
