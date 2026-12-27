import { NavLink } from 'react-router-dom';
import { Home, BookOpen, ShieldCheck, Award, Crown } from 'lucide-react';
import { svChapters as getSvChapters } from '../data/svChapters';

export default function MobileTabBar() {
    const svChapters = getSvChapters();
    const firstSvPath = svChapters.length > 0 ? `/sv/${svChapters[0].id}` : '/';

    return (
        <nav className="mobile-tab-bar" aria-label="行動版底部導覽列">
            <NavLink to="/" end className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}>
                <Home size={18} />
                <span>首頁</span>
            </NavLink>
            <NavLink to={firstSvPath} className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}>
                <BookOpen size={18} />
                <span>課程</span>
            </NavLink>
            <NavLink to="/agentic-dv-lab" className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}>
                <ShieldCheck size={18} />
                <span>ADV 實驗</span>
            </NavLink>
            <NavLink to="/mock-exam" className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}>
                <Award size={18} />
                <span>模擬考</span>
            </NavLink>
            <NavLink to="/pro" className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}>
                <Crown size={18} />
                <span>Pro</span>
            </NavLink>
        </nav>
    );
}
