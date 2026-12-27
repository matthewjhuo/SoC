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
    {
        id: 'axi4-read-burst',
        title: 'AMBA AXI4 讀取 INCR 4-Beat Burst 與 RLAST / Stall 檢查',
        category: 'AMBA AXI4',
        relatedChapter: { course: 'soc', id: 'soc-ch3', label: 'SoC Ch3：AMBA 匯流排與突發傳輸' },
        cycles: 10,
        summary: '觀察 AXI4 AR 通道發出 ARLEN=3（共 4 拍）INCR Burst 後，R 通道遇到 Master 反壓（RREADY=0）時維持 RDATA 穩定，並精確在第 4 拍拉高 RLAST=1。',
        bugDescription: '注入 Bug：1) Cycle 3 反壓期間 RDATA 在下一拍由 0xD001 突變為 0xBAD1；2) 第 3 拍（Cycle 5）提前拉高 RLAST=1，與 ARLEN=3（4 beats）長度不符！',
        svaCode: `property p_axi_r_stable_when_stalled;
  @(posedge ACLK) disable iff (!ARESETn)
  (RVALID && !RREADY) |=> (RVALID && $stable(RDATA) && $stable(RLAST));
endproperty
property p_axi_rlast_matches_arlen;
  @(posedge ACLK) disable iff (!ARESETn)
  (RVALID && RREADY && RLAST) |-> (r_beat_cnt == arlen_q);
endproperty`,
        signals: {
            normal: [
                { name: 'ARVALID', type: 'bit', values: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0] },
                { name: 'ARREADY', type: 'bit', values: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
                { name: 'ARLEN', type: 'bus', values: ['-', '3(4B)', '-', '-', '-', '-', '-', '-', '-', '-'] },
                { name: 'RVALID', type: 'bit', values: [0, 0, 1, 1, 1, 1, 1, 0, 0, 0] },
                { name: 'RREADY', type: 'bit', values: [1, 1, 1, 0, 1, 1, 1, 1, 1, 1] },
                { name: 'RLAST', type: 'bit', values: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0] },
                { name: 'RDATA', type: 'bus', values: ['-', '-', '0xD000', '0xD001', '0xD001', '0xD002', '0xD003', '-', '-', '-'] },
                { name: 'BEAT', type: 'bus', values: ['IDLE', 'AR_HS', 'B0', 'STALL', 'B1', 'B2', 'B3_LAST', 'IDLE', 'IDLE', 'IDLE'] },
            ],
            buggy: [
                { name: 'ARVALID', type: 'bit', values: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0] },
                { name: 'ARREADY', type: 'bit', values: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
                { name: 'ARLEN', type: 'bus', values: ['-', '3(4B)', '-', '-', '-', '-', '-', '-', '-', '-'] },
                { name: 'RVALID', type: 'bit', values: [0, 0, 1, 1, 1, 1, 0, 0, 0, 0] },
                { name: 'RREADY', type: 'bit', values: [1, 1, 1, 0, 1, 1, 1, 1, 1, 1] },
                { name: 'RLAST', type: 'bit', values: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0] },
                { name: 'RDATA', type: 'bus', values: ['-', '-', '0xD000', '0xD001', '0xBAD1', '0xD002', '-', '-', '-', '-'] },
                { name: 'BEAT', type: 'bus', values: ['IDLE', 'AR_HS', 'B0', 'STALL', 'BAD_D!', 'EARLY!', 'IDLE', 'IDLE', 'IDLE', 'IDLE'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            let beats = 0;
            const expectedBeats = 4;
            for (let t = 0; t < 9; t++) {
                if (byName.RVALID[t] && !byName.RREADY[t]) {
                    const stable = byName.RVALID[t + 1] === 1 &&
                        byName.RDATA[t + 1] === byName.RDATA[t] &&
                        byName.RLAST[t + 1] === byName.RLAST[t];
                    checks.push({
                        cycle: t + 1,
                        pass: stable,
                        message: stable
                            ? `Cycle ${t + 1}: PASS — RVALID && !RREADY 反壓期間 RDATA (${byName.RDATA[t + 1]}) 與 RLAST 保持不變`
                            : `Cycle ${t + 1}: FAIL — 反壓期間 RDATA 由 ${byName.RDATA[t]} 異常變動為 ${byName.RDATA[t + 1]}，違反 AXI4 穩定性！`,
                    });
                }
                if (byName.RVALID[t] && byName.RREADY[t]) {
                    beats += 1;
                    if (byName.RLAST[t] === 1) {
                        const matchLen = beats === expectedBeats;
                        checks.push({
                            cycle: t,
                            pass: matchLen,
                            message: matchLen
                                ? `Cycle ${t}: PASS — RLAST 於第 ${beats} 拍正確拉高（符合 ARLEN+1=${expectedBeats}）`
                                : `Cycle ${t}: FAIL — RLAST 於第 ${beats} 拍過早結束，但 ARLEN=3 要求 ${expectedBeats} beats！`,
                        });
                    }
                }
            }
            return checks;
        },
    },
    {
        id: 'axi4-write-outstanding',
        title: 'AMBA AXI4 Outstanding 寫入通道分離與 BRESP 因果檢查',
        category: 'AMBA AXI4',
        relatedChapter: { course: 'uvm', id: 'uvm-ch10', label: 'UVM Ch10：Scoreboard 與 Outstanding 追蹤' },
        cycles: 10,
        summary: 'AXI4 允許 Master 連續發出多筆未完成寫入位址（ID1、ID2 Outstanding），但 Slave 必須等待對應交易的 WLAST 握手完成後才能回傳 BVALID，且 BVALID 在 BREADY=0 時不得自行拉低。',
        bugDescription: '注入 Bug：Slave 於 Cycle 2（ID1 的 WLAST 尚未出現前）即違法提早拉高 BVALID，且在 Cycle 3（BREADY=0）提前撤除 BVALID！',
        svaCode: `property p_axi_bvalid_hold_until_bready;
  @(posedge ACLK) disable iff (!ARESETn)
  (BVALID && !BREADY) |=> (BVALID && $stable(BID) && $stable(BRESP));
endproperty
property p_axi_bvalid_after_wlast;
  @(posedge ACLK) disable iff (!ARESETn)
  BVALID |-> (completed_wlast_cnt > completed_bresp_cnt);
endproperty`,
        signals: {
            normal: [
                { name: 'AWVALID', type: 'bit', values: [0, 1, 1, 0, 0, 0, 0, 0, 0, 0] },
                { name: 'AWID', type: 'bus', values: ['-', 'ID1', 'ID2', '-', '-', '-', '-', '-', '-', '-'] },
                { name: 'WVALID', type: 'bit', values: [0, 0, 1, 1, 1, 1, 0, 0, 0, 0] },
                { name: 'WLAST', type: 'bit', values: [0, 0, 0, 1, 0, 1, 0, 0, 0, 0] },
                { name: 'BVALID', type: 'bit', values: [0, 0, 0, 0, 1, 1, 1, 0, 0, 0] },
                { name: 'BREADY', type: 'bit', values: [1, 1, 1, 1, 0, 1, 1, 1, 1, 1] },
                { name: 'BID', type: 'bus', values: ['-', '-', '-', '-', 'ID1', 'ID1', 'ID2', '-', '-', '-'] },
                { name: 'BRESP', type: 'bus', values: ['-', '-', '-', '-', 'OKAY', 'OKAY', 'OKAY', '-', '-', '-'] },
            ],
            buggy: [
                { name: 'AWVALID', type: 'bit', values: [0, 1, 1, 0, 0, 0, 0, 0, 0, 0] },
                { name: 'AWID', type: 'bus', values: ['-', 'ID1', 'ID2', '-', '-', '-', '-', '-', '-', '-'] },
                { name: 'WVALID', type: 'bit', values: [0, 0, 1, 1, 1, 1, 0, 0, 0, 0] },
                { name: 'WLAST', type: 'bit', values: [0, 0, 0, 1, 0, 1, 0, 0, 0, 0] },
                { name: 'BVALID', type: 'bit', values: [0, 0, 1, 0, 0, 1, 1, 0, 0, 0] },
                { name: 'BREADY', type: 'bit', values: [1, 1, 0, 1, 1, 1, 1, 1, 1, 1] },
                { name: 'BID', type: 'bus', values: ['-', '-', 'ID1', '-', '-', 'ID1', 'ID2', '-', '-', '-'] },
                { name: 'BRESP', type: 'bus', values: ['-', '-', 'EARLY!', 'DROP!', '-', 'OKAY', 'OKAY', '-', '-', '-'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            let wlastDone = 0;
            let brespDone = 0;
            for (let t = 0; t < 9; t++) {
                if (byName.WVALID[t] && byName.WLAST[t]) {
                    wlastDone += 1;
                }
                if (byName.BVALID[t]) {
                    const afterWlast = wlastDone > brespDone;
                    checks.push({
                        cycle: t,
                        pass: afterWlast,
                        message: afterWlast
                            ? `Cycle ${t}: PASS — ${byName.BID[t]} 回應 BVALID 時已有對應 WLAST 完成（累計 WLAST=${wlastDone}）`
                            : `Cycle ${t}: FAIL — 尚未收到 WLAST 即提前拉高 BVALID (${byName.BID[t]})，違反 AXI4 因果順序！`,
                    });
                    if (!byName.BREADY[t]) {
                        const held = byName.BVALID[t + 1] === 1 && byName.BID[t + 1] === byName.BID[t];
                        checks.push({
                            cycle: t + 1,
                            pass: held,
                            message: held
                                ? `Cycle ${t + 1}: PASS — BREADY=0 期間 BVALID 與 BID=${byName.BID[t + 1]} 維持穩定`
                                : `Cycle ${t + 1}: FAIL — BREADY 尚未為 1 即提前拉低 BVALID，違反 AXI4 握手保持規則！`,
                        });
                    } else {
                        brespDone += 1;
                    }
                }
            }
            return checks;
        },
    },
    {
        id: 'cdc-req-ack-handshake',
        title: '跨時脈域（CDC）4-Phase Req/Ack 握手與資料穩定性檢查',
        category: 'Clock & Reset / CDC',
        relatedChapter: { course: 'soc', id: 'soc-ch1', label: 'SoC Ch1：時脈域跨越與握手同步' },
        cycles: 10,
        summary: '多 bit 匯流排跨時脈域（DMUX / Req-Ack）傳輸時，來源端在拉高 req_src 後直到收到同步回傳的 ack_sync2=1 前，data_bus 必須全程凍結保持不變。',
        bugDescription: '注入 Bug：Cycle 3 目的地正準備擷取資料（ack_sync2 仍為 0），來源端即提前改寫 data_bus（0x5A → 0xDEAD），造成 CDC 資料撕裂（Data Incoherency）！',
        svaCode: `property p_cdc_data_stable_during_req;
  @(posedge src_clk) disable iff (!src_rst_n)
  (req_src && !ack_sync2) |=> $stable(data_bus);
endproperty
assert property (p_cdc_data_stable_during_req);`,
        signals: {
            normal: [
                { name: 'req_src', type: 'bit', values: [0, 1, 1, 1, 1, 1, 1, 0, 0, 0] },
                { name: 'req_sync2', type: 'bit', values: [0, 0, 0, 1, 1, 1, 1, 1, 0, 0] },
                { name: 'ack_dst', type: 'bit', values: [0, 0, 0, 0, 1, 1, 1, 1, 0, 0] },
                { name: 'ack_sync2', type: 'bit', values: [0, 0, 0, 0, 0, 0, 1, 1, 1, 0] },
                { name: 'data_bus', type: 'bus', values: ['0x00', '0x5A', '0x5A', '0x5A', '0x5A', '0x5A', '0x5A', '0x5A', '0xA5', '0xA5'] },
                { name: 'PHASE', type: 'bus', values: ['IDLE', 'REQ_UP', 'SYNC1', 'DST_CAP', 'ACK_UP', 'SYNC2', 'ACK_RX', 'REQ_DN', 'NEXT_OK', 'IDLE'] },
            ],
            buggy: [
                { name: 'req_src', type: 'bit', values: [0, 1, 1, 1, 1, 1, 1, 0, 0, 0] },
                { name: 'req_sync2', type: 'bit', values: [0, 0, 0, 1, 1, 1, 1, 1, 0, 0] },
                { name: 'ack_dst', type: 'bit', values: [0, 0, 0, 0, 1, 1, 1, 1, 0, 0] },
                { name: 'ack_sync2', type: 'bit', values: [0, 0, 0, 0, 0, 0, 1, 1, 1, 0] },
                { name: 'data_bus', type: 'bus', values: ['0x00', '0x5A', '0x5A', '0xDEAD', '0xDEAD', '0xDEAD', '0xDEAD', '0xDEAD', '0xA5', '0xA5'] },
                { name: 'PHASE', type: 'bus', values: ['IDLE', 'REQ_UP', 'SYNC1', 'CORRUPT!', 'ACK_UP', 'SYNC2', 'ACK_RX', 'REQ_DN', 'NEXT_OK', 'IDLE'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 0; t < 9; t++) {
                if (byName.req_src[t] === 1 && byName.ack_sync2[t] === 0) {
                    const stable = byName.data_bus[t + 1] === byName.data_bus[t];
                    checks.push({
                        cycle: t + 1,
                        pass: stable,
                        message: stable
                            ? `Cycle ${t + 1}: PASS — 等待 ack_sync2 期間 data_bus 穩定維持 ${byName.data_bus[t + 1]}`
                            : `Cycle ${t + 1}: FAIL — ack_sync2 尚未回傳，data_bus 即從 ${byName.data_bus[t]} 變動為 ${byName.data_bus[t + 1]}！`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'i2c-start-ack-stability',
        title: 'I2C Start / Address / ACK 與 SCL 高電位 SDA 穩定性檢查',
        category: 'Peripheral · I2C',
        relatedChapter: { course: 'soc', id: 'soc-ch3', label: 'SoC Ch3：週邊匯流排與控制協定' },
        cycles: 10,
        summary: 'I2C 規定在資料傳送階段，當 SCL=1（非 START/STOP）時 SDA 必須保持穩定，且每個 8-bit 之後 Slave 須於 ACK 拍將 SDA 拉低（0）回應。',
        bugDescription: '注入 Bug：Cycle 5 處於 DATA_HOLD（SCL=1）期間 SDA 發生毛刺翻轉（DATA_A → GLITCH_ERR），觸發假 START/STOP 協定違規！',
        svaCode: `property p_i2c_sda_stable_when_scl_high;
  @(posedge sample_clk) disable iff (!rst_n)
  (scl && !is_start && !is_stop && $past(scl)) |-> $stable(sda_bus);
endproperty
assert property (p_i2c_sda_stable_when_scl_high);`,
        signals: {
            normal: [
                { name: 'SCL', type: 'bit', values: [1, 1, 0, 1, 0, 1, 0, 1, 0, 1] },
                { name: 'SDA_BUSY', type: 'bit', values: [0, 1, 1, 1, 1, 1, 1, 1, 1, 0] },
                { name: 'ACK_N', type: 'bit', values: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1] },
                { name: 'SDA_FRAME', type: 'bus', values: ['IDLE', 'START', 'A7_WR', 'ACK_0', 'D_A5', 'D_A5', 'D_5A', 'ACK_0', 'PRE_P', 'STOP'] },
                { name: 'SCL_HOLD', type: 'bit', values: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0] },
            ],
            buggy: [
                { name: 'SCL', type: 'bit', values: [1, 1, 0, 1, 0, 1, 0, 1, 0, 1] },
                { name: 'SDA_BUSY', type: 'bit', values: [0, 1, 1, 1, 1, 1, 1, 1, 1, 0] },
                { name: 'ACK_N', type: 'bit', values: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1] },
                { name: 'SDA_FRAME', type: 'bus', values: ['IDLE', 'START', 'A7_WR', 'ACK_0', 'D_A5', 'ERR_GLITCH', 'D_5A', 'ACK_0', 'PRE_P', 'STOP'] },
                { name: 'SCL_HOLD', type: 'bit', values: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 1; t < 10; t++) {
                if (byName.SCL_HOLD[t] === 1) {
                    const stable = byName.SDA_FRAME[t] === byName.SDA_FRAME[t - 1];
                    checks.push({
                        cycle: t,
                        pass: stable,
                        message: stable
                            ? `Cycle ${t}: PASS — SCL=1 取樣期間 SDA 穩定保持 ${byName.SDA_FRAME[t]}`
                            : `Cycle ${t}: FAIL — SCL=1 非 START/STOP 期間 SDA 異常變動（${byName.SDA_FRAME[t - 1]} → ${byName.SDA_FRAME[t]}）！`,
                    });
                }
                if (byName.SDA_FRAME[t] === 'ACK_0') {
                    const ackOk = byName.ACK_N[t] === 0;
                    checks.push({
                        cycle: t,
                        pass: ackOk,
                        message: ackOk
                            ? `Cycle ${t}: PASS — Slave 正確拉低 ACK_N=0 確認接收`
                            : `Cycle ${t}: FAIL — 預期 ACK_N=0 但收到 NACK！`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'cpu-load-use-hazard',
        title: 'CPU 5 級管線 Load-Use RAW Hazard 停頓（Stall / Bubble）驗證',
        category: 'CPU · Pipeline',
        relatedChapter: { course: 'soc', id: 'soc-ch1', label: 'SoC Ch1：處理器管線與系統架構' },
        cycles: 9,
        summary: '當 LW x1, 0(x2) 緊接 ADD x3, x1, x4 時，LW 要在 MEM 階段結束才拿到 x1；Hazard Unit 必須於 Cycle 3 插入 1 拍 Stall/Bubble，待 Cycle 4 再由 MEM/WB Forwarding 供數。',
        bugDescription: '注入 Bug：Hazard Unit 漏偵測 Load-Use（Cycle 3 stall=0），導致 ADD 提早進入 EX 拿到尚未載入的舊暫存器值（STALE_X1）！',
        svaCode: `property p_cpu_load_use_stall;
  @(posedge clk) disable iff (!rst_n)
  (id_ex_mem_read && (id_ex_rd != 0) &&
   ((id_ex_rd == if_id_rs1) || (id_ex_rd == if_id_rs2)))
  |-> (pc_stall && id_ex_bubble);
endproperty
assert property (p_cpu_load_use_stall);`,
        signals: {
            normal: [
                { name: 'load_use_hit', type: 'bit', values: [0, 0, 1, 0, 0, 0, 0, 0, 0] },
                { name: 'stall_bubble', type: 'bit', values: [0, 0, 1, 0, 0, 0, 0, 0, 0] },
                { name: 'fwd_mem_wb', type: 'bit', values: [0, 0, 0, 1, 0, 0, 0, 0, 0] },
                { name: 'EX_STAGE', type: 'bus', values: ['NOP', 'LW_ADDR', 'BUBBLE', 'ADD_OK', 'SUB', 'NOP', 'NOP', 'NOP', 'NOP'] },
                { name: 'MEM_STAGE', type: 'bus', values: ['NOP', 'NOP', 'LW_RD', 'BUBBLE', 'ADD_WB', 'SUB', 'NOP', 'NOP', 'NOP'] },
            ],
            buggy: [
                { name: 'load_use_hit', type: 'bit', values: [0, 0, 1, 0, 0, 0, 0, 0, 0] },
                { name: 'stall_bubble', type: 'bit', values: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
                { name: 'fwd_mem_wb', type: 'bit', values: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
                { name: 'EX_STAGE', type: 'bus', values: ['NOP', 'LW_ADDR', 'BAD_STALE', 'SUB', 'NOP', 'NOP', 'NOP', 'NOP', 'NOP'] },
                { name: 'MEM_STAGE', type: 'bus', values: ['NOP', 'NOP', 'LW_RD', 'BAD_STALE', 'SUB', 'NOP', 'NOP', 'NOP', 'NOP'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            for (let t = 0; t < 8; t++) {
                if (byName.load_use_hit[t] === 1) {
                    const stalled = byName.stall_bubble[t] === 1 && byName.EX_STAGE[t] === 'BUBBLE';
                    checks.push({
                        cycle: t,
                        pass: stalled,
                        message: stalled
                            ? `Cycle ${t}: PASS — 偵測 Load-Use Hazard，EX 階段正確插入 BUBBLE 並暫停 IF/ID`
                            : `Cycle ${t}: FAIL — Load-Use Hazard 漏插 Stall，EX 誤用舊值（${byName.EX_STAGE[t]}）！`,
                    });
                    const fwdOk = byName.fwd_mem_wb[t + 1] === 1;
                    checks.push({
                        cycle: t + 1,
                        pass: fwdOk,
                        message: fwdOk
                            ? `Cycle ${t + 1}: PASS — LW 完成記憶體讀取，透過 MEM/WB Forwarding 精準送入 ADD`
                            : `Cycle ${t + 1}: FAIL — 缺少 MEM/WB Forwarding 轉發，資料計算錯誤！`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'ddr5-row-conflict',
        title: 'DDR4 / DDR5 Row Conflict 時序（PRE → tRP → ACT → tRCD → RD）檢查',
        category: 'Memory · DDR4/5',
        relatedChapter: { course: 'soc', id: 'soc-ch2', label: 'SoC Ch2：記憶體子系統與位址映射' },
        cycles: 10,
        summary: '同 Bank 切換不同 Row 時，控制器必須先發 PRECHARGE 等待 tRP（本例 2 拍），再發 ACTIVATE 等待 tRCD（本例 2 拍），最後才能發出 READ 指令。',
        bugDescription: '注入 Bug：ACTIVATE（Cycle 3）後僅隔 1 拍即在 Cycle 4 提前發出 READ（違反 tRCD >= 2 拍），導致感測放大器尚未就緒讀出損毀資料！',
        svaCode: `property p_ddr_trcd_min2;
  @(posedge ck) disable iff (!rst_n)
  (cmd == CMD_ACT) |-> (cmd != CMD_RD)[*2];
endproperty
assert property (p_ddr_trcd_min2);`,
        signals: {
            normal: [
                { name: 'CMD', type: 'bus', values: ['NOP', 'PRE', 'NOP', 'ACT', 'NOP', 'RD', 'NOP', 'NOP', 'DATA0', 'DATA1'] },
                { name: 'BANK_STATE', type: 'bus', values: ['OPEN_R0', 'PRE_WAIT', 'IDLE', 'ACT_WAIT', 'ACT_WAIT', 'OPEN_R1', 'CAS_LAT', 'CAS_LAT', 'RD_BURST', 'RD_BURST'] },
                { name: 'DQ_VALID', type: 'bit', values: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1] },
            ],
            buggy: [
                { name: 'CMD', type: 'bus', values: ['NOP', 'PRE', 'NOP', 'ACT', 'RD_EARLY', 'NOP', 'NOP', 'CORRUPT', 'NOP', 'NOP'] },
                { name: 'BANK_STATE', type: 'bus', values: ['OPEN_R0', 'PRE_WAIT', 'IDLE', 'ACT_WAIT', 'ERR_TRCD', 'OPEN_R1', 'CAS_LAT', 'CORRUPT', 'IDLE', 'IDLE'] },
                { name: 'DQ_VALID', type: 'bit', values: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            const preIdx = byName.CMD.indexOf('PRE');
            const actIdx = byName.CMD.indexOf('ACT');
            if (preIdx >= 0 && actIdx >= 0) {
                const trpOk = actIdx - preIdx >= 2;
                checks.push({
                    cycle: actIdx,
                    pass: trpOk,
                    message: trpOk
                        ? `Cycle ${actIdx}: PASS — PRE → ACT 間隔 ${actIdx - preIdx} 拍，滿足 tRP >= 2`
                        : `Cycle ${actIdx}: FAIL — PRE → ACT 間隔不足（違反 tRP）！`,
                });
            }
            if (actIdx >= 0) {
                const rdIdx = byName.CMD.findIndex((c, i) => i > actIdx && c.startsWith('RD'));
                if (rdIdx >= 0) {
                    const trcdOk = rdIdx - actIdx >= 2;
                    checks.push({
                        cycle: rdIdx,
                        pass: trcdOk,
                        message: trcdOk
                            ? `Cycle ${rdIdx}: PASS — ACT → RD 間隔 ${rdIdx - actIdx} 拍，滿足 tRCD >= 2`
                            : `Cycle ${rdIdx}: FAIL — ACT 後僅 ${rdIdx - actIdx} 拍即發 ${byName.CMD[rdIdx]}，違反 tRCD >= 2 紅線！`,
                    });
                }
            }
            return checks;
        },
    },
    {
        id: 'pcie-credit-replay',
        title: 'PCIe Data Link LCRC 錯誤偵測、NAK 回應與 Replay Buffer 重傳',
        category: 'High-Speed · PCIe',
        relatedChapter: { course: 'sv', id: 'sv-ch10', label: 'SV Ch10：協議斷言與非空洞檢查' },
        cycles: 10,
        summary: 'PCIe 發送 TLP（Seq=1, 2）前須確保 Posted Credit > 0；當接收端檢出 Seq=2 LCRC 錯誤並回傳 NAK(1) 時，發送端須從 Replay Buffer 精準重傳 Seq=2。',
        bugDescription: '注入 Bug：發送端在 Cycle 5 收到 NAK(1) 後未從 Replay Buffer 重傳 Seq=2，反而直接送出 Seq=3（造成封包永久遺失與序號斷層）！',
        svaCode: `property p_pcie_nak_triggers_replay;
  @(posedge link_clk) disable iff (!rst_n)
  (rx_dllp == DLLP_NAK) |-> ##[1:2] (tx_tlp_seq == nak_seq + 1 && tx_is_replay);
endproperty
assert property (p_pcie_nak_triggers_replay);`,
        signals: {
            normal: [
                { name: 'TX_TLP', type: 'bus', values: ['IDLE', 'TLP#1', 'TLP#2', 'IDLE', 'IDLE', 'IDLE', 'REPLAY#2', 'TLP#3', 'IDLE', 'IDLE'] },
                { name: 'RX_DLLP', type: 'bus', values: ['INIT_FC', 'IDLE', 'ACK(1)', 'LCRC_ERR', 'NAK(1)', 'IDLE', 'IDLE', 'ACK(2)', 'ACK(3)', 'UPD_FC'] },
                { name: 'REPLAY_EN', type: 'bit', values: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0] },
                { name: 'FC_CRED', type: 'bus', values: ['4', '3', '2', '2', '2', '2', '2', '1', '1', '4'] },
            ],
            buggy: [
                { name: 'TX_TLP', type: 'bus', values: ['IDLE', 'TLP#1', 'TLP#2', 'IDLE', 'IDLE', 'IDLE', 'DROP_TLP#3', 'IDLE', 'IDLE', 'IDLE'] },
                { name: 'RX_DLLP', type: 'bus', values: ['INIT_FC', 'IDLE', 'ACK(1)', 'LCRC_ERR', 'NAK(1)', 'IDLE', 'SEQ_ERR', 'NAK(1)', 'IDLE', 'IDLE'] },
                { name: 'REPLAY_EN', type: 'bit', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
                { name: 'FC_CRED', type: 'bus', values: ['4', '3', '2', '2', '2', '2', '1', '1', '1', '1'] },
            ],
        },
        evaluate(signals) {
            const byName = Object.fromEntries(signals.map(s => [s.name, s.values]));
            const checks = [];
            const nakIdx = byName.RX_DLLP.indexOf('NAK(1)');
            if (nakIdx >= 0) {
                const replayed = byName.TX_TLP[nakIdx + 2] === 'REPLAY#2' && byName.REPLAY_EN[nakIdx + 2] === 1;
                checks.push({
                    cycle: nakIdx + 2,
                    pass: replayed,
                    message: replayed
                        ? `Cycle ${nakIdx + 2}: PASS — 收到 NAK(1) 後由 Replay Buffer 精準重傳 TLP#2，無漏包`
                        : `Cycle ${nakIdx + 2}: FAIL — 收到 NAK(1) 未重傳 TLP#2（發出 ${byName.TX_TLP[nakIdx + 2]}），導致序號斷層漏包！`,
                });
            }
            const credUnderflow = byName.FC_CRED.some(v => Number(v) < 0);
            checks.push({
                cycle: 1,
                pass: !credUnderflow,
                message: !credUnderflow
                    ? 'Cycle 1..9: PASS — 全程 Posted Flow Control Credit >= 0，無緩衝溢位'
                    : 'Cycle 1..9: FAIL — Flow Control Credit 發生下溢！',
            });
            return checks;
        },
    },
];
