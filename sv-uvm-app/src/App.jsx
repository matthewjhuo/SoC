import { Navigate, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
import ChapterPage from './pages/ChapterPage';
import DVCareerPage from './pages/DVCareerPage';
import CareerManagerPage from './pages/CareerManagerPage';
import InterviewPage from './pages/InterviewPage';
import SocSpiProjectPage from './pages/SocSpiProjectPage';
import WorkExperiencePage from './pages/WorkExperiencePage';
import WrongQuestionBankPage from './pages/WrongQuestionBankPage';
import PrivacyDisclosurePage from './pages/PrivacyDisclosurePage';
import MockExamPage from './pages/MockExamPage';
import WaveformLabPage from './pages/WaveformLabPage';
import RalLabPage from './pages/RalLabPage';
import DvCheatSheetPage from './pages/DvCheatSheetPage';
import PwaControls from './components/PwaControls';

export default function App() {
    return (
        <div className="app-layout">
            <Sidebar />
            <main className="main-content">
                <PwaControls />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/sv/:chapterId" element={<ChapterPage type="sv" />} />
                    <Route path="/uvm/:chapterId" element={<ChapterPage type="uvm" />} />
                    <Route path="/soc/:chapterId" element={<ChapterPage type="soc" />} />
                    {/* Extended-course data is not published to the browser yet. */}
                    <Route path="/course/:courseId/:chapterId" element={<Navigate to="/" replace />} />
                    <Route path="/career" element={<DVCareerPage />} />
                    <Route path="/career-manager" element={<CareerManagerPage />} />
                    <Route path="/experience" element={<WorkExperiencePage />} />
                    <Route path="/interview" element={<InterviewPage />} />
                    <Route path="/soc-spi-project" element={<SocSpiProjectPage />} />
                    <Route path="/mock-exam" element={<MockExamPage />} />
                    <Route path="/waveform-lab" element={<WaveformLabPage />} />
                    <Route path="/ral-lab" element={<RalLabPage />} />
                    <Route path="/cheatsheet" element={<DvCheatSheetPage />} />
                    <Route path="/review" element={<WrongQuestionBankPage />} />
                    <Route path="/privacy" element={<PrivacyDisclosurePage />} />
                </Routes>
            </main>
        </div>
    );
}

