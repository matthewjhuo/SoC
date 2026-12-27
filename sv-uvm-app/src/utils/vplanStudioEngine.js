// Verification Plan (vPlan) & Parameterized SVA / Covergroup Synthesizer Engine
// 100% offline deterministic engineering blueprint generator (teaching & workflow starter).

export const VPLAN_SCOPE_OPTIONS = Object.freeze([
    { id: 'reset_clock', label: 'Reset / Clock & Register Sanity', defaultOn: true },
    { id: 'protocol_corner', label: 'Protocol Handshake & Corner Cases', defaultOn: true },
    { id: 'error_injection', label: 'Error Injection & Recovery', defaultOn: true },
    { id: 'performance_qos', label: 'Throughput / QoS / Backpressure', defaultOn: false },
    { id: 'low_power_cdc', label: 'CDC / Clock Gating / Power', defaultOn: false },
]);

export const VPLAN_TEMPLATES = Object.freeze([
    {
        id: 'axi4-dma',
        name: 'AXI4 + Scatter-Gather DMA 控制器',
        domain: 'Interconnect / Memory',
        tier: 'free',
        summary: '針對高速多通道 DMA 引擎的完整驗證計畫：涵蓋 4KB 拆包、Outstanding 亂序、Descriptor 鏈結與匯流排錯誤回復。',
        covergroupName: 'cg_axi4_dma_vplan',
        items: [
            { id: 'DMA-001', scope: 'reset_clock', priority: 'P0', feature: 'POR / Soft Reset 暫存器預設值與通道安全清空', stimulus: 'uvm_reg_hw_reset_seq + Mid-burst Soft Reset', checker: 'RAL Mirror Check + AXI Idle SVA', coverage: '100% Reg Reset + Reset-during-Active Cross' },
            { id: 'DMA-002', scope: 'protocol_corner', priority: 'P0', feature: 'AXI4 4KB 跨頁邊界自動拆包與非對齊起始位址', stimulus: 'Constrained-Random 起始位址 0x*FFC ~ 0x*FFF + 長度 1B~16KB', checker: 'Protocol Checker SVA（0 違規）+ Byte-accurate Scoreboard', coverage: 'Cross(start_offset_4k, burst_len, beat_size)' },
            { id: 'DMA-003', scope: 'protocol_corner', priority: 'P0', feature: 'Scatter-Gather Descriptor Ring 環回、0-Byte 與最後旗標', stimulus: '多節點 Ring（1~64 節點）含 0-Byte 與 EOC 旗標', checker: 'Descriptor Ownership Status Check + End-to-End CRC', coverage: 'Ring Wrap-Around + Zero-Len + Multi-Channel Interleave' },
            { id: 'DMA-004', scope: 'error_injection', priority: 'P0', feature: 'SLVERR / DECERR / IOMMU Page Fault 錯誤中斷與排空', stimulus: 'Slave BFM 隨機於 Burst 中段回傳 SLVERR / DECERR', checker: 'Outstanding 交易零掛死 + Fault Address 暫存器鎖存', coverage: 'Error on RD/WR × First/Mid/Last Beat' },
            { id: 'DMA-005', scope: 'performance_qos', priority: 'P1', feature: '滿載 Outstanding 亂序回應與極端 Backpressure（READY=0）', stimulus: '不同 ARID/AWID 隨機延遲亂序 + 90% 停頓壓力測試', checker: 'Per-ID FIFO Scoreboard + 無 Starvation Watchdog', coverage: 'Max Outstanding Depth Hit + OoO Reorder Bins' },
            { id: 'DMA-006', scope: 'low_power_cdc', priority: 'P1', feature: 'DMA 寫入主記憶體後接 MSI-X 中斷之 Producer-Consumer 保序', stimulus: '拉長 DRAM 延遲並同時觸發多通道完成中斷', checker: 'CPU ISR 讀取最後一筆 Payload 100% 一致', coverage: 'Multi-Channel MSI-X Coalescing + Clock Gating Wakeup' },
        ],
    },
    {
        id: 'spi-qspi-ctrl',
        name: 'SPI / QSPI Flash 控制器（含 APB 與 XIP）',
        domain: 'Peripheral',
        tier: 'free',
        summary: '適用於 SoC 週邊 QSPI / OSPI Flash 控制器：驗證 4 種 SPI 模式、1-4-4 Dummy Cycles、XIP 映射與 W1C 中斷。',
        covergroupName: 'cg_qspi_ctrl_vplan',
        items: [
            { id: 'SPI-001', scope: 'reset_clock', priority: 'P0', feature: 'APB 暫存器讀寫、W1C 中斷旗標與分頻器極值（Div=2..256）', stimulus: 'RAL Bit-Bash + 同步硬體中斷與軟體清零競爭', checker: 'RAL Predictor + W1C 不遺失並發中斷 SVA', coverage: 'All APB Reg Fields + Prescaler Min/Max' },
            { id: 'SPI-002', scope: 'protocol_corner', priority: 'P0', feature: 'SPI Mode 0~3（CPOL/CPHA）取樣邊緣與 CS Setup/Hold 時序', stimulus: '4 種模式交叉不同字長（8/16/32-bit）與 MSB/LSB First', checker: 'Flash BFM 時序檢查 + Bit-level Scoreboard', coverage: 'Cross(cpol, cpha, data_width, bit_order)' },
            { id: 'SPI-003', scope: 'protocol_corner', priority: 'P0', feature: 'QSPI 1-1-4 / 1-4-4 線寬切換、Dummy Cycles 與 XIP 隨機讀取', stimulus: '透過 AHB/AXI XIP 位址空間連續與隨機讀取 Flash', checker: 'IO 三態無 Contention SVA + XIP 資料一致比對', coverage: 'Single/Dual/Quad Mode × Dummy Cycles (0..15)' },
            { id: 'SPI-004', scope: 'error_injection', priority: 'P0', feature: 'TX FIFO Underrun / RX FIFO Overflow 與中途取消交易', stimulus: '故意不補 TX FIFO 與滿載不讀 RX FIFO 觸發錯誤中斷', checker: 'FIFO 指標歸位 + 下一筆正常讀寫不受殘留資料污染', coverage: 'Overflow / Underrun / Abort Recovery Bins' },
            { id: 'SPI-005', scope: 'performance_qos', priority: 'P1', feature: 'Back-to-Back 連續頁面寫入與 DMA 觸發門檻（Watermark）', stimulus: '搭配 DMA 執行 4KB Page Program + Status Polling', checker: '無 CS 提早拉高 + 連續搬運零漏字', coverage: 'FIFO Watermark Thresholds × DMA Burst Sizes' },
            { id: 'SPI-006', scope: 'low_power_cdc', priority: 'P1', feature: 'APB PCLK 與高速 SPI_SCLK 異步跨時脈傳輸與自動閘控', stimulus: '掃描 5 組異步頻率比例（慢對快 / 快對慢 / 同頻偏移）', checker: 'CDC SVA 無資料撕裂 + 喚醒第一筆傳輸零遺失', coverage: 'Clock Ratio Matrix × Idle Clock Gating Toggle' },
        ],
    },
    {
        id: 'i2c-i3c-master',
        name: 'I2C / MIPI I3C Master 控制器',
        domain: 'Peripheral',
        tier: 'pro',
        summary: '覆蓋傳統 I2C Open-Drain 仲裁與 MIPI I3C 動態位址分配（ENTDAA）、Push-Pull 切換與 In-Band Interrupt（IBI）。',
        covergroupName: 'cg_i3c_master_vplan',
        items: [
            { id: 'I3C-001', scope: 'reset_clock', priority: 'P0', feature: 'Reset 後 SDA/SCL 釋放為 Hi-Z 與 50ns Spike Filter 初始化', stimulus: 'POR 後立即注入 10~45ns 毛刺脈衝於 SDA/SCL', checker: '濾波器抑制雜訊不誤判 START + 暫存器預設值', coverage: 'Glitch Width Bins + Reset Idle Check' },
            { id: 'I3C-002', scope: 'protocol_corner', priority: 'P0', feature: 'I2C Clock Stretching、Repeated START 與 10-bit 擴充定址', stimulus: 'Slave 隨機拉低 SCL 1~500 拍 + 連續讀寫不釋放 STOP', checker: 'SCL 高電位期間 SDA 穩定 SVA + 資料比對', coverage: 'Stretch Duration Bins × 7-bit/10-bit Addressing' },
            { id: 'I3C-003', scope: 'protocol_corner', priority: 'P0', feature: 'I3C ENTDAA 動態位址分配與多 Target IBI 仲裁優先權', stimulus: '3 顆 I3C Target 同時發起 IBI（附 Mandatory Data Byte）', checker: '最低位址勝出且敗方安全重試 + Open-Drain/Push-Pull 零衝突', coverage: 'Multi-Target Simultaneous IBI × Dynamic Addr Range' },
            { id: 'I3C-004', scope: 'error_injection', priority: 'P0', feature: 'SDA 卡死低電位（Bus Hang）Timeout 與 9-Pulse Bus Clear 復原', stimulus: 'Slave BFM 惡意拉低 SDA 跨越 Timeout 門檻', checker: '觸發 Timeout 中斷並送出 <=9 SCL Pulses + STOP 復原', coverage: 'SDA Stuck at Bit 0..8 Recovery Cross' },
            { id: 'I3C-005', scope: 'performance_qos', priority: 'P1', feature: '12.5 MHz SDR 與 HDR-DDR 混合排程吞吐量測試', stimulus: '同匯流排混掛 Legacy I2C 與高速 I3C HDR-DDR Target', checker: 'Legacy 裝置不被 HDR 波形誤觸發 + 頻寬達標', coverage: 'I2C/SDR/HDR-DDR Mixed Traffic Sequence' },
            { id: 'I3C-006', scope: 'low_power_cdc', priority: 'P1', feature: '低功耗休眠期間 IBI 喚醒主機與跨時脈 FIFO 同步', stimulus: '主機進入低功耗後由 Target IBI 喚醒並完成讀取', checker: '喚醒延遲符合規格且不遺失 MDB 資料', coverage: 'Sleep-to-IBI Wakeup + Async Clock Ratios' },
        ],
    },
    {
        id: 'pcie-gen5-ep',
        name: 'PCIe Gen5 x8/x16 Endpoint（LTSSM / DLL / TL）',
        domain: 'High-Speed SerDes',
        tier: 'pro',
        summary: '針對 PCIe Gen5 高速介面：涵蓋 LTSSM 升速等化、P/NP/CPL 排序防死鎖、Credit 流控與 LCRC Replay 錯誤回復。',
        covergroupName: 'cg_pcie_gen5_vplan',
        items: [
            { id: 'PCI-001', scope: 'reset_clock', priority: 'P0', feature: 'PERST# / FLR（Function Level Reset）與 Config Space 初始化', stimulus: '冷重置與執行中 Function Level Reset 測試', checker: 'BAR/Capability 預設值 + FLR 100ms 內完成無殘留交易', coverage: 'Cold/Warm/FLR Reset × Config Reg Access' },
            { id: 'PCI-002', scope: 'protocol_corner', priority: 'P0', feature: 'LTSSM Gen1 -> Gen5 升速、Equalization Phase 0~3 與 Lane Reversal', stimulus: '強制反向接線與極性反轉啟動 Link Training', checker: '成功進入 L0 Gen5 32GT/s 且 Deskew 零位元錯', coverage: 'Speed Gen1..Gen5 × Width x1/x4/x8/x16 × Polarity' },
            { id: 'PCI-003', scope: 'protocol_corner', priority: 'P0', feature: 'Posted / Non-Posted / Completion 排序規則與獨立 Credit 流控', stimulus: '刻意耗盡 NP/CPL Credit 同時持續送入 Posted Memory Write', checker: 'Posted 順利超車無死鎖 + Credit 歸還計數 100% 精準', coverage: 'P/NP/CPL Ordering Matrix × Credit Exhaustion' },
            { id: 'PCI-004', scope: 'error_injection', priority: 'P0', feature: 'LCRC / Sequence Number 錯誤注入、NAK 重傳與 4 次逾時 Retrain', stimulus: '於 PHY 注入單次 LCRC 錯與連續 4 次損壞封包', checker: '單次錯靠 Replay Buffer 復原；連續 4 次觸發 Recovery Retrain', coverage: 'Single NAK / Duplicate TLP / Replay Timer / 4x Retrain' },
            { id: 'PCI-005', scope: 'performance_qos', priority: 'P1', feature: 'MPS 512B/1024B 雙向滿載頻寬與 Replay Buffer RTT 壓力測試', stimulus: '雙向全速連續發送 512B TLP 並模擬長 RTT Ack 延遲', checker: '有效頻寬達理論值 >90% 且無 Replay Buffer 飢餓', coverage: 'MPS Size × Bidirectional Saturation Bins' },
            { id: 'PCI-006', scope: 'low_power_cdc', priority: 'P1', feature: 'ASPM L0s / L1 / L1.2 低功耗進出與 PIPE 時脈切換', stimulus: '空閒觸發 L1.2 後由上游突發流量快速喚醒', checker: '喚醒後首筆 TLP 零遺失且不觸發 Surprise Down', coverage: 'L0 ↔ L0s ↔ L1 ↔ L1.2 Transitions' },
        ],
    },
    {
        id: 'ddr5-mc',
        name: 'DDR5 記憶體控制器（Row Policy / Refresh / ECC）',
        domain: 'Memory Subsystem',
        tier: 'pro',
        summary: '覆蓋 DDR5 雙獨立 32-bit 子通道、Row Conflict 排程、Same-Bank Refresh（REFsb）、tFAW 視窗與 Inline ECC。',
        covergroupName: 'cg_ddr5_mc_vplan',
        items: [
            { id: 'DDR-001', scope: 'reset_clock', priority: 'P0', feature: 'DDR5 初始化序列、Mode Register (MR0~MR63) 寫入與 ZQCal', stimulus: '上電初始化並回讀關鍵 MR 設定（CL / BL16 / ODT）', checker: 'JEDEC Power-Up Timing SVA 全部通過', coverage: 'All MR Init + Speed Grade Bins (4800/5600/6400)' },
            { id: 'DDR-002', scope: 'protocol_corner', priority: 'P0', feature: 'Row Hit / Miss / Conflict 指令排程與最小時序（tRP/tRCD/tRAS/tFAW）', stimulus: '同 Bank 不同 Row 連續交替讀寫 + 跨 Bank Group 隨機流量', checker: 'JEDEC Timing Assertion（tRP/tRCD/tFAW/tWTR 0 違規）', coverage: 'Row Hit/Miss/Conflict × Same/Diff Bank Group' },
            { id: 'DDR-003', scope: 'protocol_corner', priority: 'P0', feature: 'All-Bank vs Same-Bank Refresh（tREFI / tRFC）與延後上限', stimulus: '高溫模式（tREFI 1.95µs）下滿載讀寫交錯刷新', checker: 'Refresh 絕不逾時漏刷且不違反 tRFC 禁止存取視窗', coverage: 'REFab / REFsb × Postponement Queue Depth' },
            { id: 'DDR-004', scope: 'error_injection', priority: 'P0', feature: 'Inline / Sideband ECC 單 Bit 糾錯（SBE）與雙 Bit 偵測（DBE）', stimulus: '透過 Backdoor 於 DRAM 注入 1-bit 與 2-bit 翻轉錯誤', checker: 'SBE 自動修正並累計計數；DBE 觸發中斷並回傳 SLVERR', coverage: 'SBE / DBE × Scrubbing Read-Modify-Write' },
            { id: 'DDR-005', scope: 'performance_qos', priority: 'P1', feature: 'FR-FCFS 排程防飢餓與 Read/Write Turnaround 批次切換效率', stimulus: '高頻寬寫入混合低延遲 CPU 隨機讀取流量', checker: 'Aging 計數器確保無請求超時 + Bus Utilization 達標', coverage: 'RD-to-WR / WR-to-RD Turnaround × Aging Trigger' },
            { id: 'DDR-006', scope: 'low_power_cdc', priority: 'P1', feature: 'Self-Refresh 進出、動態頻率切換（DFS）與 AXI-to-DDR CDC', stimulus: '執行 Self-Refresh Entry -> 切換頻率 -> Exit 並比對資料', checker: '休眠前後全記憶體內容 100% 完整留存', coverage: 'Self-Refresh × DFS Frequency Points' },
        ],
    },
    {
        id: 'cpu-cache-coherency',
        name: '多核 CPU Cache Coherency（MOESI + CHI + MSI-X）',
        domain: 'CPU / Architecture',
        tier: 'pro',
        summary: '針對多核 SoC 一致性子系統：涵蓋 MOESI 狀態轉移、False Sharing、Atomic Exclusive 與中斷記憶體排序。',
        covergroupName: 'cg_cpu_coherency_vplan',
        items: [
            { id: 'CPU-001', scope: 'reset_clock', priority: 'P0', feature: '多核啟動、L1/L2/L3 Cache Tag 清除與 MPIDR/HartID 隔離', stimulus: '4 核同步與錯開釋放 Reset 並執行啟動自檢', checker: '無 X 態擴散至 Cache Tag/Dirty Bit + Golden ISS 吻合', coverage: 'Core Reset Order × Cache Way Invalidation' },
            { id: 'CPU-002', scope: 'protocol_corner', priority: 'P0', feature: 'MOESI 全狀態轉換（含 Owned Cache-to-Cache Direct Transfer）', stimulus: '多核針對相同 64B Cache Line 交替讀、寫、替換與 Snoop', checker: 'Global Coherency Checker（無 Stale Read / Dirty Loss）', coverage: 'All M/O/E/S/I State Transitions × Evict-Snoop Race' },
            { id: 'CPU-003', scope: 'protocol_corner', priority: 'P0', feature: 'LL/SC Atomic（LR/SC、LDREX/STREX）與 Memory Barrier（FENCE/DMB）', stimulus: '4 核高併發 Spinlock 與 Dekker/Peterson Litmus Tests', checker: '0 Mutual Exclusion 違規 + 全部 Litmus 禁態未出現', coverage: 'Litmus Test Suite × False Sharing Offset Cross' },
            { id: 'CPU-004', scope: 'error_injection', priority: 'P0', feature: 'Cache ECC / Parity 錯誤注入與精確例外（Precise Exception）回滾', stimulus: '於分支推測執行視窗內注入 L1 Data ECC 錯與外部中斷', checker: 'ROB 精準 Flush 推測指令 + 架構暫存器與 ISS 100% 同步', coverage: 'Branch Mispredict × Exception × Interrupt Overlap' },
            { id: 'CPU-005', scope: 'performance_qos', priority: 'P1', feature: 'CHI RetryAck / PCrdGrant 滿載防死鎖與 Snoop Filter 容量壓力', stimulus: '故意觸發大量跨叢集 Snoop 與 Back-Invalidation', checker: '零死鎖且每次 Retry 皆對應唯一 PCrdGrant', coverage: 'PCrd Exhaustion + Snoop Filter Eviction' },
            { id: 'CPU-006', scope: 'low_power_cdc', priority: 'P1', feature: '單核心 Power-Down 前自動 Cache Clean/Flush 與 GIC 喚醒', stimulus: 'Core 1 帶 Dirty Cache Line 進入 Power-Off 後由 Core 0 讀取', checker: 'Core 0 讀到最新資料且無 Snoop 掛死於關機核心', coverage: 'Core Power-Off/On × Dirty Line Flush' },
        ],
    },
]);

