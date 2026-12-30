import rawCompanies from './companies.json';
import {
  COMPANY_STATUSES,
  INDIAN_STATES,
  type Company,
  type CompanyDatasetMetadata,
  type CompanyStatus,
  type IndianState,
} from '@/types';

/**
 * Typed access to the original 600-company dataset preserved in
 * src/data/original-companies.csv (imported via scripts/import-original-csv.mjs).
 */
export const COMPANIES: readonly Company[] = rawCompanies as Company[];

const uniqueNamesSet = new Set(COMPANIES.map((c) => c.registeredName.toLowerCase()));

export const DATASET_METADATA: CompanyDatasetMetadata = {
  datasetName: 'Filesure Original 600-Company Dataset',
  sourceFile: 'src/data/original-companies.csv',
  version: '2.0.0',
  jurisdiction: 'India',
  isFictional: true,
  disclaimer:
    'All 600 company records, CIN numbers, previous names, statuses, and paid-up capital figures come directly from the provided fictional project dataset for demonstration and testing purposes.',
  totalRecords: COMPANIES.length,
  recordsWithPreviousNames: COMPANIES.filter((c) => c.previousNames.length > 0).length,
  statesCount: INDIAN_STATES.length,
  statusesCount: COMPANY_STATUSES.length,
  uniqueNamesCount: uniqueNamesSet.size,
};

export function getCompanyById(id: string): Company | undefined {
  return COMPANIES.find((c) => c.id === id);
}

export function getCompanyByCin(cin: string): Company | undefined {
  const normalized = cin.trim().toUpperCase();
  return COMPANIES.find((c) => c.registrationNumber === normalized);
}

export function getStateCounts(): Record<IndianState, number> {
  const counts = Object.fromEntries(INDIAN_STATES.map((s) => [s, 0])) as Record<IndianState, number>;
  for (const company of COMPANIES) {
    counts[company.state] += 1;
  }
  return counts;
}

export function getStatusCounts(): Record<CompanyStatus, number> {
  const counts = Object.fromEntries(COMPANY_STATUSES.map((s) => [s, 0])) as Record<
    CompanyStatus,
    number
  >;
  for (const company of COMPANIES) {
    counts[company.status] += 1;
  }
  return counts;
}
