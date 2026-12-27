// Pure deterministic silicon engineering calculation engines for /dv-calculators.

export function nextPowerOfTwo(n) {
    const val = Math.max(2, Math.ceil(n));
    return 1 << Math.ceil(Math.log2(val));
}

export function calcAsyncFifoDepth({
    writeMhz = 200,
    readMhz = 150,
    burstLen = 64,
    writeIdleCycles = 0,
    readIdleCycles = 0,
}) {
    const fw = Math.max(0.1, Number(writeMhz) || 1);
    const fr = Math.max(0.1, Number(readMhz) || 1);
    const burst = Math.max(1, Math.round(Number(burstLen) || 1));
    const wIdle = Math.max(0, Number(writeIdleCycles) || 0);
    const rIdle = Math.max(0, Number(readIdleCycles) || 0);

    // Effective write burst duration (us) for back-to-back worst-case burst
    const effectiveWriteCycles = burst * (1 + wIdle);
    const burstDurationUs = effectiveWriteCycles / fw;
    // Number of items read out during the write burst
    const readsDuringBurst = Math.floor((burstDurationUs * fr) / (1 + rIdle));
    const minDepth = Math.max(2, burst - readsDuringBurst);
    const safePowerOf2 = nextPowerOfTwo(minDepth);
    const addrBits = Math.ceil(Math.log2(safePowerOf2));
    const grayPointerBits = addrBits + 1;

    return {
        writeMhz: fw,
        readMhz: fr,
        burstLen: burst,
        burstDurationNs: +(burstDurationUs * 1000).toFixed(2),
        readsDuringBurst,
        minDepth,
        safePowerOf2,
        addrBits,
        grayPointerBits,
        formulaNote: `Burst ${burst} 筆耗時 ${(burstDurationUs * 1000).toFixed(1)} ns，期間讀端最多消化 ${readsDuringBurst} 筆 → 最小深度 ${minDepth}，取 2 的冪次安全深度 ${safePowerOf2}（Gray 指標寬度 ${grayPointerBits} bits，含 MSB 滿空判別位元）。`,
    };
}

export const LINK_PROTOCOL_PRESETS = Object.freeze([
    { id: 'pcie-g4', label: 'PCIe Gen4 (16 GT/s · 128b/130b)', laneRateGbps: 16, encodingEff: 128 / 130, defaultLanes: 4, encodingLabel: '128b/130b (98.46%)' },
    { id: 'pcie-g5', label: 'PCIe Gen5 (32 GT/s · 128b/130b)', laneRateGbps: 32, encodingEff: 128 / 130, defaultLanes: 8, encodingLabel: '128b/130b (98.46%)' },
    { id: 'pcie-g6', label: 'PCIe Gen6 (64 GT/s PAM4 · FLIT/FEC)', laneRateGbps: 64, encodingEff: 236 / 256, defaultLanes: 16, encodingLabel: '256B FLIT + CRC/FEC (~92.19%)' },
    { id: 'usb4-40g', label: 'USB4 Gen3x2 (20 Gbps/lane · 128b/132b)', laneRateGbps: 20, encodingEff: 128 / 132, defaultLanes: 2, encodingLabel: '128b/132b (96.97%)' },
    { id: 'eth-100g', label: '100G Ethernet (25.78G x4 · 64b/66b)', laneRateGbps: 25.78125, encodingEff: 64 / 66, defaultLanes: 4, encodingLabel: '64b/66b (96.97%)' },
    { id: 'eth-400g', label: '400G Ethernet (53.125G PAM4 x8 · RS-FEC)', laneRateGbps: 53.125, encodingEff: 514 / 544, defaultLanes: 8, encodingLabel: '256b/257b + KP4 FEC (~94.49%)' },
    { id: 'ucie-32g', label: 'UCIe 32 GT/s Die-to-Die (256B Flit)', laneRateGbps: 32, encodingEff: 240 / 256, defaultLanes: 16, encodingLabel: '256B Flit + CRC (~93.75%)' },
    { id: 'ddr5-6400', label: 'DDR5-6400 Single Channel (64-bit DQ)', laneRateGbps: 6.4, encodingEff: 1.0, defaultLanes: 64, encodingLabel: 'NRZ Raw DQ (100% gross)' },
]);

export function calcHighSpeedBandwidth({ presetId = 'pcie-g5', lanes = 8, internalBusBits = 256 }) {
    const preset = LINK_PROTOCOL_PRESETS.find(p => p.id === presetId) || LINK_PROTOCOL_PRESETS[0];
    const laneCount = Math.max(1, Math.round(Number(lanes) || preset.defaultLanes));
    const busBits = Math.max(8, Math.round(Number(internalBusBits) || 256));

    const rawLineRateGbps = +(preset.laneRateGbps * laneCount).toFixed(3);
    const effectiveGbps = +(rawLineRateGbps * preset.encodingEff).toFixed(3);
    const effectiveGBps = +(effectiveGbps / 8).toFixed(3);
    const requiredInternalClkMhz = +((effectiveGbps * 1000) / busBits).toFixed(2);

    return {
        preset,
        lanes: laneCount,
        internalBusBits: busBits,
        rawLineRateGbps,
        effectiveGbps,
        effectiveGBps,
        encodingPercent: +(preset.encodingEff * 100).toFixed(2),
        requiredInternalClkMhz,
    };
}