export function buildVplanOutput(templateId, selectedScopes = ['reset_clock', 'protocol_corner', 'error_injection'], methodology = 'uvm') {
    const template = VPLAN_TEMPLATES.find(t => t.id === templateId) || VPLAN_TEMPLATES[0];
    const scopeSet = new Set(selectedScopes.length > 0 ? selectedScopes : ['reset_clock']);
    const items = template.items.filter(it => scopeSet.has(it.scope));
    const p0Count = items.filter(it => it.priority === 'P0').length;
    const p1Count = items.filter(it => it.priority === 'P1').length;

    const methodLabel = methodology === 'formal_sva'
        ? 'Formal SVA + Bounded Proof'
        : methodology === 'hybrid'
            ? 'UVM Constrained-Random + Formal SVA Hybrid'
            : 'UVM Constrained-Random + RAL + Scoreboard';

    const mdLines = [
        `# Verification Plan (vPlan) — ${template.name}`,
        '',
        `- **Domain**: ${template.domain}`,
        `- **Methodology**: ${methodLabel}`,
        `- **Total Requirements**: ${items.length} (P0: ${p0Count}, P1: ${p1Count})`,
        `- **Note**: Generated engineering starter blueprint — align with project RTL spec & EDA sign-off criteria.`,
        '',
        '| ID | Priority | Feature / Requirement | Stimulus Strategy | Checker / SVA | Coverage Goal |',
        '| --- | --- | --- | --- | --- | --- |',
        ...items.map(it => `| ${it.id} | **${it.priority}** | ${it.feature} | ${it.stimulus} | ${it.checker} | ${it.coverage} |`),
        '',
    ];

    const cpLines = items.map((it, idx) => {
        const cleanId = it.id.toLowerCase().replace(/[^a-z0-9_]/g, '_');
        return [
            `    // ${it.id} (${it.priority}): ${it.feature}`,
            `    cp_${cleanId}: coverpoint tr.feat_hit[${idx}] {`,
            `      bins hit = {1'b1};`,
            `    }`,
        ].join('\n');
    });

    const covergroupCode = [
        `// Auto-generated Functional Covergroup Blueprint for ${template.name}`,
        `// Methodology: ${methodLabel}`,
        `covergroup ${template.covergroupName} @(posedge clk);`,
        `  option.per_instance = 1;`,
        `  option.goal = 100;`,
        '',
        ...cpLines,
        '',
        `  // Example cross coverage between first two active verification goals`,
        items.length >= 2
            ? `  cx_core_matrix: cross cp_${items[0].id.toLowerCase().replace(/[^a-z0-9_]/g, '_')}, cp_${items[1].id.toLowerCase().replace(/[^a-z0-9_]/g, '_')};`
            : `  // Add additional scopes to unlock cross coverage points.`,
        `endgroup : ${template.covergroupName}`,
    ].join('\n');

    return {
        template,
        items,
        p0Count,
        p1Count,
        markdown: mdLines.join('\n'),
        covergroupCode,
    };
}

