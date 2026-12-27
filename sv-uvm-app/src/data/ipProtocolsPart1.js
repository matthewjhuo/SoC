// Universal 5-Step IP Protocol Mastery Playbook + Domains 1-3 (Peripheral, Interconnect, CPU)
// Educational engineering reference & deterministic frontend model.

export const UNIVERSAL_PROTOCOL_PLAYBOOK = Object.freeze([
    {
        step: 1,
        title: '分層拆解（Layering & Boundary）',
        focus: '先看分層邊界，不要從第 1 頁硬啃 bit 定義',
        tactics: [
            '把任何 500 頁 Spec 切成三層：Transaction / Packet（做什麼）、Link / Flow Control（怎麼保證不丟不爆）、Physical / Framing（線上怎麼送）。',
            '先找「Register Map」與「Block Diagram」，15 分鐘內掌握這個 IP 對內接什麼匯流排（APB/AXI/CHI）、對外接什麼腳位或 PHY。',
        ],
    },
    {
        step: 2,
        title: '交易與狀態機抽取（Transaction & FSM）',
        focus: '畫出合法交易生命週期與主狀態機',
        tactics: [
            '列出所有合法交易型態（Read / Write / Posted / Non-Posted / Completion / Snoop / Broadcast）。',
            '把主 FSM（例如 PCIe LTSSM、Cache MOESI、DDR Bank Active/Precharge、I2C Start/Addr/Data/Stop）畫成一頁紙，標出每個轉移的觸發條件與 Timeout。',
        ],
    },
    {
        step: 3,
        title: '流控與背壓（Handshake, Credits & Ordering）',
        focus: '80% 的真實晶片死鎖（Deadlock）都在流控與排序',
        tactics: [
            '辨識背壓機制：Valid/Ready 握手（AXI/Stream）、Clock Stretching（I2C）、Credit 流控（PCIe/CHI/UCIe）或 Pause/PFC（Ethernet）。',
            '畫出排序與防死鎖規則：哪些通道必須獨立不能互擋（例如 PCIe Posted Write 不可被 Non-Posted Read 擋住；AXI 同 ID 保序、異 ID 可亂序）。',
        ],
    },
    {
        step: 4,
        title: '錯誤、異常與重置矩陣（Corner & Recovery）',
        focus: '正常路徑只佔 20% 驗證時間，異常恢復才是資深分水嶺',
        tactics: [
            '建立異常清單：NACK / Bus-Off / CRC Error / Poisoned TLP / ECC 1-bit & 2-bit / Timeout / Mid-Transaction Reset / Low-Power Entry & Exit。',
            '確認每個錯誤發生後，狀態機是否能乾淨回到 IDLE、暫存器錯誤旗標（W1C/RO）與中斷是否正確拉起，且下一筆正常交易不受污染。',
        ],
    },
    {
        step: 5,
        title: '波型優先檢核與 SVA / Coverage 收斂',
        focus: '先看關鍵 5 條波型，再用 SVA 鎖住協議紅線',
        tactics: [
            '不要一次拉 200 條訊號看波型！永遠先拉：Clock/Reset → Valid/Ready 或 Start/Stop → Type/Addr/ID → Data/Payload → Error/Credit。',
            '把 Spec 裡所有「shall / must never」轉成 Concurrent SVA，把「跨模式組合（Burst × Align × Error × Low-Power）」轉成 Cross Covergroup。',
        ],
    },
]);

