import { ArrowUpRight, Calendar, History, MapPin } from 'lucide-react';
import { formatDate, formatInrCompact } from '@/lib';
import type { Company, CompanySearchResult } from '@/types';
import { CopyButton } from '@/components/ui/CopyButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { HighlightText } from './HighlightText';
import { MatchBadge } from './MatchBadge';

interface CompanyCardsProps {
  results: readonly CompanySearchResult[];
  onSelectCompany: (company: Company) => void;
}

export function CompanyCards({ results, onSelectCompany }: CompanyCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
      {results.map(({ company, matches, primaryReason, matchExplanation }) => {
        const nameMatch = matches.find((m) => m.field === 'registeredName');
        const cinMatch = matches.find((m) => m.field === 'registrationNumber');
        const prevMatch = matches.find((m) => m.field === 'previousName');

        return (
          <article
            key={company.id}
            onClick={() => onSelectCompany(company)}
            tabIndex={0}
            role="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectCompany(company);
              }
            }}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-950/[0.04] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={company.status} compact />
                  {primaryReason && (
                    <MatchBadge reason={primaryReason} explanation={matchExplanation} />
                  )}
                </div>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <h3 className="mt-3 break-words text-[15px] leading-snug font-semibold text-slate-900 group-hover:text-indigo-900">
                <HighlightText text={company.registeredName} indices={nameMatch?.indices} />
              </h3>

              <div className="mt-1.5 flex items-center gap-1">
                <span className="font-mono text-xs font-medium text-slate-600">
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

              {prevMatch ? (
                <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-amber-200/80 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
                  <History className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span className="line-clamp-2">
                    Matched previous name:{' '}
                    <HighlightText
                      text={prevMatch.matchedValue}
                      indices={prevMatch.indices}
                      highlightClassName="rounded-[2px] bg-amber-200/90 px-0.5 font-semibold text-amber-950"
                    />
                  </span>
                </div>
              ) : company.previousNames.length > 0 ? (
                <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                  <History className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    fka {company.previousNames[company.previousNames.length - 1].name}
                  </span>
                </p>
              ) : null}

              {matchExplanation && !prevMatch && (
                <p className="mt-2 text-[11px] text-slate-500">{matchExplanation}</p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {company.state} ({company.stateCode})
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDate(company.incorporationDate)}
                </span>
              </div>
              <span className="font-medium text-slate-700 tabular-nums">
                {formatInrCompact(company.paidUpCapitalInr)}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}
