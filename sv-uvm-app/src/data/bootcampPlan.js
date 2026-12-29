// 24-Week Verification Engineer Bootcamp Curriculum Plan (M2-03)
// Every chapter ID is verified against sv-uvm-app/public/curriculumGraph.json (287 chapters).

export const BOOTCAMP_24_WEEKS = Object.freeze([
  {
    week: 1,
    phase: 'Phase 1 · Digital & RTL Foundation',
    title: '半導體流程、CMOS 與數位數制基礎',
    weeklyObjectives: [
      '理解 RTL-to-GDSII 晶片開發與功能驗證核心角色',
      '掌握 CMOS 互補邏輯、動態功耗公式與二補數溢位判斷',
    ],
    requiredChapters: ['fnd-ch1', 'fnd-ch2', 'fnd-ch3'],
    optionalChapters: ['fnd-ch4'],
    estimatedHours: 5,
    practicalAssignment: '執行 fnd-ch1..ch3 系統驗證範例，記錄 8-bit 有號溢位與無號進位差異。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['fnd-ch1', 'fnd-ch2', 'fnd-ch3'], minAccuracy: 80 },
    completionCriteria: '完成 3 篇必修章節閱讀、通過實作模擬範例且測驗平均 >= 80%。',
    reviewRecommendation: '複習二補數負溢位（-128 + -1）與混合有號／無號比較陷阱。',
  },
  {
    week: 2,
    phase: 'Phase 1 · Digital & RTL Foundation',
    title: '布林代數、組合邏輯與循序正反器',
    weeklyObjectives: [
      '運用 De Morgan 定律與 K-Map 化簡邏輯並避免無意 Latch',
      '區分 D Latch 與 D Flip-Flop，正確使用 always_comb (=) 與 always_ff (<=)',
    ],
    requiredChapters: ['fnd-ch4', 'fnd-ch5', 'fnd-ch6'],
    optionalChapters: ['sv-ch35'],
    estimatedHours: 6,
    practicalAssignment: '實作並驗證 4-to-2 優先編碼器與 2 級移位暫存器（驗證全 16 種請求與回繞邊界）。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['fnd-ch4', 'fnd-ch5', 'fnd-ch6'], minAccuracy: 80 },
    completionCriteria: '3 篇必修章節完成、3 支 Icarus 範例皆印出 PASS 且測驗 >= 80%。',
    reviewRecommendation: '將錯題本中 Latch 與 NBA 阻塞誤用題目全部重做至歸零。',
  },
  {
    week: 3,
    phase: 'Phase 1 · Digital & RTL Foundation',
    title: '時脈重置、Setup/Hold STA 與三段式 FSM',
    weeklyObjectives: [
      '實作工業級兩級 Reset Synchronizer（非同步重置、同步釋放）',
      '套用 Setup/Hold 不等式分析關鍵路徑並撰寫可恢復非法態之三段式 FSM',
    ],
    requiredChapters: ['fnd-ch7', 'fnd-ch8', 'fnd-ch9'],
    optionalChapters: ['soc-ch1'],
    estimatedHours: 6,
    practicalAssignment: '完成 Reset Synchronizer、STA Slack 模型與封包 FSM 驗證（含壞標頭負向測試）。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['fnd-ch7', 'fnd-ch8', 'fnd-ch9'], minAccuracy: 80 },
    completionCriteria: '完成 3 章閱讀、通過 3 支 L3 實驗並於 Setup/Hold 計算題達 80% 以上。',
    reviewRecommendation: '重溫為何 Hold 違規降頻無解，並開啟 /dv-calculators 演練 Async FIFO 深度。',
  },
  {
    week: 4,
    phase: 'Phase 1 · Digital & RTL Foundation',
    title: 'RTL 可合成邊界、Self-Checking TB 與 Linux/EDA',
    weeklyObjectives: [
      '設計標準 Valid/Ready 背壓握手級並區分可合成與驗證語法',
      '建立含 Golden Model 與 Watchdog 的 Self-Checking Testbench 與 Makefile 流程',
    ],
    requiredChapters: ['fnd-ch10', 'fnd-ch11', 'fnd-ch12'],
    optionalChapters: ['sv-ch45', 'sv-ch46'],
    estimatedHours: 6,
    practicalAssignment: '完成 Valid/Ready 背壓測試與飽和累加器 Self-Checking TB，並撰寫標準回歸 Makefile。',
    weeklyAssessment: { type: 'diagnostic-checkpoint', targetChapters: ['fnd-ch10', 'fnd-ch11', 'fnd-ch12'], minAccuracy: 80 },
    completionCriteria: '完成全部 Chapter 0（12 章）且總平均測驗 >= 80%，解鎖 SystemVerilog 主線。',
    reviewRecommendation: '進行 /diagnostic 入學／階段診斷確認 Digital Logic 與 Verilog RTL 均達標。',
  },
  {
    week: 5,
    phase: 'Phase 2 · SystemVerilog Core & Data Structures',
    title: 'SystemVerilog 驗證思維與核心資料型別',
    weeklyObjectives: [
      '建立覆蓋率驅動驗證（CDV）與 2-state / 4-state 資料型別觀念',
      '掌握 logic、struct、union、enum 與字串操作',
    ],
    requiredChapters: ['sv-ch1', 'sv-ch2', 'sv-ch35', 'sv-ch36'],
    optionalChapters: ['sv-cv-51', 'sv-cv-53'],
    estimatedHours: 6,
    practicalAssignment: '於 /dv-studio 完成 SV 7-Region Event Queue 前兩組情境互動模擬。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['sv-ch1', 'sv-ch2', 'sv-ch35', 'sv-ch36'], minAccuracy: 80 },
    completionCriteria: '完成 4 篇 SV 入門核心章節且測驗 >= 80%。',
    reviewRecommendation: '複習 `logic` vs `wire` 多驅動規則與 `bit` 2-state 預設值 0 隱藏 X 態風險。',
  },
  {
    week: 6,
    phase: 'Phase 2 · SystemVerilog Core & Data Structures',
    title: 'SV 內建陣列、Queue、Associative Array 與定位方法',
    weeklyObjectives: [
      '靈活運用 Dynamic Array、Queue 與 Associative Array 建構 Scoreboard 資料結構',
      '熟悉 array locator（find/unique）與 ordering/reduction 方法',
    ],
    requiredChapters: ['sv-cv-54', 'sv-cv-55', 'sv-cv-56', 'sv-cv-57'],
    optionalChapters: ['sv-ch38', 'sv-ch39'],
    estimatedHours: 6,
    practicalAssignment: '以 Queue 實作交易 FIFO 緩衝並練習 `sv-ch38` 動態陣列保留擴容測試。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['sv-cv-54', 'sv-cv-55', 'sv-cv-56', 'sv-cv-57'], minAccuracy: 80 },
    completionCriteria: '完成 4 篇型別／語法章節與測驗達 80% 以上。',
    reviewRecommendation: '針對 `sv-cv-55` 有號無號比較與 `sv-cv-57` enum 型別安全做錯題複習。',
  },
  {
    week: 7,
    phase: 'Phase 2 · SystemVerilog Core & Data Structures',
    title: 'Struct、Package、Task/Function 與程序區塊',
    weeklyObjectives: [
      '正確使用 automatic task/function 與 ref 參數避免靜態共享競態',
      '使用 package 隔離命名空間並熟練控制流程與迴圈',
    ],
    requiredChapters: ['sv-cv-58', 'sv-cv-59', 'sv-ch3', 'sv-ch40'],
    optionalChapters: ['sv-ch27', 'sv-ch28'],
    estimatedHours: 6,
    practicalAssignment: '驗證 `sv-ch40` 並行重入 automatic task，並檢視 `sv-ch44` Package 隔離範例。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['sv-cv-58', 'sv-cv-59', 'sv-ch3', 'sv-ch40'], minAccuracy: 80 },
    completionCriteria: '完成 SV Core 前 12 章核心能力檢核並通過測驗 >= 80%。',
    reviewRecommendation: '整理 `struct`（實值複製）與 `class`（參考 Handle）之核心差異。',
  },
  {
    week: 8,
    phase: 'Phase 2 · SystemVerilog Core & Data Structures',
    title: 'Interface、Modport、Clocking Block 與同步排程',
    weeklyObjectives: [
      '使用 SystemVerilog interface 與 modport 封裝協定匯流排',
      '運用 clocking block 預設 input/output skew 消除 Testbench 與 DUT 競態',
    ],
    requiredChapters: ['sv-ch7', 'sv-ch8', 'sv-ch29', 'sv-ch48'],
    optionalChapters: ['sv-ch30', 'sv-ch47'],
    estimatedHours: 7,
    practicalAssignment: '於 /waveform-lab 執行 APB 與 SPI 協定波型除錯並辨識採樣邊緣違規。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['sv-ch7', 'sv-ch8', 'sv-ch29', 'sv-ch48'], minAccuracy: 80 },
    completionCriteria: '完成 Interface 與排程 4 章，並於 /dv-studio 通過前 2 題 Bug-Hunt。',
    reviewRecommendation: '確認 `sv-ch7`/`sv-ch8` 的 `timescale` 與 `timeunit` 一致性準則。',
  },
  {
    week: 9,
    phase: 'Phase 3 · OOP, CRV, Coverage & SVA',
    title: 'SystemVerilog OOP：Class、繼承、多型與轉型',
    weeklyObjectives: [
      '掌握 class handle、constructor、shallow vs deep copy 與物件生命週期',
      '熟練 virtual method、多型派遣、`$cast` 安全向下轉型與 virtual/interface class',
    ],
    requiredChapters: ['sv-ch4', 'sv-ch25', 'sv-ch26', 'sv-ch42'],
    optionalChapters: ['sv-ch41', 'sv-ch43'],
    estimatedHours: 7,
    practicalAssignment: '繪製 Transaction 繼承樹並練習 deep clone 與 `$cast` 防禦性檢查。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['sv-ch4', 'sv-ch25', 'sv-ch26', 'sv-ch42'], minAccuracy: 80 },
    completionCriteria: '完成 OOP 4 大核心章節且測驗均 >= 80%。',
    reviewRecommendation: '複習為何缺少 `virtual` 關鍵字會導致父類 Handle 呼叫靜態繫結方法。',
  },
  {
    week: 10,
    phase: 'Phase 3 · OOP, CRV, Coverage & SVA',
    title: '受限隨機驗證（CRV）與約束求解器進階',
    weeklyObjectives: [
      '撰寫 `rand`/`randc`、`inside`、`dist`、`->` 蘊含與 `unique` 約束',
      '理解 `solve...before` 機率分佈影響與 `soft` 約束覆寫機制',
    ],
    requiredChapters: ['sv-ch5', 'sv-ch31', 'sv-ch32', 'sv-ch33'],
    optionalChapters: ['sv-ch34', 'sv-cv-95'],
    estimatedHours: 7,
    practicalAssignment: '設計一組含權重分佈與合法位址對齊條件的 APB Transaction 約束模型。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['sv-ch5', 'sv-ch31', 'sv-ch32', 'sv-ch33'], minAccuracy: 80 },
    completionCriteria: '完成 CRV 4 章且測驗達 80% 以上。',
    reviewRecommendation: '檢視 `pre_randomize`/`post_randomize` 鉤子函數與約束衝突除錯步驟。',
  },
  {
    week: 11,
    phase: 'Phase 3 · OOP, CRV, Coverage & SVA',
    title: '功能覆蓋率（Functional Coverage）與覆蓋率收斂',
    weeklyObjectives: [
      '設計 `covergroup`、`coverpoint`、`bins`/`illegal_bins`/`ignore_bins` 與 `cross`',
      '將驗證計畫（vPlan）功能點與覆蓋率缺口（Coverage Holes）做閉環連結',
    ],
    requiredChapters: ['sv-ch9', 'sv-ch11', 'sv-ch12', 'sv-ch13'],
    optionalChapters: ['sv-cv-111'],
    estimatedHours: 7,
    practicalAssignment: '於 /vplan-studio 生成一份 AXI4-DMA 或 SPI Covergroup 藍圖並檢視跨條件 Cross bins。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['sv-ch9', 'sv-ch11', 'sv-ch12', 'sv-ch13'], minAccuracy: 80 },
    completionCriteria: '完成 4 篇 Coverage 章節且完成 1 份 vPlan Covergroup 匯出。',
    reviewRecommendation: '區分 Code Coverage（行／分支／翻轉）與 Functional Coverage 的互補關係。',
  },
  {
    week: 12,
    phase: 'Phase 3 · OOP, CRV, Coverage & SVA',
    title: 'SystemVerilog Assertions（SVA）與並行程序控制',
    weeklyObjectives: [
      '掌握立即斷言與並行斷言（`|->`、`|=>`、`##[m:n]`、`throughout`、`disable iff`）',
      '使用 `cover property` 防止空洞通過（Vacuous Pass）並掌握 `fork...join` 同步',
    ],
    requiredChapters: ['sv-ch10', 'sv-ch17', 'sv-ch18', 'sv-ch19'],
    optionalChapters: ['sv-ch20', 'sv-ch6', 'sv-ch21'],
    estimatedHours: 7,
    practicalAssignment: '於 /vplan-studio 合成 Valid/Ready 穩定性與 Bounded Req->Ack SVA，並於 /mock-exam 進行半程檢核。',
    weeklyAssessment: { type: 'mock-exam', targetChapters: ['sv-ch10', 'sv-ch17', 'sv-ch18', 'sv-ch19'], minAccuracy: 80 },
    completionCriteria: '完成 SVA 核心 4 章與半程綜合檢核 >= 80%，正式銜接 UVM 方法論。',
    reviewRecommendation: '複習 `|->`（同拍）與 `|=>`（次拍）蘊含運算子與 Vacuous Pass 陷阱。',
  },
  {
    week: 13,
    phase: 'Phase 4 · UVM Architecture & Components',
    title: 'UVM 架構總覽、Base Classes 與 run_test 啟動流程',
    weeklyObjectives: [
      '區分 `uvm_object`（動態資料）與 `uvm_component`（靜態拓撲）',
      '掌握 `run_test()`、`+UVM_TESTNAME` 與 UVM 階層建構基礎',
    ],
    requiredChapters: ['uvm-ch1', 'uvm-ch2', 'uvm-ch11', 'uvm-ch47'],
    optionalChapters: ['uvm-cv-53', 'uvm-cv-54'],
    estimatedHours: 7,
    practicalAssignment: '完成 /dv-studio 中的 UVM Phase & Objection Drain-Time 視覺化實驗。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-ch1', 'uvm-ch2', 'uvm-ch11', 'uvm-ch47'], minAccuracy: 80 },
    completionCriteria: '完成 4 篇 UVM 核心起點章節且測驗 >= 80%。',
    reviewRecommendation: '確認 `build_phase` 由上而下、`connect_phase` 由下而上的執行順序。',
  },
  {
    week: 14,
    phase: 'Phase 4 · UVM Architecture & Components',
    title: 'UVM Factory 覆寫機制與 config_db 資源傳遞',
    weeklyObjectives: [
      '運用 `type_id::create` 與 Type/Instance Override 動態替換元件與交易物件',
      '精準設定 `uvm_config_db#(T)::set/get` 路徑優先級與 Virtual Interface 傳遞',
    ],
    requiredChapters: ['uvm-cv-55', 'uvm-cv-56', 'uvm-cv-57', 'uvm-cv-58', 'uvm-ch3', 'uvm-ch4'],
    optionalChapters: ['uvm-cv-53', 'uvm-cv-54'],
    estimatedHours: 7,
    practicalAssignment: '設計一個可透過 Factory Override 注入 Error Transaction 的測試案例藍圖。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-cv-55', 'uvm-cv-56', 'uvm-cv-57', 'uvm-cv-58', 'uvm-ch3', 'uvm-ch4'], minAccuracy: 80 },
    completionCriteria: '累計完成 UVM Core 10 章（Week 13 4 章 + Week 14 6 章）且測驗 >= 80%，並完成 Factory Override 設計作業。',
    reviewRecommendation: '複習 `config_db::set` 必須於 `run_test()` 之前（或父類 `build_phase`）呼叫。',
  },
  {
    week: 15,
    phase: 'Phase 4 · UVM Architecture & Components',
    title: 'UVM Phasing、Objection 機制與 Agent 組裝',
    weeklyObjectives: [
      '掌握 12 個 Run-Time Sub-phases 與 `raise_objection`/`drop_objection` 結束控制',
      '區分 Active Agent 與 Passive Agent 結構及 `uvm_driver`/`uvm_monitor` 職責',
    ],
    requiredChapters: ['uvm-ch5', 'uvm-ch7', 'uvm-ch8', 'uvm-cv-59'],
    optionalChapters: ['uvm-cv-60', 'uvm-cv-61'],
    estimatedHours: 7,
    practicalAssignment: '在 /dv-studio 演練零時間提早退出（Missing Objection）與 Drain-Time 遺失尾端交易情境。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-ch5', 'uvm-ch7', 'uvm-ch8', 'uvm-cv-59'], minAccuracy: 80 },
    completionCriteria: '完成 Phasing 與 Agent 4 章且測驗達 80% 以上。',
    reviewRecommendation: '檢查是否曾在 `connect_phase` 才呼叫 `create()`（將觸發 UVM_FATAL）。',
  },
  {
    week: 16,
    phase: 'Phase 4 · UVM Architecture & Components',
    title: 'UVM TLM 通訊、Analysis Port 與 Scoreboard',
    weeklyObjectives: [
      '熟練 Put/Get Port、Export、Imp 與 `uvm_tlm_analysis_fifo` 連線拓撲',
      '建構多來源 `uvm_analysis_imp_decl` Scoreboard 與端到端比對檢查器',
    ],
    requiredChapters: ['uvm-ch10', 'uvm-ch50', 'uvm-ch17', 'uvm-ch18'],
    optionalChapters: ['uvm-ch19', 'uvm-ch20', 'uvm-ch21'],
    estimatedHours: 8,
    practicalAssignment: '繪製 Monitor → Analysis Port → Scoreboard & Coverage Collector 一對多廣播架構圖。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-ch10', 'uvm-ch50', 'uvm-ch17', 'uvm-ch18'], minAccuracy: 80 },
    completionCriteria: '完成 TLM & Scoreboard 4 章且測驗 >= 80%。',
    reviewRecommendation: '確認 `uvm_analysis_port::write()` 為非阻塞零耗時廣播且允許 0 至 N 個訂閱者。',
  },
  {
    week: 17,
    phase: 'Phase 5 · UVM Sequences, RAL & SoC Protocols',
    title: 'UVM Sequence、Sequencer 握手與仲裁機制',
    weeklyObjectives: [
      '掌握 `start_item`/`finish_item` 與 `get_next_item`/`item_done` 完整握手流程',
      '運用 Sequencer 仲裁模式（FIFO/WEIGHTED/STRICT）與 `lock`/`grab` 獨佔控制',
    ],
    requiredChapters: ['uvm-ch6', 'uvm-ch22', 'uvm-ch23', 'uvm-ch24'],
    optionalChapters: ['uvm-ch25', 'uvm-ch26'],
    estimatedHours: 8,
    practicalAssignment: '撰寫主從兩條並行 Sequence 的虛擬排程規劃，驗證 `item_done(rsp)` 回傳路徑。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-ch6', 'uvm-ch22', 'uvm-ch23', 'uvm-ch24'], minAccuracy: 80 },
    completionCriteria: '完成 Sequence 核心 4 章且測驗 >= 80%。',
    reviewRecommendation: '複習 `m_sequencer` 與 `p_sequencer`（`uvm_declare_p_sequencer`）之差別。',
  },
  {
    week: 18,
    phase: 'Phase 5 · UVM Sequences, RAL & SoC Protocols',
    title: 'Virtual Sequence、UVM Callbacks 與 Event 同步',
    weeklyObjectives: [
      '以 Virtual Sequence / Virtual Sequencer 協調多介面並發激勵（如 APB + SPI）',
      '使用 `uvm_callback` 與 `uvm_event_pool` 實現非侵入式錯誤注入',
    ],
    requiredChapters: ['uvm-ch27', 'uvm-cv-101', 'uvm-cv-105', 'uvm-cv-106'],
    optionalChapters: ['uvm-cv-102', 'uvm-cv-103'],
    estimatedHours: 8,
    practicalAssignment: '規劃 APB 設定 + SPI 傳輸 + 中斷清除之跨介面 Virtual Sequence 協作流程。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-ch27', 'uvm-cv-101', 'uvm-cv-105', 'uvm-cv-106'], minAccuracy: 80 },
    completionCriteria: '完成 4 篇進階序列協作章節且測驗 >= 80%。',
    reviewRecommendation: '確認 Virtual Sequencer 不直接驅動任何 DUT 介面，僅持有子 Sequencer 參考。',
  },
  {
    week: 19,
    phase: 'Phase 5 · UVM Sequences, RAL & SoC Protocols',
    title: 'UVM RAL 暫存器抽象層：模型、Adapter 與 Predictor',
    weeklyObjectives: [
      '建立 `uvm_reg_field`、`uvm_reg`、`uvm_reg_block` 與 `uvm_reg_map` 階層',
      '正確串接 `uvm_reg_adapter` 與 Explicit `uvm_reg_predictor` 保持 Mirror 同步',
    ],
    requiredChapters: ['uvm-ch28', 'uvm-ch29', 'uvm-ch30', 'uvm-ch31'],
    optionalChapters: ['uvm-ch32', 'uvm-ch33'],
    estimatedHours: 8,
    practicalAssignment: '於 /ral-lab 操作全部 5 組暫存器（RW/RO/W1C/RC/硬體事件注入）並核對 Desired vs Mirrored。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-ch28', 'uvm-ch29', 'uvm-ch30', 'uvm-ch31'], minAccuracy: 80 },
    completionCriteria: '完成 RAL 4 章並於 /ral-lab 完成互動驗證，測驗 >= 80%。',
    reviewRecommendation: '複習 `predict()`、`mirror()`、`update()` 與 `poke()`/`peek()` 前後門存取差異。',
  },
  {
    week: 20,
    phase: 'Phase 5 · UVM Sequences, RAL & SoC Protocols',
    title: 'UVM RAL 前後門測試、內建序列與 SoC 匯流排導論',
    weeklyObjectives: [
      '運用 `uvm_reg_hw_reset_seq` 與 `uvm_reg_bit_bash_seq` 自動驗證暫存器重置與讀寫屬性',
      '銜接 SoC 記憶體映射、APB/AHB 匯流排架構與 Cortex-M 子系統',
    ],
    requiredChapters: ['uvm-ch34', 'uvm-ch35', 'soc-ch1', 'soc-ch2'],
    optionalChapters: ['uvm-ch36', 'uvm-cv-112'],
    estimatedHours: 8,
    practicalAssignment: '完成 `soc-ch1`（Reset Synchronizer）與 `soc-ch2`（Byte-Lane Mask）負向邊界實驗研讀。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['uvm-ch34', 'uvm-ch35', 'soc-ch1', 'soc-ch2'], minAccuracy: 80 },
    completionCriteria: '完成 RAL 進階 + SoC 起始 4 章且測驗 >= 80%。',
    reviewRecommendation: '檢視 Backdoor HDL 路徑為何不消耗模擬時間卻無法覆蓋匯流排解碼邏輯。',
  },
  {
    week: 21,
    phase: 'Phase 6 · SoC Architecture, Capstone & Interview Readiness',
    title: 'AMBA APB/AHB 匯流排、位址重映射與 CoreSight 除錯',
    weeklyObjectives: [
      '掌握 AMBA APB Setup/Access/PREADY/PSLVERR 與 AHB 兩拍錯誤回應協定',
      '理解 Boot Remap、位址解碼邊界與 CoreSight ROM Table 巡檢機制',
    ],
    requiredChapters: ['soc-ch3', 'soc-ch4', 'soc-ch5', 'soc-ch7'],
    optionalChapters: ['soc-ch6'],
    estimatedHours: 8,
    practicalAssignment: '於 /ip-protocols 完成 AMBA AXI4/AHB 與 SPI 協議學習並通過場景測驗。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['soc-ch3', 'soc-ch4', 'soc-ch5', 'soc-ch7'], minAccuracy: 80 },
    completionCriteria: '完成 AMBA 與除錯 4 章且測驗平均 >= 80%。',
    reviewRecommendation: '對照 `SPI_SPEC_TRACEABILITY.md` 複習 `PSEL && PENABLE && PREADY` 完整條件。',
  },
  {
    week: 22,
    phase: 'Phase 6 · SoC Architecture, Capstone & Interview Readiness',
    title: '低功耗電源管理、中斷控制器、DMA 仲裁與 Bootloader',
    weeklyObjectives: [
      '掌握 Q-Channel 電源握手、W1C 中斷清除防競爭與 Round-Robin DMA 仲裁',
      '理解 Cortex-M 向量表重定位（VTOR）、MSP 初始化與系統開機流程',
    ],
    requiredChapters: ['soc-ch6', 'soc-ch8', 'soc-ch9', 'soc-ch10', 'soc-ch11'],
    optionalChapters: [],
    estimatedHours: 8,
    practicalAssignment: '檢視 11 篇 SoC L3 模擬實驗全部負向與邊界測試條件，並在 /dv-calculators 練習 AXI 4KB 拆包。',
    weeklyAssessment: { type: 'chapter-quizzes', targetChapters: ['soc-ch6', 'soc-ch8', 'soc-ch9', 'soc-ch10', 'soc-ch11'], minAccuracy: 80 },
    completionCriteria: '完成全部 11 篇 SoC 章節且測驗平均 >= 80%。',
    reviewRecommendation: '重做 SoC 錯題本中中斷優先級與 W1C 旗標競爭相關題目。',
  },
  {
    week: 23,
    phase: 'Phase 6 · SoC Architecture, Capstone & Interview Readiness',
    title: '端到端實戰：APB-to-SPI 專案與 ADV 3.0 閉環驗證',
    weeklyObjectives: [
      '完整研讀 APB-to-SPI RTL、規格追溯決策（AMB-SPI-01..03）與等待週期／碰撞測試矩陣',
      '體驗 ADV 3.0 Agentic DV 四階段閉環（規格審查、回歸分類、Waiver 閘門、資格矩陣）',
    ],
    requiredChapters: ['sv-ch23', 'sv-ch46', 'uvm-cv-109', 'uvm-cv-113'],
    optionalChapters: ['sv-ch24', 'sv-cv-138'],
    estimatedHours: 8,
    practicalAssignment: '完成 /soc-spi-project 全部 5 個分頁檢核，並通過 /agentic-dv-lab Stage 1–4 互動評量。',
    weeklyAssessment: { type: 'capstone-review', targetChapters: ['sv-ch23', 'sv-ch46', 'uvm-cv-109', 'uvm-cv-113'], minAccuracy: 80 },
    completionCriteria: '完成 APB-to-SPI 專案研究與 Agentic DV Lab 評量。',
    reviewRecommendation: '檢視 `apb_spi_regression.test.mjs` 中的連續協議斷言與 Scoreboard 寫法。',
  },
  {
    week: 24,
    phase: 'Phase 6 · SoC Architecture, Capstone & Interview Readiness',
    title: '全真模擬考、6 領域白板面試與弱點清零收斂',
    weeklyObjectives: [
      '透過限時全真模擬考檢驗 24 週學習成果與答題穩定度',
      '演練 6 大工程領域（SV/UVM/Peripheral/Interconnect/CPU/High-Speed）白板面試題',
    ],
    requiredChapters: ['sv-cv-145', 'uvm-cv-114', 'uvm-cv-115', 'uvm-cv-117'],
    optionalChapters: ['uvm-cv-116'],
    estimatedHours: 8,
    practicalAssignment: '完成 /mock-exam 全真模擬考、/interview 限時白板演練並將 /review 錯題本清零。',
    weeklyAssessment: { type: 'final-exam', targetChapters: ['sv-cv-145', 'uvm-cv-114', 'uvm-cv-115', 'uvm-cv-117'], minAccuracy: 85 },
    completionCriteria: '模擬考 >= 80%、錯題本清零、並於 /dashboard 達成 Engineering Competency 目標。',
    reviewRecommendation: '匯出學習進度 JSON 備份，並依 Dashboard 弱項技能清單進行考前精準複習。',
  },
]);

