// Domains 4-5 (Memory & DMA, High-Speed SerDes / Die-to-Die)
// Educational engineering reference & deterministic frontend model.

export const IP_PROTOCOLS_PART2 = Object.freeze([
    // ==================== DOMAIN 4: MEMORY & DMA ====================
    {
        id: 'ddr4-ddr5',
        domainId: 'memory',
        tier: 'free',
        name: 'DDR4 / DDR5 / LPDDR5',
        subtitle: 'Bank Group 交錯、Row Hit/Miss 時序（tRCD/tRP/tRAS）、Refresh 與 PHY Training',
        speedClass: '3200 – 8533 MT/s',
        learningTips: [
            '把 DRAM 想像成一個 3D 圖書館：Channel → Rank → Bank Group → Bank → Row（Page）→ Column。存取任何資料前必先 ACTIVATE 開啟該 Row，換 Row 前必先 PRECHARGE 關掉舊 Row！',
            '不要死背 40 個時序參數！先掌握「黃金 6 參數」：tRCD（開頁到讀寫）、tCL/tRL（讀延遲）、tRP（關頁時間）、tRAS（頁最少開多久）、tFAW（四次啟動視窗）、tRFC（刷新停擺時間）。',
            'DDR5 相較 DDR4 的 4 個必考大變革：單 DIMM 拆雙 32-bit 獨立子通道、Same-Bank Refresh（刷單一 Bank 不停整個 Rank）、On-Die ECC、DFE 接收等化。',
        ],
        keySignals: [
            { signal: 'ACT_n / RAS / CAS / WE', role: '指令解碼：ACTIVATE、READ、WRITE、PRECHARGE、REFRESH' },
            { signal: 'BG / BA / A[17:0]', role: 'Bank Group / Bank 位址與分時多工之 Row/Column 位址' },
            { signal: 'DQ / DQS / DM_n', role: '雙倍資料率資料線、來源同步差分選通時脈（Write Leveling / Read Gate Training 關鍵）' },
        ],
        mermaid: `stateDiagram-v2
    [*] --> Idle: Power-Up & ZQ Cal
    Idle --> BankActive: ACT (wait tRCD)
    BankActive --> Reading: RD (CAS Latency tCL)
    BankActive --> Writing: WR (Write Latency tCWL)
    Reading --> BankActive: Burst Done (Row Hit!)
    Writing --> BankActive: Burst Done (wait tWR)
    BankActive --> Idle: PRE (wait tRP)
    Idle --> Refreshing: REF (wait tRFC)
    Refreshing --> Idle: Refresh Done`,
        bugTraps: [
            '只測 Row Hit（連續同頁存取）看起來頻寬很美，結果隨機位址 Row Miss（Conflict）時違反 tRP / tRAS / tFAW 時序！',
            'Read-to-Write（tRTW）或 Write-to-Read（tWTR）切向間隔不足，導致 DQ/DQS 雙向匯流排對打。',
            '忘記驗證高溫 Refresh（tREFI 減半）與 Low-Power Self-Refresh Entry/Exit 期間未完成請求的排程。',
        ],
        svaChecklist: `// DRAM 控制器必檢時序 SVA（依 JEDEC 規格參數化）：
// 1. ACT -> RD/WR >= tRCD；ACT -> PRE >= tRAS；PRE -> ACT >= tRP
// 2. 任意 tFAW 視窗內同一 Rank 最多只能發出 4 次 ACTIVATE
// 3. tREFI 週期內必須保證發出 Refresh（或累積不超過 JEDEC 上限 8 次延遲刷新）`,
        quiz: [
            {
                question: '當 DDR 記憶體控制器要讀取的目標位址位於同一個 Bank 的「不同 Row（Row Miss / Page Conflict）」時，必須依序執行哪三個指令與等待哪些核心時序？',
                options: [
                    '直接發 RD，等 tCL 即可',
                    '先 PRECHARGE 關閉舊 Row（等 tRP）→ 再 ACTIVATE 開啟新 Row（等 tRCD）→ 最後發 READ（等 tCL 拿到資料）',
                    '先 REFRESH → 再 WRITE → 再 READ',
                    '只需發 ACTIVATE，硬體會自動忽略舊 Row',
                ],
                answer: 1,
                explanation: 'Row Conflict 代價最高（tRP + tRCD + tCL），這也是為何高效能記憶體控制器會採用 FR-FCFS 排程與 Bank Group Interleaving 來隱藏延遲。',
            },
            {
                question: '為什麼 DDR 驗證工程師必須特別關注 tWTR（Write-to-Read）與 tRTW（Read-to-Write）切向延遲？',
                options: [
                    '因為 DDR 寫入和讀取使用完全獨立的單向腳位',
                    '因為 DQ 與 DQS 是雙向共享匯流排，讀寫方向切換若未預留足夠 Turnaround 時間，Controller 與 DRAM 會同時驅動匯流排造成資料損毀',
                    '只影響省電模式，不影響功能正確性',
                    '因為 JEDEC 禁止先寫後讀',
                ],
                answer: 1,
                explanation: 'DQ/DQS 為雙向匯流排且具飛行時間延遲，因此記憶體排程器常會將多筆 Write 批次聚合（Write Batching）以減少讀寫切換開銷並避免匯流排對打。',
            },
        ],
    },
    {
        id: 'dma-scatter-gather',
        domainId: 'memory',
        tier: 'pro',
        name: 'DMA / Scatter-Gather 引擎',
        subtitle: '鏈結串列 Descriptor、非對齊搬移、跨 4KB 拆包與多通道仲裁',
        speedClass: 'SoC High-Bandwidth Data Mover',
        learningTips: [
            '把 DMA 想成「兩個狀態機的合體」：Descriptor Fetcher（讀鏈結串列腳本）＋ Data Mover（依腳本拆成合法 AXI Burst 搬移資料）。',
            '驗證 DMA 最容易漏掉的 4 個黃金邊界：非對齊源／目的位址（Unaligned Src/Dst 移位拼裝）、長度非 Burst 整數倍、跨 4KB 邊界自動切分、搬到一半軟體 Abort / Pause！',
            'Scoreboard 建法：不要逐拍比對 AXI Burst，而是在「整條 Descriptor Chain 完成後」直接比對源記憶體與目標記憶體的 Byte Array，並額外用 SVA 鎖住每筆 Burst 的合法性！',
        ],
        keySignals: [
            { signal: 'DESC_PTR / NEXT_PTR', role: 'Scatter-Gather 鏈結串列描述子位址與結束旗標（EOL）' },
            { signal: 'SRC / DST / LEN', role: '單筆搬移起點、終點、位元組長度與 1D/2D Stride 設定' },
            { signal: 'CH_ARB / IRQ_DONE', role: '多通道權重輪詢仲裁與完成／錯誤中斷通知' },
        ],
        mermaid: `flowchart LR
    CPU["CPU 寫入 Descriptor Chain"] --> FETCH["DMA Fetch Descriptor"]
    FETCH --> SPLIT["位址對齊 & 4KB 拆包器"]
    SPLIT --> RD["AXI Read Burst -> Internal FIFO"]
    RD --> ALIGN["Byte Shifter / Packing"]
    ALIGN --> WR["AXI Write Burst (精準 WSTRB)"]
    WR --> NEXT{"還有 Next Desc?"}
    NEXT -- "Yes" --> FETCH
    NEXT -- "No" --> IRQ["寫回 Status + 發出 IRQ"]`,
        bugTraps: [
            'Src 位址 offset=1、Dst 位址 offset=3 時，內部 Byte Barrel Shifter 漏處理尾端殘餘位元組，導致最後 1–3 bytes 寫錯或覆蓋鄰近記憶體（Buffer Overrun）！',
            '最後一筆 Write Burst 還沒收到 BRESP（還在 Interconnect 路上）就提早拉起 DMA_DONE 中斷，CPU 讀到舊資料。',
            'Descriptor Fetch 遇到匯流排 SLVERR/DECERR 時，內部 FIFO 殘留資料未清空，污染下一次啟動的搬移。',
        ],
        svaChecklist: `// DMA 因果紅線：DMA_DONE 中斷必須在最後一筆寫入交易收到 BVALID && BREADY 之後才能觸發
// 覆蓋率必備 Cross：Src_Offset[0..3] x Dst_Offset[0..3] x Len_Edge(1B, 3B, 4KB-1, 4KB+7) x Bus_Error`,
        quiz: [
            {
                question: '在驗證一個支援 AXI4 的 Scatter-Gather DMA 引擎時，如果軟體設定從 `0x1000_0FFC` 搬移 64 Bytes 到 `0x2000_0000`，DMA 必須怎麼做？',
                options: [
                    '直接發出一筆 64B 的單一 AXI Burst',
                    '在跨越 0x1000_1000（4KB 邊界）處自動拆分成至少兩筆合法的 AXI Burst（第一筆 4B、後續 60B），同時維持目標端資料連續無誤',
                    '回報錯誤並拒絕所有大於 4B 的搬移',
                    '忽略前 4 Bytes 直接從 0x1000_1000 開始搬',
                ],
                answer: 1,
                explanation: 'AXI4 禁止單一 Burst 跨 4KB 邊界，因此優秀的 DMA 硬體必須內建 4KB Boundary Splitter，並在跨頁邊界無縫銜接資料。',
            },
            {
                question: 'DMA 搬移完成後，為何硬體必須等待最後一筆寫入的 BRESP（Write Response）回來才能拉起完成中斷？',
                options: [
                    '因為不這樣會燒毀匯流排',
                    '確保最後一筆資料已真正到達目標記憶體／同步點，防止 CPU 進入中斷後讀到尚未落盤的舊資料',
                    '因為 BRESP 裡面帶著下一個 Descriptor 的內容',
                    '只是為了拖慢系統效能',
                ],
                answer: 1,
                explanation: 'WLAST 握手僅代表資料離開 DMA 進入互連網；唯有等到 BVALID/BREADY 回應，才代表目標端已接收並對系統可見。',
            },
        ],
    },

    // ==================== DOMAIN 5: HIGH-SPEED SERDES & D2D ====================
    {
        id: 'pcie-gen456',
        domainId: 'high-speed',
        tier: 'free',
        name: 'PCIe Gen4 / Gen5 / Gen6',
        subtitle: '三層架構（Transaction / Data Link / Physical）、Credit 流控、LTSSM 與 Gen6 FLIT',
        speedClass: '16 / 32 / 64 GT/s per Lane',
        learningTips: [
            'PCIe 規格書超過 1,500 頁，千萬別從頭念！永遠用「三層漏斗」學：Transaction Layer（TLP 封包與排序／Credit）、Data Link Layer（ACK/NAK 重傳保不丟包）、Physical Layer（LTSSM 訓練與 SerDes 編碼）。',
            '用一句話記住 PCIe 排序防死鎖鐵律：**Posted（MWr/Msg）永遠可以超越 Non-Posted（MRd）與 Completion，且 Completion 不可擋住 Posted**（否則雙向讀寫立刻死鎖！）。',
            'Gen6 必知 3 大突破：NRZ 改 PAM4 調變、128b/130b 改固定 256B **FLIT Mode**、內建低延遲 FEC 糾錯。',
        ],
        keySignals: [
            { signal: 'TLP (MWr / MRd / CplD)', role: '交易層封包：區分 Posted（不回）、Non-Posted（需 Completion）與 Completion' },
            { signal: 'DLLP (InitFC / UpdateFC / ACK / NAK)', role: '資料鏈路層封包：交換 Flow Control Credits 與 Replay Buffer 重傳確認' },
            { signal: 'LTSSM (Detect→Polling→Config→L0→Recovery)', role: '實體層鏈路訓練與速度切換（Gen1→Gen5/6）、寬度降級狀態機' },
        ],
        mermaid: `flowchart TB
    TL["Transaction Layer: TLP (MWr/MRd/CplD) + Ordering + FC Credits"] --> DLL["Data Link Layer: SeqNum + LCRC + Replay Buffer (ACK/NAK DLLP)"]
    DLL --> PHY["Physical Layer: LTSSM + Scrambling + 128b/130b (Gen6: PAM4 FLIT + FEC)"]
    PHY --> SERDES["High-Speed SerDes Lanes (x1 / x4 / x8 / x16)"]`,
        bugTraps: [
            'Replay Buffer 重傳時遇上 Recovery（EQ 速度重訓），序號（SeqNum）或 ACK/NAK 指標錯亂造成重複提交或丟包！',
            'Flow Control Credit 計算把 Header Credit 與 Data Credit 混淆，或 Completion 切分（RCB 64B/128B）違反 Byte Count 計算規則。',
            '驗證只測 L0 正常傳送，漏測 L0 ↔ Recovery（Speed Change / Lane Degrade）與 L0s/L1 低功耗退出同步。',
        ],
        svaChecklist: `// PCIe 必測驗證支柱：
// 1. Flow Control：發送 TLP 前必須確保對應類型（PH/PD/NPH/NPD/CPLH/CPLD）可用 Credit 足夠
// 2. Data Link Integrity：注入單筆 LCRC 錯誤 -> 觀察接收端送 NAK -> 發送端自 Replay Buffer 精準重傳
// 3. Ordering & Split Completion：大筆 MRd 拆成多筆 CplD 時，Byte Count 與 Lower Address 嚴格遞減對齊`,
        quiz: [
            {
                question: '在 PCIe Data Link Layer 中，當接收端發現收到的 TLP 的 LCRC 校驗錯誤時，如何保證封包不遺失？',
                options: [
                    '直接把錯誤通知作業系統藍屏',
                    '丟棄該錯誤 TLP 並回傳 NAK DLLP（附帶最後正確序號）；發送端收到 NAK 後從本地 Replay Buffer 重傳該筆及之後所有未確認 TLP',
                    '要求上層軟體重新發起整個 DMA',
                    '自動把 Link 速度降回 Gen1 並重開機',
                ],
                answer: 1,
                explanation: 'Data Link Layer 的 Sequence Number + LCRC + Replay Buffer + ACK/NAK 機制讓上層 Transaction Layer 享有可靠的無錯傳輸通道。',
            },
            {
                question: 'PCIe 交易層中為何將 Posted（如 Memory Write）與 Non-Posted（如 Memory Read）的 Flow Control Credits 完全分開管理，且允許 Posted 超越 Non-Posted？',
                options: [
                    '為了讓封包表頭看起來比較整齊',
                    '防止死鎖：當雙方同時發滿 Non-Posted Read 請求時，必須允許 Posted Write 與 Completion 繞過被卡住的 Read 才能讓整個系統疏通',
                    '因為 PCIe 不支援同時進行讀取與寫入',
                    '因為 Posted Write 不需要位址',
                ],
                answer: 1,
                explanation: 'PCIe Producer-Consumer 排序規則的核心是「疏通死鎖同時維護資料因果」：Posted 不能被 Non-Posted 擋住，且 Completion 不能超越在它之前的 Posted（否則會讀到還沒寫完的資料）。',
            },
        ],
    },
    {
        id: 'usb3-usb4',
        domainId: 'high-speed',
        tier: 'pro',
        name: 'USB 3.x / USB4',
        subtitle: 'Host-Centric 端點模型、4 種傳輸類型、LTSSM U0–U3 與雙向全雙工',
        speedClass: '5 / 10 / 20 / 40 / 80 Gbps',
        learningTips: [
            '先抓結構思維：USB 是嚴格的 **Host-Centric（主從樹狀）** 系統，所有資料都流向裝置上的 **Endpoints（EP0 控制端點必備）**。',
            '用表格秒分 4 種傳輸型態：Control（列舉設定）、Bulk（大量可靠，如 SSD）、Interrupt（低延遲週期，如鍵盤）、Isochronous（即時不重傳，如攝影機／音訊）。',
            'USB 3.x 與 PCIe 非常像！同樣有 LTSSM（U0 工作、U1/U2 快速省電、U3 休眠、Recovery）與 Link Credit，會一個就能快速遷移學另一個！',
        ],
        keySignals: [
            { signal: 'PIPE / SerDes TX/RX', role: 'SuperSpeed 全雙工獨立差分發送／接收通道（8b/10b 或 128b/132b）' },
            { signal: 'TP / DP / LMP / ITP', role: 'Transaction Packet、Data Packet、Link Management Packet 與時戳封包' },
            { signal: 'U0 / U1 / U2 / U3', role: '鏈路電源管理狀態（Exit Latency 從微秒級到毫秒級）' },
        ],
        mermaid: `flowchart LR
    HOST["USB Host (xHCI)"] -- "Control / Bulk / Intr / Isoch" --> LINK["Link Layer (Credits + Retry + U0-U3)"]
    LINK --> PHY["SuperSpeed PHY (LFPS + LTSSM)"]
    PHY --> DEV["Device Endpoints (EP0..EP15 IN/OUT)"]`,
        bugTraps: [
            'Isochronous 傳輸錯誤時竟然啟動重傳，反而打亂即時音視訊時槽排程（Isoch 規範明確要求不重傳！）。',
            'U1/U2 快速省電切換時 LFPS（Low Frequency Periodic Signaling）喚醒握手超時，導致裝置無預警斷線重列舉。',
            'Host 端與 Device 端對 ZLP（Zero-Length Packet，當資料剛好是 MaxPacketSize 整數倍時用來標記結束）處理不一致，導致 Bulk 傳輸卡住。',
        ],
        svaChecklist: `// USB3 驗證必檢點：
// 1. Enumeration（EP0 Get Descriptor -> Set Address -> Set Configuration）完整流程
// 2. MaxPacketSize 整數倍傳輸之 ZLP 終止處理
// 3. U0 <-> U1/U2/U3 低功耗頻繁切換同時注入 Bulk/Isoch 流量與 Warm Reset 恢復`,
        quiz: [
            {
                question: '在 USB 傳輸協定中，哪一種傳輸類型保證固定頻寬與低延遲，但發生資料錯誤時「不進行重傳」？',
                options: [
                    'Control Transfer',
                    'Bulk Transfer',
                    'Isochronous Transfer（等時傳輸）',
                    'Interrupt Transfer',
                ],
                answer: 2,
                explanation: '音訊與即時影像寧可接受單幀微小雜訊也不能接受重傳造成的延遲累積，因此 Isochronous 採預約頻寬、無 ACK/重傳設計。',
            },
            {
                question: '在 USB Bulk 傳輸中，當傳送總資料量剛好等於 Endpoint MaxPacketSize 的整數倍時，為何有時必須額外補送一個 ZLP（Zero-Length Packet）？',
                options: [
                    '為了浪費頻寬',
                    '讓接收端明確辨識這筆多封包傳輸已經結束（Short Packet 終止規則），避免接收端無限等待下一個封包',
                    '因為 USB 無法傳送偶數位元組',
                    '用來觸發裝置進入 U3 休眠',
                ],
                answer: 1,
                explanation: 'USB 以「小於 MaxPacketSize 的短封包」作為傳輸結束標記；若長度恰好整除 MaxPacketSize，補送長度為 0 的 ZLP 可明確結束交易。',
            },
        ],
    },
    {
        id: 'ethernet-100g',
        domainId: 'high-speed',
        tier: 'pro',
        name: 'Ethernet（MAC / PCS / 100G + RS-FEC）',
        subtitle: '訊框解剖、FCS/CRC32、PFC 無損流控、64b/66b 與 RS-FEC 前向糾錯',
        speedClass: '1G / 10G / 25G / 100G / 400G / 800G',
        learningTips: [
            '抓分層：MAC 管訊框合法性（Preamble/SFD/DA/SA/Type/Payload/FCS/IPG 與 Pause/PFC）；PCS 管編碼對齊（64b/66b Block Lock、Alignment Markers、Scrambling）；FEC 管高速通道糾錯。',
            '網路晶片驗證一定要熟練 **PFC（Priority-based Flow Control, IEEE 802.1Qbb）**：AI 叢集 RoCEv2 無損乙太網靠它針對 8 個優先權佇列「只暫停爆掉的那一軌」，不影響其他 7 軌！',
            '高速 100G/400G MAC 必練「多封包同拍（Multi-Packet per Cycle / Segmented Interface）」驗證 — 一條 512-bit 匯流排在單一時脈拍內可能同時包含上筆封包結尾（EOP）與下筆封包開頭（SOP）！',
        ],
        keySignals: [
            { signal: 'SOP / EOP / EMPTY / ERR', role: '寬匯流排（64b/256b/512b）封包邊界與尾拍無效位元組標記' },
            { signal: 'FCS (CRC-32) / IPG', role: '訊框尾部 4-Byte 校驗碼與最小 12-Byte 幀間隔（Inter-Packet Gap）' },
            { signal: 'PFC Quanta / RS-FEC', role: '8 軌優先權暫停流控與 Reed-Solomon 前向糾錯碼（高速通道必備）' },
        ],
        mermaid: `flowchart LR
    APP["L2/L3 Packet Engine"] --> MAC["MAC: Frame / FCS CRC32 / IPG / PFC"]
    MAC --> PCS["PCS: 64b/66b + Alignment Markers"]
    PCS --> FEC["RS-FEC (KP4 / KR4 Error Correction)"]
    FEC --> PMA["PMA / PMD High-Speed SerDes"]`,
        bugTraps: [
            '寬匯流排（如 512-bit）遇到最短 64-Byte 背靠背小封包（Line-Rate Min-Size Packets）時，SOP/EOP 狀態機把兩筆封包黏在一起或算錯 IPG Deficit Idle Count！',
            '收到長度 <64B（Runt）或 >MTU（Jabber）或 CRC 錯誤封包時，MAC 沒正確丟棄或統計計數器（MIB Counter）漏加。',
            'PFC Pause Quanta 到期前收到 Quanta=0（提前解除暫停），TX 佇列卻沒立刻恢復發送。',
        ],
        svaChecklist: `// Ethernet 寬匯流排與流控必測矩陣：
// 1. 64B, 65B..127B（遍歷所有 EMPTY 餘數）、1518B、9KB Jumbo Frame 線速背靠背
// 2. 注入 CRC 錯誤、Truncated Frame、Alignment Marker 偏移與 RS-FEC 可糾正／不可糾正錯誤
// 3. 8 軌 PFC 獨立 Pause / Unpause 與 XOFF -> XON 反應時間`,
        quiz: [
            {
                question: '在 AI 資料中心（RoCEv2）網路晶片中，為什麼需要 IEEE 802.1Qbb PFC（Priority-based Flow Control）而非傳統 802.3x PAUSE？',
                options: [
                    '傳統 PAUSE 無法暫停資料發送',
                    '傳統 PAUSE 會把整條實體鏈路所有流量全部卡死（Head-of-Line Blocking）；PFC 可針對 8 個優先權類別獨立暫停擁塞佇列，確保其他優先權流量持續通行',
                    'PFC 可以把乙太網改成無線傳輸',
                    'PFC 不需要 FCS 校驗',
                ],
                answer: 1,
                explanation: 'PFC 是無損乙太網（Lossless Ethernet）的核心，避免單一壅塞類別拖垮整條高速鏈路的控制面與其他低延遲流量。',
            },
            {
                question: '在 100G/400G 高速 MAC 驗證中，為何「64-Byte 最小封包背靠背滿載（Line-Rate）」是最嚴苛的壓力測試之一？',
                options: [
                    '因為 64-Byte 封包比 9KB 封包佔用更多記憶體',
                    '最小封包在寬匯流排下產生最高頻率的 SOP/EOP 邊界切換、同拍多封包交錯、查表吞吐與 IPG 計算壓力，最容易暴露管線控制 Bug',
                    '因為乙太網不支援 64-Byte 封包',
                    '因為 64-Byte 封包沒有目標 MAC 位址',
                ],
                answer: 1,
                explanation: '封包越小，每秒封包數（PPS）越高；資料路徑頻寬相同但所有 Header Parser、FIFO 指標與 SOP/EOP 控制邏輯都在最高頻率滿載翻轉。',
            },
        ],
    },
    {
        id: 'ucie-cxl',
        domainId: 'high-speed',
        tier: 'pro',
        name: 'UCIe & CXL（Chiplet 與記憶體池化）',
        subtitle: 'Die-to-Die PHY Training、Adapter Flit 重傳與 CXL.io / .cache / .mem 三協議',
        speedClass: '32–64 GT/s per Lane (Ultra-Low Latency)',
        learningTips: [
            '抓大趨勢：先進封裝（CoWoS / EMIB）把單顆超大晶片拆成多個 Chiplet，**UCIe** 管「同一封裝內晶片對晶片的超低延遲互連」，**CXL** 管「板級／機櫃級 CPU 與加速器／記憶體池的一致性共享」。',
            '學 UCIe 抓 3 層：Physical Layer（Sideband 協商＋Mainband Calibration/Lane Repair）、D2D Adapter（256B Flit＋CRC/Retry＋參數協商）、Protocol Layer（直接乘載 PCIe / CXL / Streaming）。',
            '學 CXL 記住 3 個子協議分工：**CXL.io**（借用 PCIe 做列舉／設定／DMA）、**CXL.cache**（讓加速器快取主機記憶體）、**CXL.mem**（讓主機像本地 DDR 一樣 Load/Store 存取遠端記憶體池）。',
        ],
        keySignals: [
            { signal: 'UCIe Sideband (SB)', role: '800MHz 低速獨立邊帶通道，負責上電參數交換、訓練握手與錯誤管理' },
            { signal: 'UCIe Mainband + Repair', role: '高速平行資料通道＋冗餘通道切換（Lane Repair 提升先進封裝良率）' },
            { signal: 'CXL.io / .cache / .mem', role: '共享實體層與 256B Flit 的三大子協議（多工仲裁與防死鎖關鍵）' },
        ],
        mermaid: `flowchart TB
    PROTO["Protocol Layer: PCIe / CXL.io / CXL.cache / CXL.mem / Streaming"] --> ADAP["D2D Adapter: 256B Flit + CRC/Retry + Link State (L1/L2)"]
    ADAP --> PHY["UCIe PHY: Sideband Handshake + Mainband Training + Lane Repair"]
    PHY --> PKG["Advanced Packaging (2D / 2.5D Interposer / CoWoS)"]`,
        bugTraps: [
            'UCIe 訓練期間偵測到某條 Mainband Lane 壞掉執行 Lane Repair（切換備援通道）時，Bit Mapping 錯位導致後續 Flit CRC 全炸。',
            'CXL.io、CXL.cache、CXL.mem 三種 Flit 共享同條實體鏈路時，Arbitration/Mux 權重不當造成 CXL.mem 回應饑餓進而引發一致性死鎖。',
            'D2D Adapter Link Reset 或 L1 省電恢復時，Sideband 與 Mainband 狀態機不同步卡死在 Retrain。',
        ],
        svaChecklist: `// UCIe / CXL 驗證重點清單：
// 1. Sideband Parameter Exchange -> Mainband Calibration -> Lane Repair -> Active 完整狀態機
// 2. D2D Adapter Flit CRC 錯誤注入與無損 Retry 恢復（不重複不遺失 Flit）
// 3. CXL.io + .cache + .mem 混合流量壓力與跨協議排序防死鎖測試`,
        quiz: [
            {
                question: 'UCIe 規範為何特別設計獨立的低速 Sideband（邊帶）通道？',
                options: [
                    '用來傳輸高速 AI 張量資料',
                    '在 Mainband 高速通道尚未訓練完成（或進入省電／修復）前，提供可靠通道進行參數協商、訓練狀態同步、Lane Repair 與錯誤通報',
                    '用來取代晶片電源腳位',
                    '只是為了向下相容 UART',
                ],
                answer: 1,
                explanation: '高速 Mainband 上電初期還沒完成時序校準無法傳遞訊息；獨立可靠的 Sideband 是兩顆 Chiplet 在訓練與錯誤恢復期間溝通的生命線。',
            },
            {
                question: '在 CXL 協定家族中，如果 CPU 想透過一般的 Load / Store 指令直接存取插在 CXL 擴充卡上的大容量記憶體池，使用的是哪一個子協議？',
                options: [
                    'CXL.io',
                    'CXL.cache',
                    'CXL.mem',
                    'SPI XIP',
                ],
                answer: 2,
                explanation: 'CXL.mem 讓 Host CPU 以極低延遲直接 Load/Store 裝置端附加記憶體；CXL.cache 則是反向讓裝置端快取 Host 記憶體；CXL.io 負責開機列舉與管理。',
            },
        ],
    },
]);
