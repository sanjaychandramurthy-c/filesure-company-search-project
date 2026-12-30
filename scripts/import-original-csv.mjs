import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const CSV_PATH = resolve(__dirname, '../src/data/original-companies.csv');
const JSON_PATH = resolve(__dirname, '../src/data/companies.json');

const ROC_BY_STATE = {
  Delhi: 'RoC-Delhi',
  Gujarat: 'RoC-Ahmedabad',
  Karnataka: 'RoC-Bangalore',
  Kerala: 'RoC-Ernakulam',
  Maharashtra: 'RoC-Mumbai',
  Rajasthan: 'RoC-Jaipur',
  'Tamil Nadu': 'RoC-Chennai',
  Telangana: 'RoC-Hyderabad',
  'Uttar Pradesh': 'RoC-Kanpur',
  'West Bengal': 'RoC-Kolkata',
};

function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const next = line[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

const raw = readFileSync(CSV_PATH, 'utf8').replace(/^\uFEFF/, '').trim();
const lines = raw.split(/\r?\n/);
const header = parseCsvLine(lines[0]);
const expectedHeader = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
];

if (header.join(',') !== expectedHeader.join(',')) {
  throw new Error(`Unexpected CSV header: ${header.join(',')}`);
}

const companies = lines.slice(1).map((line, index) => {
  const [companyNumber, name, oldName, state, incorporated, status, paidUpCapitalStr] =
    parseCsvLine(line);

  const cin = companyNumber.trim();
  const stateCode = cin.slice(6, 8);
  const nicCode = cin.slice(1, 6);
  const classCode = cin.slice(12, 15);
  const listingType = cin[0] === 'L' ? 'Listed' : 'Unlisted';
  const companyClass =
    classCode === 'PLC' ? 'Public' : classCode === 'OPC' ? 'One Person Company' : 'Private';
  const trimmedOldName = oldName.trim();

  return {
    id: `CMP-${String(index + 1).padStart(4, '0')}`,
    registrationNumber: cin,
    registeredName: name.trim(),
    previousNames: trimmedOldName ? [{ name: trimmedOldName }] : [],
    status: status.trim(),
    state: state.trim(),
    stateCode,
    roc: ROC_BY_STATE[state.trim()] ?? `RoC-${stateCode}`,
    incorporationDate: incorporated.trim(),
    nicCode,
    companyClass,
    listingType,
    paidUpCapitalInr: Number(paidUpCapitalStr),
  };
});

writeFileSync(JSON_PATH, JSON.stringify(companies, null, 2) + '\n', 'utf8');

const withOldNames = companies.filter((c) => c.previousNames.length > 0).length;
console.log(
  `Imported ${companies.length} original company records (${withOldNames} with old_name) from original-companies.csv -> companies.json`,
);
