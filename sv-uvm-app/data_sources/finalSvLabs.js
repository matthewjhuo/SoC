export const finalSvLabs = {
  'sv-cv-146': {
    title: '獨立主範例：動態掛載與卸載 Callback',
    top: 'tb_callback_registration',
    simulator: 'full-systemverilog',
    requiredFeatures: ['classes', 'virtual-callback-methods', 'dynamic-registration'],
    content: '情境：Sender 可在執行期 add_cb／remove_cb；掛載反碼鉤子時 0x5A 變成 0xA5，卸載後恢復 0x5A。單檔含發送器與 callback。Questa 新目錄先 vlib work，再 vlog -sv lab.sv；vsim -c tb_callback_registration -do "run -all; quit -f"。預期：三個階段值依序為 5A、A5、5A，印出 PASS。本環境尚未實際模擬。',
    code: `class ByteHook;
  virtual function bit [7:0] transform(bit [7:0] value);
    return value;
  endfunction
endclass
class InvertByteHook extends ByteHook;
  virtual function bit [7:0] transform(bit [7:0] value);
    return ~value;
  endfunction
endclass
class Sender;
  ByteHook hook;
  function void add_cb(ByteHook new_hook); hook = new_hook; endfunction
  function void remove_cb(); hook = null; endfunction
  function bit [7:0] send(bit [7:0] value);
    return hook == null ? value : hook.transform(value);
  endfunction
endclass
module tb_callback_registration;
  Sender sender;
  InvertByteHook inverter;
  initial begin
    sender = new(); inverter = new();
    if (sender.send(8'h5a) != 8'h5a) $fatal(1, "Default send failed");
    sender.add_cb(inverter);
    if (sender.send(8'h5a) != 8'ha5) $fatal(1, "Attached callback failed");
    sender.remove_cb();
    if (sender.send(8'h5a) != 8'h5a) $fatal(1, "Detached callback still active");
    $display("PASS: callback attach and detach changed only the middle send");
    $finish;
  end
endmodule`
  },
  'sv-cv-147': {
    title: '獨立主範例：帶參數巨集與 Undef 作用域',
    top: 'tb_macro_scope',
    content: '情境：用參數巨集計算兩個已知數值的最大值，另一個檢查巨集在失敗時 fatal；使用後立即 undef，避免污染其他檔案。單檔自檢，不對有副作用的參數使用重複展開巨集。iverilog -g2012 -s tb_macro_scope -o lab.vvp lab.sv；vvp lab.vvp。預期：最大值為 9，印出 PASS。',
    code: '`define MAX_KNOWN(a,b) (((a) > (b)) ? (a) : (b))\n' +
      '`define REQUIRE_EQUAL(actual,expected) if ((actual) !== (expected)) $fatal(1, "Macro check failed")\n' +
      `module tb_macro_scope;
  int maximum;
  initial begin
    maximum = \`MAX_KNOWN(4, 9);
    \`REQUIRE_EQUAL(maximum, 9);
    $display("PASS: parameterized macro returned maximum 9");
    $finish;
  end
endmodule
\`undef MAX_KNOWN
\`undef REQUIRE_EQUAL`
  }
};
