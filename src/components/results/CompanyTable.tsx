import { ArrowUpRight, History } from 'lucide-react';
import { formatDate, formatInrCompact } from '@/lib';
import type { Company, CompanySearchResult } from '@/types';
import { CopyButton } from '@/components/ui/CopyButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { HighlightText } from './HighlightText';
import { MatchBadge } from './MatchBadge';

interface CompanyTableProps {
  results: readonly CompanySearchResult[];
  onSelectCompany: (company: Company) => void;
}

export function CompanyTable({ results, onSelectCompany }: CompanyTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <th className="px-4 py-3 sm:px-5">Registered Company</th>
              <th className="px-4 py-3">CIN</th>
              <th className="px-4 py-3">State / RoC</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Incorporated</th>
              <th className="px-4 py-3 text-right">Paid-up Capital</th>
              <th className="px-4 py-3 text-right sm:px-5">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {results.map(({ company, matches, primaryReason, matchExplanation }) => {
              const nameMatch = matches.find((m) => m.field === 'registeredName');
              const cinMatch = matches.find((m) => m.field === 'registrationNumber');
              const prevMatch = matches.find((m) => m.field === 'previousName');

              return (
                <tr
                  key={company.id}
                  onClick={() => onSelectCompany(company)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCompany(company);
                    }
                  }}
                  className="group cursor-pointer transition-colors hover:bg-indigo-50/35 focus:bg-indigo-50/40 focus:outline-none"
                >
                  <td className="px-4 py-3.5 align-top sm:px-5">
                    <div className="max-w-xs sm:max-w-sm">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-semibold text-slate-900 group-hover:text-indigo-900">
                          <HighlightText
                            text={company.registeredName}
                            indices={nameMatch?.indices}
                          />
                        </p>
                        {primaryReason && (
                          <MatchBadge reason={primaryReason} explanation={matchExplanation} />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {company.companyClass} · {company.listingType}
                      </p>
                      {matchExplanation && !prevMatch && (
                        <p className="mt-1 text-[11px] text-slate-400">{matchExplanation}</p>
                      )}

                      {prevMatch ? (
                        <div className="mt-1.5 inline-flex max-w-full items-center gap-1 overflow-hidden rounded-md border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[11px] text-amber-900">
                          <History className="h-3 w-3 shrink-0 text-amber-600" />
                          <span className="min-w-0 truncate">
                            Previously:{' '}
                            <HighlightText
                              text={prevMatch.matchedValue}
                              indices={prevMatch.indices}
                              highlightClassName="rounded-[2px] bg-amber-200/90 px-0.5 font-semibold text-amber-950"
                            />
                          </span>
                        </div>
                      ) : company.previousNames.length > 0 ? (
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                          <History className="h-3 w-3 shrink-0" />
                          <span className="truncate">
                            fka {company.previousNames[company.previousNames.length - 1].name}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-xs font-medium text-slate-700">
                        <HighlightText
                          text={company.registrationNumber}
                          indices={cinMatch?.indices}
                        />
                      </span>
                      <CopyButton
                        value={company.registrationNumber}
                        label={`Copy CIN ${company.registrationNumber}`}
                        className="p-1"
                      />
                    </div>
                    <span className="mt-0.5 block font-mono text-[11px] text-slate-400">
                      NIC {company.nicCode}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <p className="text-xs font-medium text-slate-800">{company.state}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{company.roc}</p>
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <StatusBadge status={company.status} />
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap text-xs text-slate-600 tabular-nums">
                    {formatDate(company.incorporationDate)}
                  </td>

                  <td className="px-4 py-3.5 align-top text-right whitespace-nowrap text-xs font-semibold text-slate-800 tabular-nums">
                    {formatInrCompact(company.paidUpCapitalInr)}
                  </td>

                  <td className="px-4 py-3.5 align-top text-right whitespace-nowrap sm:px-5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-slate-400 transition-all group-hover:border-indigo-200 group-hover:bg-white group-hover:text-indigo-600">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
