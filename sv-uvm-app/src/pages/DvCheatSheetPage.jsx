import { useMemo, useState } from 'react';
import { BookMarked, Search } from 'lucide-react';
import CodeBlock from '../components/CodeBlock';

const CHEATSHEET_SECTIONS = [
    {
        id: 'sv-types',
        category: 'SystemVerilog 型別與陣列',
        title: '2-State vs 4-State 預設符號性與初始化速查',
        summary: '封包 raw byte 務必用 byte unsigned 或 bit [7:0]；多驅動三態匯流排必用 wire。',
        table: {
            headers: ['型別', '狀態數', '預設符號', '預設初值', '典型用途'],
            rows: [
                ['logic', '4-state (0/1/X/Z)', 'unsigned', 'X', '單驅動 RTL 與 TB 訊號（取代 reg）'],
                ['wire', '4-state', 'unsigned', 'Z', '多驅動 / inout 三態匯流排'],
                ['bit [N-1:0]', '2-state (0/1)', 'unsigned', '0', '封包欄位、索引、效能關鍵 TB 變數'],
                ['byte', '2-state (8-bit)', 'signed (-128..127)', '0', '有號位元組（封包請加 unsigned！）'],
                ['int / shortint / longint', '2-state (32/16/64)', 'signed', '0', '迴圈計數器、演算法建模'],
                ['integer', '4-state (32-bit)', 'signed', 'X', '傳統 4-state 整數'],
            ],
        },
        code: `// 封包與陣列黃金慣例
typedef struct packed {
  logic [3:0] ver;
  logic [3:0] cmd;
  logic [7:0] len;
} pkt_hdr_t;

byte unsigned payload[];         // 0..255 無號位元組動態陣列
int           tx_q[$];           // 無界 FIFO 佇列 (push_back / pop_front)
bit [31:0]    sparse_mem[int];   // 稀疏記憶體關聯陣列 (exists / first / next)`,
    },
    {
        id: 'sv-crv',
        category: 'CRV 約束隨機驗證',
        title: 'Constraint 優先權、權重分佈與求解順序',
        summary: 'Hard 永遠勝過 soft；solve...before 僅改變機率分佈而不改變合法解集合。',
        table: {
            headers: ['語法', '語意與重點', '常見踩雷提醒'],
            rows: [
                ['x inside {[0:15], 32}', '集合／區間成員限制', '排除集合寫 !(x inside {...})'],
                ['x dist {0 := 80, [1:3] :/ 20}', ':= 單值權重；:/ 區間均分權重', 'dist 不支援 randc 變數'],
                ['(a == 1) -> (b < 8)', '雙向蘊含約束（非單向 if）', '不對稱解空間會偏差，需搭 solve a before b'],
                ['soft addr[1:0] == 2\'b00', '可被後續或 inline 約束覆寫', 'soft 只作用於單條表達式'],
                ['unique { arr }', '陣列內所有元素兩兩互異', '大陣列求解較慢，注意維度'],
            ],
        },
        code: `class bus_req;
  rand bit        is_write;
  rand bit [31:0] addr;
  rand int        burst_len;

  constraint c_default {
    soft burst_len inside {1, 4, 8, 16};
    is_write dist { 1 := 60, 0 := 40 };
    (is_write == 1) -> (addr[1:0] == 2'b00);
    solve is_write before addr;
  }
endclass`,
    },
    {
        id: 'sv-sva',
        category: 'SVA 系統斷言',
        title: 'Concurrent Assertion 核心運算子與取樣函式',
        summary: 'Concurrent Assertion 永遠於 Preponed 區間取樣；一律使用 disable iff (!rst_n) 避免復位期誤報。',
        table: {
            headers: ['運算子', '意義', '範例'],
            rows: [
                ['a |-> b', '重疊蘊含：a 成立「當拍」檢查 b', '$rose(req) |-> (gnt || ##1 gnt)'],
                ['a |=> b', '非重疊蘊含：a 成立「下一拍」檢查 b', '(psel && !penable) |=> penable'],
                ['##[m:n]', '延遲 m 到 n 個時脈週期', 'req |-> ##[1:4] ack'],
                ['sig[*n]', '連續重複 n 拍成立', 'busy[*3] ##1 done'],
                ['sig[->n] / sig[=n]', '非連續出現 n 次（-> 最後一拍必成立）', 'req |-> ack[->1] ##1 idle'],
                ['$rose / $fell / $stable / $past', '跨拍邊緣與歷史值取樣', '(sel && !ready) |=> $stable(wdata)'],
            ],
        },
        code: `property p_req_to_ack;
  @(posedge clk) disable iff (!rst_n)
  $rose(req) |-> ##[1:3] ack;
endproperty
assert property (p_req_to_ack)
  else $error("REQ->ACK timeout > 3 cycles");`,
    },
    {
        id: 'uvm-phases',
        category: 'UVM Phases & Objection',
        title: 'Common Phases 執行順序與 12 Run-Time Sub-Phases',
        summary: '只有 build_phase（及 final_phase）為 Top-Down，其餘函式型 Common Phase 皆為 Bottom-Up；run_phase 與 12 個 sub-phase 平行執行。',
        table: {
            headers: ['Phase', '類型與方向', '核心職責'],
            rows: [
                ['build_phase', 'Function · Top-Down', '透過 Factory create 子元件、config_db::get 讀取配置'],
                ['connect_phase', 'Function · Bottom-Up', '連接 TLM Port/Export/Imp 與 RAL Predictor'],
                ['end_of_elaboration_phase', 'Function · Bottom-Up', 'print_topology()、鎖定最終參數'],
                ['run_phase (及 12 sub-phases)', 'Task · Parallel', 'raise/drop_objection、啟動 Sequence、Driver/Monitor 運行'],
                ['extract / check / report_phase', 'Function · Bottom-Up', 'Scoreboard 餘留佇列檢查、列印 PASS/FAIL 統計'],
            ],
        },
        code: `task run_phase(uvm_phase phase);
  phase.raise_objection(this, "Start main sequence");
  phase.phase_done.set_drain_time(this, 50ns);
  main_seq.start(env.agent.sequencer);
  phase.drop_objection(this, "Finish main sequence");
endtask`,
    },
    {
        id: 'uvm-tlm-ral',
        category: 'UVM TLM & RAL',
        title: 'TLM 連線方向口訣與 RAL 六大存取方法',
        summary: '連線口訣：發起端呼 connect(接收端) → Port.connect(Export/Imp)；跨階層向外連 Port.connect(ParentPort)，向內連 ParentExport.connect(ChildImp)。',
        table: {
            headers: ['RAL API', '存取路徑', '對 DUT 與 Mirror 的影響'],
            rows: [
                ['reg.write(status, val)', 'Frontdoor（經 Adapter/Bus）', '發起真實匯流排寫入，完成後更新 Mirror'],
                ['reg.read(status, val)', 'Frontdoor（經 Adapter/Bus）', '發起匯流排讀取並可自動比對 Mirror'],
                ['reg.mirror(status, UVM_CHECK)', 'Frontdoor / Backdoor', '讀回 DUT 並與模型預期值比對，不符報 UVM_ERROR'],
                ['reg.predict(val)', '僅模型（零耗時）', '直接更新 RAL Mirror（Explicit Predictor 核心）'],
                ['reg.poke(status, val)', 'Backdoor（HDL 路徑，零耗時）', '強制寫入 RTL 暫存器（可繞過 RO 權限）並更新 Mirror'],
                ['reg.peek(status, val)', 'Backdoor（HDL 路徑，零耗時）', '直接讀取 RTL 節點不消耗匯流排週期'],
            ],
        },
        code: `// 標準 Explicit Predictor 接線
function void connect_phase(uvm_phase phase);
  super.connect_phase(phase);
  reg_model.default_map.set_sequencer(apb_agt.sqr, apb_adapter);
  reg_model.default_map.set_auto_predict(0);
  apb_agt.mon.ap.connect(apb_predictor.bus_in);
endfunction`,
    },
    {
        id: 'amba-debug',
        category: 'AMBA / SoC 除錯檢核',
        title: 'APB / AHB / SPI 驗證除錯快速 Checklist',
        summary: '抓波型除錯時，優先檢查 Reset 釋放對齊、控制訊號 X 態傳播、Wait State 穩定性與 1KB/4KB 邊界。',
        table: {
            headers: ['協定 / 領域', '必檢關鍵規則', '高頻 Bug 症狀'],
            rows: [
                ['APB3 / APB4', 'SETUP 1 拍後必進 ACCESS；PREADY=0 時位址／寫資料穩定', 'Master 在 Wait State 提早撤掉 PSEL 或改 PWDATA'],
                ['AHB-Lite', '2-Cycle ERROR（先 HREADY=0 再 HREADY=1）；不可跨 1KB Burst 邊界', 'Slave 單拍回 ERROR 導致管線化下筆交易誤執行'],
                ['SPI Mode 0/3', 'CPOL/CPHA 決定空閒電位與取樣緣；傳輸期間 CS_n 全程拉低', 'CS_n 提早拉高截斷最後 bit、MISO 差半拍錯位'],
                ['Clock / Reset', '異步重置須 2-FF 同步釋放；跨時脈單 bit 用 2-FF、多 bit 用 Gray FIFO', 'Reset 釋放邊緣違規導致部分 FF 沒解鎖出現 X 態'],
            ],
        },
        code: `// 異步重置同步釋放（Async Assert, Sync Deassert）
always_ff @(posedge clk or negedge async_rst_n) begin
  if (!async_rst_n) begin
    rst_sync_ff1 <= 1'b0;
    rst_sync_n   <= 1'b0;
  end else begin
    rst_sync_ff1 <= 1'b1;
    rst_sync_n   <= rst_sync_ff1;
  end
end`,
    },
];

