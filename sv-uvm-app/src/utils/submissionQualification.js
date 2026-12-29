// M3.2-01: Canonical Source Comparison & Independent Submission Qualification
// Strictly distinguishes unmodified references, comment/whitespace-only edits, renamed reference TBs,
// incomplete starter code, missing deliverables, ambiguous similarity (REVIEW_REQUIRED), and qualified submissions.
// Honest disclaimer: Automated canonical/token comparison CANNOT prove 100% authorship originality;
// ambiguous high-similarity cases are flagged REVIEW_REQUIRED for human inspection.

import { FIFO_GOLDEN_RTL, FIFO_STARTER_TB, FIFO_REFERENCE_GRADER_TB } from '../data/fifoPlaygroundProject.js';
import { FIFO_STARTER_RTL } from '../data/fifoAssessmentFixtures.js';

/**
 * Strip single-line comments, block comments, normalize line endings, and collapse all whitespace.
 * Optionally normalize module/dumpvars names so trivial renaming of a reference TB is detected.
 */
export function canonicalizeHdlSource(code, options = {}) {
  let s = String(code ?? '');
  s = s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  // Strip block comments /* ... */
  s = s.replace(/\/\*[\s\S]*?\*\//g, ' ');
  // Strip single-line comments // ...
  s = s.replace(/\/\/[^\n]*/g, ' ');
  if (options.normalizeModuleName) {
    s = s.replace(/\bmodule\s+[A-Za-z_][A-Za-z0-9_]*/g, 'module __MOD__');
    s = s.replace(/\$dumpvars\s*\(\s*0\s*,\s*[A-Za-z_][A-Za-z0-9_]*\s*\)/g, '$dumpvars(0,__MOD__)');
  }
  // Collapse all whitespace around tokens
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function tokenizeHdl(canonicalCode) {
  return new Set(
    canonicalCode
      .split(/[^A-Za-z0-9_$']+/)
      .filter(tok => tok.length >= 2)
  );
}

function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 1;
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : Math.round((intersection / union) * 1000) / 1000;
}

const CANON_GOLDEN_RTL = canonicalizeHdlSource(FIFO_GOLDEN_RTL);
const CANON_STARTER_RTL = canonicalizeHdlSource(FIFO_STARTER_RTL);
const CANON_STARTER_TB = canonicalizeHdlSource(FIFO_STARTER_TB);
const CANON_REF_GRADER_TB_NORM = canonicalizeHdlSource(FIFO_REFERENCE_GRADER_TB, { normalizeModuleName: true });
const GOLDEN_RTL_TOKENS = tokenizeHdl(CANON_GOLDEN_RTL);
const REF_TB_TOKENS = tokenizeHdl(CANON_REF_GRADER_TB_NORM);

/**
 * Qualify a student submission for independent Project Credit eligibility.
 * Returns:
 *   { qualified: boolean, status: 'QUALIFIED' | 'CREDIT_DENIED' | 'REVIEW_REQUIRED', code, similarity, reason }
 */
export function qualifySubmission({
  assessmentMode = 'demonstration',
  rtlCode = '',
  tbCode = '',
  referenceSolutionLoaded = false,
} = {}) {
  if (referenceSolutionLoaded) {
    return {
      qualified: false,
      status: 'CREDIT_DENIED',
      code: 'REFERENCE_SOLUTION_LOADED',
      similarity: 1,
      reason: 'Reference solution was loaded into workspace; no independent Project Credit granted.',
    };
  }

  if (assessmentMode === 'demonstration' || assessmentMode === 'guided-lab') {
    return {
      qualified: false,
      status: 'CREDIT_DENIED',
      code: assessmentMode === 'demonstration' ? 'DEMO_MODE_ONLY' : 'GUIDED_LAB_ONLY',
      similarity: null,
      reason: `${assessmentMode} does not grant independent Project Completion Credit.`,
    };
  }

  if (assessmentMode === 'rtl-challenge') {
    const rawRtl = String(rtlCode ?? '');
    if (!rawRtl.trim() || !/\bmodule\s+sync_fifo\b/.test(rawRtl)) {
      return {
        qualified: false,
        status: 'CREDIT_DENIED',
        code: 'MISSING_DELIVERABLES',
        similarity: 0,
        reason: 'Missing required assignment deliverable: module sync_fifo in sync_fifo.sv.',
      };
    }
    const canonRtl = canonicalizeHdlSource(rawRtl);
    if (canonRtl === CANON_STARTER_RTL) {
      return {
        qualified: false,
        status: 'CREDIT_DENIED',
        code: 'INCOMPLETE_STARTER',
        similarity: 0,
        reason: 'Submitted RTL matches unmodified incomplete Starter RTL skeleton.',
      };
    }
    if (canonRtl === CANON_GOLDEN_RTL) {
      const exactRaw = rawRtl.replace(/\r\n/g, '\n') === FIFO_GOLDEN_RTL.replace(/\r\n/g, '\n');
      return {
        qualified: false,
        status: 'CREDIT_DENIED',
        code: exactRaw ? 'UNMODIFIED_REFERENCE' : 'COMMENT_OR_WHITESPACE_ONLY',
        similarity: 1,
        reason: exactRaw
          ? 'Unmodified Golden Reference RTL cannot earn independent Project Credit.'
          : 'Comment-only or whitespace-only modification of Golden Reference RTL cannot earn independent Project Credit.',
      };
    }
    const sim = jaccardSimilarity(tokenizeHdl(canonRtl), GOLDEN_RTL_TOKENS);
    if (sim >= 0.92) {
      return {
        qualified: false,
        status: 'REVIEW_REQUIRED',
        code: 'HIGH_SIMILARITY_REVIEW_REQUIRED',
        similarity: sim,
        reason: `High token similarity (${(sim * 100).toFixed(1)}%) with Golden Reference RTL; automated check cannot certify originality — Review Required.`,
      };
    }
    return {
      qualified: true,
      status: 'QUALIFIED',
      code: 'INDEPENDENT_RTL_QUALIFIED',
      similarity: sim,
      reason: 'RTL submission passed canonical reference exclusion and deliverable checks.',
    };
  }

  if (assessmentMode === 'verification-challenge') {
    const rawTb = String(tbCode ?? '');
    if (!rawTb.trim() || !/\bmodule\s+tb_sync_fifo\b/.test(rawTb)) {
      return {
        qualified: false,
        status: 'CREDIT_DENIED',
        code: 'MISSING_DELIVERABLES',
        similarity: 0,
        reason: 'Missing required assignment deliverable: module tb_sync_fifo in tb_sync_fifo.sv.',
      };
    }
    const canonTb = canonicalizeHdlSource(rawTb);
    if (canonTb === CANON_STARTER_TB) {
      return {
        qualified: false,
        status: 'CREDIT_DENIED',
        code: 'INCOMPLETE_STARTER',
        similarity: 0,
        reason: 'Unmodified Starter Testbench cannot earn independent Verification Challenge Project Credit.',
      };
    }
    const canonTbNorm = canonicalizeHdlSource(rawTb, { normalizeModuleName: true });
    if (canonTbNorm === CANON_REF_GRADER_TB_NORM) {
      return {
        qualified: false,
        status: 'CREDIT_DENIED',
        code: 'REFERENCE_TB_RENAMED',
        similarity: 1,
        reason: 'Renamed or comment/whitespace-edited Reference Grader TB cannot earn independent Verification Challenge Credit.',
      };
    }
    const sim = jaccardSimilarity(tokenizeHdl(canonTbNorm), REF_TB_TOKENS);
    if (sim >= 0.92) {
      return {
        qualified: false,
        status: 'REVIEW_REQUIRED',
        code: 'HIGH_SIMILARITY_REVIEW_REQUIRED',
        similarity: sim,
        reason: `High token similarity (${(sim * 100).toFixed(1)}%) with Reference Grader TB; automated check cannot certify originality — Review Required.`,
      };
    }
    return {
      qualified: true,
      status: 'QUALIFIED',
      code: 'INDEPENDENT_TB_QUALIFIED',
      similarity: sim,
      reason: 'Testbench submission passed canonical reference exclusion and deliverable checks.',
    };
  }

  return {
    qualified: false,
    status: 'CREDIT_DENIED',
    code: 'UNKNOWN_ASSESSMENT_MODE',
    similarity: null,
    reason: `Unknown assessmentMode: ${assessmentMode}`,
  };
}
