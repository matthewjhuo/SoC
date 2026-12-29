// IEEE 1364 VCD (Value Change Dump) Parser & Waveform Utilities (M3-05)
// Supports real Icarus Verilog & Verilator VCD outputs:
//   - Signal hierarchy tree ($scope / $upscope / $var)
//   - Scalar (0/1/x/z) & multi-bit vector (b...) value changes
//   - Binary / Decimal / Hex radix formatting with explicit X/Z detection
//   - Clock edge navigation & failure timestamp lookup
//   - Large-file safety cap (MAX_VCD_BYTES = 2 MB) to protect browser memory

export const MAX_VCD_BYTES = 2 * 1024 * 1024;
export const MAX_VCD_TIMESTAMPS = 50000;

/**
 * Parse a real IEEE 1364 VCD string into structured signals, scopes, and sorted transitions.
 */
export function parseVcd(vcdText, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_VCD_BYTES;
  if (typeof vcdText !== 'string' || vcdText.trim().length === 0) {
    return {
      ok: false,
      error: 'Empty VCD input',
      timescale: '1ns',
      signals: [],
      signalMap: {},
      startTime: 0,
      endTime: 0,
      timestamps: [],
      truncated: false,
    };
  }
  if (vcdText.length > maxBytes) {
    return {
      ok: false,
      error: `VCD exceeds safety limit (${vcdText.length} > ${maxBytes} bytes)`,
      timescale: '1ns',
      signals: [],
      signalMap: {},
      startTime: 0,
      endTime: 0,
      timestamps: [],
      truncated: true,
    };
  }

  let timescale = '1ns';
  const scopeStack = [];
  const signals = [];
  const byId = new Map(); // vcd id -> array of signal objects (aliases share id)
  let inDefs = true;
  let currentTime = 0;
  const timestampSet = new Set();
  let truncated = false;

  const lines = vcdText.split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx].trim();
    if (!line) continue;

    if (inDefs) {
      if (line.startsWith('$timescale')) {
        const inline = line.replace('$timescale', '').replace('$end', '').trim();
        if (inline) timescale = inline;
        else if (lines[idx + 1]) timescale = lines[++idx].replace('$end', '').trim();
      } else if (line.startsWith('$scope')) {
        const parts = line.split(/\s+/);
        if (parts.length >= 3) scopeStack.push(parts[2]);
      } else if (line.startsWith('$upscope')) {
        scopeStack.pop();
      } else if (line.startsWith('$var')) {
        // $var wire 8 ! wr_data [7:0] $end
        const parts = line.split(/\s+/);
        if (parts.length >= 5) {
          const type = parts[1];
          const width = Math.max(1, parseInt(parts[2], 10) || 1);
          const id = parts[3];
          const name = parts[4];
          const scope = scopeStack.join('.');
          const fullPath = scope ? `${scope}.${name}` : name;
          const sig = {
            id,
            name,
            scope,
            fullPath,
            type,
            width,
            changes: [], // Array<{ time: number, value: string }>
          };
          signals.push(sig);
          if (!byId.has(id)) byId.set(id, []);
          byId.get(id).push(sig);
        }
      } else if (line.startsWith('$enddefinitions')) {
        inDefs = false;
      }
      continue;
    }

    // Value change section
    if (line.startsWith('$')) continue; // skip $dumpvars, $end, $comment
    if (line.startsWith('#')) {
      const t = parseInt(line.slice(1), 10);
      if (!Number.isNaN(t)) {
        currentTime = t;
        if (timestampSet.size < MAX_VCD_TIMESTAMPS) timestampSet.add(t);
        else truncated = true;
      }
      continue;
    }

    if (truncated) continue;

    // Vector value change: b1010 ! or r1.23 !
    if (line[0] === 'b' || line[0] === 'B') {
      const spaceIdx = line.indexOf(' ');
      if (spaceIdx > 1) {
        const val = line.slice(1, spaceIdx).toLowerCase();
        const id = line.slice(spaceIdx + 1).trim();
        const targets = byId.get(id);
        if (targets) {
          for (const sig of targets) {
            sig.changes.push({ time: currentTime, value: val });
          }
        }
      }
      continue;
    }

    // Scalar value change: 0!, 1!, x!, z!
    const ch0 = line[0].toLowerCase();
    if (ch0 === '0' || ch0 === '1' || ch0 === 'x' || ch0 === 'z') {
      const id = line.slice(1).trim();
      const targets = byId.get(id);
      if (targets) {
        for (const sig of targets) {
          sig.changes.push({ time: currentTime, value: ch0 });
        }
      }
    }
  }

  const timestamps = [...timestampSet].sort((a, b) => a - b);
  const startTime = timestamps.length > 0 ? timestamps[0] : 0;
  const endTime = timestamps.length > 0 ? timestamps[timestamps.length - 1] : 0;
  const signalMap = Object.fromEntries(signals.map(s => [s.fullPath, s]));

  return {
    ok: signals.length > 0,
    error: signals.length > 0 ? null : 'No $var signal definitions found in VCD',
    timescale,
    signals,
    signalMap,
    startTime,
    endTime,
    timestamps,
    truncated,
  };
}