// ───────────────────────────────────────────────────────────────────────────
// Parameterized SVA Assertion & Cover Property Synthesizer
// ───────────────────────────────────────────────────────────────────────────
export const SVA_PATTERNS = Object.freeze([
    {
        id: 'valid-ready-stable',
        name: 'Valid/Ready 握手期間 Payload 凍結檢查',
        category: 'AMBA / Stream',
        tier: 'free',
        desc: '確認 `VALID && !READY` 等待反壓期間，有效訊號與所有 Payload 保持 100% 穩定直到握手成功。',
        pitfall: '漏寫 `!$isunknown(payload)` 會在 X 態傳播時悄悄漏檢；同時附上 `cover property` 杜絕 Vacuous Pass！',
        defaults: { clk: 'clk', rstN: 'rst_n', sigA: 'm_valid', sigB: 'm_ready', payload: 'm_data', minCyc: 1, maxCyc: 8 },
    },
    {
        id: 'req-ack-bounded',
        name: 'Request → Ack 有界回應視窗檢查',
        category: 'Protocol / Arbiter',
        tier: 'free',
        desc: '確認發起 `REQ` 後，接收端必在 `[minCyc : maxCyc]` 拍內回覆 `ACK`，防止系統掛死（Hang）。',
        pitfall: '若使用 `|->` 代表允許同拍回應（min=0）；若規定必於下一拍起才可回應請設 `minCyc >= 1`。',
        defaults: { clk: 'clk', rstN: 'rst_n', sigA: 'req', sigB: 'ack', payload: 'req_id', minCyc: 1, maxCyc: 16 },
    },
    {
        id: 'onehot-arbiter',
        name: '多主機仲裁器 Grant 互斥檢查（$onehot0）',
        category: 'Interconnect / Arbiter',
        tier: 'free',
        desc: '確保同一時脈週期內最多只有一個 Master 拿到 `GRANT`，杜絕匯流排多驅動衝突。',
        pitfall: '記得使用 `$onehot0`（允許全 0 閒置）而非 `$onehot`，否則匯流排空閒時會瘋狂誤報錯誤！',
        defaults: { clk: 'clk', rstN: 'rst_n', sigA: 'gnt_vec', sigB: 'req_vec', payload: 'arb_lock', minCyc: 1, maxCyc: 4 },
    },
    {
        id: 'fifo-no-overflow-underflow',
        name: 'FIFO 禁止溢位（Overflow）與欠讀（Underflow）',
        category: 'Datapath / Memory',
        tier: 'pro',
        desc: '保護同步/異步 FIFO 介面：滿狀態不可寫入（除非支援同拍讀寫旁路）、空狀態不可讀取。',
        pitfall: '若設計允許「滿時同拍讀寫」，請在條件補上 `&& !rd_en` 以免誤判合法吞吐操作。',
        defaults: { clk: 'clk', rstN: 'rst_n', sigA: 'wr_en', sigB: 'full', payload: 'rd_en', minCyc: 1, maxCyc: 4 },
    },
    {
        id: 'cdc-data-stable',
        name: 'CDC MCP-Formulation 握手期間多 Bit 資料穩定',
        category: 'Clock & Reset / CDC',
        tier: 'pro',
        desc: '確認跨時脈 MCP 握手發起後至收到同步 Ack 期間，多 Bit 資料匯流排絕不變動以防撕裂。',
        pitfall: '資料來源必須由 Flip-Flop 直接輸出（Registered Output），嚴禁存在組合邏輯毛刺。',
        defaults: { clk: 'src_clk', rstN: 'src_rst_n', sigA: 'cdc_req', sigB: 'cdc_ack_sync', payload: 'cdc_data', minCyc: 2, maxCyc: 12 },
    },
    {
        id: 'bus-4kb-no-cross',
        name: 'AXI4 Burst 禁止跨越 4KB 位址邊界',
        category: 'AMBA AXI4 / DMA',
        tier: 'pro',
        desc: '在每次 `AWVALID` / `ARVALID` 有效時，即時核算整筆 Burst 的末位址偏移量不得超過 `0xFFF`（4095）。',
        pitfall: '需將 `AWLEN` 轉為無號大位寬再與 `(1 << AWSIZE)` 相乘，避免 8-bit 算術溢位漏檢！',
        defaults: { clk: 'aclk', rstN: 'aresetn', sigA: 'awvalid', sigB: 'awlen', payload: 'awaddr', minCyc: 1, maxCyc: 4 },
    },
]);

