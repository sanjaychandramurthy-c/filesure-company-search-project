import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = resolve(__dirname, '../src/data/companies.json');
const CSV_PATH = resolve(__dirname, '../src/data/original-companies.csv');

const EXPECTED_COUNT = 600;
const CIN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}(PTC|PLC|OPC)[0-9]{6}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_STATUSES = new Set([
  'Active',
  'Strike Off',
  'Under Liquidation',
  'Amalgamated',
]);
const VALID_STATES = {
  Delhi: 'DL',
  Gujarat: 'GJ',
  Karnataka: 'KA',
  Kerala: 'KL',
  Maharashtra: 'MH',
  Rajasthan: 'RJ',
  'Tamil Nadu': 'TN',
  Telangana: 'TG',
  'Uttar Pradesh': 'UP',
  'West Bengal': 'WB',
};

const REQUIRED_FIELDS = [
  'id',
  'registrationNumber',
  'registeredName',
  'previousNames',
  'status',
  'state',
  'stateCode',
  'roc',
  'incorporationDate',
  'nicCode',
  'companyClass',
  'listingType',
  'paidUpCapitalInr',
];

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

const companies = JSON.parse(readFileSync(DATA_PATH, 'utf8'));
const sourceCsvLines = readFileSync(CSV_PATH, 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1);

const errors = [];
const ids = new Set();
const cins = new Set();
const stateCounts = new Map();
const statusCounts = new Map();
const nameCounts = new Map();
let withPreviousNames = 0;

if (!Array.isArray(companies) || companies.length !== EXPECTED_COUNT) {
  errors.push(`Expected exactly ${EXPECTED_COUNT} JSON records, found ${companies?.length}.`);
}
if (sourceCsvLines.length !== EXPECTED_COUNT) {
  errors.push(`Expected exactly ${EXPECTED_COUNT} CSV source rows, found ${sourceCsvLines.length}.`);
}

