// Original 20-Question Entry Diagnostic Assessment Bank (M2-05)
// 100% original & independent from the non-core 1,242 chapter quiz bank.
// Covers all 10 required domains (exactly 2 questions per domain):
// Digital Logic, Verilog RTL, SystemVerilog, OOP, Constraint Randomization,
// SVA, UVM, AMBA, SoC, Debugging.

export const DIAGNOSTIC_DOMAINS = Object.freeze([
  { id: 'digital-logic', label: 'Digital Logic', labelZh: '數位邏輯', entryChapter: 'fnd-ch1', prereqChapters: ['fnd-ch1', 'fnd-ch4', 'fnd-ch5', 'fnd-ch6'] },
  { id: 'verilog-rtl', label: 'Verilog RTL', labelZh: 'Verilog RTL 與時序', entryChapter: 'fnd-ch7', prereqChapters: ['fnd-ch7', 'fnd-ch8', 'fnd-ch9', 'fnd-ch10'] },
  { id: 'systemverilog', label: 'SystemVerilog', labelZh: 'SystemVerilog 語法', entryChapter: 'sv-ch1', prereqChapters: ['sv-ch1', 'sv-ch2', 'sv-ch35', 'sv-ch7'] },
  { id: 'oop', label: 'OOP', labelZh: '物件導向（OOP）', entryChapter: 'sv-ch4', prereqChapters: ['sv-ch4', 'sv-ch25', 'sv-ch26', 'sv-ch42'] },
  { id: 'randomization', label: 'Constraint Randomization', labelZh: '受限隨機驗證', entryChapter: 'sv-ch5', prereqChapters: ['sv-ch5', 'sv-ch31', 'sv-ch32', 'sv-ch33'] },
  { id: 'sva', label: 'SVA', labelZh: '斷言驗證（SVA）', entryChapter: 'sv-ch10', prereqChapters: ['sv-ch10', 'sv-ch17', 'sv-ch18', 'sv-ch19'] },
  { id: 'uvm', label: 'UVM', labelZh: 'UVM 驗證架構', entryChapter: 'uvm-ch1', prereqChapters: ['uvm-ch1', 'uvm-ch2', 'uvm-ch11', 'uvm-ch10', 'uvm-ch28'] },
  { id: 'amba', label: 'AMBA', labelZh: 'AMBA 匯流排協定', entryChapter: 'soc-ch3', prereqChapters: ['soc-ch3', 'soc-ch7', 'soc-ch4'] },
  { id: 'soc', label: 'SoC', labelZh: 'SoC 系統設計', entryChapter: 'soc-ch1', prereqChapters: ['soc-ch1', 'soc-ch2', 'soc-ch6', 'soc-ch8', 'soc-ch9'] },
  { id: 'debugging', label: 'Debugging', labelZh: '模擬除錯與工具鏈', entryChapter: 'fnd-ch11', prereqChapters: ['fnd-ch11', 'fnd-ch12', 'sv-ch46', 'soc-ch5'] },
]);

