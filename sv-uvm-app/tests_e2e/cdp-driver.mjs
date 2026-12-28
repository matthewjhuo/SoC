// Zero-dependency Chrome DevTools Protocol (CDP) browser & local server driver
// for deterministic Tier 2 E2E testing and real store screenshot capture.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';

export function findBrowserExecutable() {
    if (process.env.SOC_E2E_BROWSER && fs.existsSync(process.env.SOC_E2E_BROWSER)) {
        return process.env.SOC_E2E_BROWSER;
    }
    const candidates = process.platform === 'win32'
        ? [
            'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
            'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
            'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
        : process.platform === 'darwin'
            ? [
                '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                '/Applications/Chromium.app/Contents/MacOS/Chromium',
                '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
            ]
            : [
                '/usr/bin/google-chrome',
                '/usr/bin/google-chrome-stable',
                '/usr/bin/chromium',
                '/usr/bin/chromium-browser',
            ];

    for (const exe of candidates) {
        if (fs.existsSync(exe)) return exe;
    }
    return null;
}

export function findFreePort() {
    return new Promise((resolve, reject) => {
        const srv = net.createServer();
        srv.unref();
        srv.on('error', reject);
        srv.listen(0, '127.0.0.1', () => {
            const { port } = srv.address();
            srv.close(() => resolve(port));
        });
    });
}

function httpGetJsonOrText(url) {
    return new Promise((resolve, reject) => {
        const req = http.get(url, { agent: false }, res => {
            let body = '';
            res.setEncoding('utf8');
            res.on('data', chunk => { body += chunk; });
            res.on('end', () => {
                resolve({
                    ok: res.statusCode >= 200 && res.statusCode < 300,
                    status: res.statusCode,
                    text: async () => body,
                    json: async () => JSON.parse(body),
                });
            });
        });
        req.on('error', reject);
        req.setTimeout(3000, () => req.destroy(new Error('HTTP request timeout')));
    });
}

async function waitForHttp(url, timeoutMs = 20000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try {
            const res = await httpGetJsonOrText(url);
            if (res.ok) return res;
        } catch {
            // Keep polling until deadline.
        }
        await new Promise(r => setTimeout(r, 200));
    }
    throw new Error(`Timed out waiting for ${url}`);
}

export async function startViteServer(appDir) {
    const port = await findFreePort();
    const viteBin = path.join(appDir, 'node_modules', 'vite', 'bin', 'vite.js');
    const proc = spawn(process.execPath, [viteBin, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
        cwd: appDir,
        stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stderr = '';
    proc.stderr.on('data', chunk => { stderr += chunk.toString(); });

    const baseUrl = `http://127.0.0.1:${port}`;
    try {
        await waitForHttp(`${baseUrl}/`, 20000);
    } catch (err) {
        proc.kill();
        throw new Error(`Vite failed to start on ${baseUrl}: ${err.message}\n${stderr}`);
    }

    return {
        baseUrl,
        stop: () => new Promise(resolve => {
            if (proc.killed) return resolve();
            proc.once('exit', () => resolve());
            proc.kill();
            setTimeout(resolve, 1500);
        }),
    };
}

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
};

export async function startDistServer(distDir) {
    const port = await findFreePort();
    const server = http.createServer((req, res) => {
        const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
        let filePath = path.join(distDir, reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, ''));
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            filePath = path.join(distDir, 'index.html');
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    });
    await new Promise((resolve, reject) => {
        server.on('error', reject);
        server.listen(port, '127.0.0.1', resolve);
    });
    return {
        baseUrl: `http://127.0.0.1:${port}`,
        stop: () => new Promise(resolve => server.close(() => resolve())),
    };
}