/**
 * Get the signal value at a given timestamp using binary search over transitions.
 */
export function getSignalValueAt(signal, time) {
  const changes = signal?.changes || [];
  if (changes.length === 0) return 'x';
  let lo = 0;
  let hi = changes.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (changes[mid].time <= time) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans >= 0 ? changes[ans].value : 'x';
}

/**
 * Format a binary VCD value string into Binary, Decimal, or Hex with explicit X/Z handling.
 */
export function formatSignalValue(rawVal, width = 1, radix = 'hex') {
  const str = String(rawVal ?? 'x').toLowerCase();
  const hasX = str.includes('x');
  const hasZ = str.includes('z');
  if (width === 1) {
    return str === 'x' ? 'X' : (str === 'z' ? 'Z' : str);
  }
  const padded = str.padStart(width, str[0] === 'x' || str[0] === 'z' ? str[0] : '0');
  if (radix === 'bin') return `${width}'b${padded.toUpperCase()}`;
  if (hasX) return hasZ ? 'X/Z' : 'X';
  if (hasZ) return 'Z';
  const num = parseInt(padded, 2);
  if (Number.isNaN(num)) return padded.toUpperCase();
  if (radix === 'dec') return String(num);
  const hexDigits = Math.ceil(width / 4);
  return `0x${num.toString(16).toUpperCase().padStart(hexDigits, '0')}`;
}

/**
 * Find the next or previous rising clock edge (0 -> 1) relative to cursorTime.
 */
export function findAdjacentClockEdge(clockSignal, cursorTime, direction = 'next') {
  if (!clockSignal?.changes?.length) return null;
  const edges = [];
  for (let i = 0; i < clockSignal.changes.length; i++) {
    const cur = clockSignal.changes[i];
    const prev = i > 0 ? clockSignal.changes[i - 1].value : '0';
    if (cur.value === '1' && prev !== '1') edges.push(cur.time);
  }
  if (edges.length === 0) return null;
  if (direction === 'next') {
    return edges.find(t => t > cursorTime) ?? edges[edges.length - 1];
  }
  const prevEdges = edges.filter(t => t < cursorTime);
  return prevEdges.length > 0 ? prevEdges[prevEdges.length - 1] : edges[0];
}

/**
 * Extract failure timestamps from simulation console logs (e.g. "at time 120ns" or "@120").
 */
export function extractFailureTimestamps(logs) {
  const text = String(logs || '');
  const found = [];
  for (const line of text.split(/\r?\n/)) {
    if (!/(ERROR:|FAIL:|FATAL:|Assertion failed)/i.test(line)) continue;
    const m = line.match(/(?:time\s*=?\s*|@\s*)(\d+)/i);
    if (m) found.push({ time: Number(m[1]), line: line.trim() });
  }
  return found;
}
