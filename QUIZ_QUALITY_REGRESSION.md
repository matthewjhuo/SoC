# Quiz Quality Regression & Semantic Audit Report (`QUIZ_QUALITY_REGRESSION.md`)

> **Baseline Commit**: `ca8a0456` (`1.5.0-rc.1`) → **Branch**: `feature/v1.6-content-quality`  
> **Core Free-Tier Scope**: **228 questions** (`SV first 12 chapters = 64`, `UVM first 10 chapters = 54`, `SoC all 11 chapters = 110`)  
> **Non-Core Scope**: **1,242 questions** (`ALL = 1,470 questions`)  
> **Auditor Tool**: [scripts/audit-quiz-quality.mjs](./scripts/audit-quiz-quality.mjs) (`--strict` exit `0`)

---

## 1. Seven Independent Quality Statistics (Before vs. After)

> **Expected Longest-Option Guess Accuracy** is defined rigorously as:
> $\frac{1}{N}\sum_{i=1}^{N} \mathbb{I}[\text{len}(\text{ans}_i) = \max_j \text{len}(\text{opt}_{i,j})] \cdot \frac{1}{|\{j : \text{len}(\text{opt}_{i,j}) = \max_k \text{len}(\text{opt}_{i,k})\}|}$
> (the exact expected score of a test-taker who blindly picks uniformly among the longest option(s) of each question; an unbiased 4-choice bank has theoretical optimum `25.00%`).

| Scope | Unique Longest Correct | Tied Longest Correct Only | Longest Correct Including Ties | Expected Longest-Option Guess Accuracy | Answer Position Distribution (A / B / C / D) | Distractor Length Ratio (`AvgDis / AvgAns`) | Semantic Review Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **ALL 1,470 (Before)** | 1,333 (`90.68%`) | 42 (`2.86%`) | 1,375 (`93.54%`) | `91.84%` | 27.28 / 22.86 / 26.67 / 23.20% | `0.323` (23.4 / 72.4) | Baseline (110 hint leaks) |
| **ALL 1,470 (After)** | 1,215 (`82.65%`) | 55 (`3.74%`) | 1,270 (`86.39%`) | `84.21%` | 27.28 / 22.86 / 26.67 / 23.20% | `0.366` (25.1 / 68.7) | **0 leaks / 0 dupes** |
| **CORE 228 (Before)** | 189 (`82.89%`) | 18 (`7.89%`) | 207 (`90.79%`) | `85.89%` | 28.07 / 23.68 / 25.00 / 23.25% | `0.380` (22.4 / 58.9) | Baseline (6 hint leaks) |
| **CORE 228 (After)** | **62 (`27.19%`)** | **29 (`12.72%`)** | **91 (`39.91%`)** | **`32.35%`** | 28.07 / 23.68 / 25.00 / 23.25% | **`0.963`** (35.5 / 36.9) | **AI-Assisted Semantic Review: 45/45 sampled PASS** *(Not Human Review; 7 token format fixes applied)* |
| — *Core SV (64)* | 12 (`18.75%`) | 8 (`12.50%`) | 20 (`31.25%`) | `24.22%` | 31.25 / 26.56 / 21.88 / 20.31% | `1.000` (32.4 / 32.4) | AI-Assisted Semantic Review: 15/15 PASS *(Not Human Review)* |
| — *Core UVM (54)* | 14 (`25.93%`) | 5 (`9.26%`) | 19 (`35.19%`) | `30.56%` | 29.63 / 18.52 / 27.78 / 24.07% | `0.938` (42.2 / 45.0) | AI-Assisted Semantic Review: 15/15 PASS *(Not Human Review)* |
| — *Core SoC (110)* | 36 (`32.73%`) | 16 (`14.55%`) | 52 (`47.27%`) | `37.95%` | 25.45 / 24.55 / 25.45 / 24.55% | `0.959` (34.0 / 35.4) | AI-Assisted Semantic Review: 15/15 PASS *(Not Human Review)* |
| **NON-CORE 1,242 (Before)** | 1,144 (`92.11%`) | 24 (`1.93%`) | 1,168 (`94.04%`) | `92.93%` | 27.13 / 22.71 / 26.97 / 23.19% | `0.315` (23.6 / 74.8) | Baseline (104 hint leaks) |
| **NON-CORE 1,242 (After)** | **1,153 (`92.83%`)** | **26 (`2.09%`)** | **1,179 (`94.93%`)** | **`93.73%`** | 27.13 / 22.71 / 26.97 / 23.19% | `0.312` (23.2 / 74.5) | **0 leaks** (scheduled M2–M3 length balance) |