// P1-02: Concrete, itemized Professional Track extensions (+181h across 24 weeks => 350h total).
// Every item explicitly declares its work category and availability ('available' vs 'planned').
// M2.1 rule: 'available' REQUIRES a `resource` (existing in-app route or chapter route) that ships today;
// anything without a shipped backing asset is 'planned' and is rendered as Planned in the dashboard.
export const PROFESSIONAL_WEEKLY_EXTENSIONS = Object.freeze({
  1: [
    { category: 'Coding Lab', title: '以 Icarus Verilog 獨立編寫 8-bit 有號／無號飽和算術模組與自檢 TB', hours: 4, availability: 'available', resource: '/foundation/fnd-ch3' },
    { category: 'Debug Challenge', title: '分析混合有號無號比較與位寬截斷之波形除錯紀錄', hours: 3, availability: 'planned' },
  ],
  2: [
    { category: 'Coding Lab', title: '實作 8-to-3 優先編碼器與可參數化移位暫存器（驗證零 Latch）', hours: 4, availability: 'available', resource: '/foundation/fnd-ch5' },
    { category: 'Regression', title: '建立全輸入窮舉回歸與負向毛刺注入測試腳本', hours: 3, availability: 'planned' },
  ],
  3: [
    { category: 'Coding Lab', title: '實作兩級 Reset Synchronizer 與 5 狀態封包 FSM（含非法態注入）', hours: 4, availability: 'available', resource: '/foundation/fnd-ch9' },
    { category: 'Debug Challenge', title: '完成 Setup/Hold Slack 違規修復與 /dv-calculators Async FIFO 深度分析', hours: 3, availability: 'available', resource: '/dv-calculators' },
  ],
  4: [
    { category: 'Coding Lab', title: '實作帶背壓 2-stage Skid Buffer 並整合 Golden Model + Watchdog', hours: 4, availability: 'planned' },
    { category: 'Regression', title: '撰寫可重現 Makefile（含 pyslang lint + iverilog + 負向日誌檢查）', hours: 3, availability: 'available', resource: '/foundation/fnd-ch12' },
  ],
  5: [
    { category: 'Coding Lab', title: '建立 SystemVerilog 封包結構（packed struct / union）與 4-state X 態傳播測試', hours: 4, availability: 'planned' },
    { category: 'Debug Challenge', title: '於 /dv-studio 完成全 4 組 7-Region Event Queue 競態診斷', hours: 3, availability: 'available', resource: '/dv-studio' },
  ],
  6: [
    { category: 'Coding Lab', title: '以 Queue + Associative Array 實作亂序交易比對 Scoreboard 模型', hours: 4, availability: 'planned' },
    { category: 'Verification Plan', title: '建立資料結構邊界案例（空佇列、重複鍵值、極端深度）測試清單', hours: 3, availability: 'planned' },
  ],
  7: [
    { category: 'Coding Lab', title: '實作可重入 automatic task 並發匯流排交易器與 Package 隔離專案', hours: 4, availability: 'planned' },
    { category: 'Regression', title: '以 plusargs 驅動多組測試案例並自動產出通過率彙整表', hours: 3, availability: 'planned' },
  ],
  8: [
    { category: 'Coding Lab', title: '設計含 Clocking Block 與 Modport 的 APB/SPI 驗證介面封裝', hours: 4, availability: 'planned' },
    { category: 'Debug Challenge', title: '於 /waveform-lab 完成 APB/AHB/SPI/CDC 違規波形診斷與 Bug-Hunt', hours: 3, availability: 'available', resource: '/waveform-lab' },
  ],
  9: [
    { category: 'Coding Lab', title: '撰寫完整 Transaction 類別階層（copy/compare/clone/$cast 多型實作）', hours: 4, availability: 'planned' },
    { category: 'Debug Challenge', title: '除錯 5 題 OOP 靜態繫結、淺拷貝與空句柄缺陷案例', hours: 3, availability: 'planned' },
  ],
  10: [
    { category: 'Coding Lab', title: '實作含權重分佈、solve-before 與 soft override 之 AXI/APB 隨機交易器', hours: 4, availability: 'planned' },
    { category: 'Regression', title: '執行 50-seed 隨機回歸並統計約束分佈偏移與無解衝突診斷', hours: 3, availability: 'planned' },
  ],
  11: [
    { category: 'Verification Plan', title: '於 /vplan-studio 撰寫完整功能驗證計畫（需求→測試→覆蓋點映射）', hours: 4, availability: 'available', resource: '/vplan-studio' },
    { category: 'Coverage Closure', title: '實作 Covergroup/Cross Bins 並針對覆蓋缺口撰寫定向收斂測試', hours: 3, availability: 'planned' },
  ],
  12: [
    { category: 'Coding Lab', title: '於 /vplan-studio 合成並整合 6 條協定 SVA 斷言與 anti-vacuous cover property', hours: 4, availability: 'available', resource: '/vplan-studio' },
    { category: 'Debug Challenge', title: '演練並修復 5 題 SVA 空洞通過、disable iff 與多拍序列誤報缺陷', hours: 4, availability: 'planned' },
  ],
  13: [
    { category: 'Coding Lab', title: '從零搭建最小可運行 UVM Test + Env + Agent 骨架（Full-SV 模擬環境）', hours: 5, availability: 'planned' },
    { category: 'Debug Challenge', title: '於 /dv-studio 完成 UVM Phase 與 Objection 零時間退出／掛起除錯', hours: 3, availability: 'available', resource: '/dv-studio' },
  ],
  14: [
    { category: 'Coding Lab', title: '實作 Factory Type/Instance Override 錯誤注入與 config_db 層級配置矩陣', hours: 5, availability: 'planned' },
    { category: 'Verification Plan', title: '撰寫 UVM 元件重用與配置邊界檢查表', hours: 3, availability: 'planned' },
  ],
  15: [
    { category: 'Coding Lab', title: '完成 Active/Passive Agent（Driver/Monitor/Sequencer）協定採樣與驅動', hours: 5, availability: 'planned' },
    { category: 'Debug Challenge', title: '定位並修復 Phase 執行順序、Drain Time 遺失尾筆交易等 5 題實作除錯', hours: 3, availability: 'planned' },
  ],
  16: [
    { category: 'Coding Lab', title: '實作雙通道 `uvm_analysis_imp_decl` Scoreboard 與參考模型比對器', hours: 5, availability: 'planned' },
    { category: 'Regression', title: '建立自動化回歸失敗分類（Failure Bucketing）與決定性日誌解析器', hours: 3, availability: 'planned' },
  ],
  17: [
    { category: 'Coding Lab', title: '實作多優先級 Sequence Library、仲裁模式切換與 Response 回傳路徑', hours: 5, availability: 'planned' },
    { category: 'Coverage Closure', title: '針對 Sequence 組合與背壓邊界進行覆蓋率缺口分析與補測', hours: 3, availability: 'planned' },
  ],
  18: [
    { category: 'Coding Lab', title: '實作跨介面 Virtual Sequence（APB 設定 + SPI 收發 + 中斷處理）與 Callback', hours: 5, availability: 'planned' },
    { category: 'Regression', title: '執行 100-seed 並發壓力回歸與異常復原測試', hours: 3, availability: 'planned' },
  ],
  19: [
    { category: 'Coding Lab', title: '於 /ral-lab 與 UVM 環境完成完整 RAL 暫存器模型、Adapter 與 Explicit Predictor', hours: 5, availability: 'available', resource: '/ral-lab' },
    { category: 'Coverage Closure', title: '完成暫存器位元翻轉（Bit-Bash）、重置值與非法寫入覆蓋收斂', hours: 3, availability: 'planned' },
  ],
  20: [
    { category: 'Coding Lab', title: '整合前後門混合測試與 SoC 記憶體映射（Boot Remap / Byte-Lane Mask）驗證', hours: 5, availability: 'planned' },
    { category: 'Verification Plan', title: '建立 SoC 子系統暫存器與位址解碼驗證計畫（含錯誤回應策略）', hours: 3, availability: 'available', resource: '/vplan-studio' },
  ],
  21: [
    { category: 'Coding Lab', title: '執行 Icarus + Verilator 雙模擬器交叉驗證（11 篇 SoC L3/L4 實驗）', hours: 5, availability: 'planned' },
    { category: 'Debug Challenge', title: '於 /ip-protocols 與 /waveform-lab 完成 AMBA APB/AHB/AXI4 邊界除錯', hours: 3, availability: 'available', resource: '/ip-protocols' },
  ],
  22: [
    { category: 'Final Project', title: 'Synchronous FIFO / DMA 仲裁子系統端到端驗證專案（實作＋斷言＋覆蓋率）', hours: 5, availability: 'planned' },
    { category: 'Coverage Closure', title: '達成 100% 狀態轉移與滿／空／同時讀寫邊界覆蓋收斂', hours: 3, availability: 'planned' },
  ],
  23: [
    { category: 'Final Project', title: 'APB-to-SPI 橋接專案完整簽核（AMB-SPI-01..03、WAIT_CYCLES 0/1/2/5/10、斷言與記分板）', hours: 5, availability: 'available', resource: '/soc-spi-project' },
    { category: 'Verification Plan', title: '完成 /agentic-dv-lab ADV 3.0 四階段閉環與 Waiver 審查報告', hours: 3, availability: 'available', resource: '/agentic-dv-lab' },
  ],
  24: [
    { category: 'Final Project', title: '端到端 SoC 驗證作品集總結報告（vPlan + Regression + Coverage + Traceability）', hours: 5, availability: 'planned' },
    { category: 'Regression', title: '完成 /mock-exam 計時全真考與 6 領域白板系統架構答辯演練', hours: 3, availability: 'available', resource: '/mock-exam' },
  ],
});

export function getProfessionalDeliverablesForWeek(weekNum) {
  return PROFESSIONAL_WEEKLY_EXTENSIONS[weekNum] || [];
}

export function getBootcampWorkloadSummary() {
  const standardHours = BOOTCAMP_24_WEEKS.reduce((sum, w) => sum + w.estimatedHours, 0);
  let professionalExtraHours = 0;
  let availableExtraHours = 0;
  let plannedExtraHours = 0;
  const byCategory = {};

  for (const w of BOOTCAMP_24_WEEKS) {
    for (const item of getProfessionalDeliverablesForWeek(w.week)) {
      professionalExtraHours += item.hours;
      if (item.availability === 'available') availableExtraHours += item.hours;
      else plannedExtraHours += item.hours;
      byCategory[item.category] = (byCategory[item.category] || 0) + item.hours;
    }
  }

  return {
    totalWeeks: BOOTCAMP_24_WEEKS.length,
    standardTrackHours: standardHours,
    professionalExtraHours,
    professionalTrackHours: standardHours + professionalExtraHours,
    availableExtraHours,
    plannedExtraHours,
    byCategory,
  };
}

