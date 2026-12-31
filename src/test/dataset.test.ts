import { describe, expect, it } from 'vitest';
import {
  COMPANIES,
  DATASET_METADATA,
  EXPECTED_COMPANY_COUNT,
  CIN_PATTERN,
  STATE_METADATA,
  getCompanyByCin,
  getStateCounts,
  getStatusCounts,
} from '@/data';
import { COMPANY_STATUSES, INDIAN_STATES } from '@/types';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

describe('Filesure original 600-company dataset integrity', () => {
  it('contains exactly 600 preserved company records', () => {
    expect(COMPANIES.length).toBe(EXPECTED_COMPANY_COUNT);
    expect(DATASET_METADATA.totalRecords).toBe(600);
    expect(DATASET_METADATA.sourceFile).toBe('src/data/original-companies.csv');
    expect(COMPANIES[0].registrationNumber).toBe('U63241UP2023PTC100000');
    expect(COMPANIES[0].registeredName).toBe('Chandika Textiles Private Limited');
    expect(COMPANIES[599].registrationNumber).toBe('U33535DL1998PTC182063');
    expect(COMPANIES[599].registeredName).toBe('Falconry Software Private Limited');
  });

  it('has strictly unique IDs and unique CIN registration numbers', () => {
    const ids = new Set(COMPANIES.map((c) => c.id));
    const cins = new Set(COMPANIES.map((c) => c.registrationNumber));
    expect(ids.size).toBe(EXPECTED_COMPANY_COUNT);
    expect(cins.size).toBe(EXPECTED_COMPANY_COUNT);
  });

  it('validates all fields, CIN format, and internal consistency', () => {
    const validStates = new Set<string>(INDIAN_STATES);
    const validStatuses = new Set<string>(COMPANY_STATUSES);

    for (const company of COMPANIES) {
      expect(company.id).toMatch(/^CMP-\d{4}$/);
      expect(company.registeredName.trim().length).toBeGreaterThan(5);
      expect(CIN_PATTERN.test(company.registrationNumber)).toBe(true);
      expect(validStates.has(company.state)).toBe(true);
      expect(validStatuses.has(company.status)).toBe(true);
      expect(STATE_METADATA[company.state].code).toBe(company.stateCode);
      expect(STATE_METADATA[company.state].roc).toBe(company.roc);
      expect(ISO_DATE_PATTERN.test(company.incorporationDate)).toBe(true);
      expect(company.paidUpCapitalInr).toBeGreaterThan(0);

      // Derived fields match CIN segments exactly
      expect(company.registrationNumber[0]).toBe(company.listingType === 'Listed' ? 'L' : 'U');
      expect(company.registrationNumber.slice(1, 6)).toBe(company.nicCode);
      expect(company.registrationNumber.slice(6, 8)).toBe(company.stateCode);
      expect(company.registrationNumber.slice(8, 12)).toBe(company.incorporationDate.slice(0, 4));
      const expectedClassCode =
        company.companyClass === 'Public'
          ? 'PLC'
          : company.companyClass === 'One Person Company'
            ? 'OPC'
            : 'PTC';
      expect(company.registrationNumber.slice(12, 15)).toBe(expectedClassCode);
    }
  });

  it('covers all 10 Indian states and all 4 statuses present in the source CSV', () => {
    const stateCounts = getStateCounts();
    const statusCounts = getStatusCounts();

    for (const state of INDIAN_STATES) {
      expect(stateCounts[state]).toBeGreaterThan(0);
    }
    for (const status of COMPANY_STATUSES) {
      expect(statusCounts[status]).toBeGreaterThan(0);
    }
    expect(statusCounts.Active).toBe(339);
    expect(statusCounts.Amalgamated).toBe(91);
    expect(statusCounts['Strike Off']).toBe(85);
    expect(statusCounts['Under Liquidation']).toBe(85);
  });

  it('preserves all 90 previous company names (`old_name`) without self-duplicates', () => {
    const withPrev = COMPANIES.filter((c) => c.previousNames.length > 0);
    expect(withPrev.length).toBe(90);

    for (const company of withPrev) {
      for (const prev of company.previousNames) {
        expect(prev.name.trim().length).toBeGreaterThan(4);
        expect(prev.name.toLowerCase()).not.toBe(company.registeredName.toLowerCase());
      }
    }

    const first = COMPANIES[0];
    expect(getCompanyByCin(first.registrationNumber.toLowerCase())?.id).toBe(first.id);
  });
});
