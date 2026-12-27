// Cross-Domain Silicon & IP Interview Question Bank (Peripheral / Interconnect / CPU-Memory / High-Speed)
// Complements core SV & UVM interviewData without modifying legacy public/interviewData.json.

export const CROSS_DOMAIN_INTERVIEW_TRACKS = Object.freeze([
    {
        id: 'peripheral',
        label: 'Peripheral 週邊',
        badge: 'Peripheral',
        tier: 'free',
        desc: 'I2C / I3C、UART / RS-485、SPI / QSPI、CAN-FD 與低速週邊除錯必考題',
    },
    {
        id: 'interconnect',
        label: 'Interconnect 匯流排',
        badge: 'Interconnect',
        tier: 'pro',
        desc: 'AXI4 / AXI-Stream、AHB-Lite、AMBA CHI 與匯流排死鎖/QoS 高階題',
    },
    {
        id: 'cpu_mem',
        label: 'CPU & Memory',
        badge: 'CPU / Mem',
        tier: 'pro',
        desc: 'Pipeline Hazard、MOESI 快取一致性、DDR4/5、GIC/MSI-X、DMA 與 CDC',
    },
    {
        id: 'highspeed',
        label: 'High-Speed 高速介面',
        badge: 'High-Speed',
        tier: 'pro',
        desc: 'PCIe Gen4-6、USB4、100G/400G Ethernet、SerDes PAM4 與 UCIe / CXL',
    },
]);

