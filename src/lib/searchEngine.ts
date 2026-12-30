import Fuse from 'fuse.js';
import type {
  Company,
  CompanySearchResult,
  MatchReason,
  SearchMatchDetail,
} from '@/types';

interface IndexedToken {
  text: string;
  lower: string;
  start: number;
  end: number; // inclusive
  isStopWord: boolean;
}

const STOP_WORDS = new Set([
  'private',
  'limited',
  'pvt',
  'ltd',
  'opc',
  'india',
  'and',
  'the',
  'of',
  'co',
]);

const SUGGESTION_FUSE_OPTIONS = {
  includeScore: true,
  ignoreLocation: true,
  minMatchCharLength: 2,
  threshold: 0.52,
  distance: 180,
  keys: [
    { name: 'registeredName', weight: 0.55 },
    { name: 'previousNames.name', weight: 0.3 },
    { name: 'registrationNumber', weight: 0.15 },
  ],
};

function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function normalizeText(value: string): string {
  return normalizeWhitespace(value).toLowerCase();
}

function normalizeCompact(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeCin(value: string): string {
  return value.replace(/\s+/g, '').toUpperCase();
}

function tokenizeWithOffsets(value: string): IndexedToken[] {
  const tokens: IndexedToken[] = [];
  const regex = /[a-zA-Z0-9]+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(value)) !== null) {
    const text = match[0];
    const lower = text.toLowerCase();
    tokens.push({
      text,
      lower,
      start: match.index,
      end: match.index + text.length - 1,
      isStopWord: STOP_WORDS.has(lower),
    });
  }
  return tokens;
}

function mergeIndices(indices: ReadonlyArray<readonly [number, number]>): Array<[number, number]> {
  if (indices.length === 0) return [];
  const sorted = [...indices]
    .map(([start, end]): [number, number] => [start, end])
    .sort((a, b) => a[0] - b[0]);

  const merged: Array<[number, number]> = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];
    if (start <= last[1] + 1) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}

/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) distance.
 * Treats insertion, deletion, substitution, and adjacent transposition each as 1 edit.
 */
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost, // substitution
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1); // adjacent transposition
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function maxAllowedEdits(queryTokenLength: number): number {
  if (queryTokenLength <= 2) return 0;
  if (queryTokenLength <= 4) return 1;
  if (queryTokenLength <= 10) return 2;
  return 3;
}

/**
 * Finds the exact character range [start, end] in `original` matching a
 * whitespace-normalized substring query (even if `query` had extra internal spaces).
 */
function findNormalizedPhraseRange(original: string, normalizedQuery: string): [number, number] | null {
  if (!normalizedQuery || normalizedQuery.length > 160) return null;
  const escaped = normalizedQuery
    .split(' ')
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('\\s+');
  const regex = new RegExp(escaped, 'i');
  const match = regex.exec(original);
  if (!match) return null;
  return [match.index, match.index + match[0].length - 1];
}

interface TokenMatchEvaluation {
  matched: boolean;
  /** Lower is better (0 = exact, ~0.04 = prefix, ~0.12 = substring, ~0.2-0.6 = fuzzy). */
  qualityScore: number;
  editDistance: number;
  kind: 'exact' | 'prefix' | 'substring' | 'fuzzy';
  indices: Array<[number, number]>;
  correctionPair?: { from: string; to: string };
}

