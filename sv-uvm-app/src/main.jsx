import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

const baseUrl = import.meta.env.BASE_URL || '/';
const routerBase = baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, '');

const root = ReactDOM.createRoot(document.getElementById('root'));
const sources = ['svChapters', 'uvmChapters', 'socChapters', 'interviewData'];
const labels = ['SystemVerilog', 'UVM', 'SoC', '面試題庫'];

async function load(name) {
    const control = new AbortController();
    const timeout = setTimeout(() => control.abort(), 12000);
    try {
        const response = await fetch(baseUrl + name + '.json', { signal: control.signal });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        if (name === 'interviewData' ? !Array.isArray(data?.sv) || !Array.isArray(data?.uvm)
            : !Array.isArray(data) || !data.length || !data.every(ch => ch?.id && Array.isArray(ch.sections))) {
            throw new Error('Invalid dataset: ' + name);
        }
        return data;
    } finally {
        clearTimeout(timeout);
    }
}

root.render(<p role="status">正在載入教材…</p>);
Promise.allSettled(sources.map(load)).then(results => {
    const missing = [];
    results.forEach((result, i) => {
        if (result.status === 'rejected') missing.push(labels[i]);
        window[sources[i]] = result.status === 'fulfilled' ? result.value : i === 3 ? { sv: [], uvm: [] } : [];
    });
    root.render(
        <React.StrictMode>
            <BrowserRouter basename={routerBase}>
                <App missing={missing} />
            </BrowserRouter>
        </React.StrictMode>
    );
});
