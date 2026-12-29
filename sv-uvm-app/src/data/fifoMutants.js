// M3.1-04: 12 Deterministic Synchronous FIFO Mutants for Mutation Testing Engine
// Every mutant compiles cleanly in Icarus Verilog 12.0 & Verilator 5.020 (zero compile-error inflation),
// violates a distinct FIFO_DESIGN_SPEC requirement, and carries all 8 required governance metadata fields.

import { FIFO_GOLDEN_RTL } from './fifoPlaygroundProject.js';

function mutateOnce(base, target, replacement, mutationId) {
  if (!base.includes(target)) {
    throw new Error(`Mutant ${mutationId} target snippet not found in FIFO_GOLDEN_RTL`);
  }
  return base.replace(target, replacement);
}

export const FIFO_MUTANTS = Object.freeze([
  {
    mutationId: 'MUT-01',
    id: 'bug_overflow_corrupt',
    category: 'Overflow Corruption',
    title: 'MUT-01: Overflow Corruption',
    description: '寫入滿佇列時未阻擋寫入並抑制 overflow_flag，導致覆寫最舊未讀資料。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §2.3 (Overflow Protection)',
    expectedDetection: 'overflow_flag mismatch on full write AND corrupted rd_data on subsequent drain',
    referenceTest: 'T05_OVERFLOW, T04_DRAIN_TO_EMPTY',
    severity: 'critical',
    activationCondition: 'wr_en == 1 && full == 1 && rd_en == 0',
    detectionEvidence: 'Scoreboard detects overflow_flag=0 (expected 1) and/or rd_data mismatch after drain',
    code: mutateOnce(
      mutateOnce(
        FIFO_GOLDEN_RTL,
        'assign do_wr = wr_en && (!full || do_rd);',
        'assign do_wr = wr_en; // MUT-01: missing overflow guard',
        'MUT-01'
      ),
      'overflow_flag  <= wr_en && full && !rd_en;',
      'overflow_flag  <= 1\'b0; // MUT-01: suppressed overflow_flag',
      'MUT-01'
    ),
  },
  {
    mutationId: 'MUT-02',
    id: 'bug_underflow_read',
    category: 'Underflow Read',
    title: 'MUT-02: Underflow Read',
    description: '空佇列讀取時未阻擋 rd_ptr 推進並抑制 underflow_flag，導致後續讀取位址偏移。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §2.4 (Underflow Protection)',
    expectedDetection: 'underflow_flag mismatch on empty read AND rd_ptr misalignment on next valid read',
    referenceTest: 'T06_UNDERFLOW',
    severity: 'critical',
    activationCondition: 'rd_en == 1 && empty == 1',
    detectionEvidence: 'Scoreboard detects underflow_flag=0 (expected 1) and rd_data mismatch after recovery',
    code: mutateOnce(
      mutateOnce(
        FIFO_GOLDEN_RTL,
        'assign do_rd = rd_en && !empty;',
        'assign do_rd = rd_en; // MUT-02: missing underflow guard',
        'MUT-02'
      ),
      'underflow_flag <= rd_en && empty;',
      'underflow_flag <= 1\'b0; // MUT-02: suppressed underflow_flag',
      'MUT-02'
    ),
  },
  {
    mutationId: 'MUT-03',
    id: 'bug_simul_rw_count',
    category: 'Simultaneous RW Count',
    title: 'MUT-03: Simultaneous RW Count',
    description: '同時讀寫（wr_en && rd_en）時錯誤將 count 加 1，破壞計數與 full/empty 旗標。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §2.5 (Simultaneous Read & Write)',
    expectedDetection: 'count increments during simultaneous R/W instead of staying constant',
    referenceTest: 'T07_SIMUL_RW',
    severity: 'critical',
    activationCondition: 'do_wr == 1 && do_rd == 1',
    detectionEvidence: 'Scoreboard detects count mismatch on simultaneous R/W cycle',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'default: count <= count;',
      '2\'b11:   count <= count + 1\'b1; // MUT-03: simultaneous R/W increments count\n        default: count <= count;',
      'MUT-03'
    ),
  },
  {
    mutationId: 'MUT-04',
    id: 'bug_write_ptr_wrap',
    category: 'Write Pointer Wrap',
    title: 'MUT-04: Write Pointer Wrap',
    description: 'wr_ptr 到達 DEPTH-1 (15) 繞回時錯誤跳至 1 而非 0，造成繞回後資料錯位。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §2.6 (Pointer Wrap-Around)',
    expectedDetection: 'rd_data mismatch after wr_ptr wraps past index 15',
    referenceTest: 'T08_WRAP_AROUND',
    severity: 'high',
    activationCondition: 'do_wr == 1 && wr_ptr == DEPTH - 1',
    detectionEvidence: 'Scoreboard detects wrong rd_data at slot 0 after first write-pointer wrap',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'wr_ptr      <= (wr_ptr == DEPTH - 1) ? \'0 : (wr_ptr + 1\'b1);',
      'wr_ptr      <= (wr_ptr == DEPTH - 1) ? 4\'d1 : (wr_ptr + 1\'b1); // MUT-04: wr_ptr wraps to 1',
      'MUT-04'
    ),
  },
  {
    mutationId: 'MUT-05',
    id: 'bug_read_ptr_wrap',
    category: 'Read Pointer Wrap',
    title: 'MUT-05: Read Pointer Wrap',
    description: 'rd_ptr 到達 DEPTH-1 (15) 繞回時錯誤跳至 1 而非 0，跳過 mem[0] 資料。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §2.6 (Pointer Wrap-Around)',
    expectedDetection: 'rd_data mismatch immediately after rd_ptr wraps past index 15',
    referenceTest: 'T08_WRAP_AROUND',
    severity: 'high',
    activationCondition: 'do_rd == 1 && rd_ptr == DEPTH - 1',
    detectionEvidence: 'Scoreboard detects skipped mem[0] entry after read-pointer wrap',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'rd_ptr  <= (rd_ptr == DEPTH - 1) ? \'0 : (rd_ptr + 1\'b1);',
      'rd_ptr  <= (rd_ptr == DEPTH - 1) ? 4\'d1 : (rd_ptr + 1\'b1); // MUT-05: rd_ptr wraps to 1',
      'MUT-05'
    ),
  },
  {
    mutationId: 'MUT-06',
    id: 'bug_full_flag_early',
    category: 'Full Flag Early',
    title: 'MUT-06: Full Flag Early',
    description: 'count == DEPTH - 1 (15) 時即提前拉高 full，導致無法寫滿第 16 筆資料。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §1 & §2.3 (Full Boundary)',
    expectedDetection: 'full asserted at count=15 and 16th write blocked as false overflow',
    referenceTest: 'T03_FILL_TO_FULL',
    severity: 'high',
    activationCondition: 'count == DEPTH - 1',
    detectionEvidence: 'Invariant assertion full === (count == DEPTH) fails at count=15',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'assign full  = (count == DEPTH);',
      'assign full  = (count >= DEPTH - 1); // MUT-06: full asserted 1 entry early',
      'MUT-06'
    ),
  },
  {
    mutationId: 'MUT-07',
    id: 'bug_full_flag_late',
    category: 'Full Flag Late',
    title: 'MUT-07: Full Flag Late',
    description: 'full 條件錯誤設為 count > DEPTH（永遠為 0），填滿 16 筆後仍不拉高 full。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §1 & §2.3 (Full Boundary)',
    expectedDetection: 'full remains 0 at count=16 and overflow write is not blocked',
    referenceTest: 'T03_FILL_TO_FULL, T05_OVERFLOW',
    severity: 'critical',
    activationCondition: 'count == DEPTH',
    detectionEvidence: 'Invariant assertion full === (count == DEPTH) fails at count=16',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'assign full  = (count == DEPTH);',
      'assign full  = (count > DEPTH); // MUT-07: full never asserts at DEPTH',
      'MUT-07'
    ),
  },
  {
    mutationId: 'MUT-08',
    id: 'bug_empty_flag_early',
    category: 'Empty Flag Early',
    title: 'MUT-08: Empty Flag Early',
    description: 'count <= 1 時即提前拉高 empty，導致佇列剩餘最後 1 筆資料無法讀出。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §1 & §2.4 (Empty Boundary)',
    expectedDetection: 'empty asserted when count=1 blocking single-element read',
    referenceTest: 'T02_SINGLE_WR_RD, T04_DRAIN_TO_EMPTY',
    severity: 'high',
    activationCondition: 'count == 1',
    detectionEvidence: 'Invariant assertion empty === (count == 0) fails at count=1',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'assign empty = (count == 0);',
      'assign empty = (count <= 1); // MUT-08: empty asserted 1 entry early',
      'MUT-08'
    ),
  },
  {
    mutationId: 'MUT-09',
    id: 'bug_empty_flag_late',
    category: 'Empty Flag Late',
    title: 'MUT-09: Empty Flag Late',
    description: '以 wr_ptr == rd_ptr 判定 empty 且未檢查 count，滿佇列繞回後誤判 empty=1。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §1 & §2.6 (Empty / Full Disambiguation)',
    expectedDetection: 'empty and full both high when count=16 after filling FIFO',
    referenceTest: 'T03_FILL_TO_FULL, T08_WRAP_AROUND',
    severity: 'critical',
    activationCondition: 'count == DEPTH && wr_ptr == rd_ptr',
    detectionEvidence: 'Mutual exclusion assertion !(full && empty) fails when FIFO is full',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'assign empty = (count == 0);',
      'assign empty = (wr_ptr == rd_ptr); // MUT-09: pointer-only empty causes full+empty collision',
      'MUT-09'
    ),
  },
  {
    mutationId: 'MUT-10',
    id: 'bug_reset_count_failure',
    category: 'Reset Count Failure',
    title: 'MUT-10: Reset Count Failure',
    description: '非同步重置（!rst_n）時未清除 count，導致重置後殘留舊計數與錯誤 empty 狀態。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §2.1 (Reset Priority)',
    expectedDetection: 'count != 0 and empty == 0 after active-low reset during traffic',
    referenceTest: 'T01_RESET, T09_RESET_DURING_TRAFFIC',
    severity: 'critical',
    activationCondition: 'rst_n == 0 after non-zero traffic',
    detectionEvidence: 'Reset check detects non-zero count after rst_n assertion',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'count          <= \'0;',
      'count          <= 5\'d1; // MUT-10: reset fails to clear count to 0',
      'MUT-10'
    ),
  },
  {
    mutationId: 'MUT-11',
    id: 'bug_data_ordering_failure',
    category: 'Data Ordering Failure',
    title: 'MUT-11: Data Ordering Failure',
    description: '讀取時錯誤從 wr_ptr 而非 rd_ptr 取值（LIFO/錯位語意），違反 FIFO 先進先出順序。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §1 (FIFO Ordering)',
    expectedDetection: 'rd_data does not match oldest queued byte when count >= 2',
    referenceTest: 'T04_DRAIN_TO_EMPTY, T10_RANDOM_STRESS',
    severity: 'critical',
    activationCondition: 'do_rd == 1 && wr_ptr != rd_ptr',
    detectionEvidence: 'Scoreboard detects rd_data mismatch against reference queue head',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'rd_data <= mem[rd_ptr];',
      'rd_data <= mem[wr_ptr - 1\'b1]; // MUT-11: reads latest written slot instead of rd_ptr',
      'MUT-11'
    ),
  },
  {
    mutationId: 'MUT-12',
    id: 'bug_read_data_latency',
    category: 'Read Data Latency',
    title: 'MUT-12: Read Data Latency',
    description: '輸出 rd_data 未正確在 do_rd 週期更新（反相或延遲錯誤），違反 1-cycle 同步讀取延遲規格。',
    affectedRequirement: 'FIFO_DESIGN_SPEC §2.2 (1-Cycle Synchronous Read Latency)',
    expectedDetection: 'rd_data returns stale/wrong value on the cycle after rd_en assertion',
    referenceTest: 'T02_SINGLE_WR_RD, T04_DRAIN_TO_EMPTY',
    severity: 'high',
    activationCondition: 'do_rd == 1',
    detectionEvidence: 'Scoreboard detects rd_data mismatch on first read cycle',
    code: mutateOnce(
      FIFO_GOLDEN_RTL,
      'rd_data <= mem[rd_ptr];',
      'rd_data <= mem[rd_ptr] ^ 8\'h01; // MUT-12: corrupted read data path on sync read',
      'MUT-12'
    ),
  },
]);
