import type { Company, CompanyStatus, IndianState } from '@/types';

const CSV_HEADERS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
  'state_code',
  'roc',
  'nic_code',
  'company_class',
  'listing_type',
] as const;

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export interface CsvFilenameContext {
  isFiltered: boolean;
  query?: string;
  states?: readonly IndianState[];
  statuses?: readonly CompanyStatus[];
}

function slugifySegment(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
}

/**
 * Escapes a single CSV field according to RFC 4180 and neutralizes spreadsheet
 * formula injection vectors (Excel/Sheets evaluating leading =, +, -, @).
 */
export function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  const safe = typeof value === 'string' && FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function serializeCompaniesToCsv(companies: readonly Company[]): string {
  const lines: string[] = [CSV_HEADERS.map((header) => escapeCsvCell(header)).join(',')];

  for (const company of companies) {
    const oldName = company.previousNames.map((prev) => prev.name).join('; ');

    const row: Array<string | number> = [
      company.registrationNumber,
      company.registeredName,
      oldName,
      company.state,
      company.incorporationDate,
      company.status,
      company.paidUpCapitalInr,
      company.stateCode,
      company.roc,
      company.nicCode,
      company.companyClass,
      company.listingType,
    ];

    lines.push(row.map((cell) => escapeCsvCell(cell)).join(','));
  }

  // Prepend UTF-8 BOM for reliable Excel opening across Windows & macOS
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function buildCsvFilename(
  recordCount: number,
  isFiltered: boolean,
  context?: Omit<CsvFilenameContext, 'isFiltered'>,
): string {
  const today = new Date().toISOString().slice(0, 10);
  if (!isFiltered) {
    return `filesure-companies-all-${recordCount}-${today}.csv`;
  }

  const descriptorParts: string[] = [];
  if (context?.query?.trim()) {
    const qSlug = slugifySegment(context.query);
    if (qSlug) descriptorParts.push(`q-${qSlug}`);
  }
  if (context?.states && context.states.length > 0) {
    const stateSlug =
      context.states.length === 1
        ? slugifySegment(context.states[0])
        : `${context.states.length}-states`;
    if (stateSlug) descriptorParts.push(stateSlug);
  }
  if (context?.statuses && context.statuses.length > 0) {
    const statusSlug =
      context.statuses.length === 1
        ? slugifySegment(context.statuses[0])
        : `${context.statuses.length}-statuses`;
    if (statusSlug) descriptorParts.push(statusSlug);
  }

  const scope = descriptorParts.length > 0 ? `filtered-${descriptorParts.join('-')}` : 'filtered';
  return `filesure-companies-${scope}-${recordCount}-${today}.csv`;
}

export function downloadCompaniesCsv(
  companies: readonly Company[],
  isFiltered: boolean,
  context?: Omit<CsvFilenameContext, 'isFiltered'>,
): string {
  const csvContent = serializeCompaniesToCsv(companies);
  const filename = buildCsvFilename(companies.length, isFiltered, context);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release object URL asynchronously so browser download initiation completes
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export { CSV_HEADERS };