export const DIAGNOSTIC_QUESTIONS = Object.freeze([
  // 1-2: Digital Logic
  {
    id: 'diag-01',
    domain: 'digital-logic',
    difficulty: 'beginner',
    q: '一個 2-input CMOS NOR 閘中，PMOS 與 NMOS 電晶體的連接拓撲分別為何？',
    options: [
      '兩個 PMOS 並聯接 VDD，兩個 NMOS 串聯接 GND',
      '兩個 PMOS 串聯接 VDD，兩個 NMOS 並聯接 GND',
      '兩個 PMOS 串聯接 GND，兩個 NMOS 並聯接 VDD',
      '兩個 PMOS 與兩個 NMOS 全部並聯於同一節點',
    ],
    ans: 1,
    exp: 'NOR 僅在 A=0 且 B=0 時輸出 1（上拉 PMOS 串聯），任一輸入為 1 即輸出 0（下拉 NMOS 並聯）。',
  },
  {
    id: 'diag-02',
    domain: 'digital-logic',
    difficulty: 'beginner',
    q: '兩個 8-bit 二補數有號數 `8\'h7F` (+127) 與 `8\'h01` (+1) 相加後，結果位元與有號溢位旗標分別為何？',
    options: [
      "結果 8'h80 (-128)，有號溢位旗標 = 1",
      "結果 8'h80 (+128)，有號溢位旗標 = 0",
      "結果 8'h7F (+127)，硬體自動飽和不溢位",
      "結果 8'h00 (0)，因最高進位溢位直接清零",
    ],
    ans: 0,
    exp: '兩個正數相加結果符號位翻轉為 1（`8\'h80` = -128），故觸發有號二補數溢位（ovf = 1）。',
  },

  // 3-4: Verilog RTL
  {
    id: 'diag-03',
    domain: 'verilog-rtl',
    difficulty: 'beginner',
    q: '若晶片在 Fast Corner 下出現跨正反器 Hold Time 違規（快路徑穿透），下列何者為正確處理方式？',
    options: [
      '將系統時脈頻率降至原本一半以換取更長週期餘裕',
      '於該資料短路徑插入適當延遲緩衝器增加最小延遲',
      '將該路徑所有正反器的非阻塞賦值 `<=` 改寫為 `=`',
      '提高晶片供應電壓 VDD 以加快組合邏輯門切換速度',
    ],
    ans: 1,
    exp: 'Hold 不等式不含 Tclk，降頻完全無效、升壓更惡化；須於快路徑插入 Delay Buffer 增加最小傳播延遲。',
  },
  {
    id: 'diag-04',
    domain: 'verilog-rtl',
    difficulty: 'beginner',
    q: '為何工業界普遍採用「非同步重置、同步釋放（Reset Synchronizer）」處理外部重置訊號？',
    options: [
      '無時脈即可立即重置，並於釋放時避免 Recovery/Removal 違規',
      '可完全省去系統所有正反器的重置腳位以縮小晶片整體面積',
      '能讓所有組合邏輯閘在重置期間保持高阻態 Z 以減少動態功耗',
      '使重置訊號繞過時脈樹直接以非同步方式驅動後端所有記憶單元',
    ],
    ans: 0,
    exp: 'Reset Synchronizer 兼具無時脈立即生效與同步釋放對齊時脈緣的優勢，防止各 FF 在不同拍解除重置。',
  },

  // 5-6: SystemVerilog
  {
    id: 'diag-05',
    domain: 'systemverilog',
    difficulty: 'intermediate',
    q: '將 Testbench 中宣告為 `bit [7:0]` 的變數與 `logic [7:0]` 比較，主要差異在於？',
    options: [
      '`bit` 為 2-state（0/1，初值 0）；`logic` 為 4-state（含 X/Z）',
      '`bit` 僅可用於可合成 RTL 模組；`logic` 僅能出現於 UVM class 內部',
      '`bit` 預設為有號數且可多驅動；`logic` 預設為無號數且自動解析衝突',
      '兩者型態完全相同，僅在 Icarus 與商業模擬器間的命名習慣有所不同',
    ],
    ans: 0,
    exp: '`bit` 是 2-state 型別（初值為 0，無法保留 X/Z），若誤用來接 DUT 輸出可能掩蓋未初始化 X 態缺陷。',
  },
  {
    id: 'diag-06',
    domain: 'systemverilog',
    difficulty: 'intermediate',
    q: '在 SystemVerilog Testbench 中，於 `interface` 內使用 `clocking block` 最核心的工程目的為何？',
    options: [
      '以 input/output skew 切開取樣與驅動，消除 TB 與 DUT 競態',
      '自動將所有不可合成的 class 約束轉換成可直接下線的閘級標準元件',
      '強制 DUT 內部所有時脈域合併為單一無偏斜的理想零延遲同步時脈',
      '取代 `modport` 權限檢查，讓所有外部模組可隨意雙向覆寫內部訊號',
    ],
    ans: 0,
    exp: 'Clocking block 透過預設 `input #1step`（Preponed 採樣）與 `output #0`（Re-NBA 驅動）徹底避免零延遲 Race Condition。',
  },

  // 7-8: OOP
  {
    id: 'diag-07',
    domain: 'oop',
    difficulty: 'intermediate',
    q: '基底類別 handle `Base b` 實際指向衍生類別物件 `Derived d`；若 `display()` 未宣告 `virtual`，呼叫 `b.display()` 會執行哪個版本？',
    options: [
      '執行 `Derived::display()`，因 SystemVerilog 預設所有方法皆採動態多型',
      '執行 `Base::display()`，無 `virtual` 採編譯期靜態繫結',
      '於執行期拋出 `$cast` 型別錯誤並立即強制中止目前的模擬程序',
      '同時依序執行 `Base::display()` 與 `Derived::display()` 兩個函式本體',
    ],
    ans: 1,
    exp: '只有加上 `virtual` 的方法才會在執行期依實際物件型別做動態多型派遣；否則依 Handle 靜態型別呼叫 `Base::display()`。',
  },
  {
    id: 'diag-08',
    domain: 'oop',
    difficulty: 'intermediate',
    q: '在 SystemVerilog 中將基底類別 handle `base_h` 向下轉型為衍生類別 `ext_h` 時，為何應使用 `if (!$cast(ext_h, base_h))`？',
    options: [
      '`$cast` 於執行期檢查物件相容性，失敗回傳 0 供安全報錯',
      '因直接寫 `ext_h = base_h;` 會自動複製一份深層獨立物件而耗費記憶體',
      '因 `$cast` 可強制將任意無關類別的記憶體位元直接轉譯成目標類別',
      '因 SystemVerilog 僅允許向上轉型使用 `=`，完全不支援任何型別檢查',
    ],
    ans: 0,
    exp: '直接 `ext_h = base_h` 會編譯報錯；`$cast` 在執行期驗證 `base_h` 確實指向相容衍生類實例，不符時回傳 0 避免空指標或誤轉。',
  },

  // 9-10: Constraint Randomization
  {
    id: 'diag-09',
    domain: 'randomization',
    difficulty: 'intermediate',
    q: '針對 `rand bit a; rand bit [3:0] b; constraint c { (a == 1) -> (b == 0); }`，若加入 `solve a before b;`，對機率分佈的實質影響為何？',
    options: [
      '改變解空間集合，使原本合法的 `(a=0, b=5)` 組合變成違反約束',
      '不改合法解集合，但將 `a==1` 機率從 1/17 提至 1/2',
      '強制求解器永遠只輸出 `a=1, b=0` 並完全禁止探索其他任意狀態',
      '會與蘊含運算子衝突而導致每次呼叫 `randomize()` 必然回傳失敗',
    ],
    ans: 1,
    exp: '`solve a before b` 不增減合法解，而是先均勻決定 `a`（50% 為 1、50% 為 0）再解 `b`，大幅提高稀少條件覆蓋率。',
  },
  {
    id: 'diag-10',
    domain: 'randomization',
    difficulty: 'intermediate',
    q: '在基礎 Transaction 類別中將某約束標記為 `soft constraint c_len { len inside {[4:16]}; }` 的主要設計用意為何？',
    options: [
      '特定測試可用內聯 `with { len == 64; }` 安全覆寫',
      '讓求解器隨機忽略百分之五十的約束條件以加速大型陣列的模擬速度',
      '僅於 `post_randomize()` 階段生效，不會參與主約束求解器的聯立計算',
      '允許約束內出現語法錯誤時由模擬器自動靜默略過而不中斷編譯流程',
    ],
    ans: 0,
    exp: '`soft` 約束具較低優先級，當測試端以 Hard 約束或 `randomize() with` 覆寫時不會造成無解衝突，極利於重用。',
  },

  // 11-12: SVA
  {
    id: 'diag-11',
    domain: 'sva',
    difficulty: 'intermediate',
    q: '在並行斷言（SVA）中，`req |-> ##2 ack` 與 `req |=> ##2 ack` 在 `req` 拉高後分別期待 `ack` 於幾拍後為高？',
    options: [
      '`|->` 期待第 2 拍後，`|= >` 期待第 3 拍後',
      '`|->` 期待第 3 拍後，`|= >` 期待第 2 拍後（因重疊提前 1 拍檢查）',
      '兩者完全等價，皆要求 `ack` 必須在 `req` 拉高的同一個時脈緣成立',
      '`|->` 僅檢查一次重置後波形，`|= >` 則只在模擬結束最後一拍檢查',
    ],
    ans: 0,
    exp: '`|->`（Overlapping）從同一拍起算 `##2` 即 T+2；`|=>`（Non-overlapping）等價於 `|-> ##1`，故 `|=> ##2` 為 T+3。',
  },
  {
    id: 'diag-12',
    domain: 'sva',
    difficulty: 'intermediate',
    q: '為何在驗證計畫中為每一條含蘊含（`|->` / `|=>`）的 `assert property` 搭配 `cover property` 是關鍵防禦手法？',
    options: [
      '防止前件從未觸發造成空洞通過（Vacuous Pass）',
      '因為 IEEE 1800 語法規定沒有 `cover property` 的斷言無法通過編譯器檢查',
      '能讓模擬器在斷言失敗時自動修補 DUT 訊號值並繼續完成剩餘模擬週期',
      '可將該斷言直接轉換為可合成邏輯閘以取代晶片內部的實體錯誤偵測器',
    ],
    ans: 0,
    exp: '若前件 `req` 整場模擬都為 0，蘊含斷言永不失敗（Vacuous Pass）；加上 `cover property` 確認前件與後件皆有實質命中次數。',
  },

  // 13-14: UVM
  {
    id: 'diag-13',
    domain: 'uvm',
    difficulty: 'advanced',
    q: '在 UVM 元件建構流程中，為何強制使用 `my_drv::type_id::create("drv", this)` 而非直接 `new("drv", this)`？',
    options: [
      '經由 Factory `create()` 才能在測試端進行 Override 覆寫',
      '因 `uvm_component` 建構子禁止傳入任何字串名稱與父元件參考參數',
      '因使用 `new()` 建立的元件會在 `connect_phase` 開始前被垃圾回收器自動刪除',
      '因 `create()` 會自動建立兩組獨立執行緒並平行驅動所有 DUT 實體介面腳位',
    ],
    ans: 0,
    exp: 'UVM Factory 覆寫機制必須經由 `type_id::create()` 查詢註冊表；直接呼叫 `new()` 會繞過 Factory 使覆寫完全失效。',
  },
  {
    id: 'diag-14',
    domain: 'uvm',
    difficulty: 'advanced',
    q: '在 UVM RAL 中，透過主動匯流排交易（不經由 RAL `write()`）改變 DUT 暫存器時，哪個元件負責自動同步更新 RAL Mirror 值？',
    options: [
      '接於 Monitor Analysis Port 的 `uvm_reg_predictor`',
      '位於 Driver 內部的 `uvm_sequencer` 會自動透過背門直接讀取所有硬體暫存器',
      '於 `report_phase` 執行的 `uvm_root` 會自動掃描全部波形檔並回推暫存器值',
      '單靠 `uvm_reg_map` 即可在無任何 Monitor 連線下自動偵測總線上的旁路寫入',
    ],
    ans: 0,
    exp: 'Explicit Prediction 架構由 Bus Monitor 廣播總線交易至 `uvm_reg_predictor`，經 `adapter.bus2reg()` 轉換後自動更新 Mirror。',
  },

  // 15-16: AMBA
  {
    id: 'diag-15',
    domain: 'amba',
    difficulty: 'intermediate',
    q: '依據 AMBA 3/4 APB 協定，一筆具備等待週期支援的 APB 讀取傳輸，於哪一個精確條件成立的 `posedge PCLK` 才算完成？',
    options: [
      'PSEL && !PWRITE（在 SETUP 階段即提前觸發暫存器清除副作用）',
      'PSEL && PENABLE && PREADY && !PWRITE',
      'PSEL || PENABLE（任一控制訊號拉高即可視為有效讀取完成拍）',
      '!PSEL && PENABLE && !PREADY（當從裝置尚未就緒時即鎖存讀值）',
    ],
    ans: 1,
    exp: 'AMBA APB 嚴格規定傳輸僅於 ACCESS 階段且 `PREADY==1` 之上升緣完成，即 `PSEL && PENABLE && PREADY`；SETUP 拍絕不可產生副作用。',
  },
  {
    id: 'diag-16',
    domain: 'amba',
    difficulty: 'advanced',
    q: '在 AMBA AXI4 協定中，為何單筆 Burst 傳輸嚴格禁止跨越 4KB 位址邊界？',
    options: [
      '確保單筆 Burst 落於同一 4KB 解碼區簡化路由',
      '因 AXI4 資料匯流排寬度上限固定為 4 位元組，無法定址更高記憶體空間',
      '防止所有從裝置在接收寫入資料時同時使用 `WSTRB` 位元組遮罩訊號',
      '因 AXI4 規定每筆傳輸最多只能包含一個資料拍且不可啟用增量定址模式',
    ],
    ans: 0,
    exp: 'AXI Interconnect 最小從裝置位址空間為 4KB；禁止跨 4KB 確保單筆 Burst 不會中途跨越兩個不同 Slave 的位址空間。',
  },

  // 17-18: SoC
  {
    id: 'diag-17',
    domain: 'soc',
    difficulty: 'intermediate',
    q: '在 SoC 週邊暫存器設計中，中斷狀態旗標為何常採用 W1C（Write-1-to-Clear）而非普通 RW 寫 0 清除？',
    options: [
      '避免軟體 Read-Modify-Write 期間誤清掉硬體剛置位的其他相鄰中斷位元',
      '因為硬體暫存器物理結構上無法寫入邏輯 0，僅能對特定位元寫入邏輯 1',
      '可使軟體不需讀取任何狀態暫存器就直接關閉整顆 CPU 的所有中斷線',
      '能讓多個主控端同時對同一位址寫入不同控制設定而無須任何匯流排仲裁',
    ],
    ans: 0,
    exp: 'W1C 只清除軟體明確寫 1 的位元、寫 0 的位元保持不動，徹底避免 RMW 過程中遺失同暫存器內其他剛觸發的中斷。',
  },
  {
    id: 'diag-18',
    domain: 'soc',
    difficulty: 'advanced',
    q: '在 ARM Cortex-M SoC 開機流程中，硬體釋放重置後從向量表位址 `0x0000_0000` 與 `0x0000_0004` 依序載入的兩個值分別為何？',
    options: [
      '初始主堆疊指標（MSP）與 Reset_Handler 入口位址（Thumb 位元 bit[0]=1）',
      '第一條機器指令操作碼與預設時脈除頻器（PLL）的倍頻組態暫存器數值',
      '週邊中斷優先級遮罩值與外部 SPI Flash 裝置的製造商識別碼（JEDEC ID）',
      '最後一次當機的堆疊傾印位址與作業系統核心排程器的時間片長度設定',
    ],
    ans: 0,
    exp: 'Cortex-M 向量表第 0 字（`0x00`）為 Initial MSP，第 1 字（`0x04`）為 Reset Vector（LSB 必為 1 代表 Thumb 指令集）。',
  },

  // 19-20: Debugging
  {
    id: 'diag-19',
    domain: 'debugging',
    difficulty: 'intermediate',
    q: '回歸測試在夜間跑出 1 筆隨機失敗（`UVM_ERROR`），隔天要穩定重現並定位根因時，第一步最關鍵的資訊為何？',
    options: [
      '鎖定完全相同的 Git Revision、編譯選項、測試名稱與該筆失敗 Random Seed',
      '立刻更換一組全新的隨機種子重跑一百次以觀察錯誤是否會自行消失',
      '先將 DUT 中所有時序邏輯改成組合邏輯再重新合成一份新網表來比對',
      '把模擬器日誌等級調低至完全靜默以加快單次測試的總體執行時間',
    ],
    ans: 0,
    exp: '驗證除錯首要原則是 Deterministic Reproducibility：固定 Git 版本、命令列參數與失敗 Seed 才能穩定重現波形並驗證修補。',
  },
  {
    id: 'diag-20',
    domain: 'debugging',
    difficulty: 'intermediate',
    q: 'CI 管線判定一次模擬驗證是否真達 L3（Simulation Verified）時，下列哪種做法屬於嚴重的「靜默升級（Silent Promotion）」違規？',
    options: [
      '同時檢查非零退出碼、必含 `PASS:` 標記且零 `UVM_ERROR`/`FAIL:`/`Assertion failed`',
      '將 `pyslang` 靜態語法檢查通過或 Icarus `UNSUPPORTED` 略過直接標記為模擬 PASS',
      '將測試證據 JSON 綁定原始檔 SHA-256 雜湊、工具版本、指令與 Git Revision',
      '當偵測到證據雜湊過期（Stale Evidence）時自動降級回 L0 並阻斷商業發布',
    ],
    ans: 1,
    exp: '靜態解析（L1）不等於模擬（L3），模擬器不支援（UNSUPPORTED）更絕非 PASS；嚴格區分證據層級是專業 DV 治理紅線。',
  },
]);