---

## 2. Exact Root-Cause Analysis of Non-Core 1,242 Delta (`1,144 → 1,153` Unique, `1,168 → 1,179` Including Ties)

### Why Did Non-Core Longest-Option Counts Increase by `+9` Unique / `+11` Including Ties?
During M1 P0-03, **non-core 1,242 questions were ONLY modified to strip explicit Answer Hint Leakage** (never length-balanced yet; scheduled for M2–M3). Across the 1,242 non-core questions, **exactly 15 questions** changed longest-option classification:
- **11 questions moved `NOT_LONGEST → UNIQUE_LONGEST`** (`+11` Unique, `+11` Including Ties)
- **2 questions moved `NOT_LONGEST → TIED_LONGEST`** (`+0` Unique, `+2` Including Ties)
- **2 questions moved `UNIQUE_LONGEST → NOT_LONGEST`** (`-2` Unique, `-2` Including Ties)
- **Exact arithmetic verification**:
  - Unique Longest: `1,144 + 11 - 2 = 1,153` (`+9`)
  - Including Ties: `1,168 + 11 + 2 - 2 = 1,179` (`+11`)

**Engineering Impact Analysis**: In all 13 cases where longest-correct status increased, the baseline distractor was **only longer because it contained a blatant spoiler comment** (e.g., `（錯！#5 是 5 時間單位而非 5 個時脈週期）` or `（注意：這會讓所有 Slave 都拿到最後一個 i 的配置！）`). Under baseline, a learner did not even need length heuristics—the distractor literally announced *"錯！"*! Removing those spoilers **strictly improved exam integrity** while exposing pre-existing length asymmetry on those 13 questions (prioritized for the first M2 non-core batch).

### Complete 15-Question Non-Core Delta Ledger

