export const WAVEFORM_SCENARIOS = [
    {
        id: 'apb-wait-state',
        title: 'AMBA APB3/APB4 寫入與 Wait State 協定檢查',
        category: 'AMBA / SoC 匯流排',
        relatedChapter: { course: 'soc', id: 'soc-ch3', label: 'SoC Ch3：AMBA AHB/APB 協議' },
        cycles: 8,
        summary: '觀察 APB 狀態從 IDLE → SETUP（PSEL=1, PENABLE=0）→ ACCESS（PSEL=1, PENABLE=1）並插入 1 拍 Wait State（PREADY=0）的標準時序。',
        bugDescription: '注入 Bug：在 Cycle 4（ACCESS 且 PREADY=0 等待期間）主端提前改變 PWDATA（從 0xA501 改成 0xDEAD），違反 APB 穩定性規範！',
        svaCode: `property p_apb_pwdata_stable_during_wait;
  @(posedge PCLK) disable iff (!PRESETn)
  (PSEL && PENABLE && PWRITE && !PREADY) |=> $stable(PWDATA);
endproperty
assert property (p_apb_pwdata_stable_during_wait);`,
        signals: {
            normal: [
                { name: 'PSEL', type: 'bit', values: [0, 1, 1, 1, 1, 0, 0, 0] },
                { name: 'PENABLE', type: 'bit', values: [0, 0, 1, 1, 1, 0, 0, 0] },
                { name: 'PWRITE', type: 'bit', values: [0, 1, 1, 1, 1, 0, 0, 0] },
                { name: 'PREADY', type: 'bit', values: [1, 1, 0, 0, 1, 1, 1, 1] },
                { name: 'PADDR', type: 'bus', values: ['0x00', '0x10', '0x10', '0x10', '0x10', '0x00', '0x00', '0x00'] },
                { name: 'PWDATA', type: 'bus', values: ['0x0000', '0xA501', '0xA501', '0xA501', '0xA501', '0x0000', '0x0000', '0x0000'] },
                { name: 'STATE', type: 'bus', values: ['IDLE', 'SETUP', 'WAIT', 'WAIT', 'DONE', 'IDLE', 'IDLE', 'IDLE'] },
            ],
            buggy: [
                { name: 'PSEL', type: 'bit', values: [0, 1, 1, 1, 1, 0, 0, 0] },
                { name: 'PENABLE', type: 'bit', values: [0, 0, 1, 1, 1, 0, 0, 0] },
                { name: 'PWRITE', type: 'bit', values: [0, 1, 1, 1, 1, 0, 0, 0] },
                { name: 'PREADY', type: 'bit', values: [1, 1, 0, 0, 1, 1, 1, 1] },
                { name: 'PADDR', type: 'bus', values: ['0x00', '0x10', '0x10', '0x10', '0x10', '0x00', '0x00', '0x00'] },
                { name: 'PWDATA', type: 'bus', values: ['0x0000', '0xA501', '0xA501', '0xDEAD', '0xDEAD', '0x0000', '0x0000', '0x0000'] },
                { name: 'STATE', type: 'bus', values: ['IDLE', 'SETUP', 'WAIT', 'BUG!', 'DONE', 'IDLE', 'IDLE', 'IDLE'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 0; t < 7; t++) {
                if (byName.PSEL[t] && byName.PENABLE[t] && byName.PWRITE[t] && !byName.PREADY[t]) {
                    const stable = byName.PWDATA[t + 1] === byName.PWDATA[t];
                    checks.push({
                        cycle: t + 1,
                        pass: stable,
                        message: stable
                            ? `Cycle ${t + 1}: PASS — Wait State 期間 PWDATA 保持穩定 (${byName.PWDATA[t + 1]})`
                            : `Cycle ${t + 1}: FAIL — Wait State 期間 PWDATA 由 ${byName.PWDATA[t]} 異常變動為 ${byName.PWDATA[t + 1]}`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'ahb-2cycle-error',
        title: 'AMBA AHB-Lite 管線重疊與 2-Cycle ERROR 回應',
        category: 'AMBA / SoC 匯流排',
        relatedChapter: { course: 'soc', id: 'soc-ch7', label: 'SoC Ch7：AHB 基礎設施與 Default Slave' },
        cycles: 8,
        summary: 'AHB Slave 回報錯誤時必須嚴格遵守 2-Cycle Error Protocol：第一拍 HRESP=ERROR 且 HREADY=0；第二拍 HRESP=ERROR 且 HREADY=1，讓 Master 有時間將下一拍管線化位址取消為 IDLE。',
        bugDescription: '注入 Bug：Slave 在 Cycle 3 拉高 HRESP=ERR 時忘記先拉低 HREADY=0（僅持續 1 拍），導致 Master 無法及時中止已進入 Address Phase 的下一筆交易！',
        svaCode: `property p_ahb_two_cycle_error;
  @(posedge HCLK) disable iff (!HRESETn)
  ($rose(HRESP) && !HREADY) |=> (HRESP && HREADY);
endproperty
property p_ahb_error_starts_wait;
  @(posedge HCLK) disable iff (!HRESETn)
  $rose(HRESP) |-> !HREADY;
endproperty`,
        signals: {
            normal: [
                { name: 'HTRANS', type: 'bus', values: ['IDLE', 'NONSEQ', 'NONSEQ', 'IDLE', 'IDLE', 'NONSEQ', 'IDLE', 'IDLE'] },
                { name: 'HADDR', type: 'bus', values: ['0x00', '0x4000', '0xFFFF', '0x0000', '0x0000', '0x4004', '0x00', '0x00'] },
                { name: 'HREADY', type: 'bit', values: [1, 1, 1, 0, 1, 1, 1, 1] },
                { name: 'HRESP', type: 'bit', values: [0, 0, 0, 1, 1, 0, 0, 0] },
                { name: 'PHASE', type: 'bus', values: ['IDLE', 'ADDR0', 'DATA0', 'ERR-1', 'ERR-2', 'ADDR1', 'DATA1', 'IDLE'] },
            ],
            buggy: [
                { name: 'HTRANS', type: 'bus', values: ['IDLE', 'NONSEQ', 'NONSEQ', 'NONSEQ', 'IDLE', 'NONSEQ', 'IDLE', 'IDLE'] },
                { name: 'HADDR', type: 'bus', values: ['0x00', '0x4000', '0xFFFF', '0x4004', '0x0000', '0x4008', '0x00', '0x00'] },
                { name: 'HREADY', type: 'bit', values: [1, 1, 1, 1, 1, 1, 1, 1] },
                { name: 'HRESP', type: 'bit', values: [0, 0, 0, 1, 0, 0, 0, 0] },
                { name: 'PHASE', type: 'bus', values: ['IDLE', 'ADDR0', 'DATA0', '1-CYC!', 'IDLE', 'ADDR2', 'DATA2', 'IDLE'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 1; t < 7; t++) {
                if (byName.HRESP[t] === 1 && byName.HRESP[t - 1] === 0) {
                    const startWait = byName.HREADY[t] === 0;
                    const secondOk = byName.HRESP[t + 1] === 1 && byName.HREADY[t + 1] === 1;
                    checks.push({
                        cycle: t,
                        pass: startWait,
                        message: startWait
                            ? `Cycle ${t}: PASS — ERROR 第 1 拍正確拉低 HREADY=0`
                            : `Cycle ${t}: FAIL — $rose(HRESP) 時 HREADY 仍為 1，違反 2-Cycle Error 首拍規則`,
                    });
                    checks.push({
                        cycle: t + 1,
                        pass: secondOk,
                        message: secondOk
                            ? `Cycle ${t + 1}: PASS — ERROR 第 2 拍維持 HRESP=1 且拉高 HREADY=1`
                            : `Cycle ${t + 1}: FAIL — ERROR 第 2 拍未維持 HRESP=1 / HREADY=1`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'spi-mode0-frame',
        title: 'SPI Mode 0 (CPOL=0, CPHA=0) 片選與移位取樣',
        category: 'SPI / 週邊驗證',
        relatedChapter: { course: 'soc', id: 'soc-ch8', label: 'SoC Ch8：常用外設設計與專案實戰' },
        cycles: 8,
        summary: 'SPI Mode 0 在 SCLK 上升沿取樣 MOSI/MISO、下降沿切換資料；整個 Byte 傳輸期間 CS_n 必須全程保持低電位。',
        bugDescription: '注入 Bug：主端計數器提前 1 拍結束，於 Cycle 6（最後一個 SCLK 取樣拍前）過早拉高 CS_n=1，造成 Slave 截斷最後位元！',
        svaCode: `property p_spi_cs_held_during_sclk;
  @(posedge clk)
  $rose(SCLK) |-> (CS_n == 1'b0);
endproperty`,
        signals: {
            normal: [
                { name: 'CS_n', type: 'bit', values: [1, 0, 0, 0, 0, 0, 0, 1] },
                { name: 'SCLK', type: 'bit', values: [0, 0, 1, 0, 1, 0, 1, 0] },
                { name: 'MOSI', type: 'bit', values: [0, 1, 1, 0, 0, 1, 1, 0] },
                { name: 'MISO', type: 'bit', values: [0, 0, 0, 1, 1, 1, 1, 0] },
                { name: 'BIT', type: 'bus', values: ['IDLE', 'B2_S', 'B2_C', 'B1_S', 'B1_C', 'B0_S', 'B0_C', 'DONE'] },
            ],
            buggy: [
                { name: 'CS_n', type: 'bit', values: [1, 0, 0, 0, 0, 0, 1, 1] },
                { name: 'SCLK', type: 'bit', values: [0, 0, 1, 0, 1, 0, 1, 0] },
                { name: 'MOSI', type: 'bit', values: [0, 1, 1, 0, 0, 1, 1, 0] },
                { name: 'MISO', type: 'bit', values: [0, 0, 0, 1, 1, 1, 1, 0] },
                { name: 'BIT', type: 'bus', values: ['IDLE', 'B2_S', 'B2_C', 'B1_S', 'B1_C', 'B0_S', 'TRUNC!', 'DONE'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 1; t < 8; t++) {
                if (byName.SCLK[t] === 1 && byName.SCLK[t - 1] === 0) {
                    const csLow = byName.CS_n[t] === 0;
                    checks.push({
                        cycle: t,
                        pass: csLow,
                        message: csLow
                            ? `Cycle ${t}: PASS — SCLK 上升沿時 CS_n=0，正確取樣 MOSI=${byName.MOSI[t]}`
                            : `Cycle ${t}: FAIL — SCLK 上升沿時 CS_n 已拉高為 1，最後位元遭截斷！`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'sva-implication-window',
        title: 'SVA 同拍 |-> vs 次拍 |=> 與 ##[1:2] 回應視窗',
        category: 'SystemVerilog SVA',
        relatedChapter: { course: 'sv', id: 'sv-ch10', label: 'SV Ch10：Assertions (SVA) 斷言' },
        cycles: 8,
        summary: '比較 `req |-> ##[1:2] ack`（請求後 1~2 拍內必須收到 ack）在正常 2 拍回應與超時延遲 3 拍時的斷言觸發行為。',
        bugDescription: '注入 Bug：Cycle 1 發出 req=1 後，DUT 內部仲裁阻塞直到 Cycle 4（延遲 3 拍）才回 ack=1，超出 `##[1:2]` 視窗導致斷言報錯！',
        svaCode: `property p_req_ack_within_2_cycles;
  @(posedge clk) disable iff (!rst_n)
  $rose(req) |-> ##[1:2] ack;
endproperty`,
        signals: {
            normal: [
                { name: 'req', type: 'bit', values: [0, 1, 0, 0, 1, 0, 0, 0] },
                { name: 'gnt', type: 'bit', values: [0, 1, 0, 0, 1, 0, 0, 0] },
                { name: 'ack', type: 'bit', values: [0, 0, 0, 1, 0, 1, 0, 0] },
                { name: 'NOTE', type: 'bus', values: ['IDLE', 'REQ0', '+1', 'ACK0', 'REQ1', 'ACK1', 'IDLE', 'IDLE'] },
            ],
            buggy: [
                { name: 'req', type: 'bit', values: [0, 1, 0, 0, 0, 0, 0, 0] },
                { name: 'gnt', type: 'bit', values: [0, 1, 0, 0, 0, 0, 0, 0] },
                { name: 'ack', type: 'bit', values: [0, 0, 0, 0, 1, 0, 0, 0] },
                { name: 'NOTE', type: 'bus', values: ['IDLE', 'REQ0', '+1', '+2(MISS)', '+3(LATE)', 'IDLE', 'IDLE', 'IDLE'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 1; t < 6; t++) {
                if (byName.req[t] === 1 && byName.req[t - 1] === 0) {
                    const hit1 = byName.ack[t + 1] === 1;
                    const hit2 = byName.ack[t + 2] === 1;
                    const ok = hit1 || hit2;
                    checks.push({
                        cycle: hit1 ? t + 1 : t + 2,
                        pass: ok,
                        message: ok
                            ? `Cycle ${hit1 ? t + 1 : t + 2}: PASS — Cycle ${t} 發起 req，於 ${hit1 ? 1 : 2} 拍內收到 ack`
                            : `Cycle ${t + 2}: FAIL — Cycle ${t} 發起 req，經過 2 拍（Cycle ${t + 1}..${t + 2}）仍未見 ack！`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'cdc-reset-sync',
        title: '異步重置同步釋放（2-FF Reset Synchronizer）',
        category: 'Clock & Reset / CDC',
        relatedChapter: { course: 'soc', id: 'soc-ch1', label: 'SoC Ch1：時脈與異步重置同步釋放' },
        cycles: 8,
        summary: 'async_rst_n 拉低時同步器立即異步清零 rst_sync_n；當 async_rst_n 釋放拉高後，必須經過兩級正反器（sync_ff1 → rst_sync_n）對齊目標時脈正緣才安全釋放，避免 Recovery/Removal 違規。',
        bugDescription: '注入 Bug：省去第 2 級同步正反器，async_rst_n 拉高後 1 拍即釋放，若遇亞穩態將直接傳播進下游邏輯！',
        svaCode: `property p_reset_sync_two_edge_release;
  @(posedge clk)
  $rose(async_rst_n) |-> (!rst_sync_n ##1 !rst_sync_n ##1 rst_sync_n);
endproperty`,
        signals: {
            normal: [
                { name: 'async_rst_n', type: 'bit', values: [0, 0, 1, 1, 1, 1, 1, 1] },
                { name: 'sync_ff1', type: 'bit', values: [0, 0, 0, 1, 1, 1, 1, 1] },
                { name: 'rst_sync_n', type: 'bit', values: [0, 0, 0, 0, 1, 1, 1, 1] },
                { name: 'STAGE', type: 'bus', values: ['RST', 'RST', 'DEASRT', 'FF1=1', 'SAFE', 'RUN', 'RUN', 'RUN'] },
            ],
            buggy: [
                { name: 'async_rst_n', type: 'bit', values: [0, 0, 1, 1, 1, 1, 1, 1] },
                { name: 'sync_ff1', type: 'bit', values: [0, 0, 0, 1, 1, 1, 1, 1] },
                { name: 'rst_sync_n', type: 'bit', values: [0, 0, 0, 1, 1, 1, 1, 1] },
                { name: 'STAGE', type: 'bus', values: ['RST', 'RST', 'DEASRT', '1-FF!', 'RUN', 'RUN', 'RUN', 'RUN'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 1; t < 6; t++) {
                if (byName.async_rst_n[t] === 1 && byName.async_rst_n[t - 1] === 0) {
                    const twoCycles = byName.rst_sync_n[t] === 0 && byName.rst_sync_n[t + 1] === 0 && byName.rst_sync_n[t + 2] === 1;
                    checks.push({
                        cycle: t + 1,
                        pass: twoCycles,
                        message: twoCycles
                            ? `Cycle ${t + 2}: PASS — async_rst_n 釋放後歷經 2 個完整時脈正緣才拉高 rst_sync_n`
                            : `Cycle ${t + 1}: FAIL — 僅 1 級正反器即釋放 rst_sync_n，未具備 2-FF 亞穩態隔離！`,
                    });
                }
            }
            return checks;
        },
    },
];
