import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const OUTPUT_PATH = resolve(__dirname, '../src/data/companies.json');

const SEED = 20261229;
const TOTAL_RECORDS = 600;

function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(SEED);

const randInt = (min, max) => Math.floor(rng() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(rng() * arr.length)];

function pickWeighted(items) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let cursor = rng() * total;
  for (const item of items) {
    cursor -= item.weight;
    if (cursor <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

const STATES = [
  { name: 'Maharashtra', code: 'MH', roc: 'RoC-Mumbai', weight: 16, cities: [{ name: 'Mumbai', pinPrefix: '400' }, { name: 'Pune', pinPrefix: '411' }, { name: 'Nagpur', pinPrefix: '440' }, { name: 'Thane', pinPrefix: '400' }] },
  { name: 'Karnataka', code: 'KA', roc: 'RoC-Bangalore', weight: 12, cities: [{ name: 'Bengaluru', pinPrefix: '560' }, { name: 'Mysuru', pinPrefix: '570' }, { name: 'Mangaluru', pinPrefix: '575' }] },
  { name: 'Delhi', code: 'DL', roc: 'RoC-Delhi', weight: 10, cities: [{ name: 'New Delhi', pinPrefix: '110' }, { name: 'Dwarka', pinPrefix: '110' }, { name: 'Saket', pinPrefix: '110' }] },
  { name: 'Tamil Nadu', code: 'TN', roc: 'RoC-Chennai', weight: 9, cities: [{ name: 'Chennai', pinPrefix: '600' }, { name: 'Coimbatore', pinPrefix: '641' }, { name: 'Madurai', pinPrefix: '625' }] },
  { name: 'Gujarat', code: 'GJ', roc: 'RoC-Ahmedabad', weight: 8, cities: [{ name: 'Ahmedabad', pinPrefix: '380' }, { name: 'Surat', pinPrefix: '395' }, { name: 'Vadodara', pinPrefix: '390' }] },
  { name: 'Telangana', code: 'TG', roc: 'RoC-Hyderabad', weight: 8, cities: [{ name: 'Hyderabad', pinPrefix: '500' }, { name: 'Warangal', pinPrefix: '506' }, { name: 'Secunderabad', pinPrefix: '500' }] },
  { name: 'West Bengal', code: 'WB', roc: 'RoC-Kolkata', weight: 6, cities: [{ name: 'Kolkata', pinPrefix: '700' }, { name: 'Howrah', pinPrefix: '711' }, { name: 'Siliguri', pinPrefix: '734' }] },
  { name: 'Uttar Pradesh', code: 'UP', roc: 'RoC-Kanpur', weight: 6, cities: [{ name: 'Noida', pinPrefix: '201' }, { name: 'Lucknow', pinPrefix: '226' }, { name: 'Kanpur', pinPrefix: '208' }] },
  { name: 'Haryana', code: 'HR', roc: 'RoC-Delhi', weight: 6, cities: [{ name: 'Gurugram', pinPrefix: '122' }, { name: 'Faridabad', pinPrefix: '121' }, { name: 'Panchkula', pinPrefix: '134' }] },
  { name: 'Rajasthan', code: 'RJ', roc: 'RoC-Jaipur', weight: 4, cities: [{ name: 'Jaipur', pinPrefix: '302' }, { name: 'Udaipur', pinPrefix: '313' }, { name: 'Jodhpur', pinPrefix: '342' }] },
  { name: 'Kerala', code: 'KL', roc: 'RoC-Ernakulam', weight: 4, cities: [{ name: 'Kochi', pinPrefix: '682' }, { name: 'Thiruvananthapuram', pinPrefix: '695' }, { name: 'Kozhikode', pinPrefix: '673' }] },
  { name: 'Madhya Pradesh', code: 'MP', roc: 'RoC-Gwalior', weight: 3, cities: [{ name: 'Indore', pinPrefix: '452' }, { name: 'Bhopal', pinPrefix: '462' }, { name: 'Gwalior', pinPrefix: '474' }] },
  { name: 'Punjab', code: 'PB', roc: 'RoC-Chandigarh', weight: 3, cities: [{ name: 'Ludhiana', pinPrefix: '141' }, { name: 'Mohali', pinPrefix: '160' }, { name: 'Amritsar', pinPrefix: '143' }] },
  { name: 'Andhra Pradesh', code: 'AP', roc: 'RoC-Vijayawada', weight: 3, cities: [{ name: 'Visakhapatnam', pinPrefix: '530' }, { name: 'Vijayawada', pinPrefix: '520' }, { name: 'Tirupati', pinPrefix: '517' }] },
  { name: 'Odisha', code: 'OR', roc: 'RoC-Cuttack', weight: 2, cities: [{ name: 'Bhubaneswar', pinPrefix: '751' }, { name: 'Cuttack', pinPrefix: '753' }, { name: 'Rourkela', pinPrefix: '769' }] },
];

const STATUS_WEIGHTS = [
  { value: 'Active', weight: 62 },
  { value: 'Strike Off', weight: 12 },
  { value: 'Inactive for e-filing', weight: 9 },
  { value: 'Dormant', weight: 7 },
  { value: 'Under Liquidation', weight: 5 },
  { value: 'Amalgamated', weight: 5 },
];

const INDUSTRIES = [
  { name: 'Information Technology', nicCode: '62011', stems: ['Technologies', 'Tech Solutions', 'Infotech', 'Digital Systems', 'Softwares'] },
  { name: 'Cloud & SaaS Software', nicCode: '62020', stems: ['Cloud Labs', 'Data Systems', 'Platforms', 'Cybernetics', 'Analytics'] },
  { name: 'Financial Services', nicCode: '64990', stems: ['Capital', 'Financial Services', 'Finserve', 'Holdings', 'Investments'] },
  { name: 'Insurance & FinTech', nicCode: '66190', stems: ['FinTech', 'Credit Solutions', 'Wealth Advisors', 'Payments', 'Insurtech'] },
  { name: 'Pharmaceuticals', nicCode: '21002', stems: ['Pharmaceuticals', 'Lifesciences', 'BioMed', 'Remedies', 'Pharma Labs'] },
  { name: 'Healthcare & Diagnostics', nicCode: '86905', stems: ['Healthcare', 'Diagnostics', 'MedTech', 'Hospitals', 'Wellness Labs'] },
  { name: 'Renewable Energy', nicCode: '35106', stems: ['Renewables', 'Solar Energy', 'Green Power', 'CleanTech', 'Wind Systems'] },
  { name: 'Manufacturing & Engineering', nicCode: '28199', stems: ['Engineering', 'Precision Works', 'Industries', 'Machinery', 'Components'] },
  { name: 'Logistics & Supply Chain', nicCode: '52291', stems: ['Logistics', 'Supply Chain', 'Freight Lines', 'Cargo Movers', 'Transports'] },
  { name: 'AgriTech & Food Processing', nicCode: '10799', stems: ['Agro Foods', 'Agri Ventures', 'Organics', 'Dairy & Foods', 'Nutri Foods'] },
  { name: 'Infrastructure & Construction', nicCode: '42909', stems: ['Infrastructure', 'Buildcon', 'Projects', 'Civil Works', 'Developments'] },
  { name: 'Retail & E-Commerce', nicCode: '47912', stems: ['Retail', 'Commerce', 'Consumer Goods', 'Trading', 'Merchants'] },
  { name: 'EdTech & Consulting', nicCode: '70200', stems: ['Consulting', 'Advisory', 'Learning Systems', 'Skill Labs', 'Strategy'] },
  { name: 'Textiles & Apparel', nicCode: '13121', stems: ['Textiles', 'Apparel', 'Fabrics', 'Spinning Mills', 'Garments'] },
  { name: 'Chemicals & Materials', nicCode: '20119', stems: ['Chemicals', 'Polymers', 'Specialty Materials', 'Resins', 'Alloys'] },
  { name: 'Telecom & Networking', nicCode: '61900', stems: ['Telecom', 'Networks', 'Communications', 'Fiber Systems', 'Connect'] },
];

const PREFIXES = [
  'Aarav', 'Aether', 'Agni', 'Albatross', 'Amber', 'Amrit', 'Ananta', 'Apex', 'Aravalli', 'Arcadia',
  'Arogya', 'Ashoka', 'Asterisk', 'Aurora', 'Avani', 'Banyan', 'Bharat', 'Bhaskar', 'Bluepeak', 'Brahma',
  'Caldera', 'Caravan', 'Cedar', 'Chambal', 'Chinar', 'Cinder', 'Cobalt', 'Coromandel', 'Crestview', 'Dakshin',
  'Deccan', 'Dharohar', 'Dhruv', 'Eastwind', 'Eklavya', 'Elixir', 'Ember', 'Equinox', 'Evergreen', 'Ganga',
  'Garuda', 'Ghat', 'Gokul', 'Granite', 'Halcyon', 'Harborline', 'Helios', 'Himalaya', 'Horizon', 'Indus',
  'Ishan', 'Jhelum', 'Kalinga', 'Kalpataru', 'Kaveri', 'Kestrel', 'Konark', 'Kovai', 'Kshitij', 'Lakshmi',
  'Lotus', 'Madhura', 'Malabar', 'Mandovi', 'Marigold', 'Marwar', 'Meridian', 'Monsoon', 'Narmada', 'Navarang',
  'Neelgiri', 'Nirmaan', 'Northstar', 'Ochre', 'Orchid', 'Palash', 'Panchvati', 'Parvati', 'Pinnacle', 'Pragati',
  'Prakriti', 'Prism', 'Quasar', 'Rann', 'Redwood', 'Riverstone', 'Saffron', 'Sagar', 'Sahyadri', 'Samudra',
  'Sankalp', 'Saraswati', 'Satpura', 'Shakti', 'Shivalik', 'Silverline', 'Solaris', 'Solstice', 'Spire', 'Srishti',
  'Stratos', 'Sundar', 'Surya', 'Swastik', 'Tapti', 'Terra', 'Trident', 'Tropic', 'Udaan', 'Vanguard',
  'Vayu', 'Venture', 'Veridian', 'Vindhya', 'Vista', 'Yantra', 'Zenith', 'Zephyr',
];

const MODIFIERS = [
  '', '', '', '', 'India', 'Global', 'Digital', 'Prime', 'Core', 'NextGen', 'Integrated', 'National', 'Smart', 'Dynamic',
];

const STREET_NAMES = [
  'MG Road', 'Station Link Road', 'Industrial Estate Phase II', 'Outer Ring Road', 'Residency Avenue',
  'Business Park Sector 4', 'Tech Corridor Lane', 'Commercial Complex Block B', 'GIDC Industrial Area',
  'IT Park Tower C', 'Central Avenue', 'Lakeview Corporate Boulevard', 'Harbour Front Road', 'Ring Road Extension',
];

const RENAME_REASONS = [
  'Strategic rebranding following business expansion',
  'Conversion of entity structure and legal classification',
  'Alignment with new core product vertical',
  'Post-merger corporate identity consolidation',
  'Simplification of registered brand name',
  'Transition to holding and multi-sector operations',
];

const OLD_STEM_SWAPS = [
  'Exports', 'Trading', 'Enterprises', 'Associates', 'Consultants', 'Services', 'Systems', 'Ventures', 'Solutions', 'Works',
];

/**
 * Curated clusters of similar/confusable fictional names so fuzzy search,
 * typo tolerance, phonetic variation, and previous-name ranking can be tested reliably.
 */
const SIMILARITY_CLUSTERS = [
  {
    cluster: 'kaveri-tech',
    industryIndex: 0,
    stateCode: 'KA',
    entries: [
      { registeredName: 'Kaveri Technologies Private Limited', status: 'Active', previousNames: [{ name: 'Kaveri Soft Systems Private Limited', changedOn: '2021-04-12', reason: 'Alignment with new core product vertical' }] },
      { registeredName: 'Kaveri Tech Solutions Private Limited', status: 'Active', previousNames: [{ name: 'Cauvery IT Services Private Limited', changedOn: '2022-07-19', reason: 'Strategic rebranding following business expansion' }] },
      { registeredName: 'Cauvery Techno Systems Private Limited', status: 'Inactive for e-filing', previousNames: [] },
      { registeredName: 'Kavery Digital Labs Private Limited', status: 'Active', previousNames: [{ name: 'Kavery Web Studio Private Limited', changedOn: '2020-11-03', reason: 'Simplification of registered brand name' }] },
    ],
  },
  {
    cluster: 'deccan-logistics',
    industryIndex: 8,
    stateCode: 'TG',
    entries: [
      { registeredName: 'Deccan Logistics Private Limited', status: 'Active', previousNames: [{ name: 'Deccan Road Carriers Private Limited', changedOn: '2019-06-18', reason: 'Transition to holding and multi-sector operations' }] },
      { registeredName: 'Deccan Logix India Private Limited', status: 'Active', previousNames: [] },
      { registeredName: 'Dekkan Freight & Logistics Limited', status: 'Active', listingType: 'Unlisted', companyClass: 'Public', previousNames: [{ name: 'Dekkan Cargo Movers Private Limited', changedOn: '2018-09-25', reason: 'Conversion of entity structure and legal classification' }] },
      { registeredName: 'Deccan Express Logistics Private Limited', status: 'Strike Off', previousNames: [] },
    ],
  },
  {
    cluster: 'bharat-finserv',
    industryIndex: 2,
    stateCode: 'MH',
    entries: [
      { registeredName: 'Bharat Finserve Private Limited', status: 'Active', previousNames: [{ name: 'Bharat Credit Holdings Private Limited', changedOn: '2021-02-14', reason: 'Strategic rebranding following business expansion' }] },
      { registeredName: 'Bharat Finserv Capital Limited', status: 'Active', listingType: 'Listed', companyClass: 'Public', previousNames: [{ name: 'Bharat Commercial Finance Limited', changedOn: '2017-08-30', reason: 'Post-merger corporate identity consolidation' }] },
      { registeredName: 'Bharath Financial Services Private Limited', status: 'Dormant', previousNames: [] },
      { registeredName: 'Bharat FinTech Advisory Private Limited', status: 'Active', previousNames: [] },
    ],
  },
  {
    cluster: 'solaris-energy',
    industryIndex: 6,
    stateCode: 'GJ',
    entries: [
      { registeredName: 'Solaris Renewables Private Limited', status: 'Active', previousNames: [] },
      { registeredName: 'Solarys Energy India Limited', status: 'Active', listingType: 'Unlisted', companyClass: 'Public', previousNames: [{ name: 'Solarys Power Projects Private Limited', changedOn: '2020-03-11', reason: 'Conversion of entity structure and legal classification' }] },
      { registeredName: 'Solaris Green Power Private Limited', status: 'Under Liquidation', previousNames: [{ name: 'Solaris Wind Farms Private Limited', changedOn: '2018-12-05', reason: 'Alignment with new core product vertical' }] },
      { registeredName: 'Solaire Solar Ventures Private Limited', status: 'Active', previousNames: [] },
    ],
  },
  {
    cluster: 'sahyadri-agro',
    industryIndex: 9,
    stateCode: 'MH',
    entries: [
      { registeredName: 'Sahyadri Agro Foods Private Limited', status: 'Active', previousNames: [{ name: 'Sahyadri Grain Exports Private Limited', changedOn: '2019-10-22', reason: 'Strategic rebranding following business expansion' }] },
      { registeredName: 'Sahyadri Agri Ventures Private Limited', status: 'Active', previousNames: [] },
      { registeredName: 'Sahayadri Farms & Produce Limited', status: 'Active', listingType: 'Unlisted', companyClass: 'Public', previousNames: [] },
      { registeredName: 'Sahyadri Organics Private Limited', status: 'Amalgamated', previousNames: [{ name: 'Sahyadri Herbal Extracts Private Limited', changedOn: '2017-05-08', reason: 'Post-merger corporate identity consolidation' }] },
    ],
  },
  {
    cluster: 'trident-infra',
    industryIndex: 10,
    stateCode: 'DL',
    entries: [
      { registeredName: 'Trident Infrastructure Limited', status: 'Active', listingType: 'Listed', companyClass: 'Public', previousNames: [{ name: 'Trident Builders & Contractors Limited', changedOn: '2016-01-20', reason: 'Simplification of registered brand name' }] },
      { registeredName: 'Trident Infraworks Private Limited', status: 'Active', previousNames: [] },
      { registeredName: 'Trydent Buildcon Private Limited', status: 'Strike Off', previousNames: [] },
      { registeredName: 'Trident Civil Projects Private Limited', status: 'Active', previousNames: [] },
    ],
  },
  {
    cluster: 'veridian-pharma',
    industryIndex: 4,
    stateCode: 'TG',
    entries: [
      { registeredName: 'Veridian Pharmaceuticals Limited', status: 'Active', listingType: 'Unlisted', companyClass: 'Public', previousNames: [{ name: 'Veridian Formulations Private Limited', changedOn: '2019-03-17', reason: 'Conversion of entity structure and legal classification' }] },
      { registeredName: 'Viridian Pharma Labs Private Limited', status: 'Active', previousNames: [] },
      { registeredName: 'Veridian Lifesciences Private Limited', status: 'Active', previousNames: [{ name: 'Veridian Clinical Research Private Limited', changedOn: '2022-01-28', reason: 'Alignment with new core product vertical' }] },
      { registeredName: 'Verridian BioMed Private Limited', status: 'Dormant', previousNames: [] },
    ],
  },
  {
    cluster: 'malabar-textiles',
    industryIndex: 13,
    stateCode: 'KL',
    entries: [
      { registeredName: 'Malabar Textiles Private Limited', status: 'Active', previousNames: [{ name: 'Malabar Cotton Mills Private Limited', changedOn: '2015-09-09', reason: 'Strategic rebranding following business expansion' }] },
      { registeredName: 'Malabar Fabrics & Looms Private Limited', status: 'Inactive for e-filing', previousNames: [] },
      { registeredName: 'Malabarr Apparel India Private Limited', status: 'Active', previousNames: [] },
      { registeredName: 'Malabar Heritage Weaves Limited', status: 'Active', listingType: 'Unlisted', companyClass: 'Public', previousNames: [] },
    ],
  },
  {
    cluster: 'aravalli-metals',
    industryIndex: 14,
    stateCode: 'RJ',
    entries: [
      { registeredName: 'Aravalli Metals & Alloys Limited', status: 'Active', listingType: 'Unlisted', companyClass: 'Public', previousNames: [{ name: 'Aravalli Foundry Works Private Limited', changedOn: '2018-04-06', reason: 'Conversion of entity structure and legal classification' }] },
      { registeredName: 'Aravali Steelworks Private Limited', status: 'Active', previousNames: [] },
      { registeredName: 'Aravalli Industrial Castings Private Limited', status: 'Amalgamated', previousNames: [] },
      { registeredName: 'Aravally Minerals Private Limited', status: 'Under Liquidation', previousNames: [] },
    ],
  },
];

function pad(value, width) {
  return String(value).padStart(width, '0');
}

function formatDate(year, month, day) {
  return `${year}-${pad(month, 2)}-${pad(day, 2)}`;
}

function makeSlug(name) {
  return name
    .toLowerCase()
    .replace(/private limited|limited|\(opc\)|&/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 22);
}

function classCode(companyClass) {
  if (companyClass === 'Public') return 'PLC';
  if (companyClass === 'One Person Company') return 'OPC';
  return 'PTC';
}

function legalSuffix(companyClass) {
  if (companyClass === 'Public') return 'Limited';
  if (companyClass === 'One Person Company') return '(OPC) Private Limited';
  return 'Private Limited';
}

const usedCins = new Set();
const usedNames = new Set();

function makeUniqueCin(listingType, nicCode, stateCode, year, companyClass, seqHint) {
  const prefix = listingType === 'Listed' ? 'L' : 'U';
  const cls = classCode(companyClass);
  let seq = seqHint;
  while (true) {
    const cin = `${prefix}${nicCode}${stateCode}${year}${cls}${pad(seq % 1000000, 6)}`;
    if (!usedCins.has(cin)) {
      usedCins.add(cin);
      return cin;
    }
    seq += randInt(7, 97);
  }
}

function makeAddress(stateObj) {
  const cityObj = pick(stateObj.cities);
  const plot = randInt(1, 480);
  const floor = randInt(1, 14);
  const street = pick(STREET_NAMES);
  const pinSuffix = pad(randInt(1, 98), 3);
  return {
    city: cityObj.name,
    registeredAddress: `Plot ${plot}, Floor ${floor}, ${street}, ${cityObj.name}, ${stateObj.name}`,
    pinCode: `${cityObj.pinPrefix}${pinSuffix}`,
  };
}

function makeCapitals(companyClass, listingType) {
  let authorizedLakhs;
  if (listingType === 'Listed') {
    authorizedLakhs = pick([2500, 5000, 7500, 12000, 20000]);
  } else if (companyClass === 'Public') {
    authorizedLakhs = pick([100, 250, 500, 1000, 1500]);
  } else if (companyClass === 'One Person Company') {
    authorizedLakhs = pick([1, 5, 10, 15]);
  } else {
    authorizedLakhs = pick([1, 5, 10, 25, 50, 100, 250, 500]);
  }
  const authorizedCapitalInr = authorizedLakhs * 100000;
  const ratio = pick([0.1, 0.25, 0.5, 0.75, 0.85, 1.0]);
  const paidUpCapitalInr = Math.max(100000, Math.round((authorizedCapitalInr * ratio) / 100000) * 100000);
  return { authorizedCapitalInr, paidUpCapitalInr };
}

const companies = [];
let seqCounter = 100421;

// 1. Insert curated similarity clusters first (36 records across 9 clusters)
for (const group of SIMILARITY_CLUSTERS) {
  const industry = INDUSTRIES[group.industryIndex];
  const stateObj = STATES.find((s) => s.code === group.stateCode);

  for (const entry of group.entries) {
    const companyClass = entry.companyClass ?? 'Private';
    const listingType = entry.listingType ?? 'Unlisted';
    const earliestChangeYear =
      entry.previousNames.length > 0
        ? Math.min(...entry.previousNames.map((p) => Number(p.changedOn.slice(0, 4))))
        : 2022;
    const incYear = randInt(Math.max(1998, earliestChangeYear - 11), Math.min(2014, earliestChangeYear - 2));
    const incorporationDate = formatDate(incYear, randInt(1, 12), randInt(1, 28));
    const address = makeAddress(stateObj);
    const capitals = makeCapitals(companyClass, listingType);
    const cin = makeUniqueCin(listingType, industry.nicCode, stateObj.code, incYear, companyClass, seqCounter);
    seqCounter += randInt(137, 891);

    const id = `CMP-${pad(companies.length + 1, 4)}`;
    usedNames.add(entry.registeredName.toLowerCase());

    companies.push({
      id,
      registrationNumber: cin,
      registeredName: entry.registeredName,
      previousNames: entry.previousNames,
      status: entry.status,
      state: stateObj.name,
      stateCode: stateObj.code,
      roc: stateObj.roc,
      city: address.city,
      registeredAddress: address.registeredAddress,
      pinCode: address.pinCode,
      incorporationDate,
      industry: industry.name,
      nicCode: industry.nicCode,
      companyClass,
      category: 'Company limited by Shares',
      listingType,
      authorizedCapitalInr: capitals.authorizedCapitalInr,
      paidUpCapitalInr: capitals.paidUpCapitalInr,
      email: `compliance@${makeSlug(entry.registeredName)}.example.in`,
      similarityCluster: group.cluster,
    });
  }
}

// 2. Generate remaining records to reach exactly TOTAL_RECORDS (600)
let attempts = 0;
while (companies.length < TOTAL_RECORDS) {
  attempts += 1;
  if (attempts > 50000) {
    throw new Error('Exceeded max attempts while generating unique company names.');
  }

  const stateObj = pickWeighted(STATES.map((s) => ({ value: s, weight: s.weight })));
  const industry = pick(INDUSTRIES);
  const status = pickWeighted(STATUS_WEIGHTS);
  const companyClass = pickWeighted([
    { value: 'Private', weight: 78 },
    { value: 'Public', weight: 16 },
    { value: 'One Person Company', weight: 6 },
  ]);
  const listingType =
    companyClass === 'Public' && rng() < 0.28 ? 'Listed' : 'Unlisted';
  const category =
    companyClass !== 'One Person Company' && rng() < 0.04
      ? 'Company limited by Guarantee'
      : 'Company limited by Shares';

  const prefix = pick(PREFIXES);
  const modifier = pick(MODIFIERS);
  const stem = pick(industry.stems);
  const suffix = legalSuffix(companyClass);

  const baseName = modifier ? `${prefix} ${modifier} ${stem}` : `${prefix} ${stem}`;
  const registeredName = `${baseName} ${suffix}`.replace(/\s+/g, ' ').trim();

  if (usedNames.has(registeredName.toLowerCase())) continue;
  usedNames.add(registeredName.toLowerCase());

  const incYear = randInt(1992, 2024);
  const incMonth = randInt(1, 12);
  const incDay = randInt(1, 28);
  const incorporationDate = formatDate(incYear, incMonth, incDay);

  // Assign 1 or 2 previous names to ~38% of companies eligible (incorporated before 2023)
  const previousNames = [];
  if (incYear <= 2022 && rng() < 0.38) {
    const numRenames = incYear <= 2016 && rng() < 0.3 ? 2 : 1;
    const minYear = incYear + 1;
    const maxYear = 2025;
    const changeYears = [];
    for (let i = 0; i < numRenames; i++) {
      const startY = i === 0 ? minYear : Math.min(maxYear, changeYears[i - 1] + 2);
      if (startY <= maxYear) {
        changeYears.push(randInt(startY, maxYear));
      }
    }

    const usedPrevNames = new Set([registeredName.toLowerCase()]);
    for (let i = 0; i < changeYears.length; i++) {
      const oldStem = pick(OLD_STEM_SWAPS);
      const oldSuffix =
        i === 0 && companyClass === 'Public' && rng() < 0.5
          ? 'Private Limited'
          : suffix;
      const oldModifier = rng() < 0.35 ? 'India ' : '';
      const candidate = `${prefix} ${oldModifier}${oldStem} ${oldSuffix}`.replace(/\s+/g, ' ').trim();
      if (!usedPrevNames.has(candidate.toLowerCase())) {
        usedPrevNames.add(candidate.toLowerCase());
        previousNames.push({
          name: candidate,
          changedOn: formatDate(changeYears[i], randInt(1, 12), randInt(1, 28)),
          reason: pick(RENAME_REASONS),
        });
      }
    }
  }

  const address = makeAddress(stateObj);
  const capitals = makeCapitals(companyClass, listingType);
  const cin = makeUniqueCin(listingType, industry.nicCode, stateObj.code, incYear, companyClass, seqCounter);
  seqCounter += randInt(113, 1249);

  const id = `CMP-${pad(companies.length + 1, 4)}`;
  companies.push({
    id,
    registrationNumber: cin,
    registeredName,
    previousNames,
    status,
    state: stateObj.name,
    stateCode: stateObj.code,
    roc: stateObj.roc,
    city: address.city,
    registeredAddress: address.registeredAddress,
    pinCode: address.pinCode,
    incorporationDate,
    industry: industry.name,
    nicCode: industry.nicCode,
    companyClass,
    category,
    listingType,
    authorizedCapitalInr: capitals.authorizedCapitalInr,
    paidUpCapitalInr: capitals.paidUpCapitalInr,
    email: `compliance@${makeSlug(registeredName)}.example.in`,
  });
}

mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
writeFileSync(OUTPUT_PATH, JSON.stringify(companies, null, 2) + '\n', 'utf8');

const withPrevNames = companies.filter((c) => c.previousNames.length > 0).length;
console.log(
  `Generated ${companies.length} fictional Indian company records (${withPrevNames} with previous names) -> ${OUTPUT_PATH}`,
);
