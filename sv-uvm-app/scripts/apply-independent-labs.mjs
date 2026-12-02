import fs from 'node:fs';
import { independentLabs } from '../data_sources/independentLabs.js';
import { independentQuizEdits } from '../data_sources/independentQuizEdits.js';

for (const course of ['sv', 'uvm', 'soc']) {
  const target = new URL(`../public/${course}Chapters.json`, import.meta.url);
  const chapters = JSON.parse(fs.readFileSync(target, 'utf8'));
  for (const chapter of chapters) {
    for (const [index, revision] of Object.entries(independentQuizEdits[chapter.id] ?? {})) {
      if (!chapter.quiz[index]) throw new Error(`Missing quiz ${chapter.id}[${index}]`);
      Object.assign(chapter.quiz[index], revision);
    }
    const lab = independentLabs[chapter.id];
    if (lab) {
      const index = chapter.sections.findIndex(s => s.exampleRole === 'primary' ||
        (course === 'soc' ? /實作演練/.test(s.title) : /DV (?:實務範例|實戰演練)|實戰完整範例/.test(s.title)));
      if (index < 0) throw new Error(`Cannot locate original example: ${chapter.id}`);
      chapter.sections[index] = { ...lab, lang: 'verilog', exampleRole: 'primary' };
    }
    for (const q of chapter.quiz) {
      if (chapter.id === 'sv-ch1' && q.question.startsWith('觀察範例程式碼中')) {
        q.question = '某驗證器以 logic [7:0] actual 比對已知且不含 X/Z 的 expected。若 actual 可能含 X/Z，使用 case equality（===）而非 logical equality（==），對比較結果的影響為何？';
        q.options = ['比較前會自動將操作數轉為有號整數', '== 已不能在 SystemVerilog 使用', '=== 保證比 == 快十倍', '=== 回傳已知的 0 或 1；actual 含 X/Z 且 expected 為已知值時會回傳 0'];
        q.answer = 3;
        q.explanation = '=== 將 X/Z 視為需精確匹配的值，回傳值只有 0 或 1；== 則可能回傳 X。此處 expected 已知，因此 actual 中的 X/Z 不會匹配。注意：if 中的 X 同樣不會進入 true 分支，不能說使用 == 就必然誤判通過。';
      }
      if (chapter.id === 'uvm-ch1' && q.question.startsWith('閱讀以下程式碼片段')) {
        q.question = '一個 UVM test 已在 build_phase 建立 env/agent，並在 connect_phase 完成 TLM 連線。若要在 run_phase 激勵開始前列印完整拓樸，通常應在哪個 phase 呼叫 uvm_top.print_topology()？';
      }
    }
  }
  fs.writeFileSync(target, JSON.stringify(chapters, null, 2) + '\n');
}
console.log(`Applied ${Object.keys(independentLabs).length} reviewed independent labs.`);
