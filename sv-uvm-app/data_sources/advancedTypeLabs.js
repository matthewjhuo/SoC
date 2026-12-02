export const advancedTypeLabs = {
  'sv-cv-56': {
    title: '獨立主範例：由字串解析十進位測試參數',
    top: 'tb_string_conversion',
    content: '情境：輸入字串先分割前綴，再將十進位尾碼轉為整數；檢查轉換、前綴與字串長度。單檔不需外部檔案。iverilog -g2012 -s tb_string_conversion -o lab.vvp lab.sv；vvp lab.vvp。預期：test-42 解析為 42，前綴為 test，印出 PASS。',
    code: `module tb_string_conversion;
  string label, prefix, digits;
  int test_number;
  initial begin
    label = "test-42";
    prefix = label.substr(0, 3);
    digits = label.substr(5, 6);
    test_number = digits.atoi();
    if (label.len() != 7 || prefix != "test" || test_number != 42)
      $fatal(1, "String parsing or conversion failed");
    $display("PASS: test prefix and decimal test number 42");
    $finish;
  end
endmodule`
  },
  'sv-cv-57': {
    title: '獨立主範例：Enum 指令步進與回退',
    top: 'tb_opcode_enum_navigation',
    simulator: 'full-systemverilog',
    requiredFeatures: ['enum-methods', 'enum-next-prev'],
    content: '情境：四個指令狀態依宣告順序巡覽；next(2) 從 NOP 跳到 WRITE，再 prev(1) 回到 READ。完整單檔。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_opcode_enum_navigation -do "run -all; quit -f"。預期：狀態數 4、跳步與回退結果正確，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_opcode_enum_navigation;
  typedef enum bit [1:0] {NOP, READ, WRITE, HALT} opcode_t;
  opcode_t opcode;
  initial begin
    opcode = opcode.first();
    if (opcode != NOP || opcode.num() != 4) $fatal(1, "Enum setup failed");
    opcode = opcode.next(2);
    if (opcode != WRITE) $fatal(1, "next(2) did not reach WRITE");
    opcode = opcode.prev();
    if (opcode != READ || opcode.last() != HALT)
      $fatal(1, "prev() or last() failed");
    $display("PASS: four opcode values, forward jump and backward step");
    $finish;
  end
endmodule`
  },
  'sv-cv-58': {
    title: '獨立主範例：Packed Struct 封包欄位與整體位元佈局',
    top: 'tb_packet_struct_layout',
    content: '情境：16-bit 封包標頭含 4-bit 版本、4-bit 種類、8-bit 長度；先從欄位組成，再驗證整體位元表示與反向解碼。單檔完整。iverilog -g2012 -s tb_packet_struct_layout -o lab.vvp lab.sv；vvp lab.vvp。預期：欄位 1/2/0x34 組成 0x1234，反向解碼後種類為 0xA，印出 PASS。',
    code: `module tb_packet_struct_layout;
  typedef struct packed {
    logic [3:0] version;
    logic [3:0] kind;
    logic [7:0] length;
  } header_t;
  header_t header;
  logic [15:0] raw;
  initial begin
    header.version = 4'h1;
    header.kind = 4'h2;
    header.length = 8'h34;
    raw = header;
    if ($bits(header) != 16 || raw !== 16'h1234)
      $fatal(1, "Packed struct layout failed");
    header = 16'h1a05;
    if (header.version !== 4'h1 || header.kind !== 4'ha || header.length !== 8'h05)
      $fatal(1, "Raw-to-struct decode failed");
    $display("PASS: packed fields form 1234 and decode 1a05");
    $finish;
  end
endmodule`
  },
  'sv-cv-59': {
    title: '獨立主範例：Typedef 宣告陣列與 Alias 網路連結',
    top: 'tb_alias_wires',
    simulator: 'full-systemverilog',
    requiredFeatures: ['net-alias', 'typedef-arrays'],
    content: '情境：typedef 固定 4-byte 緩衝型別；兩個 wire 名稱經 alias 指向同一個實體 net。單檔自檢別名讀值與型別容量。alias 為 net 連結，不是一般 assign 的單向複製。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_alias_wires -do "run -all; quit -f"。預期：兩個別名同時看到 A5、陣列容量為 4，印出 PASS。本環境尚未實際模擬。',
    code: `module tb_alias_wires;
  typedef byte unsigned buffer_t[4];
  buffer_t buffer;
  logic drive_enable = 0;
  wire [7:0] bus_a, bus_b;
  alias bus_a = bus_b;
  assign bus_a = drive_enable ? 8'ha5 : 8'hzz;
  initial begin
    buffer[0] = 8'h11;
    if ($size(buffer) != 4 || buffer[0] != 8'h11)
      $fatal(1, "Typedef buffer failed");
    drive_enable = 1;
    #1;
    if (bus_a !== 8'ha5 || bus_b !== 8'ha5)
      $fatal(1, "Net alias did not share one value");
    $display("PASS: four-byte typedef and alias net value a5");
    $finish;
  end
endmodule`
  },
  'sv-cv-60': {
    title: '獨立主範例：三維 Packed 陣列與固定切片',
    top: 'tb_packed_cube',
    content: '情境：2×2×4-bit 的 packed cube 總共 16 bit；先給原始 0x1234，使用多維索引檢查 nibble，再轉為平坦向量後做 +: part-select。單檔自檢。iverilog -g2012 -s tb_packed_cube -o lab.vvp lab.sv；vvp lab.vvp。預期：最高 nibble 為 1、最低 nibble 為 4，低 8 bit 為 0x34，印出 PASS。',
    code: `module tb_packed_cube;
  logic [1:0][1:0][3:0] cube;
  logic [15:0] flat;
  logic [7:0] low_byte;
  initial begin
    cube = 16'h1234;
    flat = cube;
    low_byte = flat[0 +: 8];
    if ($bits(cube) != 16 || cube[1][1] !== 4'h1 || cube[0][0] !== 4'h4)
      $fatal(1, "Packed cube indexing failed");
    if (low_byte !== 8'h34) $fatal(1, "Packed part-select failed");
    $display("PASS: 2x2x4 packed layout and low-byte slice");
    $finish;
  end
endmodule`
  }
};
