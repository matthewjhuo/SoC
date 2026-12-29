// M4-04D Beginner EDA Setup Wizard (/eda-setup)
// Supports Windows, WSL2/Ubuntu, Native Linux, macOS + read-only environment check script.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Terminal } from 'lucide-react';

const OS_GUIDES = {
  windows: {
    label: 'Windows 10/11',
    install: 'winget install --id=Git.Git -e\nwinget install --id=OpenJS.NodeJS.LTS -e\nwinget install --id=Python.Python.3.12 -e\nwinget install --id=bleyer.iverilog -e',
    note: 'Icarus Verilog (含 GTKWave) 可直接於 Windows 執行；若需 Verilator 建議搭配 WSL2 Ubuntu。',
  },
  wsl2: {
    label: 'WSL2 / Ubuntu (推薦)',
    install: 'wsl --install -d Ubuntu-24.04\nsudo apt-get update && sudo apt-get install -y git nodejs npm python3 python3-pip iverilog verilator gtkwave build-essential make',
    note: 'WSL2 Ubuntu 24.04 與本專案 GitHub Actions CI 環境一致，完整支援 Icarus + Verilator + Make。',
  },
  linux: {
    label: 'Native Linux (Ubuntu/Debian)',
    install: 'sudo apt-get update && sudo apt-get install -y git nodejs npm python3 python3-pip iverilog verilator gtkwave build-essential make',
    note: '確認 Node.js 版本為 22 LTS，並可用 pip install pyslang==12.3.0 啟用 L1 靜態語法檢查。',
  },
  macos: {
    label: 'macOS (Homebrew)',
    install: 'brew install git node@22 python@3.12 icarus-verilog verilator make\nbrew install --cask gtkwave',
    note: 'Apple Silicon / Intel Mac 皆可透過 Homebrew 原生安裝 Icarus Verilog 與 Verilator。',
  },
};

export default function EdaSetupWizardPage() {
  const [os, setOs] = useState('windows');
  const guide = OS_GUIDES[os];

  return (
    <div className="content-container animate-in" style={{ maxWidth: '1000px', paddingBottom: '48px' }}>
      <header style={{ marginBottom: '20px' }}>
        <div className="chapter-tag soc" style={{ marginBottom: '8px' }}>
          <Terminal size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          免費開源 EDA 環境安裝與唯讀診斷精靈
        </div>
        <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.05rem)', marginBottom: '6px' }}>本機 EDA 驗證環境安裝指南</h1>
        <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>
          涵蓋 VS Code、Git、Node.js、Python、Icarus Verilog、Verilator、GTKWave 與 GNU Make。本平台絕不自動修改您的系統全域設定。
        </p>
      </header>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        {Object.entries(OS_GUIDES).map(([k, v]) => (
          <button key={k} type="button" className={os === k ? 'btn btn-primary' : 'btn btn-secondary'} onClick={() => setOs(k)}>
            {v.label}
          </button>
        ))}
      </div>

      <section className="card" style={{ padding: '18px', marginBottom: '16px' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>步驟 1：安裝開源工具鏈（{guide.label}）</h2>
        <pre style={{ background: '#0b1120', color: '#38bdf8', padding: '12px', borderRadius: '8px', overflowX: 'auto', fontSize: '0.8rem' }}>{guide.install}</pre>
        <p style={{ fontSize: '0.84rem', color: 'var(--color-text-secondary)', marginBottom: 0 }}>{guide.note}</p>
      </section>

      <section className="card" style={{ padding: '18px', marginBottom: '16px' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>步驟 2：執行唯讀環境診斷與首次模擬</h2>
        <pre style={{ background: '#0b1120', color: '#34d399', padding: '12px', borderRadius: '8px', overflowX: 'auto', fontSize: '0.8rem' }}>{`# 1. 唯讀檢查所有工具版本（不修改任何系統設定）
node scripts/check-eda-env.mjs

# 2. 首次手動編譯與模擬
iverilog -g2012 -o sim.vvp dut.sv tb.sv && vvp sim.vvp

# 3. 啟動 /playground 本機 Runner (僅綁定 127.0.0.1:4179)
node scripts/local-sim-runner.mjs`}</pre>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link to="/playground" className="btn btn-primary">前往 Verification Playground</Link>
          <Link to="/first-rtl-lab" className="btn btn-secondary">前往 My First RTL Lab</Link>
        </div>
      </section>
    </div>
  );
}
