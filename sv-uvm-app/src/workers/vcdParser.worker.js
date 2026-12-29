// M3.1-09: Web Worker for Off-Main-Thread VCD Parsing
import { parseVcd } from '../utils/vcdParser.js';

self.onmessage = event => {
  const { id, vcdText, options } = event.data || {};
  const t0 = performance.now();
  try {
    const parsed = parseVcd(vcdText, options);
    const parseMs = Math.round((performance.now() - t0) * 100) / 100;
    self.postMessage({ id, ok: true, parseMs, parsed });
  } catch (err) {
    self.postMessage({ id, ok: false, error: err?.message || String(err) });
  }
};
