import type { MatchReason } from '@/types';

const REASON_LABELS: Record<MatchReason, { label: string; className: string }> = {
  'exact-cin': {
    label: 'Exact CIN',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  'prefix-cin': {
    label: 'CIN Prefix',
    className: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
  'partial-cin': {
    label: 'Partial CIN',
    className: 'border-slate-200 bg-slate-100 text-slate-700',
  },
  'exact-name': {
    label: 'Exact Name',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  'prefix-name': {
    label: 'Starts With',
    className: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  },
  'partial-name': {
    label: 'Name Match',
    className: 'border-slate-200 bg-slate-100 text-slate-700',
  },
  'fuzzy-name': {
    label: 'Fuzzy Spelling',
    className: 'border-sky-200 bg-sky-50 text-sky-800',
  },
  'exact-previous-name': {
    label: 'Exact Former Name',
    className: 'border-amber-300 bg-amber-50 text-amber-900',
  },
  'partial-previous-name': {
    label: 'Former Name',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  'fuzzy-previous-name': {
    label: 'Fuzzy Former Name',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
};

interface MatchBadgeProps {
  reason?: MatchReason;
  explanation?: string;
}

export function MatchBadge({ reason, explanation }: MatchBadgeProps) {
  if (!reason) return null;
  const meta = REASON_LABELS[reason];
  return (
    <span
      title={explanation}
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}
