import fs from 'node:fs';
import { originalLessonNotes } from '../data_sources/originalLessonNotes.js';

// One-time, idempotent migration from the imported lesson layout to lab-led lessons.
// This removes imported prose, supplementary snippets and third-party simulation logs.
// It does NOT certify that the remaining independently authored labs/quizzes are cleared
// for commercial use; each lesson still needs a human editorial/provenance review.
const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);
const stages = {
  sv: [
    ['數位電路與型別', [1, 2, 35, 36], [51, ...range(53, 60)]],
    ['資料容器與封包', [3, 27, 28, 38, 39], range(61, 66)],
    ['控制流程與可合成邏輯', [40, 47, 48, 49], range(67, 75)],
    ['物件模型與可複用設計', [4, 25, 26, 41, 42, 43, 44, 50], [...range(76, 91), ...range(140, 144), 146]],
    ['約束與激勵策略', [5, 31, 32, 33, 34], range(92, 110)],
    ['並行控制與元件通訊', [6, 14, 15, 16, 21, 22], range(126, 136)],
    ['介面與時序邊界', [7, 8, 29, 30], range(120, 125)],
    ['覆蓋率與驗收目標', [9, 11, 12, 13], range(111, 114)],
    ['斷言與協定檢查', [10, 17, 18, 19, 20], range(115, 119)],
    ['驗證工具與跨語言整合', [23, 24, 37, 45, 46], [52, 137, 138, 139, 145, 147]],
  ],
  uvm: [
    ['驗證平台與交易物件', [1, 2, 11, 47], [...range(53, 59), ...range(71, 77)]],
    ['代理元件與端到端檢查', [3, 4, 5, 7, 8, 10, 50], [...range(60, 62), ...range(66, 70), 115]],
    ['序列與多介面協調', [6, ...range(22, 27)], [51, 52, ...range(63, 65), ...range(97, 104), 114, 116]],
    ['生命週期與執行控制', range(12, 16), range(78, 80)],
    ['工廠與組態注入', range(38, 44), range(81, 85)],
    ['交易級通訊與背壓', [9, ...range(17, 21)], range(86, 96)],
    ['暫存器模型與位址映射', range(28, 36), range(108, 113).concat(117)],
    ['事件、報告與擴充機制', [37, 45, 46, 48, 49], range(105, 107)],
  ],
};

const quizCorrections = {
  'sv-cv-75': { 1: { explanation: 'always_comb 會把函式內部讀取的外部訊號納入隱含敏感集合；此處 mode 的變化也可能觸發重算。' } },
  'sv-cv-126': { 0: { explanation: 'fork 的每一條直接子語句都是獨立執行緒；若要讓延遲與輸出在同一執行緒，必須用 begin/end 包住。' } },
  'sv-cv-138': { 4: { explanation: '$value$plusargs 的格式字串寫 CNT=%d；命令列參數本身才帶 + 前綴。' } },
  'uvm-cv-68': { 0: {
    question: '在有許多測試案例的 UVM 專案中，為何應將 Agent 與 Scoreboard 的拓撲及連線集中在 uvm_env，而不是複製到每個 uvm_test？',
    explanation: 'Env 負責可重用的驗證拓撲，Test 負責選擇測試情境；新增元件時只須修改共用環境。',
  } },
  'uvm-cv-81': { 4: {
    question: 'UVM 工廠覆寫使用 set_type_override_by_type 與 get_type()，相較於字串名稱覆寫有何優點？',
    explanation: '型別句柄讓類別名稱在編譯期可檢查，也能處理參數化類別的註冊與覆寫。',
  } },
};

for (const course of ['sv', 'uvm']) {
  const file = new URL(`../public/${course}Chapters.json`, import.meta.url);
  const chapters = JSON.parse(fs.readFileSync(file, 'utf8'));
  const byId = new Map(chapters.map(ch => [ch.id, ch]));
  const ordered = [];
  for (const [group, legacyNumbers, importedNumbers] of stages[course]) {
    for (const [prefix, numbers] of [[`${course}-ch`, legacyNumbers], [`${course}-cv-`, importedNumbers]]) {
      for (const number of numbers) {
        const id = `${prefix}${number}`;
        const chapter = byId.get(id);
        if (!chapter || ordered.includes(chapter)) throw new Error(`Missing or repeated ${id}`);
        chapter.group = group;
        if (prefix.includes('-cv-')) {
          const primary = chapter.sections.find(section => section.exampleRole === 'primary');
          if (!primary) throw new Error(`Missing independent lab: ${id}`);
          const experiment = primary.title.replace(/^獨立主範例：/, '').trim();
          const note = originalLessonNotes[id];
          if (!note || note.length < 45) throw new Error(`Missing original note: ${id}`);
          chapter.title = experiment;
          chapter.desc = `工程實驗：${experiment}。${note.split('。')[0]}。`;
          chapter.sections = [
            {
              title: '設計判準與驗證思路',
              content: `${note}\n實作時，先列出輸入條件與預期行為，再用主範例內的檢查條件驗證；執行方式與預期結果列在下方實驗區。`,
              mermaid: `flowchart LR\n  TASK["工程任務：${experiment.replaceAll('"', '')}"] --> INPUT["建立激勵與輸入"]\n  INPUT --> DUT["執行主範例"]\n  DUT --> CHECK["檢查預期結果"]\n  CHECK -->|不符| DEBUG["定位原因並修正"]\n  CHECK -->|符合| DONE["完成本章"]`,
            },
            primary,
          ];
          for (const [index, patch] of Object.entries(quizCorrections[id] ?? {})) {
            Object.assign(chapter.quiz[Number(index)], patch);
          }
          chapter.editorialStatus = 'pending-originality-review';
        }
        ordered.push(chapter);
      }
    }
  }
  if (ordered.length !== chapters.length || new Set(ordered.map(ch => ch.id)).size !== chapters.length) {
    throw new Error(`${course}: curriculum map must cover every chapter exactly once`);
  }
  ordered.forEach((chapter, index) => { chapter.num = index + 1; });
  fs.writeFileSync(file, `${JSON.stringify(ordered, null, 2)}\n`);
  console.log(`${course}: ${ordered.length} chapters reordered; imported material removed from  ${ordered.filter(ch => ch.editorialStatus).length} lab-led lessons`);
}
