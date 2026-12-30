import { useCallback, useState } from 'react';
import { COMPANIES, getStatusCounts } from '@/data';
import { useCompanySearch } from '@/hooks';
import { downloadCompaniesCsv } from '@/lib';
import type { Company, CompanyStatus } from '@/types';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SearchHero } from '@/components/search/SearchHero';
import { FilterBar } from '@/components/search/FilterBar';
import { ResultsHeader, type ViewMode } from '@/components/results/ResultsHeader';
import { CompanyTable } from '@/components/results/CompanyTable';
import { CompanyCards } from '@/components/results/CompanyCards';
import { Pagination } from '@/components/results/Pagination';
import { EmptyState } from '@/components/results/EmptyState';
import { CompanyDrawer } from '@/components/detail/CompanyDrawer';
import { InfoSections } from '@/components/sections/InfoSections';
import { Toast } from '@/components/ui/Toast';

const INITIAL_STATUS_COUNTS = getStatusCounts();

export function App() {
  const search = useCompanySearch();
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleExportFilteredCsv = useCallback(() => {
    const companies = search.filteredResults.map((item) => item.company);
    if (companies.length === 0) return;
    const filename = downloadCompaniesCsv(companies, search.isFiltered, {
      query: search.debouncedQuery,
      states: search.states,
      statuses: search.statuses,
    });
    setToastMessage(`Exported ${companies.length} records to ${filename}`);
  }, [search.filteredResults, search.isFiltered, search.debouncedQuery, search.states, search.statuses]);

  const handleExportAllCsv = useCallback(() => {
    const filename = downloadCompaniesCsv(COMPANIES, false);
    setToastMessage(`Exported all ${COMPANIES.length} records to ${filename}`);
  }, []);

  const handleExportSingleCsv = useCallback((company: Company) => {
    const filename = downloadCompaniesCsv([company], true);
    setToastMessage(`Exported ${company.id} to ${filename}`);
  }, []);

  const handleQuickFilterStatus = useCallback(
    (status: CompanyStatus) => {
      search.clearStatuses();
      search.toggleStatus(status);
    },
    [search],
  );

  const handleSearchSimilar = useCallback(
    (term: string) => {
      search.clearStates();
      search.clearStatuses();
      search.setQuery(term);
      const registryEl = document.getElementById('registry');
      if (registryEl) registryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [search],
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FB] text-slate-900">
      <Header
        totalRecords={search.totalRecords}
        filteredCount={search.filteredResults.length}
        onExportCsv={handleExportFilteredCsv}
        onResetHome={search.resetAll}
      />

      <main className="flex-1">
        <SearchHero
          query={search.query}
          onQueryChange={search.setQuery}
          isSearching={search.isSearching}
          activeCount={INITIAL_STATUS_COUNTS.Active}
          onQuickFilterStatus={handleQuickFilterStatus}
          onResetAll={search.resetAll}
        />

        {/* Registry Workspace */}
        <section
          id="registry"
          aria-label="Company search registry"
          className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start">
            {/* Desktop Sticky Sidebar / Mobile Trigger */}
            <div className="flex items-center justify-between lg:block">
              <FilterBar
                selectedStates={search.states}
                selectedStatuses={search.statuses}
                stateCounts={search.facetCounts.states}
                statusCounts={search.facetCounts.statuses}
                onToggleState={search.toggleState}
                onToggleStatus={search.toggleStatus}
                onClearStates={search.clearStates}
                onClearStatuses={search.clearStatuses}
                onClearFilters={search.clearFilters}
                onResetAll={search.resetAll}
                hasAnyFilter={search.isFiltered}
              />
              <span className="text-xs font-medium text-slate-500 lg:hidden">
                <strong className="text-slate-900 tabular-nums">
                  {search.filteredResults.length}
                </strong>{' '}
                results
              </span>
            </div>

            {/* Results Column */}
            <div className="min-w-0 space-y-4">
              <ResultsHeader
                resultCount={search.filteredResults.length}
                totalRecords={search.totalRecords}
                debouncedQuery={search.debouncedQuery}
                selectedStates={search.states}
                selectedStatuses={search.statuses}
                sortBy={search.sortBy}
                viewMode={viewMode}
                isFiltered={search.isFiltered}
                onSortChange={search.setSortBy}
                onViewModeChange={setViewMode}
                onRemoveQuery={() => search.setQuery('')}
                onRemoveState={search.toggleState}
                onRemoveStatus={search.toggleStatus}
                onClearFilters={search.clearFilters}
                onResetAll={search.resetAll}
                onExportFilteredCsv={handleExportFilteredCsv}
                onExportAllCsv={handleExportAllCsv}
              />

              {search.paginatedResults.length === 0 ? (
                <EmptyState
                  query={search.debouncedQuery}
                  hasFilters={search.states.length > 0 || search.statuses.length > 0}
                  suggestions={search.suggestions}
                  onApplySuggestion={(name) => search.setQuery(name)}
                  onClearFilters={search.clearFilters}
                  onResetAll={search.resetAll}
                />
              ) : (
                <>
                  {/* Always show Cards below lg (< 1024px) for clean mobile & portrait tablet layout */}
                  <div className="lg:hidden">
                    <CompanyCards
                      results={search.paginatedResults}
                      onSelectCompany={setSelectedCompany}
                    />
                  </div>

                  {/* On laptop/desktop (>= lg), honor Table / Cards toggle */}
                  <div className="hidden lg:block">
                    {viewMode === 'table' ? (
                      <CompanyTable
                        results={search.paginatedResults}
                        onSelectCompany={setSelectedCompany}
                      />
                    ) : (
                      <CompanyCards
                        results={search.paginatedResults}
                        onSelectCompany={setSelectedCompany}
                      />
                    )}
                  </div>

                  <Pagination
                    page={search.page}
                    totalPages={search.totalPages}
                    pageSize={search.pageSize}
                    totalItems={search.filteredResults.length}
                    onPageChange={search.setPage}
                    onPageSizeChange={search.setPageSize}
                  />
                </>
              )}
            </div>
          </div>
        </section>

        <InfoSections />
      </main>

      <Footer />

      <CompanyDrawer
        company={selectedCompany}
        onClose={() => setSelectedCompany(null)}
        onExportSingle={handleExportSingleCsv}
        onSearchSimilar={handleSearchSimilar}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