function openRawWebSocket(wsUrl) {
    const parsed = new URL(wsUrl);
    const key = crypto.randomBytes(16).toString('base64');
    return new Promise((resolve, reject) => {
        const socket = net.createConnection({ host: parsed.hostname, port: Number(parsed.port || 80) });
        let handshakeDone = false;
        let buffer = Buffer.alloc(0);
        const listeners = { message: [], error: [], close: [] };

        const emit = (ev, data) => { for (const fn of listeners[ev]) fn(data); };

        const sendFrame = (opcode, payloadBuf) => {
            const len = payloadBuf.length;
            const mask = crypto.randomBytes(4);
            let header;
            if (len < 126) {
                header = Buffer.alloc(2);
                header[0] = 0x80 | opcode;
                header[1] = 0x80 | len;
            } else if (len < 65536) {
                header = Buffer.alloc(4);
                header[0] = 0x80 | opcode;
                header[1] = 0x80 | 126;
                header.writeUInt16BE(len, 2);
            } else {
                header = Buffer.alloc(10);
                header[0] = 0x80 | opcode;
                header[1] = 0x80 | 127;
                header.writeBigUInt64BE(BigInt(len), 2);
            }
            const masked = Buffer.alloc(len);
            for (let i = 0; i < len; i++) masked[i] = payloadBuf[i] ^ mask[i & 3];
            socket.write(Buffer.concat([header, mask, masked]));
        };

        const parseFrames = () => {
            while (buffer.length >= 2) {
                const opcode = buffer[0] & 0x0f;
                const masked = (buffer[1] & 0x80) !== 0;
                let payloadLen = buffer[1] & 0x7f;
                let offset = 2;
                if (payloadLen === 126) {
                    if (buffer.length < 4) return;
                    payloadLen = buffer.readUInt16BE(2);
                    offset = 4;
                } else if (payloadLen === 127) {
                    if (buffer.length < 10) return;
                    payloadLen = Number(buffer.readBigUInt64BE(2));
                    offset = 10;
                }
                const maskLen = masked ? 4 : 0;
                if (buffer.length < offset + maskLen + payloadLen) return;
                const payload = Buffer.from(buffer.subarray(offset + maskLen, offset + maskLen + payloadLen));
                if (masked) {
                    const maskKey = buffer.subarray(offset, offset + 4);
                    for (let i = 0; i < payload.length; i++) payload[i] ^= maskKey[i & 3];
                }
                buffer = buffer.subarray(offset + maskLen + payloadLen);
                if (opcode === 0x1) emit('message', payload.toString('utf8'));
                else if (opcode === 0x9) sendFrame(0xA, payload); // Pong
                else if (opcode === 0x8) {
                    socket.end();
                    return;
                }
            }
        };

        socket.on('connect', () => {
            const req = [
                `GET ${parsed.pathname}${parsed.search} HTTP/1.1`,
                `Host: ${parsed.host}`,
                'Upgrade: websocket',
                'Connection: Upgrade',
                `Sec-WebSocket-Key: ${key}`,
                'Sec-WebSocket-Version: 13',
                '\r\n',
            ].join('\r\n');
            socket.write(req);
        });

        socket.on('data', chunk => {
            buffer = Buffer.concat([buffer, chunk]);
            if (!handshakeDone) {
                const idx = buffer.indexOf('\r\n\r\n');
                if (idx === -1) return;
                const head = buffer.subarray(0, idx).toString('utf8');
                buffer = buffer.subarray(idx + 4);
                if (!head.startsWith('HTTP/1.1 101')) {
                    socket.destroy();
                    return reject(new Error(`WebSocket upgrade failed: ${head.split('\r\n')[0]}`));
                }
                handshakeDone = true;
                resolve({
                    onMessage: fn => listeners.message.push(fn),
                    send: text => sendFrame(0x1, Buffer.from(text, 'utf8')),
                    close: () => { try { socket.destroy(); } catch { /* ignore */ } },
                });
            }
            parseFrames();
        });

        socket.on('error', err => {
            if (!handshakeDone) reject(err);
            else emit('error', err);
        });
        socket.on('close', () => emit('close'));
    });
}

export class CdpPage {
    constructor(wsUrl) {
        this.wsUrl = wsUrl;
        this.ws = null;
        this.nextId = 1;
        this.pending = new Map();
        this.consoleErrors = [];
        this.pageErrors = [];
    }

