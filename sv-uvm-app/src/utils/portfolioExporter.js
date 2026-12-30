// M4-07D Client-Side Engineering Portfolio Exporter (Markdown, JSON, Offline HTML)
// Stored locally, user-initiated export ONLY, supports project selection & privacy scrubbing.
import { computeFourteenDimensionCompetency } from './competencyMatrix14.js';
import { evaluateFinalAssessmentRubric } from '../data/finalAssessment.js';

export function buildPortfolioPayload(progress = {}, options = {}) {
  const anonymize = Boolean(options.anonymizePersonalInfo);
  const selectedIds = Array.isArray(options.selectedProjectIds) ? new Set(options.selectedProjectIds) : null;
  const competency = computeFourteenDimensionCompetency(progress);

  const allProjects = Object.entries(progress.projectEvidence || {}).map(([id, p]) => ({
    projectId: id,
    title: p.title || id,
    status: p.status || 'in-progress',
    provenance: p.provenance || 'Self-Reported',
    creditGranted: Boolean(p.creditGranted),
    score: p.score ?? null,
    runId: p.runId || null,
    verifiedAt: p.verifiedAt || p.completedAt || null,
  }));
  const includedProjects = selectedIds ? allProjects.filter(p => selectedIds.has(p.projectId)) : allProjects;

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    owner: anonymize ? 'Anonymous Learner (PII Scrubbed)' : (options.displayName || 'Local Learner Profile'),
    privacyMode: anonymize ? 'ANONYMIZED' : 'STANDARD',
    trustNotice: '本作品集由使用者本機匯出，每筆紀錄皆誠實標示 Self-Reported / Local Simulation Verified / Instructor Reviewed 證據來源，不代表第三方認證或企業背書。',
    learningSummary: {
      completedChaptersCount: Object.keys(progress.completed || {}).filter(k => progress.completed[k]).length,
      quizzesAttemptedCount: Object.keys(progress.quizzes || {}).length,
      labExecutionsCount: Object.values(progress.labExecutions || {}).filter(l => l?.status === 'PASS').length,
      bugHuntsSolvedCount: Object.keys(progress.bugHuntSolved || {}).length,
      assessmentLevel: competency.assessmentLevel,
      levelDisclaimer: competency.levelDisclaimer,
    },
    projects: includedProjects,
    competencyMatrix: competency.dimensions,
    finalAssessment: {
      submitted: Boolean(progress.finalAssessment?.submittedAt),
      reviewStatus: progress.finalAssessment?.reviewStatus || 'NOT_STARTED',
      rubric: evaluateFinalAssessmentRubric(progress.finalAssessment?.rubricEvidence || {}),
    },
    technicalReflection: anonymize ? '[Omitted under Privacy Scrub mode]' : (options.reflection || ''),
  };
}

export function exportPortfolioMarkdown(payload) {
  const projRows = payload.projects.length
    ? payload.projects.map(p => `| ${p.projectId} | ${p.title} | ${p.status} | ${p.provenance} | ${p.creditGranted ? 'Yes' : 'No'} |`).join('\n')
    : '| (none selected) | — | — | — | — |';
  const dimRows = payload.competencyMatrix
    .map(d => `| ${d.label} | ${d.status} | ${d.score === null ? 'Not Assessed' : `${d.score}%`} | ${d.evidenceSource} |`)
    .join('\n');

  return `# SoC & DV Engineering Portfolio

- **Owner**: ${payload.owner}
- **Exported At**: ${payload.exportedAt}
- **Internal Assessment Level**: ${payload.learningSummary.assessmentLevel.label}
- **Disclaimer**: ${payload.trustNotice}

## Verified Projects
| Project ID | Title | Status | Evidence Provenance | Independent Credit |
| :--- | :--- | :---: | :--- | :---: |
${projRows}

## 14-Dimension DV Competency Matrix
| Dimension | Status | Score | Evidence Source |
| :--- | :---: | :---: | :--- |
${dimRows}

## Technical Reflection
${payload.technicalReflection || '(None provided)'}
`;
}

export function exportPortfolioHtml(payload) {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="UTF-8"/><title>DV Engineering Portfolio</title><style>body{font-family:system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#0f172a}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;font-size:13px}th{background:#f1f5f9}.note{background:#fefce8;border:1px solid #fde047;padding:10px;border-radius:6px;font-size:13px}</style></head><body><h1>SoC &amp; DV Engineering Portfolio</h1><p><strong>Owner:</strong> ${esc(payload.owner)} | <strong>Level:</strong> ${esc(payload.learningSummary.assessmentLevel.label)} | <strong>Exported:</strong> ${esc(payload.exportedAt)}</p><div class="note">${esc(payload.trustNotice)}</div><h2>14-Dimension Competency Matrix</h2><table><thead><tr><th>Dimension</th><th>Status</th><th>Score</th><th>Evidence Source</th></tr></thead><tbody>${payload.competencyMatrix.map(d => `<tr><td>${esc(d.label)}</td><td>${esc(d.status)}</td><td>${d.score === null ? 'Not Assessed' : `${d.score}%`}</td><td>${esc(d.evidenceSource)}</td></tr>`).join('')}</tbody></table></body></html>`;
}
