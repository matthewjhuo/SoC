# Curriculum Graph Specification (`CURRICULUM_GRAPH_SPEC.md`)

> **Artifact**: `sv-uvm-app/public/curriculumGraph.json`  
> **Generator**: `scripts/build-curriculum-graph.mjs`  
> **Validator**: `sv-uvm-app/src/utils/curriculumGraphValidator.js`  
> **Automated Test Suite**: `sv-uvm-app/tests/curriculum_graph.test.mjs`

---

## 1. Graph Coverage & Node Topology

Total chapters indexed: **287** (zero existing IDs altered):
- **Foundation (`foundation`)**: **12 chapters** (`fnd-ch1` → `fnd-ch12`, linear entry DAG rooted at `fnd-ch1`)
- **SystemVerilog (`sv`)**: **147 chapters** (entry from `fnd-ch12`, preserving 100% of existing `sv-ch*` / `sv-cv-*` IDs)
- **UVM (`uvm`)**: **117 chapters** (entry gated on SV Core mastery `sv-cv-59`, preserving 100% of existing `uvm-ch*` / `uvm-cv-*` IDs)
- **SoC Design (`soc`)**: **11 chapters** (entry gated on `fnd-ch12` + `sv-ch1`, preserving 100% of existing `soc-ch1..11` IDs)

---

## 2. Node Schema (`schemaVersion: 1`)

Each element in `graph.chapters[]` strictly conforms to:

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Globally unique chapter identifier (immutable for existing 275 chapters) |
| `course` | `'foundation' \| 'sv' \| 'uvm' \| 'soc'` | Course namespace mapping directly to route `/:course/:id` |
| `num` | `integer` | Display chapter number within course |
| `title` | `string` | Chapter title |
| `domain` | `string` | Normalized skill domain (`digital-logic`, `verilog-rtl`, `systemverilog`, `oop`, `randomization`, `sva`, `uvm`, `amba`, `soc`, `debugging`) |
| `difficulty` | `'beginner' \| 'intermediate' \| 'advanced'` | Difficulty tier |
| `estimatedMinutes` | `integer` | Estimated study & practice duration (25–45 mins) |
| `prerequisites` | `string[]` | Prerequisite chapter IDs forming a strict Directed Acyclic Graph (DAG) |
| `objectives` | `string[]` | Concrete learning objectives (`>= 2` per chapter) |
| `skills` | `string[]` | Skill tags consumed by the Skill Radar and Recommendation Engine |
| `recommendedNext` | `string[]` | Valid next chapter IDs (never self-referential) |
| `assessment` | `object` | `{ chapterId, quizCount, minPassAccuracy: 80, hasSimulatedLab: boolean }` |
| `masteryCriteria` | `object` | `{ requireReadingComplete, minQuizAccuracy, requirePracticalEvidence, summary }` |

---

## 3. Six Automated Integrity Checks (Positive + Negative Verified)

Implemented in `validateCurriculumGraph(graph, actualChapterQuizzes)` and verified with both live data (`0 errors`) and 6 synthetic defect fixtures (`NEG-G1..G6`):

1. **`MISSING_DEPENDENCY`**: Rejects any `prerequisites` reference not present in `graph.chapters`.
2. **`CIRCULAR_DEPENDENCY`**: 3-color DFS detects any cycle or self-dependency in `prerequisites`.
3. **`DUPLICATE_ID`**: Rejects duplicate `id` across all 287 chapters.
4. **`UNREACHABLE_CHAPTER`**: Forward BFS from root entry nodes (`prerequisites.length === 0`) ensures 100% of nodes are reachable.
5. **`INVALID_NEXT_CHAPTER`**: Rejects any `recommendedNext` reference that is missing or self-looping.
6. **`INVALID_ASSESSMENT_MAPPING`**: Cross-checks every node's `assessment.chapterId === node.id` and `assessment.quizCount === actualQuizCount` against the live JSON chapter datasets (`foundationChapters.json`, `svChapters.json`, `uvmChapters.json`, `socChapters.json`).
