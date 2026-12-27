// Deterministic datasets for the DV Interactive Studio (/dv-studio):
// 1. IEEE 1800 SystemVerilog Event Scheduling Region Visualizer
// 2. UVM Phase & Objection Drain-Time Visualizer
// 3. Industrial RTL / SV / UVM / SVA / CDC Line-Click Bug-Hunt Challenges

export const SV_EVENT_REGIONS = Object.freeze([
    { id: 'preponed', label: 'Preponed', color: '#38bdf8', desc: '時脈緣一開始的唯讀取樣區；Concurrent SVA 永遠在此擷取訊號前拍值。' },
    { id: 'active', label: 'Active', color: '#06d6a0', desc: '執行阻塞賦值（=）、連續賦值（assign）、$display 與 NBA 右式求值（順序未保證）。' },
    { id: 'inactive', label: 'Inactive', color: '#fb8500', desc: '執行 #0 延遲語句；實務上屬於反模式，可能導致難以預測的 Active 重入。' },
    { id: 'nba', label: 'NBA', color: '#a855f7', desc: '統一將所有非阻塞賦值（<=）的左式更新至新值，徹底消除跨 FF 競爭。' },
    { id: 'observed', label: 'Observed', color: '#ffd60a', desc: '依 Preponed 取樣值評估 SVA 序列與 Property，避免與設計 Active/NBA 混戰。' },
    { id: 'reactive', label: 'Reactive', color: '#f72585', desc: '執行 program 區塊與 SVA Action Block，確保 Testbench 在 RTL 穩定後動作。' },
    { id: 'postponed', label: 'Postponed', color: '#94a3b8', desc: '唯讀區域；執行 $strobe 與 $monitor，顯示本時間步所有更新完成後的最終值。' },
]);