function evaluateTokenAgainstField(
  qToken: IndexedToken,
  fieldTokens: readonly IndexedToken[],
): TokenMatchEvaluation | null {
  const q = qToken.lower;
  const maxEdits = maxAllowedEdits(q.length);

  let best: TokenMatchEvaluation | null = null;

  for (const fToken of fieldTokens) {
    const f = fToken.lower;
    let candidate: TokenMatchEvaluation | null = null;

    if (f === q) {
      candidate = {
        matched: true,
        qualityScore: 0,
        editDistance: 0,
        kind: 'exact',
        indices: [[fToken.start, fToken.end]],
      };
    } else if (q.length >= 2 && f.startsWith(q)) {
      const lengthDiff = f.length - q.length;
      const ratio = lengthDiff / Math.max(1, f.length);
      candidate = {
        matched: true,
        qualityScore: 0.04 + ratio * 0.12,
        editDistance: 0,
        kind: 'prefix',
        indices: [[fToken.start, fToken.start + q.length - 1]],
      };
    } else if (q.length >= 3 && f.includes(q)) {
      const pos = f.indexOf(q);
      candidate = {
        matched: true,
        qualityScore: 0.16 + (f.length - q.length) / Math.max(1, f.length * 6),
        editDistance: 0,
        kind: 'substring',
        indices: [[fToken.start + pos, fToken.start + pos + q.length - 1]],
      };
    } else if (maxEdits > 0 && Math.abs(f.length - q.length) <= maxEdits) {
      const dist = damerauLevenshtein(q, f);
      // Extra guard: avoid matching wildly different words of length 3–4 (e.g. "hut" vs "bat")
      const ratio = dist / Math.max(q.length, f.length);
      const allowed = dist <= maxEdits && ratio <= (q.length <= 4 ? 0.34 : 0.42);
      if (allowed) {
        candidate = {
          matched: true,
          qualityScore: 0.22 + ratio * 0.52,
          editDistance: dist,
          kind: 'fuzzy',
          indices: [[fToken.start, fToken.end]],
          correctionPair: { from: qToken.text, to: fToken.text },
        };
      }
    } else if (q.length >= 4 && q.length <= 40 && f.length >= 4 && q.length <= f.length + maxEdits) {
      // Check fuzzy prefix for truncated misspelled words (e.g., "Techonol" -> "Technologies")
      const sliceLen = Math.min(f.length, q.length);
      const fPrefix = f.slice(0, sliceLen);
      const dist = damerauLevenshtein(q, fPrefix);
      const allowed = dist <= Math.min(2, maxEdits) && dist / Math.max(1, q.length) <= 0.34;
      if (allowed) {
        candidate = {
          matched: true,
          qualityScore: 0.3 + (dist / q.length) * 0.48 + (f.length - sliceLen) * 0.008,
          editDistance: dist,
          kind: 'fuzzy',
          indices: [[fToken.start, fToken.start + sliceLen - 1]],
          correctionPair: { from: qToken.text, to: fToken.text },
        };
      }
    }

    if (candidate && (!best || candidate.qualityScore < best.qualityScore)) {
      best = candidate;
      if (best.qualityScore === 0) break;
    }
  }

  return best;
}

interface TextFieldEvaluation {
  score: number;
  reason: MatchReason;
  editDistance: number;
  indices: Array<[number, number]>;
  corrections: Array<{ from: string; to: string }>;
  allExact: boolean;
  allPrefixOrExact: boolean;
}

