export const ACCESS_POLICIES = {
    RW: { label: 'RW', color: '#06d6a0', desc: '可讀可寫（Read/Write）' },
    RO: { label: 'RO', color: '#94a3b8', desc: '唯讀（Read-Only，前端寫入無效）' },
    WO: { label: 'WO', color: '#c084fc', desc: '唯寫（Write-Only，讀取恆回傳 0）' },
    W1C: { label: 'W1C', color: '#f72585', desc: '寫 1 清除（Write-1-to-Clear，常用於中斷旗標）' },
    W0C: { label: 'W0C', color: '#fb7185', desc: '寫 0 清除（Write-0-to-Clear）' },
    RC: { label: 'RC', color: '#ffd60a', desc: '讀後自動清零（Read-Clear，讀取產生副作用）' },
    RS: { label: 'RS', color: '#38bdf8', desc: '讀後自動置位（Read-Set）' },
};

export const SPI_RAL_BLOCK = [
    {
        id: 'CTRL_REG',
        name: 'CTRL_REG',
        offset: '0x00',
        summary: 'SPI 控制器核心組態暫存器（含 RW、WO 欄位示範）',
        fields: [
            { name: 'ENABLE', lsb: 0, width: 1, access: 'RW', volatile: false, reset: 0, desc: '啟用 SPI 控制器（1=啟用）' },
            { name: 'CPOL', lsb: 1, width: 1, access: 'RW', volatile: false, reset: 0, desc: '時脈極性（0=Idle Low, 1=Idle High）' },
            { name: 'CPHA', lsb: 2, width: 1, access: 'RW', volatile: false, reset: 0, desc: '時脈相位（0=第一沿取樣, 1=第二沿取樣）' },
            { name: 'MASTER', lsb: 3, width: 1, access: 'RW', volatile: false, reset: 1, desc: '主從模式（1=Master, 0=Slave）' },
            { name: 'FIFO_CLR', lsb: 4, width: 1, access: 'WO', volatile: true, reset: 0, desc: '寫 1 清除 FIFO（WO：讀取永遠回傳 0）' },
            { name: 'BURST_LEN', lsb: 8, width: 4, access: 'RW', volatile: false, reset: 0x3, desc: '單次傳輸 Byte 數（0..15，預設 3）' },
            { name: 'SW_RST', lsb: 31, width: 1, access: 'RW', volatile: false, reset: 0, desc: '軟體重置控制位元' },
        ],
    },
    {
        id: 'STATUS_REG',
        name: 'STATUS_REG',
        offset: '0x04',
        summary: '硬體狀態暫存器（含 RO 唯讀與 RC 讀清副作用示範）',
        fields: [
            { name: 'BUSY', lsb: 0, width: 1, access: 'RO', volatile: true, reset: 0, desc: '傳輸進行中旗標（RO，僅硬體可改寫）' },
            { name: 'TX_EMPTY', lsb: 1, width: 1, access: 'RO', volatile: true, reset: 1, desc: 'TX FIFO 空旗標（RO）' },
            { name: 'RX_FULL', lsb: 2, width: 1, access: 'RO', volatile: true, reset: 0, desc: 'RX FIFO 滿旗標（RO）' },
            { name: 'OVR_ERR', lsb: 4, width: 1, access: 'RC', volatile: true, reset: 0, desc: '溢位錯誤旗標（RC：前端 read 後自動清零，peek 不清零）' },
            { name: 'REV_ID', lsb: 24, width: 8, access: 'RO', volatile: false, reset: 0xA3, desc: '硬體 IP 版本識別碼（固定 0xA3，前端寫入忽略）' },
        ],
    },
    {
        id: 'INT_EN_REG',
        name: 'INT_EN_REG',
        offset: '0x08',
        summary: '中斷遮罩啟用暫存器（標準 RW 與 set/update 批次寫入示範）',
        fields: [
            { name: 'TX_DONE_EN', lsb: 0, width: 1, access: 'RW', volatile: false, reset: 0, desc: '允許 TX 完成中斷' },
            { name: 'RX_RDY_EN', lsb: 1, width: 1, access: 'RW', volatile: false, reset: 0, desc: '允許 RX 資料就緒中斷' },
            { name: 'ERR_EN', lsb: 2, width: 1, access: 'RW', volatile: false, reset: 0, desc: '允許錯誤中斷' },
            { name: 'DMA_REQ_EN', lsb: 8, width: 1, access: 'RW', volatile: false, reset: 0, desc: '啟用 DMA 請求輸出' },
        ],
    },
    {
        id: 'INT_STATUS_REG',
        name: 'INT_STATUS_REG',
        offset: '0x0C',
        summary: '中斷狀態暫存器（經典 W1C Write-1-to-Clear 驗證場景）',
        fields: [
            { name: 'TX_DONE', lsb: 0, width: 1, access: 'W1C', volatile: true, reset: 0, desc: 'TX 完成中斷（W1C：寫 1 清除，寫 0 不變）' },
            { name: 'RX_RDY', lsb: 1, width: 1, access: 'W1C', volatile: true, reset: 0, desc: 'RX 就緒中斷（W1C：寫 1 清除，寫 0 不變）' },
            { name: 'ERR_FLAG', lsb: 2, width: 1, access: 'W1C', volatile: true, reset: 0, desc: '協定錯誤中斷（W1C：寫 1 清除）' },
            { name: 'TIMEOUT', lsb: 3, width: 1, access: 'W1C', volatile: true, reset: 0, desc: '匯流排逾時中斷（W1C：寫 1 清除）' },
        ],
    },
    {
        id: 'DIVIDER_REG',
        name: 'DIVIDER_REG',
        offset: '0x10',
        summary: 'SCLK 分頻與片選時序組態暫存器（多 bit 欄位位移計算）',
        fields: [
            { name: 'CLK_DIV', lsb: 0, width: 16, access: 'RW', volatile: false, reset: 0x0004, desc: 'SCLK 分頻係數（f_sclk = f_pclk / (2*(CLK_DIV+1))）' },
            { name: 'CS_SETUP', lsb: 16, width: 4, access: 'RW', volatile: false, reset: 0x2, desc: 'CS_n 拉低至首個 SCLK 邊沿的建立拍數' },
            { name: 'CS_HOLD', lsb: 20, width: 4, access: 'RW', volatile: false, reset: 0x2, desc: '末個 SCLK 邊沿至 CS_n 拉高的保持拍數' },
        ],
    },
];