export const IP_PROTOCOLS_PART1 = Object.freeze([
    // ==================== DOMAIN 1: PERIPHERAL ====================
    {
        id: 'i2c-i3c',
        domainId: 'peripheral',
        tier: 'free',
        name: 'I2C / MIPI I3C',
        subtitle: '雙線開汲極仲裁、Clock Stretching 與高速 I3C 動態定址',
        speedClass: '100 kbps – 12.5 Mbps',
        learningTips: [
            '先抓核心物理特性：I2C 是 Open-Drain（線與 Wired-AND），因此「拉低（0）永遠贏過釋放（1）」— 這是多 Master 仲裁與 Clock Stretching 的全部原理。',
            '學習 I3C 時用「對照法」記 4 個升級點：推挽（Push-Pull）加速、DAA 動態配址、IBI 帶內中斷（省掉額外 IRQ 腳位）、HDR 高資料率模式。',
            '看波型先盯緊 SDA 在 SCL=1 期間的變化：只有 START（下降緣）與 STOP（上升緣）允許 SDA 在 SCL=1 時翻轉，其餘時候必須穩定！',
        ],
        keySignals: [
            { signal: 'SCL', role: '雙向時脈線（開汲極；Slave 可拉低進行 Clock Stretching）' },
            { signal: 'SDA', role: '雙向資料線（高位元 MSB 先送；每 8 bit 後接 1 bit ACK/NACK）' },
            { signal: 'START / Sr / STOP', role: 'SCL=1 時 SDA 下降為 START/Repeated START，上升為 STOP' },
            { signal: 'IBI / CCC (I3C)', role: '帶內中斷（In-Band Interrupt）與通用指令碼（Common Command Code）' },
        ],
        mermaid: `sequenceDiagram
    participant M as I2C Master
    participant S as I2C Slave
    M->>S: START (SCL=1, SDA 1->0)
    M->>S: 7-bit Addr + W(0)
    S-->>M: ACK (SDA=0)
    M->>S: Reg Offset Byte
    S-->>M: ACK (SDA=0)
    M->>S: Repeated START (Sr) + Addr + R(1)
    S-->>M: ACK + Data Byte
    M->>S: NACK + STOP (SCL=1, SDA 0->1)`,
        bugTraps: [
            'Arbitration Lost 後 Master 沒立刻釋放 SDA/SCL 導致整條匯流排死鎖（Bus Hang）。',
            'Slave 在最後一個 Read Byte 沒收到 Master 的 NACK，繼續拉低 SDA 導致 Master 無法送出 STOP（經典 9-clock recovery 問題）。',
            '忽略 SCL Clock Stretching 超時或 Glitch Filter（規格要求濾除 ≤50ns 毛刺）。',
        ],
        svaChecklist: `// I2C 資料穩定性核心精神（非 START/STOP 時，SCL 高電位期間 SDA 不得翻轉）
property p_i2c_sda_stable_during_scl_high;
  @(posedge sample_clk) disable iff (!rst_n)
  (scl && $past(scl) && !is_start && !is_stop) |-> $stable(sda);
endproperty`,
        quiz: [
            {
                question: '在 I2C 多主機（Multi-Master）同時發起傳輸時，兩個 Master 同時送出位址，仲裁（Arbitration）如何決定誰勝出？',
                options: [
                    '時脈較慢的 Master 自動勝出',
                    '由於 Open-Drain 線與特性，送出 0（拉低）的 Master 勝出；送出 1 卻偵測到 SDA 為 0 的 Master 判定失利並立即轉為釋放監聽',
                    '必須靠外部獨立的 Arbiter 晶片決定',
                    '兩者同時發出 STOP 重新開始',
                ],
                answer: 1,
                explanation: 'I2C 採用非破壞性逐位元仲裁：當 Master A 送 0、Master B 釋放為 1 時，匯流排電位被拉低為 0；B 採樣發現 SDA 與自己送出的不符即退出，A 的封包完全不受破壞。',
            },
            {
                question: 'I2C 讀取暫存器的標準組合交易（先寫 Reg Offset 再讀 Data）為何常使用 Repeated START（Sr）而非先 STOP 再 START？',
                options: [
                    '因為 Slave 收到 STOP 會自動斷電',
                    'Repeated START 可在不釋放匯流排控制權的情況下切換讀寫方向，避免中途被其他 Master 搶走匯流排破壞暫存器指標',
                    'Repeated START 可以把傳輸速率提升 10 倍',
                    '因為 I2C 不支援連續發送兩個 STOP',
                ],
                answer: 1,
                explanation: '若中途送出 STOP，另一個 Master 可能插隊改寫同一個 Slave 的內部指標；使用 Sr 可確保「設定位址＋讀取資料」具原子性。',
            },
        ],
    },
    {
        id: 'uart-rs485',
        domainId: 'peripheral',
        tier: 'pro',
        name: 'UART / RS-485',
        subtitle: '非同步 16x 過採樣、時脈容忍度（Baud Drift）與硬體流控',
        speedClass: '9.6 kbps – 12 Mbps',
        learningTips: [
            '抓本質：UART 沒有共用時脈線！學習重點永遠是「接收端如何用 Start Bit 下降緣重新同步，並在每個 bit 正中央取樣」。',
            '手算一次時脈漂移極限：10-bit 訊框（1 Start + 8 Data + 1 Stop）累積誤差不能超過 ±0.5 bit，因此 TX 與 RX 總時脈誤差上限約 ±3%~±4%（單邊通常抓 ±1.5%~±2%）。',
            '實務必看 FIFO Watermark + RTS/CTS 硬體流控與 RS-485 半雙工方向切換（DE/RE Turnaround Time）。',
        ],
        keySignals: [
            { signal: 'TXD / RXD', role: '非同步資料線（Idle=1, Start=0, LSB first, Optional Parity, Stop=1）' },
            { signal: 'RTS_n / CTS_n', role: '硬體流控（Request/Clear To Send），防止接收 FIFO Overrun' },
            { signal: 'DE / RE_n (RS-485)', role: '差分收發器致能控制，必須等最後一個 Stop Bit 送完才能關閉 DE' },
        ],
        mermaid: `flowchart LR
    IDLE["Idle (High)"] --> START["Start Bit (Low)"]
    START --> DATA["Data Bits 0..7 (LSB First)"]
    DATA --> PAR["Parity (Optional)"]
    PAR --> STOP["Stop Bit (High)"]
    STOP --> IDLE`,
        bugTraps: [
            'RS-485 在 TX FIFO 一清空就立刻關掉 DE，結果 Shift Register 裡最後一個 byte 還沒送完就被截斷！',
            '測試只跑完美 0 ppm 理想 Baud Rate，沒測 ±2.5% 時脈偏移與 Fractional Baud Divider 抖動。',
            '同時觸發 Break Condition（連續低電位）與 Framing Error 時，RX FSM 卡死無法恢復接收下筆資料。',
        ],
        svaChecklist: `// RTS/CTS 流控驗證：CTS_n 拉高（不可送）後，TX 完成當前 byte 後不得啟動新 Start Bit
// 實務同時需覆蓋：Baud +/-2.5% 偏移、Parity Error、Framing Error、FIFO Overrun 與 Break Recovery`,
        quiz: [
            {
                question: '為什麼標準 UART 接收器通常使用 16x Baud Clock 進行過採樣（Oversampling）？',
                options: [
                    '為了讓傳輸速度變快 16 倍',
                    '為了在無共用時脈下精準偵測 Start Bit 下降緣、濾除雜訊，並將後續每個資料位元的取樣點對齊在 bit 正中央（第 7/8/9 tick）',
                    '因為 UART 每個封包固定有 16 個資料位元',
                    '為了同時相容 SPI 協定',
                ],
                answer: 1,
                explanation: '16x 過採樣讓接收端能以 1/16 bit 的解析度對齊 Start Bit 邊緣，再每 16 個 tick 於位元中央多數決取樣，大幅提高抗時脈漂移與抗雜訊能力。',
            },
            {
                question: '在半雙工 RS-485 驗證中，發送完成後何時才能將 Driver Enable（DE）拉低切換回接收模式？',
                options: [
                    '寫入 TX FIFO 的最後一筆資料後立刻拉低',
                    'TX FIFO 變空（TX_EMPTY）時立刻拉低',
                    '必須等待 Shift Register 送完最後一個位元與完整 Stop Bit（TX_SHIFT_EMPTY / Transmitter Idle）後才可拉低',
                    '隨時都可以拉低，硬體會自動延遲',
                ],
                answer: 2,
                explanation: 'TX FIFO 空只代表資料已移入移位暫存器，線路上仍有最後一個 byte 正在傳送；提早關閉 DE 會直接截斷封包尾部導致對端 Framing Error。',
            },
        ],
    },
    {
        id: 'spi-qspi-ospi',
        domainId: 'peripheral',
        tier: 'pro',
        name: 'SPI / QSPI / OSPI Flash',
        subtitle: '4 種時脈模式、Dual/Quad/Octal I/O、Dummy Cycles 與 XIP 記憶體映射',
        speedClass: '10 MHz – 200 MHz DDR',
        learningTips: [
            '口訣記 CPOL/CPHA：CPOL 決定空閒電位（0 低 / 1 高）；CPHA=0 在第一緣取樣、CPHA=1 在第二緣取樣（實務 90% 用 Mode 0 與 Mode 3）。',
            '進階 QSPI/OSPI 拆成 5 個固定階段：Instruction → Address → Mode/Alt → Dummy Cycles（高頻關鍵！）→ Data。',
            '驗證 XIP（Execute-in-Place）時，把 AHB/AXI 讀請求轉成自動 QSPI 序列，並特別測試「XIP 讀到一半軟體切換成 Register Command 模式」的仲裁。',
        ],
        keySignals: [
            { signal: 'SCLK / CS_n', role: '主機時脈與低電位有效片選（CS_n 拉高即界定一筆封包結束）' },
            { signal: 'IO[3:0] / IO[7:0]', role: '單線 MOSI/MISO 或 Dual/Quad/Octal 雙向資料線（需檢核 Tri-state Turnaround）' },
            { signal: 'DQS (OSPI DDR)', role: '高頻雙倍資料率下的資料選通時脈（Data Strobe）' },
        ],
        mermaid: `flowchart LR
    CS["CS_n Fall"] --> CMD["1. Instruction (1/4/8-line)"]
    CMD --> ADDR["2. Address (24/32-bit)"]
    ADDR --> DUMMY["3. Dummy Cycles (Tri-state Turnaround)"]
    DUMMY --> DATA["4. Data Burst (SDR / DDR)"]
    DATA --> END["CS_n Rise"]`,
        bugTraps: [
            'CS_n 在最後一個 SCLK 緣還沒結束就提早拉高（tCSH 違規），導致 Flash 沒寫入最後一個 bit。',
            'Quad Read 切換輸出轉輸入時沒有留足 Dummy Cycles，造成 Controller 與 Flash 雙向腳位對打（Bus Contention / X 態）。',
            'Flash Write Enable（WREN 0x06）與 Page Program 後未輪詢 Status Register WIP bit 就直接發下一筆讀寫。',
        ],
        svaChecklist: `// 檢查 CS_n 釋放後兩筆交易間必須滿足最小 Deselect 時間 (tSHSL)
property p_spi_cs_min_high;
  @(posedge clk) disable iff (!rst_n)
  $rose(cs_n) |-> cs_n[*MIN_CS_HIGH_CYC];
endproperty`,
        quiz: [
            {
                question: '高速 QSPI Flash 讀取（如 Fast Read Quad I/O 0xEB）中，Address 與 Data 之間插入 Dummy Cycles 的主要工程原因為何？',
                options: [
                    '單純用來降低平均功耗',
                    '提供 Flash 內部陣列讀取建立時間，並讓雙向 IO[3:0] 安全完成 Master 輸出轉 Slave 輸出的三態切換避免匯流排對打',
                    '用來傳輸 CRC 校驗碼',
                    '因為 SPI 規範禁止偶數個時脈週期',
                ],
                answer: 1,
                explanation: '高頻下 Flash 需要數個週期完成內部感測放大，且雙向腳位由 Controller 驅動轉為 Flash 驅動時需要 turnaround window，否則兩端同時驅動會產生 Bus Contention。',
            },
            {
                question: '在 SPI Mode 0（CPOL=0, CPHA=0）中，資料何時取樣與何時切換？',
                options: [
                    'SCLK 下降緣取樣、上升緣切換',
                    'SCLK 空閒為低電位，第一個邊緣（上升緣）取樣、第二個邊緣（下降緣）切換下一個位元',
                    'SCLK 空閒為高電位，上升緣取樣',
                    '只在 CS_n 上升緣取樣',
                ],
                answer: 1,
                explanation: 'CPOL=0 表示空閒時 SCLK=0，第一緣為上升緣；CPHA=0 表示在第一緣取樣、第二緣移出下一個位元。',
            },
        ],
    },
    {
        id: 'can-canfd',
        domainId: 'peripheral',
        tier: 'pro',
        name: 'CAN / CAN-FD',
        subtitle: '車用差分非破壞性仲裁、Bit Stuffing 與 Error Confinement 狀態機',
        speedClass: '1 Mbps (CAN) / 8 Mbps (CAN-FD Data)',
        learningTips: [
            '車用必考三支柱：ID 越小優先權越高（Dominant 0 蓋過 Recessive 1）、每 5 個相同位元插 1 個反向 Stuff Bit、TEC/REC 錯誤計數狀態機。',
            '學 CAN-FD 抓住兩個關鍵差異：Payload 從 8 Bytes 擴增到 64 Bytes，且在 BRS=1 時「資料段切換到更高 Baud Rate（雙速傳輸）」。',
            '驗證重點永遠不是只傳正常封包，而是故意注入 CRC/Stuff/Bit Error，驗證節點從 Error Active → Error Passive → Bus-Off 及恢復流程！',
        ],
        keySignals: [
            { signal: 'CAN_TX / CAN_RX', role: '連接收發器（0=Dominant 顯性優先，1=Recessive 隱性）' },
            { signal: 'SOF / Arb ID / BRS', role: '幀起始、11/29-bit 優先權 ID、CAN-FD 速率切換位元（Bit Rate Switch）' },
            { signal: 'TEC / REC', role: '發送／接收錯誤計數器（>127 進 Error Passive，TEC>255 進 Bus-Off）' },
        ],
        mermaid: `stateDiagram-v2
    [*] --> ErrorActive: Reset (TEC=0, REC=0)
    ErrorActive --> ErrorPassive: TEC > 127 or REC > 127
    ErrorPassive --> ErrorActive: TEC <= 127 and REC <= 127
    ErrorPassive --> BusOff: TEC > 255
    BusOff --> ErrorActive: 128 x 11 Recessive Bits`,
        bugTraps: [
            'CAN-FD 在 BRS 位元的取樣點切換時脈除頻器時產生毛刺或相位對齊偏差，導致高頻 Data Phase 全面 CRC 失敗。',
            '誤把 Stuff Bits 算入 CRC 計算（經典 CAN 不計，但 CAN-FD 的 Fixed Stuff Bits 規則不同，務必對照 ISO 11898-1:2015）。',
            '節點進入 Bus-Off 後沒切斷 TX 驅動仍持續干擾車用匯流排。',
        ],
        svaChecklist: `// 驗證 Bus-Off 安全紅線：一旦進入 BUS_OFF 狀態，節點在恢復前絕對不可拉低 CAN_TX (Dominant 0)
property p_can_busoff_silent;
  @(posedge clk) disable iff (!rst_n)
  (node_state == BUS_OFF) |-> (can_tx == 1'b1);
endproperty`,
        quiz: [
            {
                question: '在 CAN 匯流排上，節點 A（ID=0x105）與節點 B（ID=0x120）同時發起傳送，誰會贏得仲裁？',
                options: [
                    'ID 較大的節點 B（0x120）',
                    'ID 較小的節點 A（0x105），因為第一個不同位元處 A 送出顯性 0 而 B 送出隱性 1',
                    '兩者碰撞後隨機退避重傳',
                    '由節點位址決定與 ID 無關',
                ],
                answer: 1,
                explanation: 'CAN 採非破壞性顯性（0）優先仲裁，從 MSB 逐位元比對，ID 數值越小的訊息優先權越高，勝出節點完全無延遲繼續傳送。',
            },
            {
                question: 'CAN 節點的 TEC（Transmit Error Counter）超過 255 後會進入哪個狀態？其強制行為為何？',
                options: [
                    'Error Passive，繼續正常發送',
                    'Bus-Off，必須停止發送任何顯性位元以免拖垮整條車用匯流排，並依規範計數 128 次 11 個連續隱性位元後才允許恢復',
                    '自動重設整顆 MCU',
                    '切換成 UART 模式',
                ],
                answer: 1,
                explanation: 'Fault Confinement 是車用安全的基石：故障節點進入 Bus-Off 必須自我隔離，保護同匯流排上的煞車／轉向等關鍵 ECU。',
            },
        ],
    },

    // ==================== DOMAIN 2: ON-CHIP INTERCONNECT ====================
    {
        id: 'amba-axi4',
        domainId: 'interconnect',
        tier: 'free',
        name: 'AMBA AXI4 / AXI-Stream',
        subtitle: '5 獨立通道、Valid/Ready 防死鎖、ID 排序、Outstanding 與 4KB 邊界',
        speedClass: '200 MHz – 2 GHz On-Chip',
        learningTips: [
            '記住 AXI 靈魂鐵則：「VALID 絕不可依賴 READY；VALID 一旦拉高，在 READY 拉高前所有 payload 必須保持穩定（不可反悔撤銷）！」',
            '用 4 個關鍵詞貫通 AXI4 驗證：Outstanding（多筆在途）、Out-of-Order（不同 ID 可亂序、同 ID 必須保序）、4KB Boundary（Burst 不可跨頁）、Narrow/Unaligned Transfer（WSTRB 遮罩）。',
            'AXI-Stream 就是把 AXI 的資料通道抽出來做點對點串流（TVALID/TREADY/TDATA/TLAST/TKEEP），非常適合 AI NPU、ISP 影像與封包引擎。',
        ],
        keySignals: [
            { signal: 'AW / W / B (Write)', role: '寫入三通道：位址、資料（含 WSTRB/WLAST）與回應（BRESP）' },
            { signal: 'AR / R (Read)', role: '讀取兩通道：位址與回傳資料（含 RLAST/RRESP）' },
            { signal: 'AWID / ARID / BID / RID', role: '交易識別碼：同 ID 保序，不同 ID 支援亂序回應提升頻寬' },
        ],
        mermaid: `flowchart LR
    M["AXI4 Master"] -- "AW (Addr/Len/ID)" --> S["AXI4 Slave / Interconnect"]
    M -- "W (Data/Strb/Last)" --> S
    S -- "B (Resp/ID)" --> M
    M -- "AR (Addr/Len/ID)" --> S
    S -- "R (Data/Last/Resp/ID)" --> M`,
        bugTraps: [
            '死鎖（Deadlock）：Master 等 AWREADY 才拉 AWVALID，而 Slave 等 AWVALID 才拉 AWREADY — 雙邊互等卡死！',
            'Slave 在最後一筆 WLAST 還沒握手完成前就提前回傳 BVALID 寫回應（違反 AXI4 因果規則）。',
            'INCR Burst 起始位址 0xFFC 搭配 len=3（4 beats × 4B），跨越 4KB（0x1000）邊界違反協定。',
        ],
        svaChecklist: `// AXI4 黃金穩定性斷言：AWVALID=1 且 AWREADY=0 時，下一拍必須維持 AWVALID 與位址控制不變
property p_axi_aw_stable;
  @(posedge aclk) disable iff (!aresetn)
  (awvalid && !awready) |=> (awvalid && $stable(awaddr) && $stable(awlen) && $stable(awid));
endproperty`,
        quiz: [
            {
                question: '在 AMBA AXI4 寫入交易中，Slave 何時才可以拉高 BVALID 回傳寫回應？',
                options: [
                    '只要收到 AWVALID 握手後就可以立刻回 BVALID',
                    '必須在該筆交易的寫入位址（AW）與最後一拍寫入資料（W 且 WLAST=1）都完成握手之後才可拉高 BVALID',
                    '必須等所有 Outstanding 讀取都結束',
                    '可以在 WVALID 之前先預回 BVALID',
                ],
                answer: 1,
                explanation: 'AXI4 嚴格規定寫回應 BVALID 必須依賴 AW 與完整 W（含 WLAST）握手完成；另外 W 資料可以先於 AW 位址送出，但 B 回應絕不可早於兩者。',
            },
            {
                question: '為什麼 AXI4 規範禁止單一 Burst 交易跨越 4KB 位址邊界？',
                options: [
                    '因為所有 DDR 記憶體容量都只有 4KB',
                    '確保單一 Burst 永遠只落在同一個 4KB 最小位址解碼區間內，避免一筆交易跨到兩個不同 Slave 造成 Interconnect 拆包與死鎖',
                    '因為 AWADDR 只有 12 bits',
                    '為了強制所有 Burst 長度必須為 1',
                ],
                answer: 1,
                explanation: 'AMBA Interconnect 以 4KB 為最小位址解碼粒度，禁止 Burst 跨 4KB 可保證整筆交易由單一 Slave 處理，簡化匯流排路由與原子性。',
            },
        ],
    },
    {
        id: 'amba-chi',
        domainId: 'interconnect',
        tier: 'pro',
        name: 'AMBA CHI（Coherent Hub Interface）',
        subtitle: '多核伺服器／AI SoC 的分層一致性互連、Credit 流控與 Snoop 重試',
        speedClass: 'High-Core-Count Mesh / NoC',
        learningTips: [
            '把 CHI 想成「把 AXI 升級成封包化、Credit 流控、支援 Mesh NoC 的一致性匯流排」，它不再用 VALID/READY，而是用 L-Credit！',
            '先背熟 3 種節點角色：RN（Request Node，如 CPU/GPU）、HN（Home Node，一致性總管＋SLC 快取）、SN（Slave Node，DDR 控制器）。',
            '驗證 CHI 的核心思維是「三向握手與 Retry」：REQ → RSP(RetryAck) → PCRDGrant → 重送 REQ，以及 HN 發出 SNP（Snoop）給其他 RN 維護 MOESI 一致性。',
        ],
        keySignals: [
            { signal: 'REQ / RSP / DAT / SNP', role: '4 條獨立虛擬通道：請求、回應、資料、嗅探（防協議層死鎖）' },
            { signal: 'FLITV / LCRDV', role: '封包有效與 Link-Layer Credit 歸還（取代傳統 Ready 背壓）' },
            { signal: 'TxnID / SrcID / TgtID', role: '多跳 Mesh 路由與全系統 Outstanding 交易追蹤鍵' },
        ],
        mermaid: `sequenceDiagram
    participant RN0 as RN-F (CPU0)
    participant HN as HN-F (Home Node)
    participant RN1 as RN-F (CPU1)
    RN0->>HN: REQ: ReadShared (Addr X)
    HN->>RN1: SNP: SnpShared (Addr X)
    RN1-->>HN: DAT: SnpRespData (Dirty Line)
    HN-->>RN0: DAT: CompData_SC (Line X)
    RN0->>HN: RSP: CompAck`,
        bugTraps: [
            'RN 在收到 CompData 後忘記送 CompAck，導致 HN 的 Hazard Tracker 永遠鎖住該 Cache Line 造成整顆晶片掛死。',
            'L-Credit 歸還計數溢位或漏還，在長時間壓力回歸（10 萬筆後）才爆發假死鎖。',
            '同位址重疊 Snoop 與 Evict（WriteBackFull）競爭時，Cache 狀態轉移遺失 Dirty Data。',
        ],
        svaChecklist: `// CHI Link Layer 紅線：發送端送出 FLITV 時，該通道可用 L-Credit 必須 > 0
// 協議層必檢：每個需要 CompAck 的交易必須於有限週期內送出 CompAck 且 TxnID 不可重複佔用`,
        quiz: [
            {
                question: '在 AMBA CHI 中，為什麼要將通訊分成 REQ、RSP、DAT、SNP 四條獨立通道，並使用 L-Credit 而非單純線性 Ready？',
                options: [
                    '只是為了增加晶片腳位數量',
                    '獨立通道可破除「請求擋住 Snoop/回應」的協議死鎖，而 L-Credit 支援多跳 NoC 管線長延遲下的高頻全速傳輸',
                    '因為 CHI 不支援資料讀取',
                    '因為 L-Credit 不需要緩衝區',
                ],
                answer: 1,
                explanation: '若 REQ 與 SNP 共用佇列，HN 滿載發不出 Snoop、RN 又卡著請求就會死鎖；四通道隔離＋Credit 流控讓長延遲 Mesh NoC 既不死鎖又能跑滿頻寬。',
            },
            {
                question: '當 Home Node（HN-F）資源暫滿回覆 RetryAck 給 Request Node（RN）後，RN 必須等待什麼訊號才能重送該筆請求？',
                options: [
                    '下一拍立刻無限重送直到成功',
                    '等待 HN-F 主動發送 PCrdGrant（Protocol Credit Grant）後，RN 才能使用該 Credit 重送（AllowRetry=0）',
                    '必須等系統硬體 Reset',
                    '改發 Snoop 給其他 CPU',
                ],
                answer: 1,
                explanation: 'CHI 用 RetryAck + PCrdGrant 機制防止高負載下匯流排被無效重試風暴塞爆，並保證每個被 Retry 的請求最終不會饑餓（Starvation-Free）。',
            },
        ],
    },

    // ==================== DOMAIN 3: CPU & SYSTEM ====================
    {
        id: 'cpu-pipeline',
        domainId: 'cpu',
        tier: 'free',
        name: 'CPU Pipeline / RISC-V & ARM 架構驗證',
        subtitle: '管線 Hazard、Forwarding、Branch Flush、Precise Exception 與 ISS Co-Sim',
        speedClass: 'GHz Core Microarchitecture',
        learningTips: [
            '學 CPU 設計與驗證，先畫 5 級管線（IF → ID → EX → MEM → WB）並練熟 3 種 Hazard：Data（RAW/WAR/WAW）、Control（Branch Flush）、Structural（資源搶佔）。',
            'CPU 驗證的黃金武器是 **Tandem / Lockstep Co-Simulation**：拿一個黃金指令集模擬器（ISS，如 Spike / Imperas）在每條指令 Retire（提交）時逐筆比對 PC、暫存器堆與記憶體寫入！',
            '最值錢的 Bug 幾乎都藏在「邊界事件重疊」：例如 Branch Mispredict 同時遇到 Cache Miss＋外部中斷＋Load-Use Hazard。',
        ],
        keySignals: [
            { signal: 'PC / Instr / Retire', role: '指令位址、機器碼與最終 Commit/Retire 追蹤埠（RVFI 介面）' },
            { signal: 'Stall / Flush / Forward', role: '管線停頓、分支沖刷與旁路前遞控制訊號' },
            { signal: 'CSR / Trap / mret', role: '特權狀態暫存器、精確例外（Precise Exception）與中斷返回' },
        ],
        mermaid: `flowchart LR
    IF["IF: Fetch"] --> ID["ID: Decode / RegRead"]
    ID --> EX["EX: ALU / Branch"]
    EX --> MEM["MEM: Load / Store"]
    MEM --> WB["WB: WriteBack / Retire"]
    EX -. "Data Forward" .-> ID
    MEM -. "Forward / Flush" .-> EX`,
        bugTraps: [
            'Load-Use Hazard（前條指令是 Load、下條立刻用該暫存器）漏插 1 拍 Stall，Forwarding 拿到還沒從 MEM 回來的舊值。',
            'Precise Exception 破壞：年輕指令（Younger Instruction）在錯誤分支或例外指令前偷改了架構暫存器或發出 Store。',
            '自修改程式碼（Self-Modifying Code）或修改頁表後未執行 `FENCE.I` / `SFENCE.VMA` 造成 I-Cache 與 D-Cache 不一致。',
        ],
        svaChecklist: `// Precise Exception 驗證鐵則：當某條指令在 WB/Commit 觸發 Trap 時，同一拍及後續管線中所有年輕指令必須全部 Flush（不得寫回 RegFile）
// 實務搭配隨機指令產生器（如 RISCV-DV）覆蓋 RAW/WAW 依賴鏈、Trap 嵌套與 Debug Halt`,
        quiz: [
            {
                question: '在經典 5 級管線 CPU 中，即便已實作完整的 EX/MEM 與 MEM/WB Forwarding 旁路，哪一種 Data Hazard 仍必須至少插入 1 拍 Stall（Bubble）？',
                options: [
                    '連續兩條 ADD 指令的 RAW 依賴',
                    'Load-Use Hazard（一條 Load 指令緊接著一條在 EX 階段就要使用該 Load 結果的指令）',
                    '兩條無關指令的 WAW',
                    'NOP 緊接著 ADD',
                ],
                answer: 1,
                explanation: 'Load 指令要到 MEM 階段結束才拿到記憶體資料，但緊接在後的指令在下一拍就已進入 EX 階段需要該資料，時間上無法往回傳，因此必須插 1 拍 Stall 再從 MEM/WB 前遞。',
            },
            {
                question: 'CPU 驗證中「Precise Exception（精確例外）」的定義是什麼？',
                options: [
                    '例外發生時直接把所有暫存器清零',
                    '在觸發例外的指令之前的所有指令都已完整提交生效，而該例外指令本身及之後的所有年輕指令都不得留下任何架構狀態副作用',
                    '只允許在時脈頻率 100MHz 以下發生例外',
                    '必須把所有例外都忽略以維持高 IPC',
                ],
                answer: 1,
                explanation: 'Precise Exception 是作業系統能正確處理缺頁（Page Fault）、系統呼叫與中斷恢復的前提；任何亂序或管線推測指令都不允許污染架構狀態。',
            },
        ],
    },
    {
        id: 'cache-coherency',
        domainId: 'cpu',
        tier: 'pro',
        name: 'Cache Coherency（MOESI）& Memory Ordering',
        subtitle: '多核快取一致性狀態機、Store Buffer、Weak Ordering 與 Litmus Tests',
        speedClass: 'Multi-Core SMP / Heterogeneous SoC',
        learningTips: [
            '用兩句話秒懂 MOESI：M/O 代表「我是 Dirty，我有責任寫回記憶體」；M/E 代表「只有我有，可以直接靜默寫入不用發 Snoop」。',
            '學 Memory Ordering（x86 TSO vs ARM/RISC-V Weak Ordering）最有效的方法不是死背名詞，而是手跑 3 個經典 **Litmus Tests**：Message Passing (MP)、Store Buffering (SB)、Load Buffering (LB)！',
            '驗證一致性時必檢兩個不變量（Invariants）：SWMR（Single-Writer-Multiple-Reader）與 Data-Value Invariant（讀到的一定是全域順序中最近一次寫入的值）。',
        ],
        keySignals: [
            { signal: 'M / O / E / S / I', role: 'Modified / Owned / Exclusive / Shared / Invalid 五態一致性標記' },
            { signal: 'Snoop Req / Resp', role: '跨核心探測請求（CleanInvalid / ReadShared / MakeUnique）' },
            { signal: 'DMB / FENCE', role: '記憶體屏障指令，強制 Store Buffer 排空或限定 Load/Store 觀察順序' },
        ],
        mermaid: `stateDiagram-v2
    [*] --> I: Reset
    I --> E: Read Miss (No Sharers)
    I --> S: Read Miss (Shared)
    I --> M: Write Miss (ReadUnique)
    E --> M: Local Write (Silent)
    S --> M: Local Write (Invalidate Others)
    M --> O: Remote Read Snoop (Supply Dirty)
    O --> I: Remote Write Snoop / WriteBack`,
        bugTraps: [
            '兩個核心同時對同一 Cache Line 執行 ReadUnique 寫入時，Directory/Interconnect 未正確序列化，導致兩個核心同時處於 M 態（違反 SWMR！）。',
            'Store Buffer 轉發（Store-to-Load Forwarding）處理部分遮罩（Partial Byte-Mask）錯誤，導致跨核讀到拼裝錯位資料。',
            'False Sharing 或 Cache Eviction（寫回 Dirty Line）與外部 Snoop 撞在同一拍，Dirty 資料被覆蓋丟失。',
        ],
        svaChecklist: `// SWMR 不變量檢查：任意時刻、任意實體位址，絕不可同時有 >=2 個 Cache 處於 M/E 獨佔態，或同時存在 M 與 S 態
// 實務必跑多核 MP / SB / Dekker / Atomics (LR/SC, AMO) 隨機 Litmus Test 套件`,
        quiz: [
            {
                question: '在 MOESI 快取一致性協定中，增加「O（Owned）」狀態相較於傳統 MESI 的核心優勢為何？',
                options: [
                    '可以省掉所有 Tag RAM',
                    '當 M 態核心收到其他核心的 Read Snoop 時，可直接把 Dirty 資料轉給對方並轉成 O 態，不必立刻寫回高延遲的主記憶體（DDR）',
                    '允許兩個核心同時寫入同一行且不需通知',
                    '取消所有 Snoop 訊息',
                ],
                answer: 1,
                explanation: 'O 態代表「資料為 Dirty 且與他人共享，但由我負責未來 Evict 時寫回 DDR」，大幅減少多核共享讀取時的 DDR 寫回頻寬與延遲。',
            },
            {
                question: '在弱記憶體序（Weakly Ordered，如 ARM / RISC-V）多核系統中，Core0 依序寫 `data=42; flag=1;`，Core1 看到 `flag==1` 後讀 `data` 卻讀到舊值 0。最根本的解決方式是？',
                options: [
                    '把 CPU 時脈降一半',
                    '在 Core0 寫入之間加入 Release/Write Barrier（如 FENCE w,w / DMB ST），並在 Core1 讀取之間加入 Acquire/Read Barrier（如 FENCE r,r / DMB LD）',
                    '把 data 變數改成 64-bit',
                    '關閉 I-Cache',
                ],
                answer: 1,
                explanation: '弱序架構下 Store Buffer 與亂序讀取可能讓 `flag=1` 比 `data=42` 先被另一核看見，必須使用 Memory Barrier 或 Release/Acquire 語意保證跨核觀察順序。',
            },
        ],
    },
    {
        id: 'interrupt-gic-plic',
        domainId: 'cpu',
        tier: 'pro',
        name: 'Interrupt Controller（GIC / PLIC / MSI-X）',
        subtitle: 'Level vs Edge 觸發、優先權搶佔、Claim/Complete 生命週期與 MSI-X',
        speedClass: 'System-Level Latency Critical',
        learningTips: [
            '抓準 Level 與 Edge 中斷的根本差別：Level 只要週邊還沒清旗標就持續拉高（不怕漏但沒清會重覆進 ISR）；Edge 只是一個脈衝（控制器必須 Latch 成 Pending，否則會掉中斷）。',
            '記住標準中斷四態生命週期：Inactive → Pending → Active（CPU Claim 後）→ Inactive（CPU 寫 Complete 後）。',
            '高速系統（PCIe / 多核 SoC）全面改用 **MSI / MSI-X（Message Signaled Interrupt）**：本質就是一筆「Posted Memory Write」寫進 GIC ITS / APIC 特定位址，因此必須注意 **DMA 寫入與 MSI-X 的排序一致性**！',
        ],
        keySignals: [
            { signal: 'irq_src[N-1:0]', role: '週邊中斷輸入線（需注意跨時脈同步與脈衝寬度）' },
            { signal: 'Claim / EOI (Complete)', role: 'CPU 讀取最高優先權中斷 ID，處理完畢後寫回結束中斷' },
            { signal: 'MSI-X Posted Write', role: '以匯流排寫入取代實體 IRQ 線，天然保證前面同通道 Posted DMA 已落盤' },
        ],
        mermaid: `stateDiagram-v2
    [*] --> Inactive
    Inactive --> Pending: IRQ Edge / Level Assert
    Pending --> Active: CPU Claim (Read IAR)
    Active --> ActiveAndPending: New Edge Arrives During ISR
    Active --> Inactive: CPU Complete (Write EOI)
    ActiveAndPending --> Pending: CPU Complete (Write EOI)`,
        bugTraps: [
            'CPU 在處理 Edge 中斷（Active 態）期間又來了第二個 Edge 脈衝，控制器沒進 Active-and-Pending 直接吞掉第二次中斷（Lost Interrupt）！',
            '中斷服務常式（ISR）清完週邊 W1C 旗標後立刻結束，但匯流排寫入緩衝（Posted Write）還沒到達週邊，導致立刻多觸發一次幽靈中斷（Spurious Interrupt）。',
            '多核系統中同時有兩個 CPU 去 Claim 同一個共享 SPI 中斷，缺乏原子鎖定導致兩顆核心拿到同一個 IRQ ID。',
        ],
        svaChecklist: `// 驗證原子 Claim：同一中斷 ID 不可在尚未 Complete 前同時配發給兩個 CPU Core
// 必測情境：高優先權搶佔低優先權（Preemption）、Active 期間再來 Edge、Spurious ID 與 Priority Mask 邊界`,
        quiz: [
            {
                question: '為什麼高速 PCIe 裝置使用 MSI-X（以匯流排 Posted Memory Write 傳送中斷）比傳統實體 IRQ 線更能避免「中斷先到、DMA 資料還沒寫進記憶體」的競爭問題？',
                options: [
                    '因為 MSI-X 不需要 CPU 處理',
                    '因為 MSI-X 本身是一筆 Posted Write，在 PCIe/AXI 排序規則下它會自動把同通道先前發出的 DMA Posted Writes 推向記憶體（Push Ordering），確保 CPU 進 ISR 時資料已可見',
                    '因為 MSI-X 傳輸速率比較慢',
                    '因為實體 IRQ 線不能傳送高電位',
                ],
                answer: 1,
                explanation: '傳統實體邊帶（Sideband）IRQ 線繞過資料匯流排，常比仍在 Interconnect 緩衝區裡的 DMA 資料早到 CPU；MSI-X 走同一條資料路徑天然解決了這類排序 Race。',
            },
            {
                question: '當 CPU 正在執行某個 Edge 觸發中斷的 ISR（尚未寫 EOI/Complete）時，同一個來源又送來一次新的 Edge 脈衝，合規的 GIC/PLIC 應該怎麼做？',
                options: [
                    '直接丟棄第二次脈衝',
                    '轉為 Active-and-Pending 狀態，待當前 ISR 寫入 Complete/EOI 後立刻再次轉為 Pending 通知 CPU，絕不遺失中斷',
                    '強制觸發系統 Reset',
                    '把優先權降到最低並永久遮蔽',
                ],
                answer: 1,
                explanation: 'Active-and-Pending 機制是確保高頻事件（如網路封包到達、DMA 完成）在高負載下不會發生 Lost Interrupt 的關鍵設計。',
            },
        ],
    },
]);
