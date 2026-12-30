import { describe, expect, it } from 'vitest';
import { COMPANIES } from '@/data';
import {
  CSV_HEADERS,
  applyFacetFilters,
  buildCsvFilename,
  escapeCsvCell,
  serializeCompaniesToCsv,
} from '@/lib';

function parseRfc4180Csv(input: string): string[][] {
  const text = input.startsWith('\uFEFF') ? input.slice(1) : input;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

describe('csvExport', () => {
  it('escapes commas, quotes, newlines, and Unicode characters per RFC 4180', () => {
    expect(escapeCsvCell('Acme, "India" Ltd')).toBe('"Acme, ""India"" Ltd"');
    expect(escapeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
    expect(escapeCsvCell('PlainText')).toBe('PlainText');
    expect(escapeCsvCell('Surya & Co — ₹10 Cr')).toBe('Surya & Co — ₹10 Cr');
  });

  it('neutralizes spreadsheet formula injection prefixes', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+1234')).toBe("'+1234");
    expect(escapeCsvCell('-sum(A1)')).toBe("'-sum(A1)");
    expect(escapeCsvCell('@evil')).toBe("'@evil");
  });

  it('exports all 600 original companies with UTF-8 BOM and exact RFC 4180 round-trip', () => {
    const csv = serializeCompaniesToCsv(COMPANIES);
    expect(csv.startsWith('\uFEFF')).toBe(true);

    const parsed = parseRfc4180Csv(csv);
    expect(parsed.length).toBe(601);
    expect(parsed[0]).toEqual([...CSV_HEADERS]);

    for (let i = 0; i < COMPANIES.length; i++) {
      const row = parsed[i + 1];
      const company = COMPANIES[i];
      expect(row.length).toBe(CSV_HEADERS.length);
      expect(row[0]).toBe(company.registrationNumber);
      expect(row[1]).toBe(company.registeredName);
      expect(row[2]).toBe(company.previousNames[0]?.name ?? '');
      expect(row[3]).toBe(company.state);
      expect(row[4]).toBe(company.incorporationDate);
      expect(row[5]).toBe(company.status);
      expect(row[6]).toBe(String(company.paidUpCapitalInr));
      expect(row[7]).toBe(company.stateCode);
      expect(row[8]).toBe(company.roc);
      expect(row[9]).toBe(company.nicCode);
      expect(row[10]).toBe(company.companyClass);
      expect(row[11]).toBe(company.listingType);
    }
  });

  it('exports only filtered companies when combined state + status filter is applied', () => {
    const base = COMPANIES.map((company) => ({ company, score: 0, matches: [] }));
    const filtered = applyFacetFilters(base, {
      states: ['Maharashtra', 'Karnataka'],
      statuses: ['Active'],
    }).map((item) => item.company);

    const csv = serializeCompaniesToCsv(filtered);
    const parsed = parseRfc4180Csv(csv);
    expect(parsed.length).toBe(filtered.length + 1);
    for (const row of parsed.slice(1)) {
      expect(['Maharashtra', 'Karnataka']).toContain(row[3]);
      expect(row[5]).toBe('Active');
    }
  });

  it('handles special characters (commas, quotes, newlines) inside names cleanly', () => {
    const specialSample = {
      ...COMPANIES[0],
      registeredName: 'Apex, "Bharat" & Sons\nHoldings Private Limited',
      previousNames: [{ name: 'Legacy, "Old" Co. Pvt Ltd' }],
    };
    const csv = serializeCompaniesToCsv([specialSample]);
    const parsed = parseRfc4180Csv(csv);
    expect(parsed[1][1]).toBe(specialSample.registeredName);
    expect(parsed[1][2]).toBe('Legacy, "Old" Co. Pvt Ltd');
  });

  it('generates meaningful, dated filenames for full and filtered exports', () => {
    expect(buildCsvFilename(600, false)).toMatch(
      /^filesure-companies-all-600-\d{4}-\d{2}-\d{2}\.csv$/,
    );

    expect(
      buildCsvFilename(18, true, {
        query: 'Kaveriya',
        states: ['Karnataka'],
        statuses: ['Active'],
      }),
    ).toMatch(
      /^filesure-companies-filtered-q-kaveriya-karnataka-active-18-\d{4}-\d{2}-\d{2}\.csv$/,
    );

    expect(
      buildCsvFilename(45, true, {
        states: ['Maharashtra', 'Gujarat'],
        statuses: ['Strike Off', 'Amalgamated'],
      }),
    ).toMatch(
      /^filesure-companies-filtered-2-states-2-statuses-45-\d{4}-\d{2}-\d{2}\.csv$/,
    );
  });
});
