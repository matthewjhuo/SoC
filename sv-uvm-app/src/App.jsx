import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
const ChapterPage = lazy(() => import('./pages/ChapterPage'));
const InterviewPage = lazy(() => import('./pages/InterviewPage'));
const SocSpiProjectPage = lazy(() => import('./pages/SocSpiProjectPage'));
const WrongQuestionBankPage = lazy(() => import('./pages/WrongQuestionBankPage'));
const PrivacyDisclosurePage = lazy(() => import('./pages/PrivacyDisclosurePage'));
const MockExamPage = lazy(() => import('./pages/MockExamPage'));
const WaveformLabPage = lazy(() => import('./pages/WaveformLabPage'));
const RalLabPage = lazy(() => import('./pages/RalLabPage'));
const DvCheatSheetPage = lazy(() => import('./pages/DvCheatSheetPage'));
const DvStudioPage = lazy(() => import('./pages/DvStudioPage'));
const IpProtocolAcademyPage = lazy(() => import('./pages/IpProtocolAcademyPage'));
const SiliconCalculatorsPage = lazy(() => import('./pages/SiliconCalculatorsPage'));
const DailyChallengePage = lazy(() => import('./pages/DailyChallengePage'));
const GlossaryPage = lazy(() => import('./pages/GlossaryPage'));
const VplanStudioPage = lazy(() => import('./pages/VplanStudioPage'));
const AgenticDvLabPage = lazy(() => import('./pages/AgenticDvLabPage'));
const ProUpgradePage = lazy(() => import('./pages/ProUpgradePage'));
const DiagnosticPage = lazy(() => import('./pages/DiagnosticPage'));
const LearningDashboardPage = lazy(() => import('./pages/LearningDashboardPage'));
const VerificationPlaygroundPage = lazy(() => import('./pages/VerificationPlaygroundPage'));
const InteractiveFundamentalsPage = lazy(() => import('./pages/InteractiveFundamentalsPage'));
const FirstRtlLabPage = lazy(() => import('./pages/FirstRtlLabPage'));
const EdaSetupWizardPage = lazy(() => import('./pages/EdaSetupWizardPage'));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'));
import PwaControls from './components/PwaControls';
import MobileTabBar from './components/MobileTabBar';
import CommandPalette from './components/CommandPalette';
import { applyTheme, readTheme } from './utils/theme';
import { attachForegroundEntitlementSync, initializeNativeBilling } from './utils/nativeBillingAdapter';
import { readReadingPrefs, READING_PREFS_EVENT, updateReadingPrefs } from './utils/readingPreferences';

export default function App({ missing = [] }) {
    const [focusMode, setFocusMode] = useState(() => readReadingPrefs().focusMode);

    useEffect(() => {
        applyTheme(readTheme());
        initializeNativeBilling();
        const onPrefs = e => setFocusMode(Boolean(e?.detail?.focusMode ?? readReadingPrefs().focusMode));
        window.addEventListener(READING_PREFS_EVENT, onPrefs);
        const detachBilling = attachForegroundEntitlementSync();
        return () => {
            window.removeEventListener(READING_PREFS_EVENT, onPrefs);
            detachBilling?.();
        };
    }, []);

    return (
        <div className={`app-layout ${focusMode ? 'focus-mode' : ''}`}>
            <a href="#main-content" className="skip-to-content">跳至主要內容</a>
            {focusMode && (
                <button
                    type="button"
                    className="focus-exit-fab"
                    onClick={() => updateReadingPrefs({ focusMode: false })}
                    aria-label="顯示側邊導覽列"
                    title="退出專注模式並顯示側邊欄"
                    data-testid="exit-focus-mode-btn"
                >
                    ☰ 顯示導覽列
                </button>
            )}
            <Sidebar />
            <main id="main-content" className="main-content">
                <PwaControls />
                {missing.length > 0 && <div className="card" role="alert">
                    暫時無法載入：{missing.join('、')}。其他已載入的教材仍可使用。
                    <button className="btn btn-secondary" onClick={() => window.location.reload()}>重新載入</button>
                </div>}
                <Suspense fallback={<p role="status">載入中…</p>}>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/foundation/:chapterId" element={<ChapterPage type="foundation" />} />
                    <Route path="/sv/:chapterId" element={<ChapterPage type="sv" />} />
                    <Route path="/uvm/:chapterId" element={<ChapterPage type="uvm" />} />
                    <Route path="/soc/:chapterId" element={<ChapterPage type="soc" />} />
                    <Route path="/diagnostic" element={<DiagnosticPage />} />
                    <Route path="/dashboard" element={<LearningDashboardPage />} />
                    <Route path="/playground" element={<VerificationPlaygroundPage />} />
                    <Route path="/fundamentals" element={<InteractiveFundamentalsPage />} />
                    <Route path="/first-rtl-lab" element={<FirstRtlLabPage />} />
                    <Route path="/eda-setup" element={<EdaSetupWizardPage />} />
                    <Route path="/portfolio" element={<PortfolioPage />} />
                    {/* Extended-course data is not published to the browser yet. */}
                    <Route path="/course/:courseId/:chapterId" element={<Navigate to="/" replace />} />
                    <Route path="/career" element={<Navigate to="/" replace />} />
                    <Route path="/career-manager" element={<Navigate to="/" replace />} />
                    <Route path="/experience" element={<Navigate to="/" replace />} />
                    <Route path="/interview" element={<InterviewPage />} />
                    <Route path="/soc-spi-project" element={<SocSpiProjectPage />} />
                    <Route path="/mock-exam" element={<MockExamPage />} />
                    <Route path="/waveform-lab" element={<WaveformLabPage />} />
                    <Route path="/ral-lab" element={<RalLabPage />} />
                    <Route path="/dv-studio" element={<DvStudioPage />} />
                    <Route path="/ip-protocols" element={<IpProtocolAcademyPage />} />
                    <Route path="/dv-calculators" element={<SiliconCalculatorsPage />} />
                    <Route path="/daily-challenge" element={<DailyChallengePage />} />
                    <Route path="/glossary" element={<GlossaryPage />} />
                    <Route path="/vplan-studio" element={<VplanStudioPage />} />
                    <Route path="/agentic-dv-lab" element={<AgenticDvLabPage />} />
                    <Route path="/cheatsheet" element={<DvCheatSheetPage />} />
                    <Route path="/review" element={<WrongQuestionBankPage />} />
                    <Route path="/pro" element={<ProUpgradePage />} />
                    <Route path="/privacy" element={<PrivacyDisclosurePage />} />
                </Routes>
                </Suspense>
            </main>
            <MobileTabBar />
            <CommandPalette />
        </div>
    );
}