export const SV_EVENT_SCENARIOS = Object.freeze([
    {
        id: 'nba-shift-race',
        title: '移位暫存器：阻塞（=）競爭 vs 非阻塞（<=）安全移位',
        tier: 'free',
        summary: '初始 q1=1, q2=0, din=0。觀察 posedge clk 時，若用 <= 非阻塞賦值，Active 先算完右式、NBA 再統一寫回，q2 正確接到舊 q1=1。',
        relatedChapter: { label: 'SV 組合與時序邏輯', to: '/sv/sv-ch1' },
        code: `// 正確時序寫法（Non-Blocking Assignment）
always_ff @(posedge clk) begin
  q1 <= din; // Active 計算右式 din=0；排程 NBA 更新 q1=0
  q2 <= q1;  // Active 計算右式 q1=1（尚未被覆寫）；排程 NBA 更新 q2=1
end
// 提示：若改用 '='，兩個 always_ff 在 Active 執行順序未定義，可能導致 q2 誤拿到 0！`,
        steps: [
            { region: 'preponed', action: '時間步進入 t=10ns（posedge clk），訊號穩定值為 din=0, q1=1, q2=0。', signals: { din: '0', q1: '1', q2: '0', display: '—' } },
            { region: 'active', action: '計算兩條 <= 右式：rhs(q1)=din(0)、rhs(q2)=q1(1)，排入 NBA 佇列；此時 q1 仍維持 1！', signals: { din: '0', q1: '1 (未變)', q2: '0 (未變)', display: 'q1=1, q2=0' } },
            { region: 'inactive', action: '無 #0 事件，跳過 Inactive。', signals: { din: '0', q1: '1', q2: '0', display: '—' } },
            { region: 'nba', action: '統一提交 NBA 左式更新：q1 <= 0, q2 <= 1。兩級暫存器完美完成移位，無順序競爭。', signals: { din: '0', q1: '0 (更新)', q2: '1 (更新)', display: '—' } },
            { region: 'observed', action: '無需重觸發 SVA。', signals: { din: '0', q1: '0', q2: '1', display: '—' } },
            { region: 'reactive', action: '無 program 區塊事件。', signals: { din: '0', q1: '0', q2: '1', display: '—' } },
            { region: 'postponed', action: '$strobe 印出本拍最終穩定值：q1=0, q2=1（與 Active 中 $display 看到的不同！）。', signals: { din: '0', q1: '0', q2: '1', display: '$strobe: q1=0, q2=1' } },
        ],
    },
    {
        id: 'sva-preponed-sampling',
        title: 'SVA Preponed 取樣：為何當拍剛拉高的 req 要下一拍才算 $rose？',
        tier: 'free',
        summary: 'Concurrent Assertion 並非在 NBA 之後取樣，而是在時脈緣最前端的 Preponed 擷取數值，避免 Testbench / RTL 寫入順序干擾斷言。',
        relatedChapter: { label: 'SV 斷言與時序檢查', to: '/sv/sv-ch10' },
        code: `// 時脈緣同時在 Active 驅動 req <= 1
always_ff @(posedge clk) req <= next_req; // next_req=1

property p_req_ack;
  @(posedge clk) disable iff (!rst_n)
  req |=> ack;
endproperty`,
        steps: [
            { region: 'preponed', action: 'SVA 在 Preponed 取樣：此時 req 還是 0（上一拍的值），不是本拍即將更新的 1！', signals: { req: '0', next_req: '1', sva_sampled_req: '0', sva_state: 'idle' } },
            { region: 'active', action: 'RTL 計算 next_req=1，排程 req <= 1 至 NBA。', signals: { req: '0', next_req: '1', sva_sampled_req: '0', sva_state: 'pending' } },
            { region: 'inactive', action: '無 #0 語句。', signals: { req: '0', next_req: '1', sva_sampled_req: '0', sva_state: 'pending' } },
            { region: 'nba', action: 'req 正式翻轉為 1；但本拍 SVA 已完成 Preponed 取樣，不會回頭重採。', signals: { req: '1 (翻轉)', next_req: '1', sva_sampled_req: '0', sva_state: 'pending' } },
            { region: 'observed', action: 'SVA 依 Preponed 取樣值（req=0）判定條件未觸發；要等到「下一個 posedge clk」的 Preponed 才會看到 req=1！', signals: { req: '1', next_req: '1', sva_sampled_req: '0', sva_state: 'not triggered yet' } },
            { region: 'reactive', action: '無失敗 Action Block 執行。', signals: { req: '1', next_req: '1', sva_sampled_req: '0', sva_state: 'clean' } },
            { region: 'postponed', action: '波形圖上在 t=10ns 看到 req 上升緣，工程師常誤以為 SVA 應在此拍觸發，這正是 Preponed 機制的關鍵。', signals: { req: '1', next_req: '1', sva_sampled_req: '0', sva_state: 'next clk triggers' } },
        ],
    },
    {
        id: 'inactive-hash-zero-trap',
        title: '#0 Inactive 延遲陷阱與 Active 重入順序',
        tier: 'pro',
        summary: '許多新手試圖用 #0 解決 Race Condition，但 #0 只是把語句推到 Inactive，仍在 NBA 之前執行，無法保證看到 <= 的更新結果。',
        relatedChapter: { label: 'SV 並行控制與執行緒', to: '/sv/sv-ch6' },
        code: `initial begin
  a <= 8'hAA;       // 排入 NBA
  #0 $display("Inactive saw a=%h", a); // 仍在 NBA 之前執行！
  $strobe("Postponed saw a=%h", a);    // NBA 之後執行
end`,
        steps: [
            { region: 'preponed', action: '初始值 a=8\'h00。', signals: { a: '0x00', inactive_log: '—', strobe_log: '—' } },
            { region: 'active', action: 'a <= 0xAA 排入 NBA；#0 語句排入 Inactive；$strobe 註冊至 Postponed。', signals: { a: '0x00', inactive_log: 'queued', strobe_log: 'registered' } },
            { region: 'inactive', action: '#0 執行！但此時 NBA 尚未觸發，印出的是舊值 a=00（#0 根本無法等 NBA 完成！）。', signals: { a: '0x00', inactive_log: 'a=00 (舊值!)', strobe_log: 'waiting' } },
            { region: 'nba', action: '此時才真正把 a 更新為 0xAA。', signals: { a: '0xAA (更新)', inactive_log: 'a=00', strobe_log: 'waiting' } },
            { region: 'observed', action: '無 SVA 事件。', signals: { a: '0xAA', inactive_log: 'a=00', strobe_log: 'waiting' } },
            { region: 'reactive', action: '無 Reactive 事件。', signals: { a: '0xAA', inactive_log: 'a=00', strobe_log: 'waiting' } },
            { region: 'postponed', action: '$strobe 在 Postponed 執行，正確印出本時間步最終值 a=AA。', signals: { a: '0xAA', inactive_log: 'a=00', strobe_log: 'a=AA (正解)' } },
        ],
    },
    {
        id: 'program-reactive-race-free',
        title: 'Program Block（Reactive）與 RTL（Active）零競爭隔離',
        tier: 'pro',
        summary: '在傳統 Verilog Testbench 中，module TB 與 module DUT 同在 Active 搶執行順序；SystemVerilog 的 program 與 clocking block 將 TB 移至 Reactive。',
        relatedChapter: { label: 'SV Program Block 與排程', to: '/sv/sv-cv-137' },
        code: `// DUT 在 Active/NBA 更新 out_data <= 8'h55
// Program Block 執行於 Reactive 區域
program automatic tb_prog(input logic clk, input logic [7:0] out_data);
  initial begin
    @(posedge clk);
    $display("Reactive read out_data=%h", out_data); // 必定看到 0x55
  end
endprogram`,
        steps: [
            { region: 'preponed', action: '時脈緣前 out_data=0x11。', signals: { out_data: '0x11', dut_state: 'idle', tb_read: '—' } },
            { region: 'active', action: 'DUT always_ff 被 posedge clk 喚醒，計算右式並排程 out_data <= 0x55。', signals: { out_data: '0x11', dut_state: 'eval RHS', tb_read: 'waiting' } },
            { region: 'inactive', action: '無 #0 事件。', signals: { out_data: '0x11', dut_state: 'waiting NBA', tb_read: 'waiting' } },
            { region: 'nba', action: 'DUT 更新 out_data = 0x55 完成。', signals: { out_data: '0x55', dut_state: 'updated', tb_read: 'waiting' } },
            { region: 'observed', action: 'SVA 評估完畢，準備交棒給 Reactive。', signals: { out_data: '0x55', dut_state: 'stable', tb_read: 'queued' } },
            { region: 'reactive', action: 'Program Block 啟動！安全讀取到穩定後的 out_data=0x55，徹底避免與 DUT 競爭。', signals: { out_data: '0x55', dut_state: 'stable', tb_read: '0x55 (零競爭)' } },
            { region: 'postponed', action: '本時間步結束，DUT 與 TB 狀態完全一致。', signals: { out_data: '0x55', dut_state: 'done', tb_read: '0x55' } },
        ],
    },
]);

