// Per-question revisions are deliberately independent from the main lab scenario.
// Indices refer to the stable, seven-question introductory chapter quizzes.
export const independentQuizEdits = {
  'sv-ch1': {
    3: { question: '執行 `assert(tr.randomize()) else $fatal(1, "randomize failed");` 時，為何必須檢查 `randomize()` 的回傳值？' }
  },
  'sv-cv-51': {
    3: { question: '用 `$urandom_range(0, 1)` 產生 0 或 1 的隨機輸入，相較於傳統 Verilog 的 `$random`，`$urandom` / `$urandom_range` 有何優勢？' }
  },
  'sv-cv-126': {
    0: { question: '下列 `initial` 從時間 0 開始執行，`"Step2"` 會在哪個時間點印出？\n`initial begin fork #10 $display("[%0t] Step1", $time); #5; $display("[%0t] Step2", $time); join end`' }
  },
  'uvm-ch29': {
    0: { question: '一張 RAL 系統位址表基底為 `32\'h4000_0000`，子區塊以偏移 `32\'h0000_1000` 掛載，子區塊內的 `irq_reg` 偏移為 `\'h04`。`irq_reg.get_address()` 計算出的系統絕對位址為何？' }
  },
  'uvm-ch42': {
    0: { question: '使用 `+UVM_CONFIG_DB_TRACE` 時，Log 中的 `CFGDB/GET ... [NOT FOUND]` 與一筆 `CFGDB/SET` 路徑及欄位名稱相同。除了路徑與欄位名，最可能還漏檢查哪個欄位？' }
  },
  'uvm-ch49': {
    0: { question: '三位 Worker 分別在 `20ns`、`40ns`、`60ns` 呼叫同一個 barrier 的 `wait_for()`，且 `bar.set_threshold(3)`。三人同時通過 barrier 的模擬時間為何？' }
  },
  'uvm-cv-51': {
    1: { question: '某 PCIe TLP 交易有 `fmt`、`dw_len` 與動態陣列 `payload`；約束 `payload.size() == (fmt == MRD32 ? 0 : dw_len);` 展現了 Constrained-Random Verification 的哪項優勢？' }
  },
  'uvm-cv-71': {
    4: { question: '對一個 `uvm_transaction tr` 呼叫 `begin_tr($time)` 後、呼叫 `end_tr($time)` 前，想確認此交易正在活躍中，可查詢哪個內建方法？' }
  },
  'uvm-cv-73': {
    2: { question: '使用 `uvm_packer`，設定 `packer.big_endian = 1\'b1`，並打包一個值為 `16\'h1234` 的 16-bit `addr`。輸出 byte stream 中對應 `addr` 的兩個位元組順序為何？' }
  },
  'uvm-cv-79': {
    0: { question: '兩個並行執行緒分別在 `30ns` 與 `70ns` 各降下同一 phase 的 1 個 objection，並設定 `set_drain_time(this, 40ns)`。若沒有其他 objection，`extract_phase` 最早會在什麼模擬時間執行？' }
  },
  'uvm-cv-87': {
    0: { question: 'Producer 在時間 0 開始連續呼叫 3 次 blocking put port 的 `put(pkt)`；Consumer 的 `put()` 每次耗時 `#15ns` 才返回。三筆交易全部完成時的總模擬時間為何？' }
  },
  'uvm-cv-113': {
    0: { question: '紅綠燈控制器的 `stat.state` 欄位（bits `[13:12]`）由硬體計時器自動改變，軟體只可讀取。它在 `uvm_reg_field::configure()` 中的 `access` 與 `volatile` 應如何設定？' }
  },
  'uvm-cv-108': {
    4: {
      question: '某 RAL sequence 呼叫 `reg_model.control.update(status)`，接著呼叫 `reg_model.status.read(status, rdata)`。為何每次操作後都應檢查回傳的 `status`？'
    }
  },
  'uvm-cv-91': {
    0: {
      question: '某 `uvm_analysis_port #(pkt) ap` 在 connect_phase 分別連接到三個不同的 analysis imp。連線完成後呼叫 `ap.size()`，會回傳什麼數值？'
    }
  },
  'uvm-cv-94': {
    0: {
      question: '網路交換器模型須輪詢多個可能暫時無法接收封包的下游通道。使用 `uvm_nonblocking_put_port::try_put()` 取代對單一路徑呼叫會等待的 `blocking_put_port::put()`，可避免哪種調度問題？'
    }
  },
  'uvm-cv-83': {
    2: {
      question: '若 `uvm_resource_db#(int)::write_by_name("MY_SCOPE", "not_exist", 10, this)` 指定的資源尚未存在，呼叫會如何回報？'
    }
  },
  'uvm-cv-85': {
    0: {
      question: 'Test 的子元件 sequencer 名為 `m_sqr`；sequence 呼叫 `uvm_config_db#(seq_cfg_obj)::get(m_sequencer, "", "seq_cfg", s_cfg)`。Test 在 build_phase 應將 `seq_cfg` 設定至哪個目標路徑，才可讓此 sequence 讀取？'
    }
  },
  'uvm-cv-77': {
    0: {
      question: '某 UVM 父物件有 deep_child（以 UVM_DEEP 登錄）與 ref_child（以 UVM_REFERENCE 登錄），兩個子物件原值分別為 8\'h11 和 8\'h22。執行 p2.copy(p1) 後，將 p1.deep_child.val 改成 8\'hAA，p1.ref_child.val 改成 8\'hBB。此時 p2 兩個子物件的值為何？'
    }
  },
  'uvm-cv-54': {
    3: {
      question: '某衍生 UVM test 的 run_phase 先呼叫 `phase.raise_objection(this)`，接著呼叫 `super.run_phase(phase)`；基底 run_phase 內也有一對 raise/drop，最後衍生 test 再呼叫 `phase.drop_objection(this)`。同一元件巢狀舉起兩次 objection 是否合法？'
    }
  },
  'uvm-ch47': {
    3: {
      question: '某 APB transaction 有 `pwrite`、`pwdata` 與 `prdata` 欄位；寫入時只有 `pwdata` 有效，讀取時只有 `prdata` 有效。相較於無條件比對所有欄位的 Field Macros，手寫 `do_compare()` 可優雅實現什麼能力？'
    }
  },
  'uvm-ch26': {
    1: {
      question: '一個 translator 以 `upper_port.get_next_item(hi_tx)` 取得一筆上層交易，再用 `foreach (hi_tx.data_arr[i])` 將其拆成多筆底層 Beat，每筆都呼叫 `finish_item()`。為何應在迴圈結束後，才對這筆上層交易呼叫一次 `upper_port.item_done()`？'
    }
  },
  'uvm-ch14': {
    3: {
      question: '自訂 `training_phase::exec_task(uvm_component comp, uvm_phase phase)` 會遍歷 domain 內的各種元件，但只有 `phy_comp` 類別定義 `training_phase(phase)` 方法。為何要先用 `if ($cast(phy, comp))` 篩選，再呼叫 `phy.training_phase(phase)`？'
    }
  },
  'uvm-ch15': {
    1: {
      question: '`smart_drain_scoreboard::phase_ready_to_end(uvm_phase phase)` 是 function；它需等待 `q_empty_ev` 才能降下 objection。為何等待動作要放進 `fork ... join_none` 背景程序？'
    }
  },
  'uvm-ch4': {
    0: {
      question: '某 uvm_monitor 的 build_phase 建立 `uvm_analysis_port #(int) ap`，程式使用 `ap = new("ap", this);`。為何通常不透過 `type_id::create()` 建立這個 port？'
    },
    5: {
      question: '某 monitor 的 `uvm_analysis_port #(int) ap` 要把樣本送到 subscriber 的 `analysis_export`。在 connect_phase 中，正確的連線方向為何？',
      options: [
        '`subscriber.analysis_export.connect(monitor.ap);`',
        '`monitor.ap.connect(subscriber.analysis_export);`',
        '`monitor.ap.write(subscriber.analysis_export);`',
        '`subscriber.analysis_export.write(monitor.ap);`'
      ],
      answer: 1,
      explanation: 'TLM 連線由發送端 port 呼叫 connect，指向接收端 export／imp；write 是傳送交易，不是建立連線。'
    }
  },
  'sv-cv-90': {
    0: {
      question: '某檔案先寫 `typedef class RxPort;`，接著定義持有 `RxPort peer;` 的 TxPort，最後才完整定義 RxPort 的 `recv()` 方法。若 TxPort 的 send() 需要呼叫 `peer.recv()`，為何會把 send() 宣告為 extern，並在 RxPort 完整定義後才寫出 `TxPort::send()` 本體？',
      explanation: 'forward typedef 只讓編譯器知道 RxPort 是類別型別，可先宣告 handle；尚未完整定義時不能依賴其成員方法。待 RxPort 定義完成後再實作 TxPort::send()，即可安全呼叫 peer.recv()。'
    }
  },
  'sv-ch29': {
    2: {
      question: '某 testbench 的 generate 迴圈建立多個 interface，並由各自的 initial 在 t=0 執行 `vif_pool[g] = u_if;`。另一個 initial 若立刻在 t=0 建立並綁定 ChDriver，為何可能先延遲 #1 再取 vif_pool？',
      explanation: '不同 initial 區塊在 t=0 的 Active 區間執行順序沒有保證。#1 讓綁定者延後到另一時間點，通常能避開這個初始化競爭；更穩健的寫法是明確等待所有 vif_pool 項目非 null，且不應把 #1 當成任何系統通用的初始化協定。'
    }
  },
  'sv-cv-52': {
    3: {
      question: '某分層 testbench 的 Generator 產生 5 筆交易，Driver 送入 DUT，Monitor 觀察輸出，Scoreboard 即時比對。為何通常用 `fork ... join` 同時啟動這四個長時間互動的元件，再於 join 後呼叫 `$finish`？'
    }
  },
  'sv-cv-104': {
    1: {
      question: '兩個 rand 變數 a、b 都是 2-bit 無號值，合法值各為 0、1、2、3；唯一限制是 `a == 0 -> b == 0;`。若約束中寫 `solve b before a;`，且求解器按標準先均勻選擇 b 的合法值，再對 a 的剩餘合法值均勻求解，`P(a == 0, b == 0)` 為多少？',
      explanation: '先求 b 時，四個 b 值各有 1/4 機會；只有 b=0 才允許 a=0。在 b=0 的條件下，a 可為 0、1、2、3，故聯合機率為 1/4 × 1/4 = 1/16。不需要參照前題。'
    }
  },
  'uvm-cv-90': {
    0: {
      question: '父層 `wrap_producer` 有 `put_port`，子層 `m_sub_prod` 也有 `m_put_port`；資料須由子層向父層再向外傳送。在父層 connect_phase，應寫 `m_sub_prod.m_put_port.connect(this.put_port)` 還是反向連接？'
    },
    1: {
      question: '某 UVM 階層中，wrap_tlm_env 為父元件，wrap_producer 是其子元件。兩者都實作 connect_phase；UVM 對此 phase 使用 bottom-up 遍歷。哪個 connect_phase 先執行？'
    },
    2: {
      question: '某 UVM 環境原先讓 producer 的 blocking put port 直連 consumer 的 put imp。若改為在兩者中間插入 `uvm_tlm_fifo`，consumer 應如何調整介面與行為，才能從 FIFO 拉取交易？'
    }
  },
  'sv-ch22': {
    4: {
      question: '兩個 fork...join_none 子執行緒各會在啟動後執行 `handles[id] = process::self();`。父執行緒若要安全呼叫兩個 handle 的 suspend() 或 kill()，為何應先等待 `handles[0] != null && handles[1] != null`？',
      explanation: 'join_none 的子程序通常要等父程序阻塞或結束才開始；若父程序立即操作 handle，可能仍為 null。等待兩個子程序都寫入自己的 process handle 後，才能對特定執行緒操作。'
    }
  },
  'sv-ch4': {
    0: {
      question: '已定義 BasePacket 與其子類 BurstPacket；兩者皆實作 print_info() 與 get_kind()，只有父類 print_info() 宣告為 virtual。依序執行 `BurstPacket child; BasePacket h; child = new(); h = child;` 後，呼叫 h.print_info() 與 h.get_kind() 的行為為何？'
    },
    1: {
      question: '已定義 `class BasePacket; bit [31:0] addr; endclass`。在同一個 initial 區塊依序執行 `BasePacket p1, p2; p1 = new(); p2 = p1; p2.addr = 32\'hFF;` 後，p1.addr 的值為？'
    },
    2: {
      explanation: 'local 成員只能由宣告它的類別內部存取；protected 成員另外允許衍生類別存取。兩者都不允許一般外部 module 直接透過物件 handle 讀寫，與章內主範例的類別名稱無關。'
    },
    3: {
      explanation: '顯式 super.new(...) 必須是子類建構子的第一條可執行語句（前面可有區域宣告）。父類建構子若要求無預設值的參數，子類必須提供參數；建構子不能宣告為 virtual。'
    }
  },
  'sv-ch5': {
    0: {
      question: '新建物件宣告 `randc bit [2:0] id;`，從第一輪循環開始連續成功呼叫同一物件的 randomize() 8 次，期間沒有其他約束、重設 seed 或修改 id。這 8 次得到的 id 具有什麼特性？'
    },
    2: {
      question: '某類別有 rand int a、彼此矛盾的約束 a > 10 與 a < 5，且沒有定義 pre_randomize() 或其他修改 a 的副作用。呼叫 obj.randomize() 失敗時，下列何者會發生？'
    },
    3: {
      question: '類別宣告 `rand bit mode; rand bit [15:0] addr;`，唯一硬約束為 `(mode == 1) -> (addr == 0);`。加入 `solve mode before addr;` 的目的為何？'
    },
    4: {
      question: '類別宣告 `rand bit [31:0] addr;`，唯一類別約束為 `constraint c_def { soft addr < 32\'h2000_0000; }`。呼叫 `req.randomize() with { addr >= 32\'h2000_0000; }` 時會發生什麼？'
    },
    5: {
      question: '類別宣告 `rand byte payload[]; rand int unsigned len;`，約束為 `len inside {[1:8]}; payload.size() == len;`。成功 randomize() 時，對 payload 會自動完成哪件事？'
    }
  },
  'sv-ch6': {
    3: {
      question: '某父執行緒用 fork...join_none 啟動兩個直接子執行緒，接著在父執行緒中執行 wait fork;。wait fork 的作用為何？'
    },
    4: {
      question: '某 module 宣告 timeunit 1ns; timeprecision 1ps;，下列 initial 自時間 0 開始。Done 在模擬時間幾 ns 印出？\n`initial begin fork #10; #25; join_any #5; $display("Done"); end`'
    },
    5: {
      question: '某非 automatic module 內的 task 未標註 automatic；該 task 在延遲前後讀寫自己的參數與區域變數。兩條 fork 分支以不同參數同時呼叫它，為何可能發生資料互相覆蓋？'
    }
  },
  'sv-ch7': {
    4: {
      question: '已建立 apb_driver 物件 drv；類別內宣告 virtual apb_if vif，但從未指派 vif。write() 的第一個操作是直接存取 vif.psel，且沒有 null 防護。呼叫 drv.write() 時會發生什麼錯誤？'
    }
  },
  'sv-ch8': {
    0: {
      explanation: '#1step 依全域模擬時間精度，在 clocking event 前一個 time step 取樣穩定值，不是固定 1ns 或一個時脈週期。這是避免同緣競爭的模擬取樣規則，並非實際正反器 setup time 的精確模型。'
    },
    3: {
      question: '在允許 cycle delay 的程序中，已將 vif.drv_cb 對應的 clocking 設為該作用域的 default clocking。語句 `##2 vif.drv_cb.req <= 1\'b1;` 的意義為何？'
    },
    5: {
      question: '某 interface 的 clocking block 以 posedge clk 為事件，但 rst_n 必須在任意時間立即拉低或被監測。為何通常另以 vif.rst_n 直接存取非同步 reset，而不只使用 clocking block 的 clockvar？'
    }
  },
  'sv-ch10': {
    6: {
      question: '單 bit sig 在連續三個有效 SVA 取樣點的值依序為 0、x、1。僅比較第 2 與第 3 拍的 $rose(sig)（不討論第一拍之前的歷史值），何者正確？'
    }
  }
};