function evaluateTextField(
  entry: IndexedTextEntry,
  normalizedQuery: string,
  compactQuery: string,
  queryTokens: readonly IndexedToken[],
  isPreviousName: boolean,
): TextFieldEvaluation | null {
  const originalValue = entry.original;
  const fieldTokens = entry.tokens;
  const normalizedValue = entry.normalized;
  const compactValue = entry.compact;

  // 1. Exact normalized match
  if (normalizedValue === normalizedQuery) {
    return {
      score: isPreviousName ? 0.03 : 0.01,
      reason: isPreviousName ? 'exact-previous-name' : 'exact-name',
      editDistance: 0,
      indices: [[0, originalValue.length - 1]],
      corrections: [],
      allExact: true,
      allPrefixOrExact: true,
    };
  }

  // 2. Compact exact match (e.g., "bharatfinserve" or "kaveri-tech")
  if (compactQuery.length >= 6 && compactQuery.length <= 120 && compactValue === compactQuery) {
    return {
      score: isPreviousName ? 0.035 : 0.015,
      reason: isPreviousName ? 'exact-previous-name' : 'exact-name',
      editDistance: 0,
      indices: [[0, originalValue.length - 1]],
      corrections: [],
      allExact: true,
      allPrefixOrExact: true,
    };
  }

  // 3. Exact phrase prefix match on registered name
  if (
    !isPreviousName &&
    normalizedQuery.length >= 2 &&
    normalizedQuery.length <= normalizedValue.length &&
    normalizedValue.startsWith(normalizedQuery)
  ) {
    const range = findNormalizedPhraseRange(originalValue, normalizedQuery);
    const lengthGap = Math.max(0, normalizedValue.length - normalizedQuery.length);
    return {
      score: 0.09 + Math.min(0.05, lengthGap / 900),
      reason: 'prefix-name',
      editDistance: 0,
      indices: range ? [range] : [[0, Math.min(originalValue.length - 1, normalizedQuery.length - 1)]],
      corrections: [],
      allExact: false,
      allPrefixOrExact: true,
    };
  }

  // 4. Exact normalized phrase substring match
  const phraseRange =
    normalizedQuery.length >= 2 && normalizedQuery.length <= normalizedValue.length + 10
      ? findNormalizedPhraseRange(originalValue, normalizedQuery)
      : null;
  if (phraseRange) {
    const isStart = phraseRange[0] === 0;
    const base = isPreviousName ? (isStart ? 0.27 : 0.31) : isStart ? 0.1 : 0.2;
    const brevityBonus = Math.min(0.05, (normalizedValue.length - normalizedQuery.length) / 1000);
    return {
      score: base + brevityBonus,
      reason: isPreviousName ? 'partial-previous-name' : isStart ? 'prefix-name' : 'partial-name',
      editDistance: 0,
      indices: [phraseRange],
      corrections: [],
      allExact: false,
      allPrefixOrExact: isStart,
    };
  }

  // 5. Compact phrase substring match (missing space, e.g. "deccanlogistics")
  if (
    compactQuery.length >= 7 &&
    compactQuery.length <= compactValue.length &&
    compactValue.includes(compactQuery)
  ) {
    const matchedIndices = fieldTokens
      .filter((ft) => compactQuery.includes(ft.lower) || ft.lower.includes(compactQuery))
      .map((ft): [number, number] => [ft.start, ft.end]);
    return {
      score: isPreviousName ? 0.33 : 0.24,
      reason: isPreviousName ? 'partial-previous-name' : 'partial-name',
      editDistance: 0,
      indices: matchedIndices.length > 0 ? mergeIndices(matchedIndices) : [[0, originalValue.length - 1]],
      corrections: [],
      allExact: false,
      allPrefixOrExact: false,
    };
  }

  // 6. Token-level Damerau-Levenshtein matching
  const distinctiveQueryTokens = queryTokens.filter((t) => !t.isStopWord);
  const activeQueryTokens = distinctiveQueryTokens.length > 0 ? distinctiveQueryTokens : queryTokens;

  let weightedQualitySum = 0;
  let totalWeight = 0;
  let distinctiveMatched = 0;
  let totalEdits = 0;
  let exactCount = 0;
  let fuzzyCount = 0;
  let prefixOrExactCount = 0;
  const collectedIndices: Array<[number, number]> = [];
  const corrections: Array<{ from: string; to: string }> = [];

  for (const qt of queryTokens) {
    const weight = qt.isStopWord && distinctiveQueryTokens.length > 0 ? 0.12 : 1.0;
    totalWeight += weight;

    const evalResult = evaluateTokenAgainstField(qt, fieldTokens);
    if (evalResult && evalResult.matched) {
      weightedQualitySum += weight * evalResult.qualityScore;
      collectedIndices.push(...evalResult.indices);
      totalEdits += evalResult.editDistance;
      if (!qt.isStopWord || distinctiveQueryTokens.length === 0) {
        distinctiveMatched += 1;
      }
      if (evalResult.kind === 'exact') {
        exactCount += 1;
        prefixOrExactCount += 1;
      } else if (evalResult.kind === 'prefix') {
        prefixOrExactCount += 1;
      } else if (evalResult.kind === 'fuzzy') {
        fuzzyCount += 1;
        if (evalResult.correctionPair) corrections.push(evalResult.correctionPair);
      }
    } else {
      // Unmatched query token incurs full miss penalty
      weightedQualitySum += weight * 1.0;
    }
  }

  // Guard against false positives on unrelated multi-word searches:
  // Every distinctive token must match for 1-2 word queries; for 3+ words require >= 75% coverage
  const coverage = distinctiveMatched / Math.max(1, activeQueryTokens.length);
  const minRequiredCoverage = activeQueryTokens.length <= 2 ? 1.0 : 0.75;
  if (coverage < minRequiredCoverage) {
    return null;
  }

  // Require average quality to be tight enough to reject accidental noise
  const avgQuality = weightedQualitySum / Math.max(1, totalWeight);
  if (avgQuality > 0.52) {
    return null;
  }

  const allDistinctiveExact =
    distinctiveMatched === activeQueryTokens.length && fuzzyCount === 0 && exactCount >= activeQueryTokens.length;
  const allPrefixOrExact =
    distinctiveMatched === activeQueryTokens.length &&
    fuzzyCount === 0 &&
    prefixOrExactCount >= activeQueryTokens.length;

  // Differentiate similar names by rewarding shorter names / fewer extra distinctive words
  const extraDistinctiveFieldTokens = Math.max(
    0,
    entry.distinctiveFieldCount - activeQueryTokens.length,
  );
  const specificityPenalty = Math.min(0.05, extraDistinctiveFieldTokens * 0.01);
  const coveragePenalty = (1 - coverage) * 0.14;

  // Map cleanly into tiered score bands so exact/prefix/partial phrase always rank above fuzzy
  const bandBase = isPreviousName
    ? fuzzyCount === 0
      ? 0.34
      : 0.48
    : fuzzyCount === 0
      ? 0.25
      : 0.37;

  const finalScore = Math.min(
    0.85,
    bandBase + avgQuality * 0.24 + coveragePenalty + specificityPenalty,
  );

  const reason: MatchReason = isPreviousName
    ? fuzzyCount === 0
      ? 'partial-previous-name'
      : 'fuzzy-previous-name'
    : fuzzyCount === 0
      ? 'partial-name'
      : 'fuzzy-name';

  return {
    score: finalScore,
    reason,
    editDistance: totalEdits,
    indices: mergeIndices(collectedIndices),
    corrections,
    allExact: allDistinctiveExact,
    allPrefixOrExact,
  };
}