export const UVM_PHASE_MODES = Object.freeze([
    {
        id: 'normal-drain',
        label: '正常流程（含 50ns Drain Time）',
        tier: 'free',
        summary: '觀察 Top-Down 建構、Bottom-Up 連線、run_phase Objection 計數升降與 50ns Drain Time 緩衝。',
    },
    {
        id: 'missing-raise',
        label: '常見地雷：忘記 raise_objection',
        tier: 'free',
        summary: '若 Test 與 Sequence 都未舉起 Objection，UVM 會在 t=0ns 立即結束 run_phase，完全沒打任何交易！',
    },
    {
        id: 'missing-drop',
        label: '常見地雷：忘記 drop_objection（掛死）',
        tier: 'pro',
        summary: '若分支提早 return 或例外路徑漏掉 drop_objection，計數永不歸零，直到觸發 UVM_TIMEOUT 強制中止。',
    },
]);

export const BUG_HUNT_CHALLENGES = Object.freeze([
    {
        id: 'bug-blocking-ff',
        tier: 'free',
        category: 'RTL 時序競爭',
        difficulty: '基礎',
        title: 'Bug #1：兩級同步器為何在模擬中直接穿透成 1 拍？',
        prompt: '這段 2-FF 同步器在模擬時經常在單一時脈週期內就把 async_in 穿透到 sync_out。請點選「有問題的程式碼行號」並選出正確根因。',
        relatedChapter: { label: 'SV 阻塞與非阻塞賦值', to: '/sv/sv-ch1' },
        buggyLines: [6, 7],
        lines: [
            'module sync_2ff (input logic clk, input logic rst_n, input logic async_in, output logic sync_out);',
            '  logic stage1;',
            '  always_ff @(posedge clk or negedge rst_n) begin',
            '    if (!rst_n) begin',
            '      stage1   <= 1\'b0; sync_out <= 1\'b0;',
            '    end else begin',
            '      stage1   = async_in;',
            '      sync_out = stage1;',
            '    end',
            '  end',
            'endmodule',
        ],
        options: [
            '重置條件應該寫成 if (rst_n) 而非 if (!rst_n)',
            '時序邏輯 always_ff 內誤用阻塞賦值（=），導致 stage1 立即更新並在同一拍被 sync_out 讀走，失去兩級暫存器隔離效果',
            'stage1 必須宣告成 wire 而非 logic',
            '敏感度清單不該包含 negedge rst_n',
        ],
        correctOptionIndex: 1,
        explanation: '在 always_ff 中使用阻塞賦值 `stage1 = async_in; sync_out = stage1;` 會使兩行在同一 Active 區域順序執行，等價於把兩級 FF 壓扁成 1 級。必須改為非阻塞賦值 `<=`。',
    },
    {
        id: 'bug-fork-auto',
        tier: 'free',
        category: 'SV 並行執行緒',
        difficulty: '中級',
        title: 'Bug #2：4 條並行通道為何全都操作成 id=4？',
        prompt: '這段 Testbench 想並行啟動 4 條通道（id=0..3），但模擬日誌顯示 4 條執行緒全都印出 ch=4！請點選漏掉變數快照的關鍵行並診斷根因。',
        relatedChapter: { label: 'SV Join None Automatic 快照', to: '/sv/sv-cv-129' },
        buggyLines: [3, 4],
        lines: [
            'task run_four_channels();',
            '  for (int i = 0; i < 4; i++) begin',
            '    fork',
            '      drive_channel(i);',
            '    join_none',
            '  end',
            '  wait fork;',
            'endtask',
        ],
        options: [
            'wait fork 會提早殺死所有子執行緒',
            'fork..join_none 在迴圈結束後才排程執行，4 條執行緒共享同一個迴圈變數 i（最終值為 4）；必須在 fork 前建立 `automatic int ch_id = i;` 快照',
            'for 迴圈條件應寫成 i <= 4',
            'drive_channel 必須宣告為 function 而非 task',
        ],
        correctOptionIndex: 1,
        explanation: 'IEEE 1800 規定 `fork..join_none` 產生的子執行緒在父執行緒阻塞或離開迴圈後才開始執行，此時 `i` 已遞增至 4。正解為在 `for` 內加上 `automatic int ch_id = i;` 並傳入 `ch_id`。',
    },
    {
        id: 'bug-sva-reset',
        tier: 'pro',
        category: 'SVA 協議斷言',
        difficulty: '中級',
        title: 'Bug #3：晶片剛上電復位就爆發數十筆假 SVA Error',
        prompt: 'APB 協定在復位（presetn=0）釋放瞬間出現大量 SVA 誤報，但波型上並未開始任何合法交易。請點出缺失防護的斷言行與根因。',
        relatedChapter: { label: 'SV 斷言與時序檢查', to: '/sv/sv-ch10' },
        buggyLines: [2],
        lines: [
            'property p_apb_setup_to_access;',
            '  @(posedge pclk)',
            '  (psel && !penable) |=> (psel && penable);',
            'endproperty',
            'assert property (p_apb_setup_to_access)',
            '  else $error("APB SETUP did not enter ACCESS");',
        ],
        options: [
            '應該把非重疊蘊含 |=> 改成重疊蘊含 |->',
            'property 缺少 `disable iff (!presetn)`，導致復位期間 X/0 轉態觸發無效的協定檢查',
            'assert property 不能搭配 $error 使用',
            '時脈應該改用 negedge pclk',
        ],
        correctOptionIndex: 1,
        explanation: '幾乎所有同步協議 SVA 都必須加上 `disable iff (!presetn)`，否則在復位期間或復位剛拉低時若出現殘留脈衝，就會產生大量假陽性錯誤。',
    },
    {
        id: 'bug-uvm-config-path',
        tier: 'pro',
        category: 'UVM Config DB',
        difficulty: '中級',
        title: 'Bug #4：Driver 報 UVM_FATAL 找不到 virtual interface',
        prompt: 'Testbench Top 已呼叫 `uvm_config_db::set`，但 `uvm_test_top.env.agt.drv` 在 `build_phase` 執行 `get` 時卻回傳 0 並觸發 UVM_FATAL。請找出錯誤設定行。',
        relatedChapter: { label: 'UVM Config DB 優先權與追蹤', to: '/uvm/uvm-ch41' },
        buggyLines: [2],
        lines: [
            'initial begin',
            '  uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.env", "vif", apb_vif);',
            '  run_test("apb_smoke_test");',
            'end',
            '// Driver 內：',
            'if (!uvm_config_db#(virtual apb_if)::get(this, "", "vif", vif))',
            '  `uvm_fatal("NOVIF", "Missing apb_if")',
        ],
        options: [
            'run_test() 必須寫在 uvm_config_db::set() 之前',
            'set() 的目標路徑僅指定到 "uvm_test_top.env"（缺少萬用字元 `.*` 或完整子路徑），因此底下的 env.agt.drv 無法匹配',
            'get() 的第一個參數不可以是 this',
            'virtual apb_if 不能放進 uvm_config_db',
        ],
        correctOptionIndex: 1,
        explanation: '當 `uvm_config_db::set(null, "uvm_test_top.env", ...)` 未帶 `*` 時，只精確匹配 `uvm_test_top.env` 本身；若要讓底層 `agt.drv` 取得，路徑應為 `"uvm_test_top.env.*"` 或 `"*"`。',
    },
    {
        id: 'bug-w1c-clear',
        tier: 'pro',
        category: 'SoC 暫存器與 RAL',
        difficulty: '進階',
        title: 'Bug #5：IRQ_STATUS（W1C）清中斷時意外把其他中斷洗掉！',
        prompt: '規格要求 `IRQ_STATUS[3:0]` 為 W1C（寫 1 清 0、寫 0 保持），但軟體寫 `4\'b0001` 想只清 bit 0 時，bit 1..3 的待處理中斷竟然全部歸零！請定位 RTL 錯誤行。',
        relatedChapter: { label: 'UVM RAL 暫存器模擬器', to: '/ral-lab' },
        buggyLines: [5],
        lines: [
            'always_ff @(posedge pclk or negedge presetn) begin',
            '  if (!presetn)',
            '    irq_status <= 4\'b0;',
            '  else if (wr_en && paddr == 8\'h04)',
            '    irq_status <= ~pwdata[3:0];',
            '  else',
            '    irq_status <= irq_status | hw_irq_pulse;',
            'end',
        ],
        options: [
            '復位值應該是 4\'hF',
            '寫入行寫成 `~pwdata[3:0]` 而非 `(irq_status & ~pwdata[3:0]) | hw_irq_pulse`，不但會把寫 0 的位元強制設 1，還會覆蓋同拍到達的硬體中斷',
            'paddr 比對應該用 !==',
            'W1C 暫存器必須在讀取時自動清零',
        ],
        correctOptionIndex: 1,
        explanation: '正確的 W1C 語意是「對寫 1 的 bit 清零、寫 0 的 bit 維持原值」，同時不應遺失同拍觸發的硬體事件：`irq_status <= (irq_status & ~pwdata[3:0]) | hw_irq_pulse;`。',
    },
    {
        id: 'bug-cdc-multibit',
        tier: 'pro',
        category: 'CDC 跨時脈域',
        difficulty: '進階',
        title: 'Bug #6：異步 FIFO 指標跨時脈採樣偶發假空／假滿',
        prompt: '這段異步 FIFO 直接把 4-bit binary 寫指標送到讀時脈域做 2-FF 同步，在回歸隨機相位下偶爾發生 FIFO 指標跳號。請點出違反 CDC 規則的行與根因。',
        relatedChapter: { label: '協議波型與 CDC 實驗室', to: '/waveform-lab' },
        buggyLines: [4, 5],
        lines: [
            '// Read clock domain (rclk)',
            'always_ff @(posedge rclk or negedge rrst_n) begin',
            '  if (!rrst_n) {wptr_sync2, wptr_sync1} <= \'0;',
            '  else begin',
            '    wptr_sync1 <= wptr_bin;   // 4-bit binary counter from wclk!',
            '    wptr_sync2 <= wptr_sync1;',
            '  end',
            'end',
        ],
        options: [
            '2-FF 同步器應該改成 1-FF 減少延遲',
            '多 bit binary 計數器在 0111→1000 翻轉時有 4 個 bit 同時變化，直接 2-FF 同步會因路徑延遲差採樣到非法中間碼；必須先在 wclk 轉 Gray Code 並打一拍再跨時脈',
            '異步重置 rrst_n 不該寫在敏感度清單',
            '只需要把 wptr_bin 改成 8-bit 就能解決',
        ],
        correctOptionIndex: 1,
        explanation: 'Multi-bit binary 訊號直接 2-FF 同步會產生位元偏斜（Multi-bit Skew），可能抓到 `1111` 或 `0000` 等非法值。必須先於來源時脈域轉為相鄰只變 1 bit 的 Gray Code 並經暫存器輸出，再做 2-FF 同步。',
    },
]);
