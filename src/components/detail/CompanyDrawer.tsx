import { useEffect } from 'react';
import {
  Building2,
  Download,
  History,
  Landmark,
  MapPin,
  ShieldAlert,
  X,
} from 'lucide-react';
import { formatDate, formatInr, formatInrCompact, yearsSince } from '@/lib';
import type { Company } from '@/types';
import { CopyButton } from '@/components/ui/CopyButton';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface CompanyDrawerProps {
  company: Company | null;
  onClose: () => void;
  onExportSingle: (company: Company) => void;
  onSearchSimilar?: (term: string) => void;
}

export function CompanyDrawer({
  company,
  onClose,
  onExportSingle,
  onSearchSimilar,
}: CompanyDrawerProps) {
  useEffect(() => {
    if (!company) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [company, onClose]);

  if (!company) return null;

  const ageYears = yearsSince(company.incorporationDate);
  const cin = company.registrationNumber;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-drawer-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      <div className="animate-drawer-in relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={company.status} />
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                  {company.id}
                </span>
              </div>
              <h2
                id="company-drawer-title"
                className="mt-2.5 text-lg leading-snug font-bold text-slate-950"
              >
                {company.registeredName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-medium text-slate-600">{cin}</span>
                <CopyButton
                  value={cin}
                  label="Copy CIN"
                  showText
                  className="border border-slate-200 px-2 py-0.5"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close company details"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Corporate Profile */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Building2 className="h-3.5 w-3.5 text-indigo-600" />
              Corporate Profile
            </h3>
            <dl className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Incorporation Date</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {formatDate(company.incorporationDate)}{' '}
                  <span className="font-normal text-slate-500">
                    ({ageYears} {ageYears === 1 ? 'yr' : 'yrs'})
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Registrar of Companies</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{company.roc}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Class &amp; Listing</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {company.companyClass} · {company.listingType}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">NIC Code (from CIN)</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900">{company.nicCode}</dd>
              </div>
            </dl>
          </section>

          {/* Paid-up Capital */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <Landmark className="h-3.5 w-3.5 text-indigo-600" />
              Paid-up Capital
            </h3>
            <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-4">
              <p className="text-2xl font-bold text-slate-900 tabular-nums">
                {formatInrCompact(company.paidUpCapitalInr)}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                {formatInr(company.paidUpCapitalInr)}
              </p>
            </div>
          </section>

          {/* Previous Name */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <History className="h-3.5 w-3.5 text-indigo-600" />
              Previous Name Record ({company.previousNames.length})
            </h3>

            {company.previousNames.length === 0 ? (
              <p className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs text-slate-500">
                No previous company name (<code className="font-mono text-[11px]">old_name</code>)
                is recorded in the source dataset.
              </p>
            ) : (
              <ol className="relative mt-3 space-y-4 border-l-2 border-indigo-100 pl-4">
                {company.previousNames.map((prev, idx) => (
                  <li key={`${prev.name}-${idx}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-500"
                    />
                    <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
                      <p className="text-[11px] font-semibold tracking-wide text-amber-800 uppercase">
                        Former Name
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-900">{prev.name}</p>
                    </div>
                  </li>
                ))}
                <li className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500"
                  />
                  <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3.5">
                    <p className="text-[11px] font-semibold tracking-wide text-emerald-800 uppercase">
                      Current Legal Name
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900">
                      {company.registeredName}
                    </p>
                  </div>
                </li>
              </ol>
            )}
          </section>

          {/* Jurisdiction & CIN Breakdown */}
          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
              Jurisdiction &amp; CIN Structure
            </h3>
            <div className="mt-3 space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
              <p className="font-semibold text-slate-900">
                {company.state} <span className="font-normal text-slate-500">({company.stateCode})</span> · {company.roc}
              </p>
              <div className="grid grid-cols-3 gap-2 font-mono text-[11px] sm:grid-cols-6">
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <span className="block font-bold text-indigo-700">{cin[0]}</span>
                  <span className="font-sans text-[10px] text-slate-400">List</span>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <span className="block font-bold text-slate-800">{cin.slice(1, 6)}</span>
                  <span className="font-sans text-[10px] text-slate-400">NIC</span>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <span className="block font-bold text-slate-800">{cin.slice(6, 8)}</span>
                  <span className="font-sans text-[10px] text-slate-400">State</span>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <span className="block font-bold text-slate-800">{cin.slice(8, 12)}</span>
                  <span className="font-sans text-[10px] text-slate-400">Year</span>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <span className="block font-bold text-slate-800">{cin.slice(12, 15)}</span>
                  <span className="font-sans text-[10px] text-slate-400">Class</span>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
                  <span className="block font-bold text-slate-800">{cin.slice(15)}</span>
                  <span className="font-sans text-[10px] text-slate-400">Seq</span>
                </div>
              </div>
            </div>
          </section>

          {/* Disclaimer */}
          <div className="flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/60 p-3 text-[11px] leading-relaxed text-amber-900">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>
              Preserved directly from the provided fictional project dataset (
              <code className="font-mono">original-companies.csv</code>). Do not use for official
              statutory filings.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
          {onSearchSimilar ? (
            <button
              type="button"
              onClick={() => {
                const firstWord = company.registeredName.split(' ')[0];
                onSearchSimilar(firstWord);
                onClose();
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Find similar names
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => onExportSingle(company)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export Record CSV
          </button>
        </div>
      </div>
    </div>
  );
}
