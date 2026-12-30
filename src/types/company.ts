export const COMPANY_STATUSES = [
  'Active',
  'Strike Off',
  'Under Liquidation',
  'Amalgamated',
] as const;

export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

export const INDIAN_STATES = [
  'Delhi',
  'Gujarat',
  'Karnataka',
  'Kerala',
  'Maharashtra',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
] as const;

export type IndianState = (typeof INDIAN_STATES)[number];

export const COMPANY_CLASSES = [
  'Private',
  'Public',
  'One Person Company',
] as const;

export type CompanyClass = (typeof COMPANY_CLASSES)[number];

export const LISTING_TYPES = ['Listed', 'Unlisted'] as const;

export type ListingType = (typeof LISTING_TYPES)[number];

export interface PreviousNameRecord {
  /** Former registered legal name from the source dataset (`old_name`). */
  name: string;
}

export interface Company {
  /** Unique internal identifier (e.g., "CMP-0001"). */
  id: string;
  /** Exact unique 21-character Indian CIN (`company_number`). */
  registrationNumber: string;
  /** Exact current legal registered name (`name`). */
  registeredName: string;
  /** Former legal name(s) preserved from `old_name`. */
  previousNames: PreviousNameRecord[];
  /** Exact compliance / operational status (`status`). */
  status: CompanyStatus;
  /** Exact Indian state / UT of registration (`state`). */
  state: IndianState;
  /** Two-letter MCA/ROC state code extracted from the CIN. */
  stateCode: string;
  /** Registrar of Companies office corresponding to the state. */
  roc: string;
  /** Exact date of incorporation in ISO format (`incorporated`). */
  incorporationDate: string;
  /** 5-digit NIC code extracted from the CIN. */
  nicCode: string;
  /** Legal class derived from the CIN class segment (`PTC`/`PLC`/`OPC`). */
  companyClass: CompanyClass;
  /** Listed or unlisted flag derived from the CIN prefix (`L`/`U`). */
  listingType: ListingType;
  /** Exact paid-up share capital in INR (`paid_up_capital_inr`). */
  paidUpCapitalInr: number;
}

export interface CompanyDatasetMetadata {
  datasetName: string;
  sourceFile: string;
  version: string;
  jurisdiction: 'India';
  isFictional: true;
  disclaimer: string;
  totalRecords: number;
  recordsWithPreviousNames: number;
  statesCount: number;
  statusesCount: number;
  uniqueNamesCount: number;
}

export interface FilterState {
  query: string;
  states: IndianState[];
  statuses: CompanyStatus[];
}

export type SortOption =
  | 'relevance'
  | 'name-asc'
  | 'name-desc'
  | 'date-desc'
  | 'date-asc'
  | 'capital-desc'
  | 'cin-asc';

export type MatchField = 'registeredName' | 'previousName' | 'registrationNumber';

export type MatchReason =
  | 'exact-cin'
  | 'prefix-cin'
  | 'partial-cin'
  | 'exact-name'
  | 'prefix-name'
  | 'partial-name'
  | 'fuzzy-name'
  | 'exact-previous-name'
  | 'partial-previous-name'
  | 'fuzzy-previous-name';

export interface SearchMatchDetail {
  field: MatchField;
  /** Value that matched (for previousName, shows the specific old name). */
  matchedValue: string;
  /** Character index ranges [start, end] inclusive for UI highlighting. */
  indices: Array<[number, number]>;
  isExact?: boolean;
  reason?: MatchReason;
  editDistance?: number;
}

export interface CompanySearchResult {
  company: Company;
  /** Lower score means better match (0 = exact CIN). */
  score: number;
  matches: SearchMatchDetail[];
  /** Human-readable explanation of why this entity matched the search query. */
  matchExplanation?: string;
  /** Structured primary match classification. */
  primaryReason?: MatchReason;
}
