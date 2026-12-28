// Deterministic Curriculum Graph Validator (M2-02)
// Performs all 6 required structural integrity checks:
// 1. Missing Dependency
// 2. Circular Dependency
// 3. Duplicate ID
// 4. Unreachable Chapter
// 5. Invalid Next Chapter
// 6. Invalid Assessment Mapping

export function validateCurriculumGraph(graph, actualChapterQuizzes = null) {
  const errors = [];
  if (!graph || !Array.isArray(graph.chapters)) {
    return { valid: false, errors: [{ type: 'INVALID_SCHEMA', detail: 'graph.chapters must be an array' }] };
  }

  const byId = new Map();
  // 1. Duplicate ID check & schema field completeness
  for (const node of graph.chapters) {
    if (!node || typeof node.id !== 'string' || !node.id.trim()) {
      errors.push({ type: 'INVALID_SCHEMA', detail: 'Chapter node missing id' });
      continue;
    }
    if (byId.has(node.id)) {
      errors.push({ type: 'DUPLICATE_ID', id: node.id, detail: `Duplicate chapter ID: ${node.id}` });
    } else {
      byId.set(node.id, node);
    }

    // Required M2-02 fields
    const requiredArrays = ['prerequisites', 'objectives', 'skills', 'recommendedNext'];
    for (const f of requiredArrays) {
      if (!Array.isArray(node[f])) {
        errors.push({ type: 'INVALID_SCHEMA', id: node.id, detail: `${node.id}: ${f} must be an array` });
      }
    }
    if (typeof node.domain !== 'string' || !node.domain) {
      errors.push({ type: 'INVALID_SCHEMA', id: node.id, detail: `${node.id}: missing domain` });
    }
    if (!['beginner', 'intermediate', 'advanced'].includes(node.difficulty)) {
      errors.push({ type: 'INVALID_SCHEMA', id: node.id, detail: `${node.id}: invalid difficulty ${node.difficulty}` });
    }
    if (!Number.isInteger(node.estimatedMinutes) || node.estimatedMinutes <= 0) {
      errors.push({ type: 'INVALID_SCHEMA', id: node.id, detail: `${node.id}: invalid estimatedMinutes` });
    }
    if (!node.masteryCriteria || typeof node.masteryCriteria.minQuizAccuracy !== 'number') {
      errors.push({ type: 'INVALID_SCHEMA', id: node.id, detail: `${node.id}: missing masteryCriteria` });
    }
  }

  // 2. Missing Dependency & 5. Invalid Next Chapter & 6. Invalid Assessment Mapping
  const adj = new Map();
  for (const id of byId.keys()) adj.set(id, []);

  for (const node of byId.values()) {
    for (const pre of (node.prerequisites || [])) {
      if (!byId.has(pre)) {
        errors.push({ type: 'MISSING_DEPENDENCY', id: node.id, target: pre, detail: `${node.id} references missing prerequisite ${pre}` });
      } else if (pre === node.id) {
        errors.push({ type: 'CIRCULAR_DEPENDENCY', id: node.id, detail: `${node.id} depends on itself` });
      } else {
        adj.get(pre).push(node.id);
      }
    }

    for (const nxt of (node.recommendedNext || [])) {
      if (!byId.has(nxt) || nxt === node.id) {
        errors.push({ type: 'INVALID_NEXT_CHAPTER', id: node.id, target: nxt, detail: `${node.id} has invalid recommendedNext ${nxt}` });
      }
    }

    const a = node.assessment;
    if (!a || a.chapterId !== node.id || !Number.isInteger(a.quizCount) || a.quizCount <= 0) {
      errors.push({ type: 'INVALID_ASSESSMENT_MAPPING', id: node.id, detail: `${node.id} has invalid assessment metadata` });
    } else if (actualChapterQuizzes && actualChapterQuizzes.has(node.id)) {
      const expectedCount = actualChapterQuizzes.get(node.id);
      if (a.quizCount !== expectedCount) {
        errors.push({
          type: 'INVALID_ASSESSMENT_MAPPING',
          id: node.id,
          detail: `${node.id} assessment.quizCount=${a.quizCount} != actual ${expectedCount}`,
        });
      }
    } else if (actualChapterQuizzes && !actualChapterQuizzes.has(node.id)) {
      errors.push({
        type: 'INVALID_ASSESSMENT_MAPPING',
        id: node.id,
        detail: `${node.id} does not exist in chapter datasets`,
      });
    }
  }

  // 3. Circular Dependency Detection (3-color DFS)
  const color = new Map(); // 0=unvisited, 1=visiting, 2=done
  for (const id of byId.keys()) color.set(id, 0);

  function dfs(u, stack) {
    color.set(u, 1);
    const node = byId.get(u);
    for (const pre of (node.prerequisites || [])) {
      if (!byId.has(pre)) continue;
      if (color.get(pre) === 1) {
        errors.push({
          type: 'CIRCULAR_DEPENDENCY',
          id: u,
          detail: `Cycle detected involving ${[...stack, u, pre].join(' -> ')}`,
        });
      } else if (color.get(pre) === 0) {
        dfs(pre, [...stack, u]);
      }
    }
    color.set(u, 2);
  }
  for (const id of byId.keys()) {
    if (color.get(id) === 0) dfs(id, []);
  }

  // 4. Unreachable Chapter Detection (forward BFS from roots with prerequisites.length === 0)
  const roots = [...byId.values()].filter(n => (n.prerequisites || []).length === 0).map(n => n.id);
  const visited = new Set(roots);
  const queue = [...roots];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const dep of (adj.get(cur) || [])) {
      if (!visited.has(dep)) {
        visited.add(dep);
        queue.push(dep);
      }
    }
    // Also traverse recommendedNext links from reachable nodes
    const curNode = byId.get(cur);
    for (const nxt of (curNode?.recommendedNext || [])) {
      if (byId.has(nxt) && !visited.has(nxt)) {
        visited.add(nxt);
        queue.push(nxt);
      }
    }
  }
  for (const id of byId.keys()) {
    if (!visited.has(id)) {
      errors.push({ type: 'UNREACHABLE_CHAPTER', id, detail: `Chapter ${id} is unreachable from root entry chapters` });
    }
  }

  return {
    valid: errors.length === 0,
    totalChapters: byId.size,
    rootCount: roots.length,
    errorCount: errors.length,
    errors,
  };
}