function formatMatchExplanation(primary: SearchMatchDetail, rawQuery: string): string {
  const editsLabel =
    primary.editDistance && primary.editDistance > 0
      ? `${primary.editDistance} ${primary.editDistance === 1 ? 'edit' : 'edits'}`
      : null;

  switch (primary.reason) {
    case 'exact-cin':
      return 'Exact CIN registration number match';
    case 'prefix-cin':
      return `CIN starts with “${normalizeCin(rawQuery)}”`;
    case 'partial-cin':
      return `CIN contains “${normalizeCin(rawQuery)}”`;
    case 'exact-name':
      return 'Exact registered company name match';
    case 'prefix-name':
      return 'Registered name starts with search query';
    case 'partial-name':
      return 'Partial match on registered company name';
    case 'fuzzy-name':
      return editsLabel
        ? `Close spelling match on registered name (${editsLabel})`
        : 'Fuzzy match on registered company name';
    case 'exact-previous-name':
      return `Exact previous name match: ${primary.matchedValue}`;
    case 'partial-previous-name':
      return `Matched previous name: ${primary.matchedValue}`;
    case 'fuzzy-previous-name':
      return editsLabel
        ? `Close spelling match on previous name: ${primary.matchedValue} (${editsLabel})`
        : `Fuzzy match on previous name: ${primary.matchedValue}`;
    default:
      return 'Matched search query';
  }
}

interface IndexedTextEntry {
  original: string;
  normalized: string;
  compact: string;
  tokens: IndexedToken[];
  distinctiveFieldCount: number;
}

interface IndexedCompany {
  company: Company;
  nameEntry: IndexedTextEntry;
  previousEntries: IndexedTextEntry[];
}

function buildIndexedTextEntry(original: string): IndexedTextEntry {
  const tokens = tokenizeWithOffsets(original);
  return {
    original,
    normalized: normalizeText(original),
    compact: normalizeCompact(original),
    tokens,
    distinctiveFieldCount: tokens.filter((t) => !t.isStopWord).length,
  };
}

export class CompanySearchEngine {
  private readonly indexed: readonly IndexedCompany[];
  private readonly companies: readonly Company[];
  private readonly suggestionFuse: Fuse<Company>;

  constructor(companies: readonly Company[]) {
    this.companies = companies;
    this.indexed = companies.map((company) => ({
      company,
      nameEntry: buildIndexedTextEntry(company.registeredName),
      previousEntries: company.previousNames.map((prev) => buildIndexedTextEntry(prev.name)),
    }));
    this.suggestionFuse = new Fuse(companies, SUGGESTION_FUSE_OPTIONS);
  }