export function calcUartTimingMargin({
    sysClkMhz = 50,
    targetBaud = 115200,
    txOscErrorPct = 1.0,
    rxOscErrorPct = 1.0,
    frameBits = 10,
    oversample = 16,
}) {
    const fSysHz = Math.max(1000, (Number(sysClkMhz) || 50) * 1e6);
    const baud = Math.max(300, Number(targetBaud) || 115200);
    const os = Math.max(4, Number(oversample) || 16);
    const bits = Math.max(8, Math.min(12, Math.round(Number(frameBits) || 10)));

    const idealDiv = fSysHz / (baud * os);
    const intDiv = Math.max(1, Math.round(idealDiv));
    const actualBaud = fSysHz / (intDiv * os);
    const divErrorPct = +((Math.abs(actualBaud - baud) / baud) * 100).toFixed(3);

    const totalDriftPct = +(divErrorPct + Math.abs(Number(txOscErrorPct) || 0) + Math.abs(Number(rxOscErrorPct) || 0)).toFixed(3);
    // Sampling point at center of last Stop Bit (bits - 0.5) must stay within +/- 0.5 bit (actually < 0.5 - 1/os)
    const maxAllowablePct = +(((0.5 - 1 / os) / (bits - 0.5)) * 100).toFixed(2);
    const pass = totalDriftPct < maxAllowablePct;

    return {
        intDiv,
        actualBaud: Math.round(actualBaud),
        divErrorPct,
        totalDriftPct,
        maxAllowablePct,
        pass,
    };
}

export function calcDdrTimingCycles({
    dataRateMtps = 6400,
    tClNs = 13.75,
    tRcdNs = 13.75,
    tRpNs = 13.75,
    tRasNs = 32.0,
    tRfcNs = 295.0,
    tRefiUs = 3.9,
}) {
    const rate = Math.max(800, Number(dataRateMtps) || 6400);
    const ckMhz = rate / 2;
    const tCkNs = +(1000 / ckMhz).toFixed(4);

    const toCycles = ns => Math.max(1, Math.ceil((Math.max(0.1, Number(ns) || 1) - 1e-6) / tCkNs));
    const nCL = toCycles(tClNs);
    const nRCD = toCycles(tRcdNs);
    const nRP = toCycles(tRpNs);
    const nRAS = toCycles(tRasNs);
    const nRFC = toCycles(tRfcNs);

    const rowHitNs = +(nCL * tCkNs).toFixed(2);
    const rowEmptyNs = +((nRCD + nCL) * tCkNs).toFixed(2);
    const rowConflictNs = +((nRP + nRCD + nCL) * tCkNs).toFixed(2);
    const refreshOverheadPct = +((Math.max(1, Number(tRfcNs) || 295) / (Math.max(0.5, Number(tRefiUs) || 3.9) * 1000)) * 100).toFixed(2);

    return {
        dataRateMtps: rate,
        ckMhz,
        tCkNs,
        cycles: { nCL, nRCD, nRP, nRAS, nRFC },
        latencyNs: { rowHitNs, rowEmptyNs, rowConflictNs },
        refreshOverheadPct,
    };
}

export function splitAxi4KbBursts({ startAddrHex = '0x10000FFC', totalBytes = 64, beatBytes = 4 }) {
    const parsedAddr = Number.parseInt(String(startAddrHex || '0').trim(), 16);
    const startAddr = Number.isFinite(parsedAddr) && parsedAddr >= 0 ? parsedAddr : 0;
    const total = Math.max(1, Math.min(65536, Math.round(Number(totalBytes) || 1)));
    const beat = [1, 2, 4, 8, 16, 32, 64].includes(Number(beatBytes)) ? Number(beatBytes) : 4;
    const maxAxiBurstBytes = 256 * beat;

    const bursts = [];
    let cur = startAddr;
    let remaining = total;
    let crossed4KB = false;

    while (remaining > 0) {
        const next4kBoundary = (Math.floor(cur / 4096) + 1) * 4096;
        const bytesTo4k = next4kBoundary - cur;
        if (remaining > bytesTo4k) crossed4KB = true;

        const chunkBytes = Math.min(remaining, bytesTo4k, maxAxiBurstBytes);
        const startBeatOffset = cur % beat;
        const beats = Math.ceil((startBeatOffset + chunkBytes) / beat);
        bursts.push({
            index: bursts.length + 1,
            addrHex: `0x${cur.toString(16).toUpperCase().padStart(8, '0')}`,
            endHex: `0x${(cur + chunkBytes - 1).toString(16).toUpperCase().padStart(8, '0')}`,
            bytes: chunkBytes,
            beats,
            awlen: beats - 1,
            unaligned: startBeatOffset !== 0,
        });
        cur += chunkBytes;
        remaining -= chunkBytes;
    }

    return {
        startAddrHex: `0x${startAddr.toString(16).toUpperCase().padStart(8, '0')}`,
        totalBytes: total,
        beatBytes: beat,
        crossed4KB,
        burstCount: bursts.length,
        bursts,
    };
}
