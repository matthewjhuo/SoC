// Automated Real-Product Store Screenshot Capture Pipeline (App Store + Google Play + Desktop).
// Captures real running pages via headless Chromium/Chrome/Edge CDP and writes SHA-256 manifest.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { launchHeadlessBrowser, startViteServer } from '../sv-uvm-app/tests_e2e/cdp-driver.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = path.join(rootDir, 'sv-uvm-app');
const outDir = path.join(rootDir, 'store-screenshots');
const tmpDir = path.join(rootDir, '.tmp');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(tmpDir, { recursive: true });

const PROFILES = [
    { name: 'ios-iphone67', width: 430, height: 932, scale: 3, mobile: true, label: 'App Store iPhone 6.7" (1290x2796)' },
    { name: 'android-phone', width: 412, height: 915, scale: 2, mobile: true, label: 'Google Play Phone (824x1830)' },
    { name: 'desktop-web', width: 1440, height: 900, scale: 1, mobile: false, label: 'Web / PWA Desktop (1440x900)' },
];

const SHOTS = [
    { slug: '01-home', route: '/', waitSelector: '.hero-title' },
    { slug: '02-sv-chapter', route: '/sv/sv-ch1', waitSelector: '.chapter-content' },
    { slug: '03-dv-studio', route: '/dv-studio', waitSelector: 'h1' },
    { slug: '04-agentic-dv-lab', route: '/agentic-dv-lab', waitSelector: 'h1' },
    { slug: '05-waveform-lab', route: '/waveform-lab', waitSelector: 'svg' },
    { slug: '06-pro-upgrade', route: '/pro', waitSelector: 'article.card' },
];

const server = await startViteServer(appDir);
let browser;
try {
    browser = await launchHeadlessBrowser(tmpDir);
    const { page } = browser;
    const manifestEntries = [];

    for (const profile of PROFILES) {
        await page.setViewport(profile.width, profile.height, profile.scale, profile.mobile);
        for (const shot of SHOTS) {
            await page.goto(`${server.baseUrl}${shot.route}`);
            await page.waitFor(`Boolean(document.querySelector('${shot.waitSelector}'))`, 15000);
            await page.sleep(400);
            const relFile = path.join(profile.name, `${shot.slug}.png`);
            const absFile = path.join(outDir, relFile);
            const bytes = await page.screenshotPng(absFile);
            const sha256 = createHash('sha256').update(bytes).digest('hex');
            manifestEntries.push({
                profile: profile.name,
                label: profile.label,
                route: shot.route,
                file: relFile.replace(/\\/g, '/'),
                bytes: bytes.length,
                sha256,
            });
            console.log(`Captured ${relFile} (${(bytes.length / 1024).toFixed(1)} KB)`);
        }
    }

    const manifest = {
        generatedAt: new Date().toISOString(),
        browser: browser.browserVersion,
        realProductCapture: true,
        screenshots: manifestEntries,
    };
    fs.writeFileSync(path.join(outDir, 'SCREENSHOTS_MANIFEST.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    console.log(`\nSaved ${manifestEntries.length} real product store screenshots to store-screenshots/SCREENSHOTS_MANIFEST.json`);
} finally {
    if (browser) await browser.close();
    await server.stop();
}