for (let idx = 0; idx < companies.length; idx++) {
  const c = companies[idx];
  const label = c?.id ?? `index:${idx}`;

  for (const field of REQUIRED_FIELDS) {
    if (c[field] === undefined || c[field] === null || c[field] === '') {
      errors.push(`[${label}] Missing or empty required field: ${field}`);
    }
  }

  // Exact preservation check against original-companies.csv
  const [srcCin, srcName, srcOldName, srcState, srcDate, srcStatus, srcCap] =
    sourceCsvLines[idx].split(',');
  if (c.registrationNumber !== srcCin) errors.push(`[${label}] CIN differs from source CSV`);
  if (c.registeredName !== srcName) errors.push(`[${label}] Name differs from source CSV`);
  if ((c.previousNames[0]?.name ?? '') !== srcOldName) {
    errors.push(`[${label}] old_name differs from source CSV`);
  }
  if (c.state !== srcState) errors.push(`[${label}] State differs from source CSV`);
  if (c.incorporationDate !== srcDate) errors.push(`[${label}] Date differs from source CSV`);
  if (c.status !== srcStatus) errors.push(`[${label}] Status differs from source CSV`);
  if (c.paidUpCapitalInr !== Number(srcCap)) {
    errors.push(`[${label}] paid_up_capital_inr differs from source CSV`);
  }

  if (ids.has(c.id)) errors.push(`[${label}] Duplicate ID: ${c.id}`);
  ids.add(c.id);

  if (cins.has(c.registrationNumber)) errors.push(`[${label}] Duplicate CIN: ${c.registrationNumber}`);
  cins.add(c.registrationNumber);

  if (!CIN_REGEX.test(c.registrationNumber)) {
    errors.push(`[${label}] Invalid CIN format: ${c.registrationNumber}`);
  } else {
    const cinListing = c.registrationNumber[0] === 'L' ? 'Listed' : 'Unlisted';
    const cinNic = c.registrationNumber.slice(1, 6);
    const cinState = c.registrationNumber.slice(6, 8);
    const cinYear = c.registrationNumber.slice(8, 12);
    const cinCls = c.registrationNumber.slice(12, 15);
    const expectedCls =
      c.companyClass === 'Public' ? 'PLC' : c.companyClass === 'One Person Company' ? 'OPC' : 'PTC';

    if (cinListing !== c.listingType) errors.push(`[${label}] CIN listing mismatch`);
    if (cinNic !== c.nicCode) errors.push(`[${label}] CIN NIC mismatch`);
    if (cinState !== c.stateCode) errors.push(`[${label}] CIN stateCode mismatch`);
    if (cinYear !== c.incorporationDate.slice(0, 4)) errors.push(`[${label}] CIN year mismatch`);
    if (cinCls !== expectedCls) errors.push(`[${label}] CIN class mismatch`);
  }

  if (!VALID_STATUSES.has(c.status)) errors.push(`[${label}] Invalid status: ${c.status}`);
  if (VALID_STATES[c.state] !== c.stateCode) {
    errors.push(`[${label}] State/stateCode mismatch: ${c.state} / ${c.stateCode}`);
  }
  if (!ISO_DATE_REGEX.test(c.incorporationDate)) {
    errors.push(`[${label}] Invalid incorporationDate: ${c.incorporationDate}`);
  }
  if (typeof c.paidUpCapitalInr !== 'number' || c.paidUpCapitalInr <= 0) {
    errors.push(`[${label}] Invalid paidUpCapitalInr: ${c.paidUpCapitalInr}`);
  }

  if (!Array.isArray(c.previousNames)) {
    errors.push(`[${label}] previousNames must be an array`);
  } else if (c.previousNames.length > 0) {
    withPreviousNames += 1;
    for (const prev of c.previousNames) {
      if (!prev.name) errors.push(`[${label}] Empty previousNames entry`);
      if (prev.name.toLowerCase() === c.registeredName.toLowerCase()) {
        errors.push(`[${label}] Previous name identical to current name`);
      }
    }
  }

  stateCounts.set(c.state, (stateCounts.get(c.state) ?? 0) + 1);
  statusCounts.set(c.status, (statusCounts.get(c.status) ?? 0) + 1);
  nameCounts.set(c.registeredName, (nameCounts.get(c.registeredName) ?? 0) + 1);
}

const repeatedNames = [...nameCounts.values()].filter((count) => count > 1).length;
let closeNamePairs = 0;
const uniqueFirstWords = [...new Set(companies.map((c) => c.registeredName.toLowerCase().split(/\s+/)[0]))];
for (let i = 0; i < uniqueFirstWords.length; i++) {
  for (let j = i + 1; j < uniqueFirstWords.length; j++) {
    if (levenshtein(uniqueFirstWords[i], uniqueFirstWords[j]) <= 3) {
      closeNamePairs += 1;
    }
  }
}

console.log('=== Filesure Original Dataset Validation Summary ===');
console.log(`Source CSV rows:        ${sourceCsvLines.length}`);
console.log(`JSON records:           ${companies.length} (expected ${EXPECTED_COUNT})`);
console.log(`Unique IDs:             ${ids.size}`);
console.log(`Unique CINs:            ${cins.size}`);
console.log(`States represented:     ${stateCounts.size}`);
console.log(`Statuses represented:   ${statusCounts.size}`);
console.log(`With old_name:          ${withPreviousNames}`);
console.log(`Shared exact names:     ${repeatedNames} names shared across multiple CINs`);
console.log(`Close root pairs:       ${closeNamePairs} (Levenshtein <= 3)`);

console.log('\nStatus distribution:');
for (const [status, count] of [...statusCounts.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  - ${status}: ${count}`);
}

console.log('\nState distribution:');
for (const [state, count] of [...stateCounts.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  - ${state}: ${count}`);
}

if (errors.length > 0) {
  console.error(`\nVALIDATION FAILED (${errors.length} errors):`);
  for (const err of errors.slice(0, 25)) console.error(`  x ${err}`);
  process.exit(1);
}

console.log('\nVALIDATION PASSED: Original 600-company dataset preserved with 100% fidelity.');
