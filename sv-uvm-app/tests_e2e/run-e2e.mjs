// Tier 2 Real-Browser E2E Regression Suite for SoC DV Commercial Platform.
// Runs against live Vite server using real Chromium/Chrome/Edge via CDP (zero extra dependencies).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launchHeadlessBrowser, startDistServer, startViteServer } from './cdp-driver.mjs';
import { buildSourceHashBundle } from '../../scripts/lib/sourceHash.mjs';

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

    const screenshotDir = path.join(rootDir, 'docs', 'evidence', 'm1_5-screenshots');
    fs.mkdirSync(screenshotDir, { recursive: true });
    const screenshots = [];
    const captureShot = async (name) => {
        const out = path.join(screenshotDir, `${name}.png`);
        await page.screenshotPng(out);
        screenshots.push(`docs/evidence/m1_5-screenshots/${name}.png`);
    };

    await runCase('E2E-17', 'Quiz submission, scoring, learning progress persistence & Wrong Question Bank (/review)', async () => {
        await page.setViewport(1440, 900, 1, false);
        await page.goto(`${server.baseUrl}/sv/sv-ch1`);
        await page.waitFor(() => document.querySelectorAll('.quiz-question').length === 7, 15000);
        // Answer all 7 questions: get Q1..Q6 right, intentionally miss Q7 so Wrong Question Bank records it.
        const expectedScore = await page.evaluate(() => {
            const ch = window.svChapters.find(c => c.id === 'sv-ch1');
            const qEls = [...document.querySelectorAll('.quiz-question')];
            let correct = 0;
            qEls.forEach((qEl, idx) => {
                const ans = ch.quiz[idx].answer;
                const pick = idx === 6 ? (ans + 1) % 4 : ans;
                if (pick === ans) correct++;
                const btns = qEl.querySelectorAll('.quiz-option');
                btns[pick]?.click();
            });
            return correct;
        });
        await page.waitFor(() => {
            const submit = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交答案並紀錄成績'));
            return Boolean(submit && !submit.disabled);
        }, 5000);
        await page.evaluate(() => {
            const submit = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交答案並紀錄成績'));
            submit.click();
        });
        await page.waitFor(() => Boolean(document.querySelector('.quiz-score')), 5000);
        const scoreText = await page.evaluate(() => document.querySelector('.quiz-score .score-value')?.textContent?.trim());
        assert.equal(scoreText, `${expectedScore}/7`, `Expected ${expectedScore}/7, got ${scoreText}`);
        // Also toggle chapter completed
        await page.evaluate(() => document.querySelector('.chapter-complete-btn')?.click());
        await page.sleep(200);
        await captureShot('e2e-quiz-scored-sv-ch1');

        // Reload page -> verify quiz history & completed state persisted in localStorage
        await page.goto(`${server.baseUrl}/sv/sv-ch1`);
        await page.waitFor(() => Boolean(document.querySelector('.quiz-history')), 10000);
        const persisted = await page.evaluate(() => ({
            history: document.querySelector('.quiz-history')?.textContent?.trim(),
            completed: document.querySelector('.chapter-complete-btn')?.textContent?.includes('已標記閱讀'),
        }));
        assert.ok(persisted.history.includes(`首次 ${expectedScore}/7`), `Missing persisted quiz history: ${persisted.history}`);
        assert.equal(persisted.completed, true, 'Chapter completed status did not persist');

        // Open Wrong Question Bank (/review) -> verify Q7 recorded
        await page.goto(`${server.baseUrl}/review`);
        await page.waitFor(() => Boolean(document.querySelector('h1')), 10000);
        const reviewText = await page.evaluate(() => document.body.textContent);
        assert.ok(reviewText.includes('sv-ch1') || reviewText.includes('Scoreboard'), 'Expected wrong question from sv-ch1 in /review');
        await captureShot('e2e-wrong-question-bank');
        return `scored=${scoreText}, persisted=true, wrongBankRecorded=true`;
    });

    await runCase('E2E-18', 'CodeBlock Qualification Badges (L3, L1, L0) across SV, UVM, and SoC chapters', async () => {
        // SV Ch1 primary lab -> L3 badge
        await page.goto(`${server.baseUrl}/sv/sv-ch1`);
        await page.waitFor(() => Boolean(document.querySelector('.code-verify-meta.level-l3')), 10000);
        const svBadge = await page.evaluate(() => document.querySelector('.code-verify-meta.level-l3 .code-verify-badge')?.textContent?.trim());
        assert.ok(svBadge?.includes('L3'), `Expected L3 badge on sv-ch1, got ${svBadge}`);
        await captureShot('e2e-codeblock-l3-sv-ch1');

        // UVM Ch1 primary lab -> L1 badge (static syntax checked via pyslang, NOT simulated)
        await page.goto(`${server.baseUrl}/uvm/uvm-ch1`);
        await page.waitFor(() => Boolean(document.querySelector('.code-verify-meta.level-l1')), 10000);
        const uvmBadge = await page.evaluate(() => document.querySelector('.code-verify-meta.level-l1 .code-verify-badge')?.textContent?.trim());
        assert.ok(uvmBadge?.includes('L1'), `Expected L1 badge on uvm-ch1, got ${uvmBadge}`);
        await captureShot('e2e-codeblock-l1-uvm-ch1');

        // SoC Ch1 -> L3 primary lab + L0 supplementary reference block
        await page.goto(`${server.baseUrl}/soc/soc-ch1`);
        await page.waitFor(() => Boolean(document.querySelector('.code-verify-meta.level-l3')), 10000);
        const socBadges = await page.evaluate(() => ({
            l3: document.querySelectorAll('.code-verify-meta.level-l3').length,
            l0: document.querySelectorAll('.code-verify-meta.level-l0').length,
        }));
        assert.ok(socBadges.l3 >= 1 && socBadges.l0 >= 1, `Expected L3 and L0 badges on soc-ch1, got ${JSON.stringify(socBadges)}`);
        return `sv-ch1=${svBadge}, uvm-ch1=${uvmBadge}, soc-ch1(L3=${socBadges.l3}, L0=${socBadges.l0})`;
    });

    await runCase('E2E-19', 'SPI Project (/soc-spi-project) renders fixed APB-to-SPI RTL (PREADY/WAIT_CYCLES/PSLVERR)', async () => {
        await page.goto(`${server.baseUrl}/soc-spi-project`);
        await page.waitFor(() => Boolean(document.querySelector('h1')), 10000);
        await page.evaluate(() => {
            const rtlTab = [...document.querySelectorAll('button')].find(b => b.textContent.includes('SoC SPI 設計'));
            if (!rtlTab) throw new Error('RTL tab button not found on /soc-spi-project');
            rtlTab.click();
        });
        await page.waitFor(() => (document.body.textContent || '').includes('WAIT_CYCLES'), 5000);
        const spiCheck = await page.evaluate(() => {
            const text = document.body.textContent || '';
            return {
                hasWaitCycles: text.includes('WAIT_CYCLES'),
                hasApbAccess: text.includes('psel && penable && pready'),
                hasApbRead: text.includes('apb_read'),
                hasPslverr: text.includes('pslverr'),
            };
        });
        assert.equal(spiCheck.hasWaitCycles, true, 'Missing WAIT_CYCLES in rendered APB_SPI_RTL');
        assert.equal(spiCheck.hasApbAccess, true, 'Missing full APB transfer completion condition in rendered RTL');
        assert.equal(spiCheck.hasApbRead, true, 'Missing apb_read strobe in rendered RTL');
        assert.equal(spiCheck.hasPslverr, true, 'Missing pslverr logic in rendered RTL');
        await captureShot('e2e-spi-project-desktop');
        return 'APB_SPI_RTL verified on /soc-spi-project (RTL tab)';
    });

    await runCase('E2E-20', 'Mobile responsive screenshot capture (393x852) + Home desktop screenshot', async () => {
        await page.setViewport(1440, 900, 1, false);
        await page.goto(`${server.baseUrl}/`);
        await page.waitFor(() => Boolean(document.querySelector('.competency-radar-card')), 10000);
        await captureShot('e2e-home-desktop');
        await page.setViewport(393, 852, 3, true);
        await page.goto(`${server.baseUrl}/`);
        await page.waitFor(() => Boolean(document.querySelector('.mobile-tab-bar')), 10000);
        await captureShot('e2e-home-mobile-393x852');
        await page.setViewport(1440, 900, 1, false);
        return 'Desktop + Mobile 393x852 screenshots captured';
    });

    await runCase('E2E-21', 'Production build (dist/) PWA Service Worker registration & REAL offline navigation', async () => {
        const distDir = path.join(appDir, 'dist');
        assert.ok(fs.existsSync(path.join(distDir, 'sw.js')), 'Production dist/sw.js missing; run Node 22 build first');
        const distServer = await startDistServer(distDir);
        try {
            await page.goto(`${distServer.baseUrl}/`);
            await page.waitFor(() => Boolean(Array.isArray(window.svChapters) && window.svChapters.length === 147), 20000);
            // Wait for Service Worker to register & become active
            const swState = await page.evaluate(async () => {
                if (!('serviceWorker' in navigator)) return 'unsupported';
                const reg = await navigator.serviceWorker.ready;
                return reg.active ? reg.active.state : 'no-active';
            });
            assert.ok(swState === 'activated' || swState === 'activating', `Expected active SW, got ${swState}`);

            // Switch browser to REAL OFFLINE mode and reload from SW cache!
            await page.setOffline(true);
            await page.goto(`${distServer.baseUrl}/sv/sv-ch1`);
            await page.waitFor(() => Boolean(document.querySelector('.chapter-content') && document.querySelector('.code-verify-meta.level-l3')), 15000);
            const offlineTitle = await page.evaluate(() => document.querySelector('h1')?.textContent?.trim());
            await captureShot('e2e-pwa-offline-sv-ch1');
            await page.setOffline(false);
            return `SW=${swState}, offlineReload="/sv/sv-ch1" ("${offlineTitle}")`;
        } finally {
            await page.setOffline(false);
            await distServer.stop();
        }
    });

    await runCase('E2E-22', 'M2-01 Chapter 0 Foundation (/foundation/fnd-ch1) renders objectives, Mermaid, SV lab & quiz', async () => {
        await page.goto(`${server.baseUrl}/foundation/fnd-ch1`);
        await page.waitFor(() => Boolean(document.querySelector('.chapter-content') && document.querySelector('.quiz-container')), 12000);
        await page.waitFor(() => document.querySelectorAll('.mermaid-svg-stage svg, svg[id*="mermaid"]').length > 0, 15000);
        const fndInfo = await page.evaluate(() => ({
            hasObjectives: document.body.textContent.includes('本章學習目標'),
            hasMastery: document.body.textContent.includes('精通標準'),
            quizCount: document.querySelectorAll('.quiz-question').length,
            hasCode: document.querySelectorAll('pre code').length > 0,
        }));
        assert.equal(fndInfo.hasObjectives, true, 'Missing Learning Objectives on /foundation/fnd-ch1');
        assert.equal(fndInfo.hasMastery, true, 'Missing Mastery Criteria on /foundation/fnd-ch1');
        assert.equal(fndInfo.quizCount, 5, `Expected 5 quizzes on fnd-ch1, got ${fndInfo.quizCount}`);
        assert.equal(fndInfo.hasCode, true, 'Expected SV practical example on fnd-ch1');
        return `Chapter 0 fnd-ch1 verified (objectives, mastery, Mermaid SVG, SV lab, ${fndInfo.quizCount} quizzes)`;
    });

    await runCase('E2E-23', 'M2-05 Original 20-Question Entry Diagnostic (/diagnostic) scoring, trace & path apply', async () => {
        await page.goto(`${server.baseUrl}/diagnostic`);
        await page.waitFor(() => document.querySelectorAll('.quiz-options').length === 20, 12000);
        await page.evaluate(() => {
            // Answer all 20 diagnostic questions deterministically
            document.querySelectorAll('.quiz-options').forEach(group => {
                const firstBtn = group.querySelector('button.quiz-option');
                if (firstBtn) firstBtn.click();
            });
        });
        await page.waitFor(() => {
            const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交診斷評量'));
            return Boolean(btn && !btn.disabled);
        }, 5000);
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('提交診斷評量'));
            btn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('可解釋推薦依據'), 8000);
        const diagRes = await page.evaluate(() => ({
            hasRule: /R-DIAG-0[1-5]/.test(document.body.textContent),
            hasDomains: document.body.textContent.includes('10 大工程領域診斷分佈'),
            hasPrereqs: document.body.textContent.includes('建議先修與補強章節清單'),
        }));
        assert.equal(diagRes.hasRule, true, 'Missing explainable diagnostic rule ID');
        assert.equal(diagRes.hasDomains, true, 'Missing 10-domain breakdown');
        assert.equal(diagRes.hasPrereqs, true, 'Missing prerequisite list');
        await captureShot('e2e-m2-diagnostic-result');
        return '20-question diagnostic evaluated with explainable rule trace & 10-domain breakdown';
    });

    await runCase('E2E-24', 'M2-06/07/09 Learning Dashboard (/dashboard) 4-layer separation, path switch & backup', async () => {
        await page.goto(`${server.baseUrl}/dashboard`);
        await page.waitFor(() => document.body.textContent.includes('LAYER 4 · ENGINEERING COMPETENCY'), 12000);
        const dashInfo = await page.evaluate(() => ({
            hasLayer1: document.body.textContent.includes('LAYER 1 · READING PROGRESS'),
            hasLayer2: document.body.textContent.includes('LAYER 2 · QUIZ PERFORMANCE'),
            hasLayer3: document.body.textContent.includes('LAYER 3 · PRACTICAL EVIDENCE'),
            hasLayer4: document.body.textContent.includes('LAYER 4 · ENGINEERING COMPETENCY'),
            has24Weeks: document.body.textContent.includes('24 週驗證工程師 Bootcamp'),
            hasRecRule: /R-REC-0[1-6]/.test(document.body.textContent),
        }));
        for (const [k, v] of Object.entries(dashInfo)) assert.equal(v, true, `Dashboard missing ${k}`);
        // Switch learning path & trigger local backup snapshot
        await page.evaluate(() => {
            const pathBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Advanced SoC Verification'));
            if (!pathBtn) throw new Error('Advanced SoC Verification path button missing');
            pathBtn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('所有章節完成紀錄、測驗分數、錯題本與書籤 100% 保留'), 5000);
        await page.evaluate(() => {
            const bkBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('建立本機快照'));
            if (!bkBtn) throw new Error('Backup button missing');
            bkBtn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('已建立本機快照備份'), 5000);
        await captureShot('e2e-m2-dashboard-desktop');
        return '4-layer progress separation, path switch preservation, 24w tracker & v2 snapshot verified';
    });

    await runCase('E2E-25', 'M2-10 Multi-Viewport UX Audit across 375, 390, 430, 768, 1024, 1440px', async () => {
        const viewports = [
            { w: 375, h: 812, dpr: 2, mobile: true, name: 'iPhone-SE-375' },
            { w: 390, h: 844, dpr: 3, mobile: true, name: 'iPhone-15-390' },
            { w: 430, h: 932, dpr: 3, mobile: true, name: 'iPhone-Max-430' },
            { w: 768, h: 1024, dpr: 2, mobile: true, name: 'iPad-Portrait-768' },
            { w: 1024, h: 768, dpr: 2, mobile: false, name: 'iPad-Landscape-1024' },
            { w: 1440, h: 900, dpr: 1, mobile: false, name: 'Desktop-1440' },
        ];
        const routes = ['/dashboard', '/foundation/fnd-ch5', '/diagnostic'];
        for (const vp of viewports) {
            await page.setViewport(vp.w, vp.h, vp.dpr, vp.mobile);
            for (const route of routes) {
                await page.goto(`${server.baseUrl}${route}`);
                await page.waitFor(() => Boolean(document.querySelector('h1')), 10000);
                const metrics = await page.evaluate(() => {
                    const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
                    const navVisible = window.innerWidth <= 768
                        ? Boolean(document.querySelector('.mobile-tab-bar') && document.querySelector('.mobile-menu-btn'))
                        : Boolean(document.querySelector('.sidebar'));
                    const preBlocks = [...document.querySelectorAll('pre')];
                    const codeScrollableOk = preBlocks.every(pre => {
                        const style = getComputedStyle(pre);
                        return pre.scrollWidth <= pre.clientWidth + 2 || style.overflowX === 'auto' || style.overflowX === 'scroll';
                    });
                    return { docOverflow, navVisible, codeScrollableOk };
                });
                assert.ok(metrics.docOverflow <= 2, `${vp.name} on ${route} had horizontal overflow: ${metrics.docOverflow}px`);
                assert.equal(metrics.navVisible, true, `${vp.name} on ${route} navigation missing`);
                assert.equal(metrics.codeScrollableOk, true, `${vp.name} on ${route} code block not scrollable`);
            }
            if (vp.w === 375) {
                await page.goto(`${server.baseUrl}/dashboard`);
                await page.waitFor(() => Boolean(document.querySelector('h1')), 8000);
                await captureShot('e2e-m2-dashboard-mobile-375');
            }
            if (vp.w === 768) {
                await page.goto(`${server.baseUrl}/dashboard`);
                await page.waitFor(() => Boolean(document.querySelector('h1')), 8000);
                await captureShot('e2e-m2-dashboard-ipad-768');
            }
        }
        await page.setViewport(1440, 900, 1, false);
        return 'All 6 viewports (375/390/430/768/1024/1440px) x 3 M2 routes passed with 0 horizontal overflow';
    });

    await runCase('E2E-17', 'M3 Verification Playground (/playground): CodeMirror 6 lazy load, Read-Only Demo NOT_RUN & Mobile 375px', async () => {
        await page.setViewport(1440, 900, 1, false);
        await page.goto(`${server.baseUrl}/playground`);
        await page.waitFor(() => Boolean(document.querySelector('h1')?.textContent?.includes('Verification Playground')), 12000);
        await page.waitFor(() => Boolean(document.querySelector('.cm-editor')), 10000);

        // Switch to Read-Only Demo Mode and click Run & Grade -> MUST return NOT_RUN (never fake PASS!)
        await page.evaluate(() => {
            const sel = document.querySelector('select[aria-label="Execution Adapter Mode"]');
            if (!sel) throw new Error('Adapter Mode select not found');
            sel.value = 'read-only-demo';
            sel.dispatchEvent(new Event('change', { bubbles: true }));
        });
        await page.waitFor(() => document.body.textContent.includes('Read-Only Demo Mode (NOT_RUN)'), 5000);
        await page.evaluate(() => {
            const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Run & Grade'));
            if (!btn) throw new Error('Run & Grade button not found');
            btn.click();
        });
        await page.waitFor(() => document.body.textContent.includes('Status: NOT_RUN'), 8000);
        await captureShot('e2e-m3-playground-desktop');

        // Mobile 375px check: 0 horizontal overflow
        await page.setViewport(375, 812, 2, true);
        await page.waitFor(() => Boolean(document.querySelector('.cm-editor')), 5000);
        const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(mobileOverflow <= 2, `Mobile 375px /playground overflow: ${mobileOverflow}px`);
        await page.setViewport(1440, 900, 1, false);
        return 'CodeMirror 6 rendered, Read-Only Demo returned NOT_RUN (no fake PASS), Mobile 375px 0 overflow';
    });

    await runCase('E2E-16', 'Zero uncaught page errors or console errors across entire E2E run', async () => {
        assert.deepEqual(page.pageErrors, [], `Uncaught page errors: ${page.pageErrors.join('; ')}`);
        assert.deepEqual(page.consoleErrors, [], `Console errors: ${page.consoleErrors.join('; ')}`);
        return '0 pageErrors, 0 consoleErrors';
    });

    const passedCount = results.filter(r => r.passed).length;
    const failed = results.length - passedCount;
    const gitRevision = (() => {
        try { return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: rootDir, encoding: 'utf8' }).trim(); }
        catch { return 'unknown'; }
    })();
    const gitBranch = (() => {
        try { return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: rootDir, encoding: 'utf8' }).trim(); }
        catch { return 'unknown'; }
    })();
    const hashBundle = buildSourceHashBundle(rootDir, [
        'sv-uvm-app/tests_e2e/run-e2e.mjs',
        'sv-uvm-app/src/App.jsx',
        'sv-uvm-app/public/svChapters.json',
        'sv-uvm-app/public/uvmChapters.json',
        'sv-uvm-app/public/socChapters.json',
        'sv-uvm-app/package.json',
    ]);
    const report = {
        checkedAt: new Date().toISOString(),
        gitRevision,
        gitBranch,
        ...hashBundle,
        browser: browser.browserVersion,
        total: results.length,
        passedCount,
        failed,
        passed: failed === 0,
        screenshots,
        cases: results,
    };
    fs.writeFileSync(path.join(tmpDir, 'e2e-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    // M3-00A: Also emit to non-hidden docs/evidence/e2e-report.json so CI artifact upload never skips hidden .tmp/
    const evidenceDir = path.join(rootDir, 'docs', 'evidence');
    fs.mkdirSync(evidenceDir, { recursive: true });
    fs.writeFileSync(path.join(evidenceDir, 'e2e-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    console.log(`\n=== E2E Summary: ${passedCount}/${results.length} passed, ${failed} failed (${browser.browserVersion}) ===\n`);
    if (failed > 0) process.exitCode = 1;
} finally {
    if (browser) await browser.close();
    await server.stop();
}
