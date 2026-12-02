const simulator = 'full-systemverilog';
const run = top => `Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c ${top} -do "run -all; quit -f"。`;
export const constraintLabs = {
  'sv-cv-96': {
    title: '獨立主範例：Randcase 派送讀寫流量', top: 'tb_weighted_dispatch', simulator,
    requiredFeatures: ['randcase'],
    content: `情境：每筆流量用 randcase 從 READ／WRITE 兩類選一，兩種分支都只增加自己的計數；以 20 次總數做確定性檢查，不要求精確命中比例。單檔。${run('tb_weighted_dispatch')}預期：read+write=20 且無非法分支，印出 PASS。本環境尚未實際模擬。`,
    code: `module tb_weighted_dispatch;
  int reads, writes;
  initial begin
    repeat (20) begin
      randcase
        3: reads++;
        1: writes++;
      endcase
    end
    if (reads + writes != 20) $fatal(1, "Randcase lost a transaction");
    $display("PASS: 20 weighted read/write dispatches");
    $finish;
  end
endmodule`
  },
  'sv-cv-97': {
    title: '獨立主範例：動態分段長度總和等於 100', top: 'tb_random_segments', simulator,
    requiredFeatures: ['rand-dynamic-arrays', 'foreach-constraints', 'array-sum-constraint'],
    content: `情境：把 100 單位工作分成四段，每段 10–40，動態陣列大小由約束求解，總和必須是 100。單檔自檢，不依賴 seed。${run('tb_random_segments')}預期：八次成功求解均有四段且總和為 100，印出 PASS。本環境尚未實際模擬。`,
    code: `class SegmentPlan;
  rand int unsigned length[];
  constraint legal {
    length.size() == 4;
    foreach (length[i]) length[i] inside {[10:40]};
    length.sum() == 100;
  }
endclass
module tb_random_segments;
  SegmentPlan plan;
  int total;
  initial begin
    plan = new();
    repeat (8) begin
      if (!plan.randomize()) $fatal(1, "Segment solver failed");
      total = 0;
      foreach (plan.length[i]) begin
        if (plan.length[i] < 10 || plan.length[i] > 40)
          $fatal(1, "Segment out of range");
        total += plan.length[i];
      end
      if (plan.length.size() != 4 || total != 100)
        $fatal(1, "Segment count or total failed");
    end
    $display("PASS: eight four-segment plans sum to 100");
    $finish;
  end
endmodule`
  },
  'sv-cv-98': {
    title: '獨立主範例：Countones 限制四位元旗標', top: 'tb_flag_ones', simulator,
    requiredFeatures: ['class-constraints', 'countones-in-constraints'],
    content: `情境：8-bit 旗標只能有恰好四個 1，且最低位必須為 1；分別寫出兩個獨立約束，避免 0<a<10 的連寫陷阱。單檔。${run('tb_flag_ones')}預期：20 次解都符合位元數與 LSB 條件，印出 PASS。本環境尚未實際模擬。`,
    code: `class FlagPattern;
  rand bit [7:0] mask;
  constraint legal { $countones(mask) == 4; mask[0] == 1; }
endclass
module tb_flag_ones;
  FlagPattern item;
  initial begin
    item = new();
    repeat (20) begin
      if (!item.randomize()) $fatal(1, "Flag solver failed");
      if ($countones(item.mask) != 4 || !item.mask[0])
        $fatal(1, "Flag population check failed");
    end
    $display("PASS: 20 masks have exactly four ones and LSB one");
    $finish;
  end
endmodule`
  },
  'sv-cv-99': {
    title: '獨立主範例：Extern Constraint 類別外定義', top: 'tb_extern_constraint', simulator,
    requiredFeatures: ['extern-constraint', 'class-randomization'],
    content: `情境：宣告類別時只列出 c_channel 約束名稱，於類別外定義合法 channel 為 1–3；逐次求解後檢查。單檔完整。${run('tb_extern_constraint')}預期：十次皆合法，印出 PASS。本環境尚未實際模擬。`,
    code: `class ChannelChoice;
  rand bit [2:0] channel;
  extern constraint c_channel;
endclass
constraint ChannelChoice::c_channel { channel inside {[1:3]}; }
module tb_extern_constraint;
  ChannelChoice choice;
  initial begin
    choice = new();
    repeat (10) begin
      if (!choice.randomize()) $fatal(1, "Extern constraint solver failed");
      if (choice.channel < 1 || choice.channel > 3)
        $fatal(1, "Channel outside extern constraint");
    end
    $display("PASS: ten channels obey externally defined constraint");
    $finish;
  end
endmodule`
  },
  'sv-cv-100': {
    title: '獨立主範例：Inline 約束指定測試要求的位址', top: 'tb_inline_address', simulator,
    requiredFeatures: ['class-constraints', 'inline-randomize'],
    content: `情境：交易類別限制地址 0–255，測試先要求 0x40，再要求 0xA0；每次均明確檢查 randomize 回傳及實際位址。單檔。${run('tb_inline_address')}預期：兩筆要求均成功，印出 PASS。本環境尚未實際模擬。`,
    code: `class AddressItem;
  rand bit [7:0] address;
  constraint legal { address inside {[0:255]}; }
endclass
module tb_inline_address;
  AddressItem item;
  initial begin
    item = new();
    if (!item.randomize() with { address == 8'h40; } || item.address != 8'h40)
      $fatal(1, "First inline target failed");
    if (!item.randomize() with { address == 8'ha0; } || item.address != 8'ha0)
      $fatal(1, "Second inline target failed");
    $display("PASS: inline targets 0x40 and 0xA0 both solved");
    $finish;
  end
endmodule`
  },
  'sv-cv-101': {
    title: '獨立主範例：Inside 避開已佔用的通道 ID', top: 'tb_available_ids', simulator,
    requiredFeatures: ['class-constraints', 'inside-operator'],
    content: `情境：有效通道 ID 為 0–7，其中 1、3、5 已佔用，求解時必須排除。單檔自帶佔用清單及逐次檢查。${run('tb_available_ids')}預期：20 次都不產生被占用 ID，印出 PASS。本環境尚未實際模擬。`,
    code: `class AvailableId;
  rand bit [2:0] id;
  constraint legal { !(id inside {3'd1, 3'd3, 3'd5}); }
endclass
module tb_available_ids;
  AvailableId item;
  initial begin
    item = new();
    repeat (20) begin
      if (!item.randomize()) $fatal(1, "ID solver failed");
      if (item.id inside {1, 3, 5}) $fatal(1, "Occupied ID generated");
    end
    $display("PASS: 20 IDs avoided three occupied channels");
    $finish;
  end
endmodule`
  },
  'sv-cv-102': {
    title: '獨立主範例：4KB 邊界內的二次冪搬移長度', top: 'tb_page_burst', simulator,
    requiredFeatures: ['class-constraints', 'bitwise-constraint-expressions'],
    content: `情境：搬移長度只能是 1、2、4、8、16，地址距離 4KB 頁尾至少可容納該長度；使用擴位加法避免回捲。單檔自檢。${run('tb_page_burst')}預期：20 筆合法且不跨頁，印出 PASS。本環境尚未實際模擬。`,
    code: `class PageBurst;
  rand bit [11:0] offset;
  rand bit [4:0] length;
  constraint legal {
    length inside {1, 2, 4, 8, 16};
    int'(offset) + int'(length) <= 4096;
  }
endclass
module tb_page_burst;
  PageBurst item;
  initial begin
    item = new();
    repeat (20) begin
      if (!item.randomize()) $fatal(1, "Page burst solver failed");
      if (!(item.length inside {1, 2, 4, 8, 16}) ||
          int'(item.offset) + int'(item.length) > 4096)
        $fatal(1, "Illegal length or page crossing");
    end
    $display("PASS: 20 power-of-two bursts stayed within a 4KB page");
    $finish;
  end
endmodule`
  },
  'sv-cv-103': {
    title: '獨立主範例：模式蘊含選擇對應資料範圍', top: 'tb_mode_implication', simulator,
    requiredFeatures: ['class-constraints', 'implication-constraints'],
    content: `情境：mode=0 時資料小於 4；mode=1 時資料至少 12。用兩條蘊含約束，並以 inline 指定兩種模式各一次。單檔自檢。${run('tb_mode_implication')}預期：兩模式各有合法解並通過檢查，印出 PASS。本環境尚未實際模擬。`,
    code: `class ModeData;
  rand bit mode;
  rand bit [3:0] data;
  constraint legal {
    (mode == 0) -> (data < 4);
    (mode == 1) -> (data >= 12);
  }
endclass
module tb_mode_implication;
  ModeData item;
  initial begin
    item = new();
    if (!item.randomize() with { mode == 0; } || item.data >= 4)
      $fatal(1, "Mode zero rule failed");
    if (!item.randomize() with { mode == 1; } || item.data < 12)
      $fatal(1, "Mode one rule failed");
    $display("PASS: two implication modes generated disjoint legal ranges");
    $finish;
  end
endmodule`
  },
  'sv-cv-104': {
    title: '獨立主範例：先選交易型別再選資料長度', top: 'tb_solve_order', simulator,
    requiredFeatures: ['class-constraints', 'solve-before'],
    content: `情境：write=0 的長度只能是 1–2，write=1 只能是 3–4；solve write before length 指定求解順序，但不改變合法解集合。單檔自檢兩種模式的定向求解。${run('tb_solve_order')}預期：兩種模式都能產生合法長度，印出 PASS；不以兩次抽樣推斷機率。本環境尚未實際模擬。`,
    code: `class OrderedTransfer;
  rand bit write;
  rand bit [2:0] length;
  constraint legal {
    solve write before length;
    (write == 0) -> (length inside {[1:2]});
    (write == 1) -> (length inside {[3:4]});
  }
endclass
module tb_solve_order;
  OrderedTransfer item;
  initial begin
    item = new();
    if (!item.randomize() with { write == 0; } || item.length < 1 || item.length > 2)
      $fatal(1, "Read solve failed");
    if (!item.randomize() with { write == 1; } || item.length < 3 || item.length > 4)
      $fatal(1, "Write solve failed");
    $display("PASS: both ordered modes yielded legal lengths");
    $finish;
  end
endmodule`
  },
  'sv-cv-105': {
    title: '獨立主範例：Foreach 建構對角線為零的矩陣', top: 'tb_matrix_constraint', simulator,
    requiredFeatures: ['class-constraints', 'multidimensional-foreach'],
    content: `情境：3×3 隨機矩陣的對角線固定為 0，其餘元素限定 1–9；foreach 對每格施加約束。單檔自檢三次解。${run('tb_matrix_constraint')}預期：所有對角線為零、非對角線在合法範圍，印出 PASS。本環境尚未實際模擬。`,
    code: `class MatrixPlan;
  rand bit [3:0] cells[3][3];
  constraint legal {
    foreach (cells[row, col]) {
      if (row == col) cells[row][col] == 0;
      else cells[row][col] inside {[1:9]};
    }
  }
endclass
module tb_matrix_constraint;
  MatrixPlan plan;
  initial begin
    plan = new();
    repeat (3) begin
      if (!plan.randomize()) $fatal(1, "Matrix solver failed");
      foreach (plan.cells[row, col]) begin
        if (row == col && plan.cells[row][col] != 0)
          $fatal(1, "Diagonal must be zero");
        if (row != col && (plan.cells[row][col] < 1 || plan.cells[row][col] > 9))
          $fatal(1, "Off-diagonal cell out of range");
      end
    end
    $display("PASS: three 3x3 matrices obey diagonal/off-diagonal rules");
    $finish;
  end
endmodule`
  }
};