  search(rawQuery: string): CompanySearchResult[] {
    const normalizedQuery = normalizeText(rawQuery);
    if (!normalizedQuery) {
      return this.companies.map((company) => ({
        company,
        score: 0,
        matches: [],
      }));
    }

    const compactQuery = normalizeCompact(normalizedQuery);
    const queryTokens = tokenizeWithOffsets(normalizedQuery).slice(0, 16);
    const compactCinQuery = normalizeCin(rawQuery);
    const canMatchCin =
      compactCinQuery.length >= 3 &&
      compactCinQuery.length <= 32 &&
      /^[A-Z0-9]+$/.test(compactCinQuery);

    const results: CompanySearchResult[] = [];

    for (const entry of this.indexed) {
      const { company, nameEntry, previousEntries } = entry;
      const matches: SearchMatchDetail[] = [];
      let bestScore = Infinity;
      let primaryDetail: SearchMatchDetail | null = null;

      // 1. Registration Number (CIN) check
      if (canMatchCin) {
        const cin = company.registrationNumber;
        if (cin === compactCinQuery) {
          const detail: SearchMatchDetail = {
            field: 'registrationNumber',
            matchedValue: cin,
            indices: [[0, cin.length - 1]],
            isExact: true,
            reason: 'exact-cin',
            editDistance: 0,
          };
          matches.push(detail);
          bestScore = 0;
          primaryDetail = detail;
        } else if (cin.startsWith(compactCinQuery)) {
          const detail: SearchMatchDetail = {
            field: 'registrationNumber',
            matchedValue: cin,
            indices: [[0, compactCinQuery.length - 1]],
            isExact: false,
            reason: 'prefix-cin',
            editDistance: 0,
          };
          matches.push(detail);
          const score = 0.05 + (cin.length - compactCinQuery.length) * 0.0015;
          if (score < bestScore) {
            bestScore = score;
            primaryDetail = detail;
          }
        } else {
          const idx = cin.indexOf(compactCinQuery);
          if (idx !== -1 && compactCinQuery.length >= 4) {
            const detail: SearchMatchDetail = {
              field: 'registrationNumber',
              matchedValue: cin,
              indices: [[idx, idx + compactCinQuery.length - 1]],
              isExact: false,
              reason: 'partial-cin',
              editDistance: 0,
            };
            matches.push(detail);
            const score = 0.15 + Math.min(0.04, idx * 0.002);
            if (score < bestScore) {
              bestScore = score;
              primaryDetail = detail;
            }
          }
        }
      }

      // 2. Registered Company Name check
      if (queryTokens.length > 0) {
        const nameEval = evaluateTextField(
          nameEntry,
          normalizedQuery,
          compactQuery,
          queryTokens,
          false,
        );
        if (nameEval) {
          const detail: SearchMatchDetail = {
            field: 'registeredName',
            matchedValue: company.registeredName,
            indices: nameEval.indices,
            isExact: nameEval.reason === 'exact-name',
            reason: nameEval.reason,
            editDistance: nameEval.editDistance,
          };
          matches.push(detail);
          if (nameEval.score < bestScore) {
            bestScore = nameEval.score;
            primaryDetail = detail;
          }
        }

        // 3. Previous Company Names check
        let bestPrevDetail: SearchMatchDetail | null = null;
        let bestPrevScore = Infinity;
        for (const prev of previousEntries) {
          const prevEval = evaluateTextField(
            prev,
            normalizedQuery,
            compactQuery,
            queryTokens,
            true,
          );
          if (prevEval && prevEval.score < bestPrevScore) {
            bestPrevScore = prevEval.score;
            bestPrevDetail = {
              field: 'previousName',
              matchedValue: prev.original,
              indices: prevEval.indices,
              isExact: prevEval.reason === 'exact-previous-name',
              reason: prevEval.reason,
              editDistance: prevEval.editDistance,
            };
          }
        }

        if (bestPrevDetail) {
          matches.push(bestPrevDetail);
          if (bestPrevScore < bestScore) {
            bestScore = bestPrevScore;
            primaryDetail = bestPrevDetail;
          }
        }
      }

      if (primaryDetail && Number.isFinite(bestScore)) {
        results.push({
          company,
          score: Number(bestScore.toFixed(4)),
          matches,
          primaryReason: primaryDetail.reason,
          matchExplanation: formatMatchExplanation(primaryDetail, rawQuery),
        });
      }
    }

    return results.sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return a.company.registeredName.localeCompare(b.company.registeredName);
    });
  }

  /**
   * Provides relaxed fuzzy suggestions when a search yields zero standard results.
   */
  suggest(rawQuery: string, limit = 3): Company[] {
    const normalized = normalizeText(rawQuery);
    if (normalized.length < 3 || normalized.length > 100) return [];
    const candidates = this.suggestionFuse.search(normalized, { limit: limit * 2 });

    // Filter out totally unrelated noise using a loose Damerau-Levenshtein sanity check
    const qFirst = tokenizeWithOffsets(normalized)[0]?.lower ?? '';
    const filtered = candidates.filter((item) => {
      if ((item.score ?? 1) <= 0.45) return true;
      const firstToken = tokenizeWithOffsets(item.item.registeredName)[0]?.lower ?? '';
      return qFirst.length >= 4 && damerauLevenshtein(qFirst, firstToken) <= 3;
    });

    return filtered.slice(0, limit).map((r) => r.item);
  }
}

export function createSearchEngine(companies: readonly Company[]): CompanySearchEngine {
  return new CompanySearchEngine(companies);
}
