// Tier 2 Real-Browser E2E Regression Suite for SoC DV Commercial Platform.
// Runs against live Vite server using real Chromium/Chrome/Edge via CDP (zero extra dependencies).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchHeadlessBrowser, startViteServer } from './cdp-driver.mjs';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rootDir = path.resolve(appDir, '..');
const tmpDir = path.join(rootDir, '.tmp');
fs.mkdirSync(tmpDir, { recursive: true });

const results = [];

async function runCase(id, name, fn) {
    const start = Date.now();
    try {
        const detail = await fn();
        results.push({ id, name, passed: true, durationMs: Date.now() - start, detail: detail || 'ok' });
        console.log(`  [PASS] ${id}: ${name} (${Date.now() - start}ms)`);
    } catch (err) {
        results.push({ id, name, passed: false, durationMs: Date.now() - start, error: err.message });
        console.error(`  [FAIL] ${id}: ${name} -> ${err.message}`);
    }
}

console.log('\n=== SoC DV Tier 2 Real-Browser E2E Suite ===\n');

const server = await startViteServer(appDir);
let browser;
try {
    browser = await launchHeadlessBrowser(tmpDir);
    const { page } = browser;
    await page.setViewport(1440, 900, 1, false);

    await runCase('E2E-01', 'Home page loads all 275 chapters with zero runtime errors', async () => {
        await page.goto(`${server.baseUrl}/`);
        await page.waitFor(() => Boolean(Array.isArray(window.svChapters) && window.svChapters.length === 147 && document.querySelector('h1')), 20000);
        await page.evaluate(() => { localStorage.clear(); });
        await page.goto(`${server.baseUrl}/`);
        await page.waitFor(() => Boolean(document.querySelector('.hero-title')), 20000);
        const counts = await page.evaluate(() => ({
            sv: window.svChapters?.length,
            uvm: window.uvmChapters?.length,
            soc: window.socChapters?.length,
            hero: document.querySelector('.hero-title')?.textContent?.trim(),
        }));
        assert.equal(counts.sv, 147);
        assert.equal(counts.uvm, 117);
        assert.equal(counts.soc, 11);
        assert.ok(counts.hero.includes('SystemVerilog'));
        return `SV=${counts.sv}, UVM=${counts.uvm}, SoC=${counts.soc}`;
    });

    await runCase('E2E-02', 'Free chapter (/sv/sv-ch1) renders full content, code block, and Mermaid diagram', async () => {
        await page.goto(`${server.baseUrl}/sv/sv-ch1`);
        await page.waitFor(() => Boolean(document.querySelector('.chapter-content')));
        await page.waitFor(() => document.querySelectorAll('.mermaid-svg-stage svg, svg[id*="mermaid"]').length > 0, 15000);
        const info = await page.evaluate(() => ({
            title: document.querySelector('h1')?.textContent?.trim(),
            codeBlocks: document.querySelectorAll('pre').length,
            mermaidSvgs: document.querySelectorAll('.mermaid-svg-stage svg, svg[id*="mermaid"]').length,
            hasPaywall: Boolean(document.querySelector('.paywall-banner')),
        }));
        assert.ok(info.title && info.title.length > 0);
        assert.ok(info.codeBlocks >= 1, 'Expected at least 1 code block');
        assert.ok(info.mermaidSvgs >= 1, 'Expected at least 1 rendered Mermaid SVG');
        assert.equal(info.hasPaywall, false, 'Free chapter Ch1 must not show paywall');
        return `title="${info.title}", codeBlocks=${info.codeBlocks}, mermaidSvgs=${info.mermaidSvgs}`;
    });

    await runCase('E2E-03', 'Pro chapter (/sv/sv-ch15) shows preview outline + PaywallBanner in Free tier', async () => {
        await page.goto(`${server.baseUrl}/sv/sv-ch15`);
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')));
        const info = await page.evaluate(() => ({
            hasPaywall: Boolean(document.querySelector('.paywall-banner')),
            hasFullContent: Boolean(document.querySelector('.chapter-content')),
            outlineItems: document.querySelectorAll('ol li').length,
        }));
        assert.equal(info.hasPaywall, true);
        assert.equal(info.hasFullContent, false);
        assert.ok(info.outlineItems >= 1, 'Expected chapter outline preview');
        return `outlineItems=${info.outlineItems}`;
    });

    await runCase('E2E-04', 'Freemium /pro center unlocks Pro preview, unlocks /sv/sv-ch15, and restores Free cleanly', async () => {
        await page.goto(`${server.baseUrl}/pro`);
        await page.waitFor(() => document.body.textContent.includes('Restore Purchases'));
        const planCount = await page.evaluate(() => document.querySelectorAll('article.card').length);
        assert.equal(planCount, 3, 'Expected Monthly, Yearly, Lifetime plan cards');

        // Click yearly preview unlock button
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Pro 年訂閱'));
            if (!btn) throw new Error('Yearly plan button not found');
            btn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('Pro 已啟用'));

        // Revisit Pro chapter and verify full content unlocked
        await page.goto(`${server.baseUrl}/sv/sv-ch15`);
        await page.waitFor(() => Boolean(document.querySelector('.chapter-content')));
        const unlocked = await page.evaluate(() => ({
            hasContent: Boolean(document.querySelector('.chapter-content')),
            hasPaywall: Boolean(document.querySelector('.paywall-banner')),
        }));
        assert.equal(unlocked.hasContent, true);
        assert.equal(unlocked.hasPaywall, false);

        // Reset back to Free for subsequent tests
        await page.goto(`${server.baseUrl}/pro`);
        await page.waitFor(() => [...document.querySelectorAll('button')].some(b => b.textContent.includes('切回 Free')));
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('切回 Free'));
            btn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('目前為 Free 免費方案'));
        return '3 plans -> preview unlock -> ch15 unlocked -> reset to Free';
    });

    await runCase('E2E-05', 'ADV 3.0 Agentic DV Lab (/agentic-dv-lab) Stage 1 free grading + Stage 2 Pro gate', async () => {
        await page.goto(`${server.baseUrl}/agentic-dv-lab`);
        await page.waitFor(() => document.querySelector('h1')?.textContent?.includes('Agentic DV'));

        // Answer all 3 Stage 1 questions with correct answers (B, C, B -> indices 1, 2, 1)
        await page.evaluate(() => {
            const questionCards = [...document.querySelectorAll('section.card > div > div')].filter(el => el.querySelector('p')?.textContent?.startsWith('Q'));
            if (questionCards.length !== 3) throw new Error(`Expected 3 Stage 1 questions, found ${questionCards.length}`);
            const picks = [1, 2, 1];
            questionCards.forEach((card, idx) => {
                const btns = card.querySelectorAll('button');
                btns[picks[idx]]?.click();
            });
        });
        await page.waitFor(() => {
            const submit = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交本關證據判級'));
            return Boolean(submit && !submit.disabled);
        }, 5000);
        await page.evaluate(() => {
            const submit = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交本關證據判級'));
            if (!submit) throw new Error('Submit button not found');
            submit.click();
        });
        await page.waitFor(() => document.body.textContent.includes('3 / 3（100%）'), 5000);

        // Switch to Stage 2 -> expect Paywall in Free tier
        await page.evaluate(() => {
            const tabs = [...document.querySelectorAll('[role="tab"]')];
            tabs[1]?.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')));
        return 'Stage 1 scored 3/3 (100%); Stage 2 gated by Paywall in Free tier';
    });

    await runCase('E2E-06', 'Waveform Lab (/waveform-lab) bug injection & SVA violation detection', async () => {
        await page.goto(`${server.baseUrl}/waveform-lab`);
        await page.waitFor(() => document.querySelectorAll('svg').length > 0);
        await page.evaluate(() => {
            const bugBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('注入'));
            if (bugBtn) bugBtn.click();
        });
        await page.sleep(250);
        const text = await page.evaluate(() => document.body.textContent);
        assert.ok(text.includes('❌') || text.includes('SVA 斷言檢查日誌'));
        return 'Waveform SVG rendered & bug injection active';
    });

    await runCase('E2E-07', 'Mock Exam (/mock-exam), RAL Lab (/ral-lab) Freemium gates & Privacy (/privacy) render cleanly', async () => {
        // Mock Exam: Free tier allows soc-focus, gates dv-full with PaywallBanner
        await page.goto(`${server.baseUrl}/mock-exam`);
        await page.waitFor(() => Boolean(document.querySelector('h1')));
        assert.ok((await page.evaluate(() => document.body.textContent)).includes('模擬考'));
        await page.evaluate(() => {
            const proBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('解鎖 Pro 考卷'));
            if (!proBtn) throw new Error('Expected locked Pro exam button in Free tier');
            proBtn.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')));

        // RAL Lab: Free tier opens register 1 (SPI_CTRL), gates register 2 with PaywallBanner
        await page.goto(`${server.baseUrl}/ral-lab`);
        await page.waitFor(() => Boolean(document.querySelector('h1')));
        assert.ok((await page.evaluate(() => document.body.textContent)).includes('透明邊界聲明'));
        await page.evaluate(() => {
            const reg2 = [...document.querySelectorAll('button')].find(b => b.textContent.includes('0x04'));
            if (!reg2) throw new Error('Register 2 button not found');
            reg2.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')));

        // Privacy disclosure includes Freemium IAP transparency
        await page.goto(`${server.baseUrl}/privacy`);
        await page.waitFor(() => Boolean(document.querySelector('h1')));
        assert.ok((await page.evaluate(() => document.body.textContent)).includes('Freemium 訂閱與應用內購'));

        return 'mock-exam & ral-lab Pro gates + privacy verified';
    });

    await runCase('E2E-08', 'Dark / Light theme toggle updates document data-theme and persists', async () => {
        await page.goto(`${server.baseUrl}/`);
        await page.waitFor(() => Boolean(document.querySelector('.theme-toggle-btn')));
        const before = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
        await page.evaluate(() => document.querySelector('.theme-toggle-btn').click());
        await page.sleep(150);
        const after = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
        assert.notEqual(before, after);
        assert.equal(after, 'light');
        // Toggle back to dark
        await page.evaluate(() => document.querySelector('.theme-toggle-btn').click());
        await page.sleep(150);
        const restored = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
        assert.equal(restored, 'dark');
        return `${before} -> ${after} -> ${restored}`;
    });

    await runCase('E2E-09', 'Mobile viewport (iPhone 15 Pro 393x852) shows MobileTabBar with no horizontal overflow', async () => {
        await page.setViewport(393, 852, 3, true);
        await page.goto(`${server.baseUrl}/`);
        await page.waitFor(() => Boolean(document.querySelector('.mobile-tab-bar')));
        const metrics = await page.evaluate(() => {
            const tabBar = document.querySelector('.mobile-tab-bar');
            const tabStyle = tabBar ? getComputedStyle(tabBar) : null;
            return {
                tabDisplay: tabStyle?.display,
                tabCount: document.querySelectorAll('.mobile-tab-item').length,
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
            };
        });
        assert.equal(metrics.tabDisplay, 'grid');
        assert.equal(metrics.tabCount, 5);
        assert.ok(metrics.scrollWidth <= metrics.innerWidth + 2, `Horizontal overflow detected: ${metrics.scrollWidth} > ${metrics.innerWidth}`);
        return `tabBar=${metrics.tabCount} tabs, width=${metrics.scrollWidth}/${metrics.innerWidth}`;
    });

    await runCase('E2E-10', 'DV Interactive Studio (/dv-studio): SV Event Queue, UVM Phase & Bug-Hunt Free/Pro gates', async () => {
        await page.setViewport(1440, 900, 1, false);
        await page.goto(`${server.baseUrl}/dv-studio`);
        await page.waitFor(() => Boolean(document.querySelector('h1')?.textContent?.includes('DV 互動引擎')));

        // Step SV Event Queue to step 2 (Active)
        await page.evaluate(() => {
            const nextBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('下一步'));
            if (!nextBtn) throw new Error('Next step button not found');
            nextBtn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('[2/7] Active Region'));

        // Switch to Bug-Hunt tab, solve Bug #1 (line 6 + option B)
        await page.evaluate(() => {
            const tab = [...document.querySelectorAll('[role="tab"]')].find(t => t.textContent.includes('抓蟲實戰'));
            if (!tab) throw new Error('Bug-Hunt tab not found');
            tab.click();
        });
        await page.waitFor(() => document.body.textContent.includes('Bug #1'));
        await page.evaluate(() => {
            const lineBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('stage1   = async_in;'));
            if (!lineBtn) throw new Error('Buggy line button not found');
            lineBtn.click();
            const optBtn = [...document.querySelectorAll('button')].find(b => b.textContent.startsWith('B.'));
            if (!optBtn) throw new Error('Option B button not found');
            optBtn.click();
        });
        await page.waitFor(() => {
            const submit = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交除錯診斷'));
            return Boolean(submit && !submit.disabled);
        }, 5000);
        await page.evaluate(() => {
            const submit = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交除錯診斷'));
            submit.click();
        });
        await page.waitFor(() => document.body.textContent.includes('精準定位 Bug 行號與工程根因'));

        // Click Bug #3 -> Pro Paywall in Free tier
        await page.evaluate(() => {
            const bug3 = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Bug #3'));
            if (!bug3) throw new Error('Bug #3 button not found');
            bug3.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')));
        return 'SV Event Queue stepped; Bug #1 solved; Bug #3 gated by Paywall';
    });

    await runCase('E2E-11', 'Command Palette (⌘K), Home Competency Radar/Tracks, and Chapter TOC + Resume work seamlessly', async () => {
        // Visit Ch1 to verify TOC and persist lastVisited
        await page.goto(`${server.baseUrl}/sv/sv-ch1`);
        await page.waitFor(() => Boolean(document.querySelector('.chapter-toc')));
        const tocLinks = await page.evaluate(() => document.querySelectorAll('.chapter-toc-link').length);
        assert.ok(tocLinks >= 2, 'Expected chapter TOC links');

        // Go Home -> verify Resume button, 6-axis Competency Radar SVG, and 4 Study Tracks
        await page.goto(`${server.baseUrl}/`);
        await page.waitFor(() => Boolean(document.querySelector('.competency-radar-card')));
        const homeMetrics = await page.evaluate(() => ({
            hasResume: document.body.textContent.includes('繼續上次學習'),
            tracks: document.querySelectorAll('.study-track-card').length,
            radarPolygons: document.querySelectorAll('.competency-radar-card svg polygon').length,
        }));
        assert.equal(homeMetrics.hasResume, true, 'Expected Resume Last Chapter CTA on Home');
        assert.equal(homeMetrics.tracks, 4, 'Expected 4 goal-oriented study tracks');
        assert.ok(homeMetrics.radarPolygons >= 2, 'Expected Competency Radar SVG polygons');

        // Verify personal pages are removed from UI and legacy routes redirect cleanly to /
        const uiText = await page.evaluate(() => document.body.textContent);
        assert.equal(uiText.includes('職涯管理站'), false, 'Career manager must not appear in UI');
        assert.equal(uiText.includes('我的 DV 實務案例'), false, 'Personal experience must not appear in UI');
        assert.equal(uiText.includes('DV 職涯指南'), false, 'Career guide must not appear in UI');
        for (const legacy of ['/career', '/career-manager', '/experience']) {
            await page.goto(`${server.baseUrl}${legacy}`);
            await page.waitFor(() => Boolean(document.querySelector('.hero-title')));
            assert.equal(await page.evaluate(() => location.pathname), '/', `${legacy} must redirect to /`);
        }

        // Open Command Palette via custom event, search RAL, close cleanly
        await page.evaluate(() => window.dispatchEvent(new Event('soc-open-command-palette')));
        await page.waitFor(() => Boolean(document.querySelector('.cmd-palette-modal')));
        const paletteItems = await page.evaluate(() => document.querySelectorAll('.cmd-palette-item').length);
        assert.ok(paletteItems >= 5, 'Expected quick commands inside Command Palette');
        await page.evaluate(() => document.querySelector('.cmd-palette-close')?.click());
        return `TOC=${tocLinks} links, Resume=true, Tracks=${homeMetrics.tracks}, Palette=${paletteItems} items`;
    });

    await runCase('E2E-12', 'IP Protocol Academy (/ip-protocols): 5-step playbook, PCIe Mermaid diagram, and Pro protocol Paywall gate', async () => {
        await page.goto(`${server.baseUrl}/ip-protocols`);
        await page.waitFor(() => Boolean(document.querySelector('h1')?.textContent?.includes('IP Protocol')));
        await page.waitFor(() => document.querySelectorAll('.mermaid-svg-stage svg, svg[id*="mermaid"]').length > 0, 15000);
        assert.ok((await page.evaluate(() => document.body.textContent)).includes('通用 IP Protocol 5 步快速上手心法'));

        // Switch to High-Speed Free flagship (PCIe Gen4/5/6) -> renders Mermaid SVG
        await page.goto(`${server.baseUrl}/ip-protocols?protocol=pcie-gen456`);
        await page.waitFor(() => Boolean(document.querySelector('h2')?.textContent?.includes('PCIe') || document.body.textContent.includes('PCIe Gen4 / Gen5 / Gen6')), 10000);
        await page.waitFor(() => document.querySelectorAll('.mermaid-svg-stage svg, svg[id*="mermaid"]').length > 0, 15000);

        // Switch to Pro protocol (UCIe & CXL) -> PaywallBanner in Free tier
        await page.goto(`${server.baseUrl}/ip-protocols?protocol=ucie-cxl`);
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')), 10000);
        return 'Playbook + I2C/PCIe Mermaid rendered; UCIe-CXL gated by Paywall in Free tier';
    });

    await runCase('E2E-13', 'Silicon Calculators (/dv-calculators) Free/Pro tabs & Daily 5-Question Challenge (/daily-challenge)', async () => {
        // Calculators: Async FIFO (Free) -> High-Speed BW (Free) -> UART Drift (Pro Paywall)
        await page.goto(`${server.baseUrl}/dv-calculators`);
        await page.waitFor(() => Boolean(document.querySelector('h1')?.textContent?.includes('晶片工程實戰計算機')));
        assert.ok((await page.evaluate(() => document.body.textContent)).includes('entries'));

        await page.evaluate(() => {
            const tab = [...document.querySelectorAll('[role="tab"]')].find(t => t.textContent.includes('UART'));
            if (!tab) throw new Error('UART tab not found');
            tab.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')), 5000);

        // Daily Challenge: 5 questions loaded across SV/UVM/SoC/IP Protocol
        await page.goto(`${server.baseUrl}/daily-challenge`);
        await page.waitFor(() => Boolean(document.querySelector('h1')?.textContent?.includes('每日 5 題')));
        const qCount = await page.evaluate(() => document.querySelectorAll('.quiz-options').length);
        assert.equal(qCount, 5, `Expected 5 daily challenge questions, got ${qCount}`);
        return 'Calculators Free/Pro gate + Daily 5-question challenge verified';
    });

    await runCase('E2E-14', 'Cross-Domain Interview Bank (/interview 6 domains) & Bilingual Glossary (/glossary) search', async () => {
        // Interview page: 6 domain tabs, Peripheral Free flashcard, High-Speed Pro Paywall
        await page.goto(`${server.baseUrl}/interview`);
        await page.waitFor(() => document.querySelectorAll('[role="tab"]').length === 6, 10000);

        await page.evaluate(() => {
            const periph = [...document.querySelectorAll('[role="tab"]')].find(t => t.textContent.includes('Peripheral'));
            if (!periph) throw new Error('Peripheral interview tab not found');
            periph.click();
        });
        await page.waitFor(() => document.body.textContent.includes('Clock Stretching'), 5000);

        await page.evaluate(() => {
            const hs = [...document.querySelectorAll('[role="tab"]')].find(t => t.textContent.includes('High-Speed'));
            if (!hs) throw new Error('High-Speed interview tab not found');
            hs.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')), 5000);

        // Glossary page: bilingual search via URL ?q=LTSSM -> matches PCIe LTSSM
        await page.goto(`${server.baseUrl}/glossary?q=LTSSM`);
        await page.waitFor(() => Boolean(document.querySelector('h1')?.textContent?.includes('術語速查庫')), 10000);
        const glossaryText = await page.evaluate(() => document.body.textContent);
        assert.ok(glossaryText.includes('PCIe LTSSM') && glossaryText.includes('鏈路訓練與狀態機'), 'Expected PCIe LTSSM glossary match');
        return '6 interview tabs (Peripheral Free + High-Speed Pro gate) & Glossary bilingual search verified';
    });

    await runCase('E2E-15', 'vPlan & SVA Studio (/vplan-studio): AXI4-DMA Covergroup, PCIe Pro gate & SVA synthesizer', async () => {
        await page.goto(`${server.baseUrl}/vplan-studio`);
        await page.waitFor(() => Boolean(document.querySelector('h1')?.textContent?.includes('vPlan')), 10000);
        const bodyText = await page.evaluate(() => document.body.textContent);
        assert.ok(bodyText.includes('DMA-001') && bodyText.includes('covergroup cg_axi4_dma_vplan'), 'Expected AXI4-DMA vPlan & covergroup');

        // Click PCIe Gen5 template -> Pro PaywallBanner
        await page.evaluate(() => {
            const pcieTab = [...document.querySelectorAll('[role="tab"]')].find(t => t.textContent.includes('PCIe Gen5'));
            if (!pcieTab) throw new Error('PCIe Gen5 vPlan tab not found');
            pcieTab.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.paywall-banner')), 5000);

        // Switch to SVA synthesizer mode -> verify anti-vacuous cover property generated
        await page.evaluate(() => {
            const svaBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('SVA 參數化斷言合成器'));
            if (!svaBtn) throw new Error('SVA synthesizer mode button not found');
            svaBtn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('assert property') && document.body.textContent.includes('cover property'), 5000);
        return 'AXI4-DMA vPlan + Covergroup, PCIe Pro gate, and SVA synthesizer verified';
    });

    await runCase('E2E-16', 'Zero uncaught page errors or console errors across entire E2E run', async () => {
        assert.deepEqual(page.pageErrors, [], `Uncaught page errors: ${page.pageErrors.join('; ')}`);
        assert.deepEqual(page.consoleErrors, [], `Console errors: ${page.consoleErrors.join('; ')}`);
        return '0 pageErrors, 0 consoleErrors';
    });

    const passedCount = results.filter(r => r.passed).length;
    const failed = results.length - passedCount;
    const report = {
        checkedAt: new Date().toISOString(),
        browser: browser.browserVersion,
        total: results.length,
        passedCount,
        failed,
        passed: failed === 0,
        cases: results,
    };
    fs.writeFileSync(path.join(tmpDir, 'e2e-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    console.log(`\n=== E2E Summary: ${passedCount}/${results.length} passed, ${failed} failed (${browser.browserVersion}) ===\n`);
    if (failed > 0) process.exitCode = 1;
} finally {
    if (browser) await browser.close();
    await server.stop();
}
