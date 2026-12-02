// DPI labs need two source files. The companion C file is rendered separately.
export const dpiLabs = {
  'sv-ch23': {
    title: '獨立主範例：用 DPI-C 計算設定字中的啟用位元',
    top: 'tb_dpi_popcount',
    simulator: 'full-systemverilog',
    requiredFeatures: ['DPI-C-import', 'C-shared-library'],
    content: '情境：SV 驗證器將 32-bit 設定字傳給 C 黃金模型計算 1 的個數，並以三個定向向量自檢。完整範例由本節 lab.sv 與下方 lab.c 兩檔組成，不需其他章節。Linux + Questa 範例：gcc -fPIC -shared -o labdpi.so lab.c；vlib work；vlog -sv lab.sv；vsim -c -sv_lib ./labdpi tb_dpi_popcount -do "run -all; quit -f"。預期：0、全 1 與交錯位元分別得到 0、32、16，印出 PASS。不同平台需使用對應的共享程式庫副檔名及編譯器。本環境尚未實際模擬。',
    companionName: 'lab.c',
    companionCode: `#include <stdint.h>

// SV int unsigned maps to a 32-bit unsigned value for this DPI signature.
int c_popcount(unsigned int value) {
    int count = 0;
    for (int bit = 0; bit < 32; ++bit)
        count += (int)((value >> bit) & 1u);
    return count;
}
`,
    code: `module tb_dpi_popcount;
  import "DPI-C" pure function int c_popcount(input int unsigned value);
  initial begin
    if (c_popcount(32'h0000_0000) != 0) $fatal(1, "Zero word failed");
    if (c_popcount(32'hffff_ffff) != 32) $fatal(1, "All-ones word failed");
    if (c_popcount(32'haaaa_aaaa) != 16) $fatal(1, "Alternating word failed");
    $display("PASS: C popcount returned 0, 32, 16");
    $finish;
  end
endmodule`
  },
  'sv-ch24': {
    title: '獨立主範例：C 回呼 SV 寄存器模型',
    top: 'tb_dpi_callback',
    simulator: 'full-systemverilog',
    requiredFeatures: ['DPI-C-export', 'DPI-C-context-task', 'C-shared-library'],
    content: '情境：C 韌體測試透過 context task 回呼 SV 匯出的 task，寫入單一寄存器模型。完整範例由本節 lab.sv 與下方 lab.c 組成。Linux + Questa 範例：gcc -fPIC -shared -o labdpi.so lab.c；vlib work；vlog -sv lab.sv；vsim -c -sv_lib ./labdpi tb_dpi_callback -do "run -all; quit -f"。預期：C 呼叫 sv_write_reg(42)，SV 比對寄存器確實為 42 並印出 PASS。若編譯器要求以模擬器產生的 DPI header 宣告匯出函式，應採用該 header。此例尚未在本環境實際模擬。',
    companionName: 'lab.c',
    companionCode: `// The exported SV task returns a DPI status code to C.
// Prefer the simulator-generated DPI header for production builds.
extern int sv_write_reg(int value);

int c_run_firmware(void) {
    return sv_write_reg(42);
}
`,
    code: `module tb_dpi_callback;
  int register_value = 0;
  export "DPI-C" task sv_write_reg;
  import "DPI-C" context task c_run_firmware();
  task sv_write_reg(input int value);
    register_value = value;
  endtask
  initial begin
    c_run_firmware();
    if (register_value != 42) $fatal(1, "C callback did not update SV register");
    $display("PASS: C called exported SV task with value 42");
    $finish;
  end
endmodule`
  }
};