export default function DvCheatSheetPage() {
    const [query, setQuery] = useState('');
    const [activeCat, setActiveCat] = useState('all');

    const categories = useMemo(() => ['all', ...CHEATSHEET_SECTIONS.map(s => s.category)], []);
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return CHEATSHEET_SECTIONS.filter(sec => {
            if (activeCat !== 'all' && sec.category !== activeCat) return false;
            if (!q) return true;
            const hay = `${sec.category} ${sec.title} ${sec.summary} ${sec.code} ${JSON.stringify(sec.table)}`.toLowerCase();
            return hay.includes(q);
        });
    }, [query, activeCat]);

    return (
        <div className="chapter-page animate-in" style={{ maxWidth: '960px', margin: '0 auto' }}>
            <div className="chapter-tag soc" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <BookMarked size={14} /> 離線隨身工程手冊
            </div>
            <h1 style={{ marginBottom: '10px' }}>DV 工程師隨身速查手冊</h1>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '20px', lineHeight: 1.7 }}>
                濃縮 SystemVerilog、CRV、SVA、UVM Phase/TLM/RAL 與 AMBA 除錯必備語法與口訣，支援離線關鍵字秒搜與一鍵複製範本。
            </p>

            <div className="card" style={{ marginBottom: '20px', padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-border)', borderRadius: '8px', padding: '8px 12px', marginBottom: '12px' }}>
                    <Search size={15} color="var(--color-text-muted)" />
                    <input
                        type="search"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="搜尋速查關鍵字（例如：solve before、|=>、mirror、2-Cycle ERROR、always_ff）..."
                        aria-label="搜尋 DV 速查手冊"
                        style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--color-text-primary)', fontSize: '0.88rem', outline: 'none' }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            type="button"
                            className={`btn ${activeCat === cat ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ fontSize: '0.78rem', padding: '5px 10px' }}
                            onClick={() => setActiveCat(cat)}
                        >
                            {cat === 'all' ? '全部分類' : cat}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {filtered.map(sec => (
                    <section key={sec.id} className="card">
                        <div className="chapter-tag sv" style={{ marginBottom: '8px' }}>{sec.category}</div>
                        <h2 style={{ marginBottom: '8px' }}>{sec.title}</h2>
                        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '14px' }}>{sec.summary}</p>
                        {sec.table && (
                            <table className="info-table" style={{ marginBottom: '14px' }}>
                                <thead>
                                    <tr>{sec.table.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
                                </thead>
                                <tbody>
                                    {sec.table.rows.map((row, ri) => (
                                        <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        {sec.code && <CodeBlock code={sec.code} lang="verilog" title={`${sec.category} 常用範本`} />}
                    </section>
                ))}
                {filtered.length === 0 && (
                    <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
                        <p style={{ color: 'var(--color-text-secondary)' }}>找不到相符的速查條目，請嘗試其他關鍵字。</p>
                    </div>
                )}
            </div>
        </div>
    );
}
