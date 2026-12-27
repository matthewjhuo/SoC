// Deterministic engines for DV Interactive Studio (/dv-studio).

export function simulateUvmPhaseRun(modeId = 'normal-drain') {
    const baseCommon = [
        { phase: 'build_phase', type: 'function', order: 'Top-Down', timeNs: 0, objections: 0, note: 'uvm_test_top → env → agent → driver/monitor 依序透過 Factory 建立並讀取 config_db。', status: 'ok' },
        { phase: 'connect_phase', type: 'function', order: 'Bottom-Up', timeNs: 0, objections: 0, note: 'driver.seq_item_port 連至 sequencer；monitor.ap 連至 scoreboard 與 RAL predictor。', status: 'ok' },
        { phase: 'end_of_elaboration_phase', type: 'function', order: 'Bottom-Up', timeNs: 0, objections: 0, note: '階層定型，可印出 uvm_top.print_topology() 與確認 Factory Override。', status: 'ok' },
        { phase: 'start_of_simulation_phase', type: 'function', order: 'Bottom-Up', timeNs: 0, objections: 0, note: '模擬開跑前初始化檢查與 Banner 輸出。', status: 'ok' },
    ];

    if (modeId === 'missing-raise') {
        return {
            modeId,
            verdict: 'ZERO_TIME_EXIT_TRAP',
            summary: '⚠️ 錯誤：run_phase 開頭未呼叫 raise_objection()，模擬在 t=0ns 直接結束，Sequence 還沒送出半筆交易！',
            steps: [
                ...baseCommon,
                { phase: 'run_phase (start)', type: 'task', order: 'Parallel', timeNs: 0, objections: 0, note: '未偵測到任何 raise_objection！UVM 判定所有工作已完成。', status: 'error' },
                { phase: 'extract / check / report_phase', type: 'function', order: 'Bottom-Up', timeNs: 0, objections: 0, note: 't=0ns 假 PASS（0 transactions checked）— 典型驗證漏測陷阱！', status: 'error' },
            ],
        };
    }

    if (modeId === 'missing-drop') {
        return {
            modeId,
            verdict: 'OBJECTION_HANG_TIMEOUT',
            summary: '❌ 錯誤：raise_objection 計數為 1 但異常路徑提早 return 未呼叫 drop_objection，系統掛死直到 UVM_TIMEOUT！',
            steps: [
                ...baseCommon,
                { phase: 'run_phase / reset_phase', type: 'task', order: 'Parallel', timeNs: 0, objections: 1, note: 'test.run_phase 呼叫 phase.raise_objection(this)，objection_count = 1。', status: 'ok' },
                { phase: 'main_phase (sequence running)', type: 'task', order: 'Parallel', timeNs: 240, objections: 1, note: 'Sequence 執行完畢，但中途提早 return 跳過了 drop_objection！', status: 'warn' },
                { phase: 'main_phase (hung)', type: 'task', order: 'Parallel', timeNs: 100000, objections: 1, note: 'objection_count 永遠停在 1，模擬空轉直到 UVM_FATAL @PH_TIMEOUT（+UVM_OBJECTION_TRACE 可抓出兇手）。', status: 'error' },
            ],
        };
    }

    return {
        modeId: 'normal-drain',
        verdict: 'CLEAN_COMPLETION',
        summary: '✅ 正常收斂：Objection 歸零後等待 50ns Drain Time 讓管線內殘留封包流完，再依序執行 extract / check / report_phase。',
        steps: [
            ...baseCommon,
            { phase: 'run_phase / reset_phase', type: 'task', order: 'Parallel', timeNs: 0, objections: 1, note: 'test 呼叫 raise_objection(this) 並設定 drain_time = 50ns；DUT 復位完成。', status: 'ok' },
            { phase: 'main_phase (driving)', type: 'task', order: 'Parallel', timeNs: 120, objections: 2, note: 'Virtual Sequence 額外 raise_objection，總計數 = 2，正在驅動 APB/SPI 交易。', status: 'ok' },
            { phase: 'main_phase (seq done)', type: 'task', order: 'Parallel', timeNs: 350, objections: 0, note: 'Sequence 與 Test 皆呼叫 drop_objection，objection_count 歸 0，啟動 Drain Time 計時。', status: 'ok' },
            { phase: 'drain_time (50ns)', type: 'task', order: 'Parallel', timeNs: 400, objections: 0, note: '等待最後一筆回應通過 Monitor 送進 Scoreboard，避免最後一拍漏比對。', status: 'ok' },
            { phase: 'extract / check / report_phase', type: 'function', order: 'Bottom-Up', timeNs: 400, objections: 0, note: 'Scoreboard 確認期待佇列為空、印出覆蓋率與零錯誤報告，最後執行 final_phase。', status: 'ok' },
        ],
    };
}

export function evaluateBugHuntSubmission(challenge, selectedLineNumber, selectedOptionIndex) {
    if (!challenge) {
        return { passed: false, lineCorrect: false, causeCorrect: false, message: '無效的挑戰項目。' };
    }
    const lineCorrect = Array.isArray(challenge.buggyLines) && challenge.buggyLines.includes(selectedLineNumber);
    const causeCorrect = Number.isInteger(selectedOptionIndex) && selectedOptionIndex === challenge.correctOptionIndex;
    const passed = lineCorrect && causeCorrect;

    let message = '尚未完全命中：請同時點選有問題的程式碼行號，並選出正確的工程根因。';
    if (passed) {
        message = '🎉 精準定位 Bug 行號與工程根因！已計入你的 DV 除錯能力與學習連勝。';
    } else if (lineCorrect && !causeCorrect) {
        message = '✓ 程式碼行號定位正確！但根因選項還不對，請再檢視該行的語意與排程行為。';
    } else if (!lineCorrect && causeCorrect) {
        message = '✓ 根因判斷正確！但點選的程式碼行號不是最核心的 Bug 位置，請再點選程式碼對應行。';
    }

    return {
        passed,
        lineCorrect,
        causeCorrect,
        expectedLines: challenge.buggyLines,
        correctOptionIndex: challenge.correctOptionIndex,
        explanation: challenge.explanation,
        message,
    };
}