| # | Question ID | Ans | Status Transition | Lengths Before → After | Modified Option(s) Summary | Root Cause & Impact |
| :-: | :--- | :-: | :--- | :--- | :--- | :--- |
| 1 | `sv-ch28[2]` | C | `NOT_LONGEST → UNIQUE_LONGEST` | `[42,52,54,84] → [42,52,54,48]` | Opt D stripped `（注意：item >= 60 是 1-bit，超過 1 人會溢位！）` | Distractor spoiler removed; exposes pre-existing length gap (+6 chars) |
| 2 | `sv-cv-61[2]` | C | `NOT_LONGEST → UNIQUE_LONGEST` | `[53,24,43,61] → [33,24,43,32]` | Opt A & D stripped `（鏈式呼叫...！）` & `（注意：...溢位！）` | 2 distractor spoilers removed; exposes code length gap (+10 chars) |
| 3 | `sv-cv-67[2]` | B | `NOT_LONGEST → UNIQUE_LONGEST` | `[21,38,67,34] → [21,38,34,34]` | Opt C stripped `（若上一拍殘留 pready==1...！）` | Distractor spoiler removed; exposes +4 char gap |
| 4 | `sv-cv-70[2]` | D | `NOT_LONGEST → UNIQUE_LONGEST` | `[52,25,25,50] → [27,25,25,50]` | Opt A stripped `（錯！#5 是 5 時間單位而非 5 個時脈週期）` | Explicit `錯！` spoiler removed from distractor |
| 5 | `sv-cv-75[2]` | D | `NOT_LONGEST → TIED_LONGEST` | `[40,19,83,76] → [27,19,76,76]` | Opt A stripped `（準位敏感...！）`, Opt C stripped `（極性接反！）` | 2 distractor spoilers removed; Opt C & D now tie at 76 chars |
| 6 | `sv-cv-84[2]` | C | `NOT_LONGEST → UNIQUE_LONGEST` | `[24,31,35,57] → [24,31,35,22]` | Opt D stripped `（錯！位置對應會把 16...！）` | Explicit `錯！` spoiler removed from distractor |
| 7 | `sv-cv-88[1]` | A | `NOT_LONGEST → UNIQUE_LONGEST` | `[47,53,36,12] → [47,19,18,12]` | Opt B stripped `（錯！...）`, Opt C stripped `（C 風格...非法！）` | 2 distractor spoilers removed; Opt A still holds parenthetical explanation (M2 target) |
| 8 | `sv-cv-140[3]` | D | `NOT_LONGEST → UNIQUE_LONGEST` | `[10,9,43,42] → [10,9,10,42]` | Opt C stripped `（SV 沒有 super:: 語法，只有 super.！）` | Distractor spoiler removed |
| 9 | `sv-cv-98[2]` | A | `NOT_LONGEST → UNIQUE_LONGEST` | `[40,60,16,10] → [40,21,16,10]` | Opt B stripped `（注意：這會把 oh == 0 也算進去...）` | Distractor spoiler removed |
| 10 | `sv-cv-99[0]` | A | **`UNIQUE_LONGEST → NOT_LONGEST`** | `[68,43,35,36] → [36,43,35,36]` | **Opt A (Correct)** stripped `（注意：外部定義處不再寫 extern...）` | **Bias resolved**: removing inline note from correct answer improved fairness |
| 11 | `sv-cv-100[1]` | D | `NOT_LONGEST → UNIQUE_LONGEST` | `[82,64,36,43] → [41,39,36,43]` | Opt A & B stripped `（錯！...！）` | 2 explicit `錯！` spoilers removed; lengths now nearly equal (41/39/36/43) |
| 12 | `sv-cv-108[3]` | C | `NOT_LONGEST → TIED_LONGEST` | `[33,73,55,26] → [33,55,55,26]` | Opt B stripped `（順序相反，第二行會把全部又關掉！）` | Distractor spoiler removed; Opt B & C now tie at 55 chars |
| 13 | `uvm-cv-77[1]` | D | `NOT_LONGEST → UNIQUE_LONGEST` | `[14,62,55,35] → [14,25,17,35]` | Opt B & C stripped `（注意：...！）` & `（這會導致...！）` | 2 distractor spoilers removed |
| 14 | `uvm-cv-82[2]` | B | `NOT_LONGEST → UNIQUE_LONGEST` | `[70,92,72,103] → [70,92,72,70]` | Opt D stripped `（注意：這會讓所有 Slave 都拿到最後一個 i...！）` | Distractor spoiler removed |
| 15 | `uvm-cv-84[1]` | A | **`UNIQUE_LONGEST → NOT_LONGEST`** | `[106,58,28,47] → [47,58,28,47]` | **Opt A (Correct)** stripped `（注意：會拼成重複路徑...！）` | **Bias resolved**: removing inline note from correct answer improved fairness |

---

## 3. 45-Question Core AI-Assisted Semantic Review (15 SV + 15 UVM + 15 SoC)

> **Governance Label (M2 Part A.3)**: This 45-question audit was performed as an **AI-Assisted Semantic Review** (not Human Review). It does not replace human editorial sign-off in `CONTENT_RIGHTS_AUDIT.json`.

Evenly sampled 15 modified questions from each core domain (`45 / 177` modified core questions = `25.4%` audit sample) and verified 4 criteria per item: **(1) Technical Accuracy**, **(2) Single Unambiguous Correct Answer**, **(3) Clear Wording**, **(4) Zero Meaningless Padding / Format Symmetry**.