export const CROSS_DOMAIN_INTERVIEW_DATA = Object.freeze({
    peripheral: [
        {
            q: 'I2C 通訊中什麼是 Clock Stretching？若 Slave 永久拉低 SCL 導致 Bus Hang，Master 與驗證環境應如何設計與測試復原機制？',
            a: 'Clock Stretching 是指 Slave 尚未準備好資料或 ACK 時，主動將 Open-Drain 的 SCL 拉低，迫使 Master 暫停取樣直到 SCL 釋放回高電位。\n\n【防呆與復原】\n1. Master 需實作 SCL Timeout 計時器（SMBus 規範常見 25~35 ms），逾時即回報 Bus Hang 中斷。\n2. 若 SDA 被卡死在低電位（Slave 停在某個 bit），Master 應切換至 Bus Clear 流程：連續送出最多 9 個 SCL Clock Pulses，直到 SDA 釋放為高，再補送一個 STOP 條件。\n3. 【DV 必測】：透過 BFM 注入隨機長度的 Clock Stretching、中途 Reset 導致 SDA Stuck Low，並以 SVA 檢查 Bus Clear 後下一筆正常 Transfer 仍可成功。',
        },
        {
            q: 'MIPI I3C 相較傳統 I2C 最大的架構演進是什麼？驗證 I3C 的 In-Band Interrupt (IBI) 與 Dynamic Address Assignment (DAA) 時最容易踩到哪些坑？',
            a: 'I3C 在向下相容 Open-Drain 階段（12.5 MHz 以下仲裁）的同時，於資料階段切換為 Push-Pull 驅動（達 12.5 MHz SDR 甚至 HDR-DDR），並取消獨立中斷腳位改以 IBI（In-Band Interrupt）傳遞中斷。\n\n【DV 常見踩坑】\n1. Open-Drain 與 Push-Pull 切換瞬間的 High-Keeper / 驅動衝突（Bus Contention），不可出現雙邊同時強驅動 0/1。\n2. 多顆 Target 同時發起 IBI 時的位址仲裁優先權（位址數值越小優先權越高），以及 Mandatory Data Byte (MDB) 是否正確跟著送出。\n3. ENTDAA 動態分配位址階段，須驗證 48-bit Provisioned ID + BCR + DCR 的位元仲裁順序與舊 I2C 裝置共存時的 Spike Filter（50 ns 濾波）。',
        },
        {
            q: 'UART 沒有共用時脈線（Asynchronous），為何雙方仍能穩定收發？如何估算兩端震盪器（OSC）可容忍的最大頻率誤差？',
            a: 'UART 靠 Start Bit 的下降緣重新對齊內部 16x（或 8x）Oversampling 計數器，並在每個 Bit 的中心點（第 7/8/9 個取樣點多數決）進行取樣。\n\n【誤差容忍度推導】\n以常見 10-bit Frame（1 Start + 8 Data + 1 Stop）為例，最後一個 Stop Bit 的中心點位於第 9.5 bit 處；為避免取樣點漂移跨過半個 bit（±0.5 bit，實務扣除雜訊與 16x 量化約留 ±0.4375 bit），雙邊總頻率誤差 `|e_TX| + |e_RX|` 必須小於約 `0.4375 / 9.5 ≈ 4.6%`（單邊通常規範在 ±2% 以內）。\n\n【DV 必測】：在 Scoreboard / UVC 內故意將 TX Baud Rate 偏移 +2.5% 與 -2.5%，並測試 Back-to-Back 連續 Frame（無額外 Idle）、Parity Error、Framing Error 與 Break Condition 復原。',
        },
        {
            q: 'SPI 的 4 種模式（CPOL / CPHA）核心差異為何？在驗證 QSPI / OSPI Flash 控制器時，Dummy Cycles 與 XIP 模式有何關鍵檢查點？',
            a: 'CPOL 決定 Idle 時 SCLK 電位（0=低、1=高）；CPHA 決定取樣邊緣（0=第一個邊緣取樣、1=第二個邊緣取樣）。\n\n【QSPI / OSPI 關鍵驗證點】\n1. Command / Address / Data 三段可能分別使用 1-1-4、1-4-4 或 8D-8D-8D（Octal DDR）不同線寬切換，IO 三態切換（Output -> Hi-Z -> Input）期間必須插入足夠 Dummy Cycles，否則會發生 Bus Contention 或讀到第一筆錯位資料。\n2. 高頻讀取（>100 MHz）需搭配 DQS（Data Strobe）或內部 Rx Sample Delay Calibration。\n3. XIP（Execute-In-Place）模式下，CPU 透過 AXI/AHB 直接線性讀取 Flash，需驗證地址映射轉換、Continuous Read Mode Bit，以及中途軟體切換回 Register Indirect Write 時的仲裁保護。',
        },
        {
            q: 'CAN-FD 如何做到無損仲裁（Non-Destructive Arbitration）？其 BRS（Bit Rate Switch）切換瞬間在硬體驗證上需特別注意什麼？',
            a: 'CAN 匯流排採線與邏輯：Dominant (0) 覆蓋 Recessive (1)。仲裁階段所有節點同時發送 Arbitration ID 並回讀匯流排電位；只要某節點送 1 卻讀到 0，便立即退出發送轉為接收，完全不破壞勝出節點的封包。\n\n【CAN-FD BRS 驗證重點】\n1. BRS=1 時，從 BRS Bit 的 Sample Point 起瞬間切換至高速 Data Phase Bit Rate（如 5 Mbps），直到 CRC Delimiter 再切回 Nominal Bit Rate（如 500 kbps）。\n2. Data Phase 須使用 SSP（Secondary Sample Point）搭配 TDC（Transmitter Delay Compensation）補償 Transceiver 迴路延遲，否則高波特率下節點會誤判自己送出的 bit 為 Bit Error。\n3. 必須注入 Stuff Error、CRC17/CRC21 錯誤，驗證 Error Active -> Error Passive -> Bus-Off 狀態機與 128×11 Recessive Bits 自動復原。',
        },
        {
            q: 'RS-485 半雙工收發器在切換發送（DE）與接收（RE）方向時，為何常發生最後一個 Byte 被截斷或首個回應 Byte 遺失？',
            a: '軟體或控制器常見錯誤是在「TX FIFO 空（TXE）」時就立刻拉低 DE（Driver Enable），但此時最後一個 Byte 其實還留在 Shift Register 正在線上移出，導致最後 1~2 個 Bit 遭截斷。\n\n【正確設計與 DV 檢核】\n1. 必須等待「Transmission Complete（TC，即 Shift Register 與 Stop Bit 皆送完）」且再經過可程式化的 Turnaround Guard Time 後，才可拉低 DE 並啟用 RE。\n2. 驗證時應建立 SVA 檢查：`de` 下降緣前必須完整送出最後一筆 Frame 的 Stop Bit，且遠端節點回應前不應發生雙邊同時 DE=1 的匯流排碰撞。',
        },
        {
            q: 'APB 轉接低速週邊（如 GPIO / Timer / Watchdog）時，若週邊時脈 PCLK 與系統時脈不同步，中斷旗標（W1C）與暫存器讀寫會有哪些經典 Bug？',
            a: '1. **W1C 遺失中斷（Lost Interrupt）**：若硬體同時產生新中斷與軟體寫 1 清中斷，RTL 必須優先保留硬體 Set（或採獨立 Set/Clear 邊緣同步），避免清掉尚未處理的新事件。\n2. **Posted Write 造成中斷重複觸發**：CPU 寫入 W1C 清除週邊中斷後，因為匯流排 Buffer 延遲或非同步橋接還沒真正到達週邊，CPU 立刻退出 ISR 導致中斷線仍為高而誤觸第二次 ISR。解法：在 ISR 結尾對同週邊執行一次 Dummy Read 強制沖刷 Write Buffer。\n3. **跨時脈讀取 64-bit Counter（撕裂讀 Torn Read）**：低 32-bit 剛進位但高 32-bit 尚未更新，需實作 Shadow Latch（讀低位時鎖存高位）或雙讀比對。',
        },
        {
            q: '設計 Watchdog Timer (WDT) 與多階層 Reset（POR / Warm Reset / Debug Reset）的 SoC 驗證測試計畫時，最關鍵的 Corner Case 有哪些？',
            a: '1. **餵狗窗口（Windowed WDT）**：太早餵狗（Early Kick）與太晚餵狗（Timeout）都必須觸發 Reset 或中斷，需測試恰好落在 Window 邊界 ±1 Cycle 的行為。\n2. **Warm Reset 保留區（Sticky Registers）**：WDT 觸發 Warm Reset 後，Reset Cause Register（記錄上次是因為 WDT 重開機）絕不可被 Warm Reset 清零，只有 POR（Power-On Reset）才能清零。\n3. **Debug Halt 凍結**：當 CPU 進入 JTAG Debug Halt 時，WDT 計數器應依 `DBG_FREEZE` 設定暫停，否則工程師單步除錯到一半系統就會被 WDT 重啟。',
        },
    ],
    interconnect: [
        {
            q: '為何 AXI4 規範嚴格規定單筆 Burst 不可跨越 4KB 位址邊界？若 DMA 需要搬移從 0x1000_0FFC 開始的 64 Bytes，應如何拆包？',
            a: '【原因】SoC 中所有 Slave 的位址解碼最小粒度（Address Decode Granularity）定為 4KB。若一筆 Burst 跨越 4KB 邊界，單一交易會橫跨兩個不同 Slave，會大幅增加 Interconnect 在 Burst 中途重新解碼與仲裁的硬體複雜度。\n\n【拆包範例（beat=4B）】\n- 起始位址 `0x1000_0FFC` 距離下一個 4KB 邊界 `0x1000_1000` 僅剩 4 Bytes。\n- 第 1 筆 Burst：`addr = 0x1000_0FFC`, `bytes = 4`, `ARLEN/AWLEN = 0`（1 beat）。\n- 第 2 筆 Burst：`addr = 0x1000_1000`, `bytes = 60`, `ARLEN/AWLEN = 14`（15 beats）。\n\n【DV 必測】：使用系統的「AXI 4KB 跨頁自動拆包」檢查所有未對齊起始位址與最大 256-beat Burst，並搭配 Protocol Checker SVA 零容忍抓錯。',
        },
        {
            q: '請完整說明 AXI4 的 `VALID` / `READY` 握手依賴規範，為何違反會造成 Deadlock？以及如何用 Skid Buffer 切斷 `READY` 的組合邏輯長路徑？',
            a: '【AXI4 握手鐵律】\n1. 來源端的 `VALID` 絕不可依賴接收端的 `READY` 才拉高（否則雙方互等形成 Deadlock）；但接收端的 `READY` 可以等待 `VALID` 拉高後才拉高。\n2. 一旦 `VALID` 拉高而 `READY` 尚未為 1，`VALID` 與所有 Payload（ADDR/DATA/LAST/ID）必須保持完全穩定直到握手成功（`VALID && READY`）。\n\n【Skid Buffer（Register Slice）】\n直接對 `READY` 打一拍暫存器會造成下一拍資料遺失；Skid Buffer 利用一組「額外的備用暫存器（Skid Reg）」：當下游 `READY=0` 而上游剛好送入新資料時，將該筆資料暫存進 Skid Reg 並將上游 `READY` 拉低，直到下游恢復 `READY=1` 再優先送出 Skid Reg，完美實現 100% 吞吐量且全訊號 Registered 切斷時序路徑。',
        },
        {
            q: 'AXI4 的同 ID 保序與不同 ID 亂序（Out-of-Order）規則為何？寫入通道（AW / W / B）的相依性又有哪些常見死鎖陷阱？',
            a: '【ID 排序規則】\n- 相同 `ARID` 的 Read Response 必須依發起順序回傳；不同 `ARID` 允許亂序回傳（甚至 Data Interleaving）。\n- 相同 `AWID` 的 Write Response (`B`) 必須依發起順序回傳；不同 `AWID` 允許亂序。\n- **注意**：AXI4 已取消 AXI3 的 Write Data Interleaving，所有 Write Data (`W`) 必須嚴格依照 `AW` 握手順序送出！\n\n【經典寫入死鎖】\n1. Slave 要求先看到 `AW` 才肯接受 `W`，但 Master 等 `WREADY` 才發 `AW` -> 死鎖！規範允許 `W` 早於 `AW` 到達，但 `BVALID` 必須在 `AW` 與最後一筆 `WLAST` 皆完成後才可拉高。\n2. 同一 Slave 同時收到相同 ID 的 Read 與 Write 並無硬性保序保證，Master 若有讀寫相依必須自己等前一筆完成再發下一筆。',
        },
        {
            q: 'AHB-Lite 管線重疊（Address Phase / Data Phase）下，遇到 2-Cycle ERROR 回應時 Master 應該怎麼處理下一筆已經在 Address Phase 的傳輸？',
            a: 'AHB-Lite 的 Address Phase 比 Data Phase 提早 1 拍。當 Slave 在某筆傳輸的 Data Phase 回傳 `ERROR` 時，它必須執行 **2-Cycle Response**：\n- Cycle 1：`HREADYOUT = 0`, `HRESP = ERROR (1)`（告訴 Master 發生錯誤，且讓 Master 有 1 拍時間決定是否取消下一筆已在管線中的 Address）。\n- Cycle 2：`HREADYOUT = 1`, `HRESP = ERROR (1)`（正式結束錯誤交易）。\n\nMaster 在 Cycle 2 應將 `HTRANS` 轉為 `IDLE` 以安全取消後續剩餘 Burst（若不取消亦可，但協議允許 Master 在此時中斷 INCR/WRAP Burst）。\n\n【DV 必測】：注入 2-Cycle ERROR 於 INCR4 第 2 beat，檢查 Slave 是否違反 1-cycle ERROR、以及 Master 是否正確取消後續傳輸且未誤採錯誤資料。',
        },
        {
            q: 'AXI-Stream 中 `TKEEP` 與 `TSTRB` 的差別是什麼？實作跨寬度轉換（例如 64-bit 轉 512-bit Gearbox）時如何驗證封包完整性？',
            a: '依據 AMBA AXI4-Stream 規範：\n- `TKEEP=1, TSTRB=1`：有效資料位元組（Data Byte），必須保留傳給下游。\n- `TKEEP=1, TSTRB=0`：位置佔位位元組（Position Byte），保持相對偏移但內容無意義。\n- `TKEEP=0, TSTRB=0`：空位元組（Null Byte），允許被匯流排合併移除（Packing）。\n- `TKEEP=0, TSTRB=1`：規範禁止（Illegal Combination）！\n\n【DV 驗證技巧】\nScoreboard 應將上游送入的每個 Packet 還原成純淨的 Byte Queue（過濾掉 Null Bytes），再與下游 Gearbox 輸出的 Byte Queue 逐位元組比對，同時以 SVA 檢查 `TKEEP=0 && TSTRB=1` 永不出現，以及 Back-to-Back 1-beat 短封包（`TLAST=1` 連發）不會漏包。',
        },
        {
            q: 'AMBA CHI（Coherent Hub Interface）為何導入 `CompAck` 與 `PCrdGrant`（Protocol Credit）機制？它們各自解決什麼問題？',
            a: '在多核大型 Mesh NoC 中，節點間路徑延遲不一且存在多重快取：\n1. **`CompAck`（Completion Acknowledgement）**：由發起端（RN-F）在收到 Home Node（HN-F）的 `CompData` / `Comp` 後回傳，明確通知 HN-F「我已收到最終一致的資料並完成排序觀察」，HN-F 收到後才能安全釋放該筆交易的 Hazard Tracking 鎖定，防止同位址新交易提前介入導致一致性破壞。\n2. **`PCrdGrant`（Retry / Protocol Credit）**：當 HN-F 內部緩衝滿載時，不直接拉低 Link Ready（避免 Head-of-Line Blocking 堵死整條虛擬通道），而是回傳 `RetryAck` 並記帳；待緩衝空出後再主動發送 `PCrdGrant` 讓 RN-F 重試。\n\n【DV 必測】：強制拉高 Retry 比率並測試同位址多個 RN 同時爭搶，確保零死鎖且不漏發 `PCrdGrant`。',
        },
        {
            q: 'AXI4 Exclusive Access（`AxLOCK=1`）的硬體運作機制是什麼？為何它需要搭配 Exclusive Monitor 才能實作多核 Atomic Lock？',
            a: 'Exclusive Access 用於實作軟體的 LL/SC（Load-Linked / Store-Conditional，例如 ARM `LDREX/STREX` 或 RISC-V `LR/SC`）：\n1. Master 先發起 Exclusive Read（`ARLOCK=1`），Slave 端的 Exclusive Monitor 記錄該 Master 的 `ARID` 與監控位址區間，並回傳 `RRESP = EXOKAY (01)`。\n2. 在 Master 發起對應的 Exclusive Write（`AWLOCK=1`）之前，若**沒有任何其他 Master 修改過該監控位址**，寫入生效並回傳 `BRESP = EXOKAY`。\n3. 若期間被其他 Master 寫過（或被覆蓋淘汰），Exclusive Write **不更新記憶體**且回傳 `BRESP = OKAY (00)`，軟體得知失敗後重新嘗試。\n\n【DV 必測】：兩顆 CPU 同時對同一位址執行 Exclusive Read -> CPU A 寫入成功（EXOKAY）-> CPU B 寫入必須回傳 OKAY 且不得覆蓋 CPU A 的資料！',
        },
        {
            q: '在多 Master 共用同一條 SoC Interconnect / Crossbar 時，可能發生哪些 Starvation（飢餓）與 Priority Inversion（優先權反轉）問題？如何驗證 QoS？',
            a: '1. **固定優先權導致 Starvation**：高優先權 Master（如 Display / ISP）持續滿載佔用匯流排，導致低優先權 Master（如 CPU 除錯或背景 DMA）永遠拿不到 Grant。\n2. **Priority Inversion**：高優先權交易排在低優先權交易的同一個 FIFO 後面（Head-of-Line Blocking），或者低優先權佔滿了 Slave 的 Outstanding Slot。\n\n【解法與 DV 檢核】\n設計上採 Aging（老化提升優先權）、Weighted Round-Robin (WRR) 與 `AxQOS` 動態調節；驗證時建立壓力流量（Traffic Profile）：讓高頻寬背景流量 100% 灌滿 Crossbar，同時統計即時通道（Real-Time Master）的 P99 Latency 與最低保證頻寬，並以 SVA/Monitor 確認任何 Master 的最大等待週期不超過 Aging 門檻。',
        },
    ],
    cpu_mem: [
        {
            q: '請說明 5 級管線 CPU 中的 RAW、WAR、WAW 三種 Data Hazard，以及為何 Load-Use Hazard 即使有 Forwarding（旁路）仍必須插入 1 拍 Stall（Bubble）？',
            a: '- **RAW（Read After Write）**：真資料相依，後指令需要前指令剛算出的結果。\n- **WAR（Write After Read）** 與 **WAW（Write After Write）**：名義相依（False Dependency），主要出現在亂序執行（Out-of-Order）CPU，透過 Register Renaming 消除。\n\n【Load-Use Hazard 為何必停 1 拍】\n一般 ALU 指令在 **EX 階段末** 就已經算出結果，可以直接透過 EX-to-EX Forwarding 送給下一條指令使用；但 `LOAD` 指令必須等到 **MEM 階段末** 才從 Data Cache 拿到資料，此時緊接在後的指令已經進入 EX 階段需要該運算元（無法往過去時間點旁路），因此 Hazard Detection Unit 必須凍結 IF/ID 1 拍並在 EX 插入 NOP Bubble，下一拍再透過 MEM-to-EX Forwarding 接上。\n\n【DV 檢核】：可參考本站「波型實驗室 — CPU 5 級管線 Load-Use RAW Hazard」互動演練！',
        },
        {
            q: '亂序執行（Out-of-Order）CPU 在發生 Branch Misprediction（分支預測錯誤）或精確例外（Precise Exception）時，如何確保架構狀態完全乾淨恢復？',
            a: '關鍵依靠 **ROB（Reorder Buffer）**、**RAT（Register Alias Table）Checkpoint** 與 **Store Buffer 嚴格按序提交（In-Order Commit）**：\n1. 所有推測執行的指令結果只會寫入 Physical Register File 與暫存的 Store Buffer，**絕不**在 Commit 前真正寫入 Data Cache 或 Architectural Register。\n2. 一旦分支在 EX 階段確認 Mispredict，系統立刻 Flush ROB 中該分支之後的所有年輕指令（Younger Instructions）、回滾 RAT 映射表與 Free List，並清除 Store Buffer 中對應的推測性 Store，最後將 PC 導向正確分支位址。\n3. 【DV 必測】：使用 RISCV-DV 隨機指令生成器，將分支跳躍、Load/Store Forwarding、非同步外部中斷與 Page Fault 疊加在同一視窗內，並與 Golden ISS（如 Spike）逐條比對 Retire Commit Trace。',
        },
        {
            q: '多核心 Cache Coherency 協議（MESI / MOESI）中，為何加入 Owned (`O`) 狀態能大幅降低 DRAM 頻寬消耗？什麼又是 False Sharing？',
            a: '【MOESI 的 `O` 狀態優勢】\n在傳統 MESI 中，若 Core 0 持有 Dirty 資料（`M`）而 Core 1 來讀取，Core 0 必須先將資料寫回主記憶體（Write-Back DRAM）才能轉成 `S`；MOESI 導入 **`O`（Owned：Shared + Dirty）** 狀態，允許 Core 0 直接透過 Cache-to-Cache Transfer 把最新資料傳給 Core 1（變 `S`），自己轉成 `O` 繼續負責未來的寫回，完全省下昂貴的 DRAM 寫入！\n\n【False Sharing（偽共享）】\n兩個毫無邏輯關聯的變數剛好落在同一條 64-Byte Cache Line 中，Core 0 寫變數 A、Core 1 寫變數 B，導致該 Cache Line 在兩核心之間不斷互相 Invalidate（Ping-Pong），效能暴跌。\n\n【DV 檢核】：建立多核同 Cache Line 不同 Offset 狂寫測試，驗證一致性正確性（無 Dirty Data 遺失）並追蹤 Snoop Hit Rate。',
        },
        {
            q: '在 SoC 中若某顆 PCIe / DMA 裝置先寫入資料到主記憶體，接著立刻發送 MSI-X 中斷通知 CPU 讀取資料，為何偶發會出現「CPU 收到中斷卻讀到舊資料」？',
            a: '這是經典的 **Producer-Consumer Ordering 問題**：\n1. 在 PCIe 與系統 Interconnect 中，DMA 寫資料（Posted Memory Write）與 MSI-X（其實也是一筆寫往 GIC/APIC 的 Posted Memory Write）若經過不同路徑或不同 Virtual Channel，MSI-X 可能「超車」DMA Data 抵達 CPU！\n2. 即使 MSI-X 依照 PCIe 同 TC/VC 規範排在 DMA Write 之後，若寫入目標經過不同的 DRAM 控制器佇列，DMA Write 可能還卡在 Write Buffer 尚未對 CPU 成為 Coherent 可見。\n\n【解法與 DV 必測】\n- PCIe 端必須確保 MSI-X 與 DMA Data 使用相同的 Traffic Class (TC) 且不設 Relaxed Ordering。\n- 驗證時在 Interconnect 刻意拉長 DRAM 路徑延遲、縮短 GIC 路徑延遲，驗證 CPU 收到 MSI-X 後讀到的資料永遠 100% 是最新值。',
        },
        {
            q: 'DDR4 / DDR5 記憶體的 Row Hit、Row Miss（Empty）與 Row Conflict 延遲差異為何？為何 `tRFC`（Refresh）與 `tFAW` 會限制系統實際有效頻寬？',
            a: '- **Row Hit**：目標 Bank 已開啟同一列，直接發 `RD/WR`，延遲僅 `tCL`。\n- **Row Miss（Bank Idle）**：需先 `ACT` 再 `RD/WR`，延遲 `tRCD + tCL`。\n- **Row Conflict**：該 Bank 開著別的列，必須 `PRE -> ACT -> RD/WR`，延遲高達 `tRP + tRCD + tCL`！\n\n【`tRFC` 與 `tFAW` 限制】\n- **`tRFC`**：DRAM 每隔 `tREFI`（DDR5 常溫 3.9 µs）須刷新電容，期間該 Rank/Same-Bank 無法服務讀寫（DDR5 支援 Fine Granularity / Same-Bank Refresh 降低衝擊）。\n- **`tFAW`（Four Activate Window）**：受限電源瞬間電流（di/dt），在任意 `tFAW` 時間窗內最多只能對同一 Rank 發送 4 次 `ACT`，限制了隨機短封包的開列速率。\n\n【DV 檢核】：可配合本站「波型實驗室 — DDR4/5 Row Conflict」與「晶片工程計算機 — DDR ns↔CK 時序」檢核控制器排程器。',
        },
        {
            q: '設計與驗證 Scatter-Gather DMA（SG-DMA）搭配 IOMMU / SMMU 時，最容易出現哪些邊界 Bug？',
            a: '1. **Descriptor Ring 環回與 Ownership Bit 競態**：硬體更新完 Descriptor 狀態與釋放中斷的先後順序錯誤，導致驅動讀到未寫回的舊狀態。\n2. **非對齊跨頁與 0-Byte Descriptor**：單一 Descriptor 長度跨越多個 4KB Page（需多次查 IOMMU TLB），或出現 `len=0` / 環狀指標自我指向（Infinite Loop）時，DMA 不可當機而應優雅跳過或報錯。\n3. **IOMMU Page Fault 中途中止**：搬運到第 3 個 Descriptor 發生翻譯錯誤時，必須精準記錄 Faulting Address、安全排空已發出的 AXI Outstanding 交易（避免掛死匯流排），且允許軟體修復頁表後重新啟動。',
        },
        {
            q: '跨時脈域（CDC）傳輸「多 Bit 資料」為何不能直接每個 Bit 都放雙暫存器（2-FF Synchronizer）？Gray Code 與 MCP-Formulation 各自適用什麼場景？',
            a: '若對多 Bit 二進位資料（如 `0111 -> 1000`）直接做逐 Bit 2-FF 同步，因走線延遲差異（Skew），部分 Bit 可能早一拍、部分晚一拍被目標時脈採樣，合成出完全不存在的錯誤中間值（如 `1111` 或 `0000`），稱為 **Data Incoherency（Reconvergence）**。\n\n【兩大標準解法】\n1. **Gray Code + Async FIFO**：相鄰數值每次僅變動 1 個 Bit，即使發生 Metastability 也只會取樣到舊值或新值其中之一，最適合連續串流高吞吐資料（搭配本站「異步 FIFO 深度計算機」估算最小安全深度）。\n2. **MCP-Formulation（Mux-Enable / Req-Ack Handshake）**：將單 Bit 控制脈衝同步過去後，於資料已完全穩定的前提下才用 Enable 一次取樣整組多 Bit 資料，適合低頻設定暫存器或控制命令。',
        },
        {
            q: '若雙核心系統在沒有 Hardware Cache Coherency（如透過非一致性 DMA）下共享記憶體，軟體與硬體驗證如何避免 Stale Data（陳舊資料）？',
            a: '在非一致性（Non-Coherent）路徑下：\n1. **DMA 讀取前（Memory -> Device）**：CPU 必須先執行 **Cache Clean (Flush)**，將 CPU Cache 內的 Dirty Data 推回 DRAM，否則 DMA 會讀到 DRAM 裡的舊資料。\n2. **DMA 寫入後（Device -> Memory）**：CPU 在讀取結果前必須先執行 **Cache Invalidate**，丟棄 Cache 內可能殘留的舊快取列，強迫重新從 DRAM 載入最新資料；且該緩衝區必須以 Cache Line（64B）對齊，避免 Invalidate 時波及相鄰變數！\n3. **DV 驗證**：建立 Coherency Checker 監控 CPU 存取與 DMA 存取位址重疊區間，若缺少對應 Clean/Invalidate 或 Barrier 動作即立刻報錯。',
        },
    ],
    highspeed: [
        {
            q: '請說明 PCIe 的 Posted (P)、Non-Posted (NP) 與 Completion (CPL) 三類交易排序規則，為何「Posted 必須能超車 Non-Posted 與 Completion」？',
            a: '這是 PCIe 防死鎖的核心原則（Producer-Consumer Ordering Model）：\n- **Posted（Memory Write / Message）** 不能被後面的 Non-Posted（Memory Read）或 Completion 擋住，必須允許超車（Pass）！\n- **原因**：假設 Device A 發出大量 Read (NP) 佔滿上行通道，而 Root Complex 回傳 Completion 需要等更早的一筆 Posted Write 先抵達並釋放記憶體空間，若 Posted Write 被 Read 擋在後面就會形成跨整個 PCIe 樹狀拓撲的全局死鎖！\n- 反之，Completion **不可**超車先前的 Posted Write（除非開啟 Relaxed Ordering），以確保中斷或讀取完成時，先前寫入的資料對端點已經全部可見。\n\n【DV 必測】：同時打滿 P / NP / CPL 三組獨立 Credit，驗證 Switch/Bridge 的內部 Queue 確實遵守 PCIe Base Spec Ordering Table。',
        },
        {
            q: 'PCIe Data Link Layer 的 Ack/Nak 協定與 Replay Buffer 運作機制為何？若 Replay Timer 連續逾時 4 次（REPLAY_NUM 滿）會發生什麼事？',
            a: '每筆 TLP 送出前都會加上 12-bit Sequence Number 與 32-bit LCRC，同時備份一份在發送端的 **Replay Buffer** 中：\n1. 若接收端 LCRC 校驗成功，定期回送 `Ack DLLP`，發送端即可從 Replay Buffer 釋放對應與更早的 TLP。\n2. 若接收端偵測到 LCRC 錯誤或序號缺口，立即回送 `Nak DLLP`；發送端將 Replay Buffer 中所有未獲 Ack 的 TLP 依序重傳。\n3. 若連續重傳達 **4 次（`REPLAY_NUM` 達上限，即 3 次重試後第 4 次仍失敗）**，Data Link Layer 會觸發 **Link Retrain（通知 LTSSM 進入 Recovery 狀態重新訓練 PHY 鏈路）**。\n\n【DV 檢核】：可透過本站「波型實驗室 — PCIe Data Link LCRC / NAK / Replay Buffer」直接注入 LCRC 錯誤觀察重傳時序！',
        },
        {
            q: '請簡述 PCIe LTSSM（Link Training and Status State Machine）從開機到進入 `L0` 的核心狀態轉換，以及高速 Gen4/5/6 下 `Recovery` 狀態扮演什麼角色？',
            a: '開機主要路徑：`Detect`（偵測遠端 Receiver 阻抗） -> `Polling`（送出 TS1/TS2 達成 Bit Lock、Symbol Lock 與極性反轉偵測） -> `Configuration`（協商 Link Width 如 x16/x8 與 Lane Reversal、Lane-to-Lane Deskew） -> **`L0`**（正常高速傳輸狀態）。\n\n【`Recovery` 狀態關鍵角色】\n1. **動態調速（Speed Change）**：PCIe 永遠先以 Gen1 (2.5 GT/s) 進入 L0，隨後進入 `Recovery` 執行 Equalization（Phase 0~3 協商 TX Preset 與 RX CTLE/DFE）才能升級到 Gen4 (16 GT/s) / Gen5 (32 GT/s) / Gen6 (64 GT/s PAM4)。\n2. **錯誤自癒**：當 Replay 失敗或 Receiver 失鎖時進入 `Recovery` 重新對齊時脈與等化係數，若某些 Lane 壞掉還可降寬（Link Width Degradation）維持系統存活。',
        },
        {
            q: 'PCIe Gen6（64 GT/s）與 400G Ethernet 為何從 NRZ 改用 PAM4 調變？PAM4 帶來了哪些嚴峻的訊號與驗證挑戰？',
            a: 'PAM4（4-Level Pulse Amplitude Modulation）每一個 UI（Unit Interval）可編碼 **2 個 Bits（00/01/11/10，採 Gray Mapping）**，在相同 Nyquist 頻率下直接將頻寬翻倍，避開 PCB 通道超高頻插入損耗（Insertion Loss）牆。\n\n【挑戰與對策】\n1. **訊噪比（SNR）大幅下降約 9.5 dB**：原本 1 個大眼圖變成 3 個垂直堆疊的小眼圖，Raw BER 從 `1e-12` 惡化到 `1e-6` 等級。\n2. **必須強制導入低延遲 FEC（Forward Error Correction）+ Flit Mode**（PCIe Gen6 採 256-Byte Flit + 3-way interleaved FEC）以及 **Precoding** 防止 DFE 爆發錯誤（Burst Error Propagation）。\n3. 【DV 必測】：在 SerDes 通道模型中注入 Random Bit Error 與連續 Burst Error，驗證 FEC 正確糾錯、超限時觸發 Flit Retry，並確認 Precoder 開關協商無誤。',
        },
        {
            q: '高速 SerDes 中的 8b/10b、64b/66b 與 128b/130b 線路編碼各自有何優缺點？為何高速介面不能直接傳輸未編碼的原始資料？',
            a: '高速 SerDes 沒有獨立時脈線，接收端靠 **CDR（Clock and Data Recovery）** 從資料跳變緣鎖定時脈，且交流耦合電容（AC Coupling Cap）需要 **DC Balance（0 與 1 數量均衡）**。\n\n- **8b/10b（PCIe Gen1/2、USB 3.0）**：額外開銷達 **20%**，但保證最長連 0/連 1 不超過 5 bits 且嚴格 Running Disparity DC 平衡。\n- **64b/66b（10G/100G Ethernet）**：開銷降至 **3.03%**，搭配 2-bit Sync Header（`01`/`10`）與 Scrambler 隨機化資料確保跳變密度。\n- **128b/130b（PCIe Gen3/4/5、USB 3.2）**：開銷進一步壓低至 **1.54%**，搭配 LFSR Scrambler 維持統計上的 DC 平衡與足夠跳變緣。\n\n【DV 必測】：發送全 0 / 全 1 極端 Payload，確認 Scrambler 正常打散資料且接收端 Sync Header Lock 與 Descrambler 100% 同步。',
        },
        {
            q: 'USB 3.x / USB4 的 4 種傳輸類型（Control / Bulk / Interrupt / Isochronous）在頻寬保證與重傳策略上有何差異？如何驗證其 Flow Control？',
            a: '- **Control**：控制列舉與設定，保證送達且有重傳。\n- **Bulk**：大容量資料（如外接 SSD），無保證頻寬但吃滿剩餘頻寬，CRC 錯時重傳。\n- **Interrupt**：低延遲輪詢（鍵盤/滑鼠/狀態通知），有最大延遲保證且支援重傳。\n- **Isochronous（等時傳輸）**：影音串流，**保證固定頻寬與低延遲，但絕不重傳**（寧可掉幀也不延遲）。\n\n【USB 3.x Credit / NRDY-ERDY 流控驗證】\n接收端緩衝滿時回傳 `NRDY`（Not Ready），Host 暫停發送並轉去服務其他 Endpoint（避免輪詢浪費頻寬）；等緩衝空出後裝置主動回送 `ERDY`（Endpoint Ready）附帶可用封包數（NumP）恢復傳輸。DV 必測 NRDY/ERDY 競態、Isochronous 掉包不重傳，以及 USB4 Tunneling（同時承載 PCIe + DisplayPort + USB3）的通道隔離。',
        },
        {
            q: '100G / 400G Ethernet 中 PCS（Physical Coding Sublayer）的 Alignment Markers (AM) 與 RS-FEC（KP4）有何作用？驗證 MAC+PCS 時常遇哪些問題？',
            a: '100G/400G Ethernet 將高速資料切分到多條 Virtual Lanes（如 4×25G 或 4×100G PAM4）並行傳輸，經過光模組與 PCB 走線後各 Lane 會產生數十 ns 的 **Lane-to-Lane Skew**。\n\n1. **Alignment Markers (AM)**：週期性插入每條 Lane 的獨特標籤，接收端 PCS 靠它完成 **Lane Reordering（辨識插反的線）** 與 **Deskew（多通道對齊）**。\n2. **RS-FEC (Reed-Solomon KP4: RS(544, 514))**：每 544 個 10-bit Symbols 中含 30 個檢錯碼，最多可糾正 15 個 Symbol 錯誤，把 PAM4 鏈路 BER 壓回 `1e-13` 以下。\n3. 【DV 必測】：故意對調 Virtual Lanes 順序並注入極限 Skew、插入剛好 15-symbol 錯誤（須全數糾正）與 16-symbol 錯誤（須正確標記 Uncorrectable 並由 MAC 丟棄封包不誤送上游）。',
        },
        {
            q: 'Chiplet 時代的 UCIe 與 CXL（CXL.io / CXL.cache / CXL.mem）如何協同工作？驗證 CXL.mem 記憶體擴充時最關鍵的一致性與延遲場景是什麼？',
            a: 'UCIe 定義了封裝內 Die-to-Die 的物理層與 Adapter（支援 Flit 打包、CRC 與 Link-Level Retry）；而 **CXL** 則是跑在 PCIe / UCIe 之上的三大一致性協定：\n- **`CXL.io`**：類似 PCIe，負責裝置列舉、暫存器設定、DMA 與中斷。\n- **`CXL.cache`**：允許加速器（GPU/AI 晶片）快取並一致存取 Host CPU 記憶體。\n- **`CXL.mem`**：讓 Host CPU 直接以 Load/Store 存取遠端 CXL 裝置掛載的記憶體池（Memory Pooling）。\n\n【CXL.mem 關鍵驗證點】\n1. **Back-Invalidation（CXL 3.0）**：多個 Host 共享同一塊 CXL 記憶體池時，裝置端須主動發起 Back-Invalidation 清除其他 Host 的舊快取。\n2. **Bias Flip（Host-Bias ↔ Device-Bias）**：驗證切換瞬間進行中的讀寫不遺失且不破壞一致性。\n3. **ARB/MUX 仲裁公平性**：確保 `CXL.io` 大流量不會餓死對延遲極敏感的 `CXL.mem` 請求。',
        },
    ],
});
