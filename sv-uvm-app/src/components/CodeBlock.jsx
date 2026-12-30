import { useEffect, useState } from 'react';
import { Copy, Check, Play, Activity, TerminalSquare, Maximize2, Minimize2 } from 'lucide-react';
import { highlightCode } from '../utils/highlightCode';

export default function CodeBlock({ code, lang = 'verilog', title, simulator, verificationMeta }) {
    const [copied, setCopied] = useState(false);
    const [copyError, setCopyError] = useState('');
    const [fullscreen, setFullscreen] = useState(false);

    useEffect(() => {
        if (!fullscreen) return;
        const onKey = e => { if (e.key === 'Escape') setFullscreen(false); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [fullscreen]);

    const handleCopy = async () => {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(code);
            } else {
                throw new Error('Clipboard API unavailable');
            }
            setCopyError('');
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            try {
                const ta = document.createElement('textarea');
                ta.value = code;
                ta.setAttribute('readonly', '');
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                const ok = document.execCommand('copy');
                document.body.removeChild(ta);
                if (!ok) throw new Error('execCommand copy failed');
                setCopyError('');
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch {
                setCopied(false);
                setCopyError('複製失敗，請長按或選取程式碼後手動複製。');
            }
        }
    };

    const [simLog, setSimLog] = useState('');
    const [isRunning, setIsRunning] = useState(false);

    const handleRun = async () => {
        setIsRunning(true);
        setSimLog('Executing via Icarus Verilog...');
        try {
            const res = await fetch('/api/compile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            });
            const data = await res.json();
            setSimLog(data.log);
        } catch (e) {
            setSimLog('Execution failed: ' + e.message);
        }
        setIsRunning(false);
    };

    const handleWaveform = async () => {
        await fetch('/api/gtkwave', { method: 'POST' });
    };

    return (
        <>
        {fullscreen && <div className="code-fullscreen-backdrop" onClick={() => setFullscreen(false)} />}
        <div className={`code-block-wrapper ${fullscreen ? 'is-fullscreen' : ''}`}>
            <div className="code-block-header">
                <span className="lang-label">
                    <span className="lang-dot"></span>
                    {title || lang}
                </span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {lang === 'verilog' && import.meta.env.DEV && simulator !== 'full-systemverilog' && (
                        <>
                            <button className="copy-btn" onClick={handleRun} disabled={isRunning} style={{ background: 'var(--color-accent-cyan)', color: '#000', borderColor: 'transparent' }}>
                                <Play size={12} /> {isRunning ? 'Running...' : 'Run Simulation'}
                            </button>
                            <button className="copy-btn" onClick={handleWaveform} style={{ background: 'var(--color-accent-purple)', color: '#fff', borderColor: 'transparent' }}>
                                <Activity size={12} /> GTKWave
                            </button>
                        </>
                    )}
                    <button
                        type="button"
                        className="copy-btn"
                        onClick={() => setFullscreen(v => !v)}
                        title={fullscreen ? '退出程式碼全螢幕 (Esc)' : '全螢幕閱讀程式碼'}
                        aria-label={fullscreen ? '退出程式碼全螢幕' : '全螢幕閱讀程式碼'}
                        data-testid="code-fullscreen-btn"
                    >
                        {fullscreen ? <><Minimize2 size={12} /> 退出全螢幕</> : <><Maximize2 size={12} /> 全螢幕</>}
                    </button>
                    <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy}>
                        {copied ? <><Check size={12} /> 已複製</> : <><Copy size={12} /> 複製</>}
                    </button>
                </div>
            </div>
            <div className="code-block-body">
                {verificationMeta && (
                    <div className={`code-verify-meta level-${verificationMeta.level.toLowerCase()}`} role="note" aria-label="程式碼驗證資訊">
                        <span className="code-verify-badge">{verificationMeta.level} · {verificationMeta.levelLabel}</span>
                        <span className="code-verify-item"><strong>工具：</strong>{verificationMeta.tool}</span>
                        <span className="code-verify-item"><strong>標準：</strong>{verificationMeta.standard}</span>
                        {verificationMeta.expectedOutput && (
                            <span className="code-verify-item"><strong>預期：</strong>{verificationMeta.expectedOutput}</span>
                        )}
                        {verificationMeta.limitations && (
                            <span className="code-verify-item code-verify-limit"><strong>邊界限制：</strong>{verificationMeta.limitations}</span>
                        )}
                    </div>
                )}
                {!verificationMeta && simulator === 'full-systemverilog' && <p style={{ padding: '8px 16px' }}>此範例不適用內建 Icarus 模擬。請複製完整程式，依章節說明使用支援所需功能的 SystemVerilog 模擬器。</p>}
                {lang === 'verilog' && import.meta.env.PROD && <p style={{ padding: '8px 16px' }}>公開版提供程式碼閱讀與複製；執行模擬與 GTKWave 請使用本機版。</p>}
                {copyError && <p role="alert" className="copy-error">{copyError}</p>}
                <pre><code dangerouslySetInnerHTML={{ __html: highlightCode(code, lang) }} /></pre>
            </div>
            {simLog && (
                <div className="code-block-console">
                    <div className="console-header"><TerminalSquare size={12} /> Icarus Verilog Simulation Output</div>
                    <pre className="console-body">{simLog}</pre>
                </div>
            )}
        </div>
        </>
    );
}
