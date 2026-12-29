import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight, RotateCcw } from 'lucide-react';
import {
  ONBOARDING_STORAGE_KEY,
  BACKGROUND_OPTIONS,
  GOAL_OPTIONS,
  WEEKLY_HOURS_PRESETS,
  computeOnboardingPlan,
} from '../utils/onboardingEngine.js';
import { setActiveLearningPath } from '../utils/learningProfileStorage.js';

export default function OnboardingWizard({ onComplete }) {
  const [saved, setSaved] = useState(() => {
    try {
      const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [open, setOpen] = useState(!saved);
  const [background, setBackground] = useState(saved?.background || 'zero-base');
  const [goal, setGoal] = useState(saved?.goal || 'design-verification');
  const [weeklyHours, setWeeklyHours] = useState(saved?.weeklyHours || 5);
  const [hasLocalEda, setHasLocalEda] = useState(Boolean(saved?.hasLocalEda));

  const plan = computeOnboardingPlan({ background, goal, weeklyHours, hasLocalEda });

  const handleSave = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify({ ...plan, completedAt: new Date().toISOString() }));
    } catch { /* ignore storage quota errors */ }
    setActiveLearningPath(undefined, plan.recommendedPathId);
    setSaved(plan);
    setOpen(false);
    if (onComplete) onComplete(plan);
  };

  const handleSkip = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify({ skipped: true, updatedAt: new Date().toISOString() }));
    } catch { /* ignore */ }
    setSaved({ skipped: true });
    setOpen(false);
  };

  if (!open) {
    return (
      <div className="card" style={{ padding: '12px 16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)' }}>
          {saved?.recommendedPathName ? (
            <>
              <strong style={{ color: 'var(--color-accent-cyan)' }}>個人化起點：</strong>
              {saved.recommendedPathName}（每週 {saved.weeklyHours} 小時 · 預估約 {saved.estimatedWeeks} 週完成，實際進度依實作而定）
            </>
          ) : (
            <span>想快速定位專屬起點嗎？開啟新手引導精靈，30 秒產生個人化學習路線（保留所有既有進度）。</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {saved?.startRoute && (
            <Link to={saved.startRoute} className="btn btn-primary" style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
              前往建議起點 <ArrowRight size={13} />
            </Link>
          )}
          <button type="button" className="btn btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => setOpen(true)}>
            <RotateCcw size={13} /> 重新設定學習起點
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="card card-glow-cyan" aria-label="新手個人化學習起點精靈" style={{ padding: '18px', marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '1.08rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Compass size={18} color="var(--color-accent-cyan)" />
          新手學習起點引導精靈（30 秒規劃個人化路線・可隨時略過或重設）
        </h2>
        <button type="button" className="btn btn-secondary" style={{ fontSize: '0.76rem', padding: '4px 10px' }} onClick={handleSkip}>
          暫時略過
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '14px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
          <strong>1. 我的學習背景</strong>
          <select value={background} onChange={e => setBackground(e.target.value)} style={{ padding: '7px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}>
            {BACKGROUND_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
          <strong>2. 我的學習目標</strong>
          <select value={goal} onChange={e => setGoal(e.target.value)} style={{ padding: '7px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}>
            {GOAL_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
          <strong>3. 每週可投入時間（小時）</strong>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
            {WEEKLY_HOURS_PRESETS.map(h => (
              <button key={h} type="button" className={weeklyHours === h ? 'btn btn-primary' : 'btn btn-secondary'} style={{ fontSize: '0.74rem', padding: '4px 8px' }} onClick={() => setWeeklyHours(h)}>
                {h}h
              </button>
            ))}
            <input
              type="number"
              min="1"
              max="60"
              aria-label="自訂每週時數"
              value={weeklyHours}
              onChange={e => setWeeklyHours(Math.max(1, Number(e.target.value) || 1))}
              style={{ width: '58px', padding: '4px 6px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)', fontSize: '0.78rem' }}
            />
          </div>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
          <strong>4. 本機 EDA 工具環境</strong>
          <select value={hasLocalEda ? 'yes' : 'no'} onChange={e => setHasLocalEda(e.target.value === 'yes')} style={{ padding: '7px', borderRadius: '6px', background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}>
            <option value="no">尚未安裝（先在瀏覽器免安裝學習）</option>
            <option value="yes">已安裝 Icarus / Verilator</option>
          </select>
        </label>
      </div>

      <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(0, 212, 255, 0.06)', border: '1px solid rgba(0, 212, 255, 0.25)', fontSize: '0.82rem', marginBottom: '12px' }}>
        <div><strong>推薦路線：</strong>{plan.recommendedPathName}（{plan.recommendedPathZh}）</div>
        <div><strong>建議起點：</strong>{plan.startLabel} · <strong>預估總時數：</strong>約 {plan.totalEstimatedHours} 小時（每週 {plan.weeklyHours}h 約 {plan.estimatedWeeks} 週，估計完成日 {plan.estimatedCompletionDate}，僅供規劃預估）</div>
        <div style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>{plan.toolGuidance}</div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          套用此學習規劃（保留所有既有進度）
        </button>
        <Link to={plan.startRoute} className="btn btn-secondary">
          直接體驗建議起點 <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}