export function fieldMask(width) {
    if (width >= 32) return 0xFFFFFFFF >>> 0;
    return ((1 << width) - 1) >>> 0;
}

export function toHex32(value) {
    return `0x${(value >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}

export function toBin32(value) {
    const raw = (value >>> 0).toString(2).padStart(32, '0');
    return raw.replace(/(.{4})/g, '$1_').slice(0, -1);
}

export function parseHexOrDec(text, fallback = 0) {
    const trimmed = String(text ?? '').trim().replace(/_/g, '');
    if (!trimmed) return fallback >>> 0;
    const cleaned = trimmed.replace(/^32'h/i, '0x');
    const parsed = /^0x[0-9a-f]+$/i.test(cleaned)
        ? Number.parseInt(cleaned, 16)
        : /^\d+$/.test(cleaned)
            ? Number.parseInt(cleaned, 10)
            : Number.NaN;
    if (!Number.isFinite(parsed)) return fallback >>> 0;
    return (parsed >>> 0);
}

export function extractFieldValue(regVal, field) {
    return (((regVal >>> 0) >>> field.lsb) & fieldMask(field.width)) >>> 0;
}

export function setFieldBits(regVal, field, fieldVal) {
    const mask = fieldMask(field.width);
    const shiftedMask = (mask << field.lsb) >>> 0;
    const cleared = ((regVal >>> 0) & (~shiftedMask >>> 0)) >>> 0;
    const inserted = (((fieldVal >>> 0) & mask) << field.lsb) >>> 0;
    return (cleared | inserted) >>> 0;
}

export function computeResetValue(regDef) {
    return regDef.fields.reduce((acc, f) => setFieldBits(acc, f, f.reset), 0) >>> 0;
}

export function applyRegWrite(currentVal, writeVal, regDef) {
    let next = 0;
    for (const field of regDef.fields) {
        const cur = extractFieldValue(currentVal, field);
        const wr = extractFieldValue(writeVal, field);
        const mask = fieldMask(field.width);
        let updated = cur;
        switch (field.access) {
            case 'RW':
            case 'WO':
                updated = wr;
                break;
            case 'RO':
            case 'RC':
            case 'RS':
                updated = cur;
                break;
            case 'W1C':
                updated = (cur & (~wr & mask)) >>> 0;
                break;
            case 'W0C':
                updated = (cur & wr) >>> 0;
                break;
            default:
                updated = wr;
        }
        next = setFieldBits(next, field, updated);
    }
    return next >>> 0;
}

export function applyRegRead(currentVal, regDef) {
    let readData = 0;
    let nextDut = 0;
    for (const field of regDef.fields) {
        const cur = extractFieldValue(currentVal, field);
        const mask = fieldMask(field.width);
        const rVal = field.access === 'WO' ? 0 : cur;
        let afterRead = cur;
        if (field.access === 'RC') afterRead = 0;
        if (field.access === 'RS') afterRead = mask;
        readData = setFieldBits(readData, field, rVal);
        nextDut = setFieldBits(nextDut, field, afterRead);
    }
    return { readData: readData >>> 0, nextDutVal: nextDut >>> 0 };
}

export function getReadableMask(regDef) {
    return regDef.fields.reduce((acc, f) => {
        if (f.access === 'WO') return acc;
        return (acc | ((fieldMask(f.width) << f.lsb) >>> 0)) >>> 0;
    }, 0) >>> 0;
}

export function createInitialRalState(regs = SPI_RAL_BLOCK) {
    const state = {};
    for (const reg of regs) {
        const rst = computeResetValue(reg);
        state[reg.id] = { dut: rst, mirrored: rst, desired: rst };
    }
    return state;
}

export function executeRalOp(state, regDef, op, argValue = 0, options = {}) {
    const autoPredict = options.autoPredict !== false;
    const prev = state[regDef.id] || {
        dut: computeResetValue(regDef),
        mirrored: computeResetValue(regDef),
        desired: computeResetValue(regDef),
    };
    const nextReg = { ...prev };
    const val = argValue >>> 0;
    let logEntry;

    if (op === 'write') {
        const nextDut = applyRegWrite(prev.dut, val, regDef);
        nextReg.dut = nextDut;
        if (autoPredict) {
            nextReg.mirrored = applyRegWrite(prev.mirrored, val, regDef);
            nextReg.desired = nextReg.mirrored;
        }
        logEntry = {
            op: 'write',
            regName: regDef.name,
            status: 'UVM_IS_OK',
            mismatch: false,
            summary: `${regDef.name}.write(status, ${toHex32(val)}) → DUT=${toHex32(nextDut)}`,
            detail: autoPredict
                ? `Predictor 已依據欄位權限同步更新 Mirrored=${toHex32(nextReg.mirrored)}。`
                : `⚠️ Predictor 已關閉！DUT 已變為 ${toHex32(nextDut)}，但 Mirrored 仍停留在 ${toHex32(nextReg.mirrored)}（已飄移）。`,
        };
    } else if (op === 'read' || op === 'mirror_check') {
        const { readData, nextDutVal } = applyRegRead(prev.dut, regDef);
        const readableMask = getReadableMask(regDef);
        const expectedRead = (prev.mirrored & readableMask) >>> 0;
        const mismatch = readData !== expectedRead;
        nextReg.dut = nextDutVal;
        if (autoPredict || op === 'mirror_check') {
            nextReg.mirrored = nextDutVal;
            nextReg.desired = nextDutVal;
        }
        const apiLabel = op === 'mirror_check'
            ? `${regDef.name}.mirror(status, UVM_CHECK)`
            : `${regDef.name}.read(status, rdata)`;
        logEntry = {
            op,
            regName: regDef.name,
            status: mismatch ? 'UVM_NOT_OK' : 'UVM_IS_OK',
            mismatch,
            readData,
            summary: `${apiLabel} → rdata=${toHex32(readData)} (expected ${toHex32(expectedRead)})`,
            detail: mismatch
                ? `❌ MIRROR MISMATCH！DUT 讀回 ${toHex32(readData)} 與 RAL 預期 ${toHex32(expectedRead)} 不符；已重新同步 Mirrored=${toHex32(nextReg.mirrored)}。`
                : `✅ 比對相符！${nextDutVal !== prev.dut ? `（已觸發 RC/RS 讀取副作用，DUT 更新為 ${toHex32(nextDutVal)}）` : 'DUT 與 RAL Mirror 完全一致。'}`,
        };
    } else if (op === 'set') {
        nextReg.desired = val;
        logEntry = {
            op: 'set',
            regName: regDef.name,
            status: 'UVM_IS_OK',
            mismatch: false,
            summary: `${regDef.name}.set(${toHex32(val)}) → Desired=${toHex32(val)}（尚未發起匯流排寫入）`,
            detail: 'set() 僅修改軟體側 m_desired，須呼叫 update() 才會真正透過匯流排寫入 DUT。',
        };
    } else if (op === 'update') {
        if (prev.desired === prev.mirrored) {
            logEntry = {
                op: 'update',
                regName: regDef.name,
                status: 'UVM_IS_OK',
                mismatch: false,
                summary: `${regDef.name}.update(status) → NO-OP（Desired == Mirrored == ${toHex32(prev.mirrored)}）`,
                detail: 'UVM RAL 最佳化行為：當 Desired 與 Mirrored 相同時，update() 不會產生多餘的匯流排交易。',
            };
        } else {
            const nextDut = applyRegWrite(prev.dut, prev.desired, regDef);
            nextReg.dut = nextDut;
            if (autoPredict) {
                nextReg.mirrored = applyRegWrite(prev.mirrored, prev.desired, regDef);
                nextReg.desired = nextReg.mirrored;
            }
            logEntry = {
                op: 'update',
                regName: regDef.name,
                status: 'UVM_IS_OK',
                mismatch: false,
                summary: `${regDef.name}.update(status) → 寫入 Desired=${toHex32(prev.desired)}，DUT=${toHex32(nextDut)}`,
                detail: '偵測到 Desired != Mirrored，自動透過前門匯流排將變更批次寫入 DUT。',
            };
        }
    } else if (op === 'poke') {
        nextReg.dut = val;
        nextReg.mirrored = val;
        nextReg.desired = val;
        logEntry = {
            op: 'poke',
            regName: regDef.name,
            status: 'UVM_IS_OK',
            mismatch: false,
            summary: `${regDef.name}.poke(status, ${toHex32(val)}) → 後門直接覆寫 DUT 與 Mirror`,
            detail: 'Backdoor poke() 繞過匯流排與 RO/W1C 存取限制，直接寫入 RTL 正反器並更新 Mirror。',
        };
    } else if (op === 'peek') {
        logEntry = {
            op: 'peek',
            regName: regDef.name,
            status: 'UVM_IS_OK',
            mismatch: false,
            readData: prev.dut,
            summary: `${regDef.name}.peek(status, val) → 後門讀出 DUT=${toHex32(prev.dut)}（不觸發 RC 清零）`,
            detail: 'Backdoor peek() 直接採樣 RTL 內部訊號，零耗時且不會觸發 Read-Clear (RC) 副作用。',
        };
    } else if (op === 'hw_inject') {
        const nextDut = (prev.dut | val) >>> 0;
        nextReg.dut = nextDut;
        logEntry = {
            op: 'hw_inject',
            regName: regDef.name,
            status: 'UVM_IS_OK',
            mismatch: nextReg.dut !== nextReg.mirrored,
            summary: `⚡ 硬體事件注入：DUT ${regDef.name} 置位遮罩 ${toHex32(val)} → DUT=${toHex32(nextDut)}`,
            detail: `模擬 DUT 內部硬體主動更新狀態/中斷旗標（RAL Mirror 仍為 ${toHex32(nextReg.mirrored)}）。請試著執行 mirror(UVM_CHECK) 或 W1C 寫入！`,
        };
    } else if (op === 'reset') {
        const rst = computeResetValue(regDef);
        nextReg.dut = rst;
        nextReg.mirrored = rst;
        nextReg.desired = rst;
        logEntry = {
            op: 'reset',
            regName: regDef.name,
            status: 'UVM_IS_OK',
            mismatch: false,
            summary: `${regDef.name}.reset("HARD") → 恢復硬體與 Mirror 預設值 ${toHex32(rst)}`,
            detail: '所有欄位皆已回復為 spec 定義的 Reset 初始值。',
        };
    }

    return {
        nextState: { ...state, [regDef.id]: nextReg },
        logEntry,
    };
}

export function generateUvmRegCode(regDef) {
    const className = `${regDef.name.toLowerCase()}_c`;
    const decls = regDef.fields.map(f => `  rand uvm_reg_field ${f.name.toLowerCase()};`).join('\n');
    const creates = regDef.fields.map(f => {
        const fn = f.name.toLowerCase();
        const resetHex = `${f.width}'h${f.reset.toString(16).toUpperCase()}`;
        return [
            `    ${fn} = uvm_reg_field::type_id::create("${fn}");`,
            `    ${fn}.configure(this, ${f.width}, ${f.lsb}, "${f.access}", ${f.volatile ? 1 : 0}, ${resetHex}, 1, 1, 0);`,
        ].join('\n');
    }).join('\n');

    return `class ${className} extends uvm_reg;
  \`uvm_object_utils(${className})

${decls}

  function new(string name = "${className}");
    super.new(name, 32, UVM_NO_COVERAGE);
  endfunction

  virtual function void build();
${creates}
  endfunction
endclass`;
}