function sanitizeIdent(value, fallback) {
    const cleaned = String(value || '').trim().replace(/[^A-Za-z0-9_$.[\]]/g, '');
    return cleaned || fallback;
}

export function synthesizeSvaCode(patternId, rawParams = {}) {
    const pattern = SVA_PATTERNS.find(p => p.id === patternId) || SVA_PATTERNS[0];
    const clk = sanitizeIdent(rawParams.clk, pattern.defaults.clk);
    const rstN = sanitizeIdent(rawParams.rstN, pattern.defaults.rstN);
    const sigA = sanitizeIdent(rawParams.sigA, pattern.defaults.sigA);
    const sigB = sanitizeIdent(rawParams.sigB, pattern.defaults.sigB);
    const payload = sanitizeIdent(rawParams.payload, pattern.defaults.payload);
    const minCyc = Math.max(0, Math.min(256, Math.round(Number(rawParams.minCyc ?? pattern.defaults.minCyc) || 0)));
    const maxCyc = Math.max(minCyc, Math.min(1024, Math.round(Number(rawParams.maxCyc ?? pattern.defaults.maxCyc) || minCyc + 1)));

    let code = '';
    if (pattern.id === 'valid-ready-stable') {
        code = [
            `// ${pattern.name}`,
            `property p_valid_ready_stable;`,
            `  @(posedge ${clk}) disable iff (!${rstN})`,
            `  (${sigA} && !${sigB}) |=> (${sigA} && $stable(${payload}) && !$isunknown(${payload}));`,
            `endproperty`,
            ``,
            `a_valid_ready_stable: assert property (p_valid_ready_stable)`,
            `  else $error("[SVA] %0t: ${payload} or ${sigA} changed during backpressure!", $time);`,
            ``,
            `// Anti-vacuous-pass cover: confirm backpressure actually occurred`,
            `c_valid_ready_stall: cover property (@(posedge ${clk}) disable iff (!${rstN}) (${sigA} && !${sigB}) ##[1:${maxCyc}] (${sigA} && ${sigB}));`,
        ].join('\n');
    } else if (pattern.id === 'req-ack-bounded') {
        code = [
            `// ${pattern.name}`,
            `property p_req_ack_bounded;`,
            `  @(posedge ${clk}) disable iff (!${rstN})`,
            `  $rose(${sigA}) |-> ##[${minCyc}:${maxCyc}] ${sigB};`,
            `endproperty`,
            ``,
            `a_req_ack_bounded: assert property (p_req_ack_bounded)`,
            `  else $error("[SVA] %0t: ${sigB} missed [${minCyc}:${maxCyc}] window after ${sigA}!", $time);`,
            ``,
            `// Anti-vacuous-pass cover: confirm bounded handshake was observed`,
            `c_req_ack_hit: cover property (@(posedge ${clk}) disable iff (!${rstN}) $rose(${sigA}) ##[${minCyc}:${maxCyc}] ${sigB});`,
        ].join('\n');
    } else if (pattern.id === 'onehot-arbiter') {
        code = [
            `// ${pattern.name}`,
            `property p_arbiter_onehot0;`,
            `  @(posedge ${clk}) disable iff (!${rstN})`,
            `  $onehot0(${sigA});`,
            `endproperty`,
            ``,
            `a_arbiter_onehot0: assert property (p_arbiter_onehot0)`,
            `  else $error("[SVA] %0t: Multiple grants active simultaneously on ${sigA}=%b!", $time, ${sigA});`,
            ``,
            `// Anti-vacuous-pass cover: confirm arbiter issued at least one grant`,
            `c_arbiter_grant: cover property (@(posedge ${clk}) disable iff (!${rstN}) (|${sigB}) ##[0:${maxCyc}] $onehot(${sigA}));`,
        ].join('\n');
    } else if (pattern.id === 'fifo-no-overflow-underflow') {
        code = [
            `// ${pattern.name}`,
            `property p_fifo_no_overflow;`,
            `  @(posedge ${clk}) disable iff (!${rstN})`,
            `  ${sigB} |-> !(${sigA} && !${payload});`,
            `endproperty`,
            ``,
            `a_fifo_no_overflow: assert property (p_fifo_no_overflow)`,
            `  else $error("[SVA] %0t: FIFO overflow detected (${sigA}=1 while ${sigB}=1)!", $time);`,
            ``,
            `// Anti-vacuous-pass cover: confirm FIFO actually reached full boundary`,
            `c_fifo_full_seen: cover property (@(posedge ${clk}) disable iff (!${rstN}) ${sigB} ##[1:${maxCyc}] (!${sigB} && ${payload}));`,
        ].join('\n');
    } else if (pattern.id === 'cdc-data-stable') {
        code = [
            `// ${pattern.name}`,
            `property p_cdc_mcp_data_stable;`,
            `  @(posedge ${clk}) disable iff (!${rstN})`,
            `  (${sigA} && !${sigB}) |=> (${sigA} && $stable(${payload}));`,
            `endproperty`,
            ``,
            `a_cdc_mcp_data_stable: assert property (p_cdc_mcp_data_stable)`,
            `  else $error("[SVA] %0t: CDC payload ${payload} mutated before ${sigB} returned!", $time);`,
            ``,
            `// Anti-vacuous-pass cover: confirm full Req -> Ack CDC transfer completed`,
            `c_cdc_mcp_complete: cover property (@(posedge ${clk}) disable iff (!${rstN}) $rose(${sigA}) ##[${minCyc}:${maxCyc}] $rose(${sigB}));`,
        ].join('\n');
    } else {
        code = [
            `// ${pattern.name} (assumes standard awsize signal alongside ${sigB}/${payload})`,
            `property p_axi4_no_4kb_crossing;`,
            `  @(posedge ${clk}) disable iff (!${rstN})`,
            `  ${sigA} |-> ((({1'b0, ${payload}[11:0]} + ((13'(${sigB}) + 13'd1) << awsize)) <= 13'd4096));`,
            `endproperty`,
            ``,
            `a_axi4_no_4kb_crossing: assert property (p_axi4_no_4kb_crossing)`,
            `  else $error("[SVA] %0t: AXI4 burst crossed 4KB boundary! addr=0x%0h len=%0d", $time, ${payload}, ${sigB});`,
            ``,
            `// Anti-vacuous-pass cover: confirm near-boundary burst was actually tested`,
            `c_axi4_near_4kb: cover property (@(posedge ${clk}) disable iff (!${rstN}) ${sigA} && (${payload}[11:0] >= 12'hF80));`,
        ].join('\n');
    }

    return {
        pattern,
        params: { clk, rstN, sigA, sigB, payload, minCyc, maxCyc },
        code,
    };
}