### Audit Findings & Remediation Applied in M1.5-05
- **Technical Accuracy**: **45 / 45 PASS** (0 technical errors, 0 IEEE 1800 / IEEE 1800.2 / AMBA / Armv7-M/v8-M misstatements).
- **Single Correct Answer**: **45 / 45 PASS** (0 multi-answer collisions).
- **Reverse Format Asymmetry Caught & Fixed**: During the audit, **7 token-style questions** (`sv-cv-53[0]`, `sv-cv-56[0]`, `sv-cv-57[2]`, `uvm-cv-55[1]`, `soc-ch1[1]`, `soc-ch5[5]`, `soc-ch6[1]`) were flagged because the correct answer was a bare token while the 3 distractors carried parenthetical hints. All 7 were immediately normalized to **symmetric parallel format** across all 4 options and re-verified (`audit-quiz-quality.mjs --strict` exit `0`, Core 228 `Unique Longest = 27.19% <= 35%`, `0 overlaps`).

### 45-Question Audit Ledger

| # | Domain | Question ID | Ans | Technical Accuracy | Single Correct | No Ambiguity | Format / Zero Filler | Status |
| :-: | :-: | :--- | :-: | :-: | :-: | :-: | :--- | :---: |
| 1 | SV | `sv-ch1[0]` | B | PASS | PASS | PASS | Balanced CDV component options | **PASS** |
| 2 | SV | `sv-ch1[5]` | B | PASS | PASS | PASS | Realistic CRV misconceptions | **PASS** |
| 3 | SV | `sv-ch2[3]` | D | PASS | PASS | PASS | Accurate `logic` vs `wire` driver rules | **PASS** |
| 4 | SV | `sv-ch35[1]` | C | PASS | PASS | PASS | Clean `union packed` width rule | **PASS** |
| 5 | SV | `sv-ch35[4]` | D | PASS | PASS | PASS | Clear `union tagged` runtime check | **PASS** |
| 6 | SV | `sv-cv-51[1]` | B | PASS | PASS | PASS | Symmetric sync vs async reset behaviors | **PASS** |
| 7 | SV | `sv-cv-53[0]` | C | PASS | PASS | PASS | *Fixed in M1.5*: parallel parentheticals on all 4 options | **PASS (Polished)** |
| 8 | SV | `sv-cv-53[3]` | A | PASS | PASS | PASS | Accurate IEEE 754 `shortreal`/`real` mapping | **PASS** |
| 9 | SV | `sv-cv-54[2]` | B | PASS | PASS | PASS | Plausible net vs variable `inout` distractors | **PASS** |
| 10 | SV | `sv-cv-55[0]` | B | PASS | PASS | PASS | Accurate signed/unsigned comparison coercion | **PASS** |
| 11 | SV | `sv-cv-56[0]` | A | PASS | PASS | PASS | *Fixed in M1.5*: clean 4 bare code expressions | **PASS (Polished)** |
| 12 | SV | `sv-cv-56[4]` | D | PASS | PASS | PASS | Accurate SV `string` NUL-byte stripping rule | **PASS** |
| 13 | SV | `sv-cv-57[2]` | A | PASS | PASS | PASS | *Fixed in M1.5*: clean 4 bare enum identifiers | **PASS (Polished)** |
| 14 | SV | `sv-cv-58[1]` | A | PASS | PASS | PASS | Clear `struct` value vs `class` ref semantics | **PASS** |
| 15 | SV | `sv-cv-58[4]` | B | PASS | PASS | PASS | Practical named vs positional assignment rationale | **PASS** |
| 16 | UVM | `uvm-ch1[0]` | C | PASS | PASS | PASS | Accurate `+UVM_TESTNAME` precedence | **PASS** |
| 17 | UVM | `uvm-ch1[3]` | B | PASS | PASS | PASS | Accurate Factory `type_id::create` override basis | **PASS** |
| 18 | UVM | `uvm-ch2[1]` | D | PASS | PASS | PASS | Clear bottom-up `connect_phase` rationale | **PASS** |
| 19 | UVM | `uvm-ch2[5]` | D | PASS | PASS | PASS | Accurate static topology `UVM_FATAL` rule | **PASS** |
| 20 | UVM | `uvm-ch11[3]` | C | PASS | PASS | PASS | Accurate `connect_phase` create prohibition | **PASS** |
| 21 | UVM | `uvm-ch47[1]` | B | PASS | PASS | PASS | Clean 4 bare method tokens (`do_copy(tx1)`) | **PASS** |
| 22 | UVM | `uvm-cv-53[0]` | A | PASS | PASS | PASS | Accurate `+incdir+$UVM_HOME/src` purpose | **PASS** |
| 23 | UVM | `uvm-cv-53[3]` | D | PASS | PASS | PASS | Accurate macro include vs package import rule | **PASS** |
| 24 | UVM | `uvm-cv-54[2]` | A | PASS | PASS | PASS | Accurate Factory default constructor signature | **PASS** |
| 25 | UVM | `uvm-cv-55[1]` | B | PASS | PASS | PASS | *Fixed in M1.5*: clean 4 bare UVM class names | **PASS (Polished)** |
| 26 | UVM | `uvm-cv-56[0]` | C | PASS | PASS | PASS | Accurate `config_db::set` before `run_test()` | **PASS** |
| 27 | UVM | `uvm-cv-56[4]` | C | PASS | PASS | PASS | Clear clocking block skew anti-race solution | **PASS** |
| 28 | UVM | `uvm-cv-57[1]` | B | PASS | PASS | PASS | Accurate `virtual class uvm_object` basis | **PASS** |
| 29 | UVM | `uvm-cv-57[4]` | A | PASS | PASS | PASS | Clear `print()` vs `sprint()` verbosity control | **PASS** |
| 30 | UVM | `uvm-cv-58[2]` | A | PASS | PASS | PASS | Accurate `soft` constraint override behavior | **PASS** |
| 31 | SoC | `soc-ch1[1]` | C | PASS | PASS | PASS | *Fixed in M1.5*: clean 4 bare Cortex-M groups | **PASS (Polished)** |
| 32 | SoC | `soc-ch2[0]` | A | PASS | PASS | PASS | Accurate TCM deterministic zero-wait benefit | **PASS** |
| 33 | SoC | `soc-ch3[3]` | D | PASS | PASS | PASS | Accurate AHB 1KB burst boundary rationale | **PASS** |
| 34 | SoC | `soc-ch4[2]` | C | PASS | PASS | PASS | Accurate Cortex-M PPB architectural limits | **PASS** |
| 35 | SoC | `soc-ch4[9]` | D | PASS | PASS | PASS | Accurate Cortex-M1 dual-port BRAM TCM usage | **PASS** |
| 36 | SoC | `soc-ch5[5]` | B | PASS | PASS | PASS | *Fixed in M1.5*: clean 4 CoreSight acronyms | **PASS (Polished)** |
| 37 | SoC | `soc-ch6[1]` | B | PASS | PASS | PASS | *Fixed in M1.5*: clean 4 Q-Channel signal names | **PASS (Polished)** |
| 38 | SoC | `soc-ch6[7]` | D | PASS | PASS | PASS | Symmetric 4 $P_{dynamic}$ formulas | **PASS** |
| 39 | SoC | `soc-ch7[3]` | D | PASS | PASS | PASS | Symmetric 4 `PPROT` concatenation expressions | **PASS** |
| 40 | SoC | `soc-ch8[0]` | A | PASS | PASS | PASS | Accurate W1C vs RMW race avoidance | **PASS** |
| 41 | SoC | `soc-ch8[6]` | C | PASS | PASS | PASS | Accurate `apb_timer` external event counter mode | **PASS** |
| 42 | SoC | `soc-ch9[3]` | D | PASS | PASS | PASS | Accurate ARM `[WEAK]` ISR symbol semantics | **PASS** |
| 43 | SoC | `soc-ch9[9]` | B | PASS | PASS | PASS | Accurate `$timeformat(-9, 2, ...)` arguments | **PASS** |
| 44 | SoC | `soc-ch10[7]` | D | PASS | PASS | PASS | Accurate mixed-signal floorplanning isolation | **PASS** |
| 45 | SoC | `soc-ch11[3]` | D | PASS | PASS | PASS | Accurate NVIC preemption vs sub-priority nesting | **PASS** |