    async connect() {
        const ws = await openRawWebSocket(this.wsUrl);
        this.ws = ws;
        ws.onMessage(raw => {
            const msg = JSON.parse(raw);
            if (msg.id && this.pending.has(msg.id)) {
                const { resolve: res, reject: rej } = this.pending.get(msg.id);
                this.pending.delete(msg.id);
                if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
                else res(msg.result);
                return;
            }
            if (msg.method === 'Runtime.exceptionThrown') {
                const details = msg.params?.exceptionDetails;
                this.pageErrors.push(details?.exception?.description || details?.text || 'Uncaught exception');
            }
            if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
                const text = (msg.params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
                this.consoleErrors.push(text);
            }
        });

        await this.send('Page.enable');
        await this.send('Runtime.enable');
        await this.send('Network.enable');
    }

    send(method, params = {}) {
        const id = this.nextId++;
        return new Promise((resolve, reject) => {
            this.pending.set(id, { resolve, reject });
            this.ws.send(JSON.stringify({ id, method, params }));
        });
    }

    async setViewport(width, height, deviceScaleFactor = 1, mobile = false) {
        await this.send('Emulation.setDeviceMetricsOverride', {
            width,
            height,
            deviceScaleFactor,
            mobile,
        });
    }

    async goto(url) {
        await this.send('Page.navigate', { url });
        await this.waitFor(() => document.readyState === 'complete', 15000);
        await this.sleep(350);
    }

    async evaluate(fnOrExpr) {
        const expression = typeof fnOrExpr === 'function' ? `(${fnOrExpr.toString()})()` : fnOrExpr;
        const result = await this.send('Runtime.evaluate', {
            expression,
            awaitPromise: true,
            returnByValue: true,
        });
        if (result?.exceptionDetails) {
            throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'Evaluation failed');
        }
        return result?.result?.value;
    }

    async waitFor(predicateFn, timeoutMs = 15000, intervalMs = 150) {
        const deadline = Date.now() + timeoutMs;
        while (Date.now() < deadline) {
            try {
                const ok = await this.evaluate(predicateFn);
                if (ok) return true;
            } catch {
                // Retry until timeout.
            }
            await this.sleep(intervalMs);
        }
        throw new Error(`waitFor timed out after ${timeoutMs}ms`);
    }

    async setOffline(offline = true) {
        await this.send('Network.emulateNetworkConditions', {
            offline,
            latency: 0,
            downloadThroughput: offline ? 0 : -1,
            uploadThroughput: offline ? 0 : -1,
        });
    }

    async screenshotPng(filePath) {
        const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
        const buf = Buffer.from(data, 'base64');
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, buf);
        return buf;
    }

    sleep(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    close() {
        try { this.ws?.close(); } catch { /* ignore */ }
    }
}

export async function launchHeadlessBrowser(tmpRoot) {
    const exe = findBrowserExecutable();
    if (!exe) {
        throw new Error('No Chromium/Chrome/Edge executable found. Set SOC_E2E_BROWSER to a valid browser path.');
    }
    const debugPort = await findFreePort();
    const userDataDir = path.join(tmpRoot, `cdp-profile-${debugPort}`);
    fs.mkdirSync(userDataDir, { recursive: true });

    const proc = spawn(exe, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--disable-extensions',
        '--no-first-run',
        `--remote-debugging-port=${debugPort}`,
        `--user-data-dir=${userDataDir}`,
        'about:blank',
    ], { stdio: 'ignore' });

    const versionRes = await waitForHttp(`http://127.0.0.1:${debugPort}/json/version`, 15000);
    const versionInfo = await versionRes.json();

    const targetsRes = await waitForHttp(`http://127.0.0.1:${debugPort}/json/list`, 10000);
    const targets = await targetsRes.json();
    const pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
    if (!pageTarget) {
        proc.kill();
        throw new Error('Could not find an active CDP page target.');
    }

    const page = new CdpPage(pageTarget.webSocketDebuggerUrl);
    await page.connect();

    return {
        browserVersion: versionInfo.Browser || path.basename(exe),
        page,
        close: async () => {
            try { await page.send('Browser.close'); } catch { /* ignore */ }
            page.close();
            await new Promise(resolve => {
                if (proc.killed || proc.exitCode !== null) return resolve();
                proc.once('exit', () => resolve());
                proc.kill();
                setTimeout(resolve, 1500);
            });
            try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch { /* ignore */ }
        },
    };
}
