# SPI Specification Traceability & Verification Matrix (`SPI_SPEC_TRACEABILITY.md`)

> **Target RTL**: `apb_spi` in [SocSpiProjectPage.jsx](./sv-uvm-app/src/pages/SocSpiProjectPage.jsx)  
> **Regression Suite**: [apb_spi_regression.test.mjs](./sv-uvm-app/tests/apb_spi_regression.test.mjs)  
> **Reference Specs**:
> - AMBA 3 APB Protocol v1.0 / AMBA 4 APB Protocol v2.0 (ARM IHI 0024)
> - Motorola / NXP S12SPIV3 Block User Guide (reference register map semantics: `SPICR1`, `SPICR2`, `SPIBR`, `SPISR`, `SPIDR`)
>
> **Strict Attribution Rule (M1.5-04 + M2 Part A.1)**:
> Behaviors approved under **`AMB-SPI-01`**, **`AMB-SPI-02`**, and **`AMB-SPI-03`** are explicitly classified as **Approved Teaching IP Design Decisions** for this educational APB-to-SPI bridge. They are **NEVER** claimed as existing Motorola/NXP S12SPIV3 requirements.

---

## 1. Behavior Classification Matrix

| # | Behavior / Signal | Implemented Behavior | Classification | Spec / Engineering Basis | Decision Status |
| :-: | :--- | :--- | :--- | :--- | :---: |
| **B-01** | **`PENABLE` gating on Read/Write** | All read-clear and register write side effects gated on `psel && penable && pready` | **Protocol Compliance Fix** | AMBA APB v1.0/v2.0 §2.1: Transfers occur ONLY in ACCESS phase (`PSEL=1 && PENABLE=1`), never in SETUP phase (`PENABLE=0`). | **Verified** |
| **B-02** | **`PREADY` transfer-completion gating** | Register writes, `spisr_read` arming, and `spif` clearing execute strictly on `apb_access = psel && penable && pready` | **Protocol Compliance Fix** | AMBA 3/4 APB §2.1: Slave extends ACCESS phase while `PREADY=0`; completion occurs strictly on `posedge pclk` with `PSEL && PENABLE && PREADY`. | **Verified** |
| **B-03** | **`WAIT_CYCLES` (`AMB-SPI-01`)** | `parameter int WAIT_CYCLES = 0` (default 0); parameterized wait-state counter driving `pready` | **Approved Teaching IP Design Decision** *(Design Enhancement — NOT S12SPIV3 requirement)* | Approved by M2 Part A.1 decision (`AMB-SPI-01`): default `0`, parameterized wait cycles verified across **`0, 1, 2, 5, 10`**. | **APPROVED (`AMB-SPI-01`)** |
| **B-04** | **`PSLVERR` & Illegal Access (`AMB-SPI-02`)** | Asserts `pslverr = apb_access && invalid_access` on unmapped R/W (`4'h4`, `4'h6..4'hF`) and RO `SPISR` (`4'h3`) write; illegal read returns `32'h0`; zero side effects on all registers/flags | **Approved Teaching IP Design Decision** *(NOT S12SPIV3 requirement)* | Approved by M2 Part A.1 decision (`AMB-SPI-02`): AMBA APB `PSLVERR` is optional and S12SPIV3 predates APB; chosen explicitly for DV error-handling training. | **APPROVED (`AMB-SPI-02`)** |
| **B-05** | **`SPIF` Arm Condition (`&& spif`)** | `spisr_read <= 1'b1` ONLY on valid APB read of `SPISR` (`4'h3`) when `spif == 1'b1` | **Existing Specification Requirement** *(S12SPIV3)* + **Approved (`AMB-SPI-03`)** | S12SPIV3 §3.1.4: reading `SPISR` with `SPIF` set arms the two-step clear; polling while `SPIF==0` must not arm. | **APPROVED (`AMB-SPI-03`)** |
| **B-06** | **Read Clear Behavior (`SPISR` → `SPIDR`)** | Valid `SPIDR` (`4'h5`) read clears `spif <= 0` and disarms `spisr_read <= 0` ONLY when `spisr_read == 1` | **Existing Specification Requirement** *(S12SPIV3)* + **Approved (`AMB-SPI-03`)** | S12SPIV3 §3.1.4 & §3.1.5 two-step clear sequence. | **APPROVED (`AMB-SPI-03`)** |
| **B-07** | **Hardware Set Priority & Stale Arm Invalidation (`AMB-SPI-03`)** | When `state == DONE` coincides with SW clear (or occurs while an old arm is active), HW sets `spif <= 1'b1`, `spidr_rx <= shift_reg_rx`, and **invalidates old arm (`spisr_read <= 1'b0`)** | **Approved Teaching IP Design Decision** *(NOT S12SPIV3 requirement)* | Approved by M2 Part A.1 decision (`AMB-SPI-03`): Hardware Set Priority over Software Clear; guarantees new HW `DONE` event is never lost and forces SW to re-read `SPISR`. | **APPROVED (`AMB-SPI-03`)** |

---

## 2. Approved Teaching IP Design Decisions Record (M2 Part A.1)

| Decision ID | Scope | Approved Rule | Attribution Boundary |
| :---: | :--- | :--- | :--- |
| **AMB-SPI-01** | Wait States | `WAIT_CYCLES` default = `0`; retain parameterized wait cycles; regression verifies `0, 1, 2, 5, 10` wait cycles. | Teaching IP Enhancement (not S12SPIV3) |
| **AMB-SPI-02** | Error Response & Illegal Access | Unmapped R/W and RO `SPISR` write respond with `PSLVERR = 1`; illegal reads return `32'h0`; illegal accesses cause **zero** register or flag side effects. | Teaching IP Design Decision (not S12SPIV3) |
| **AMB-SPI-03** | Interrupt Priority & Arm Lifecycle | Hardware Set Priority over Software Clear; only valid `SPISR` read with `SPIF == 1` arms `spisr_read`; valid clear disarms; new HW `DONE` invalidates old arm. | Teaching IP Design Decision (S12SPIV3 defines two-step clear; exact same-cycle HW priority & arm invalidation are teaching IP rules) |

---

## 3. Hardware Event (`state == DONE`) vs. Software Clear Complete Truth Table

Let:
- `hw_done = (state == DONE)`
- `apb_rd_sr = psel && penable && pready && !pwrite && !invalid_access && (paddr == 4'h3)`
- `apb_rd_dr = psel && penable && pready && !pwrite && !invalid_access && (paddr == 4'h5)`

| Case | Prior `spif` | Prior `spisr_read` | `apb_rd_sr` | `apb_rd_dr` | `hw_done` | Next `spif` | Next `spisr_read` | Next `spidr_rx` | Test Case |
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :--- | :--- |
| **TT-01** | `0` | `0` | `1` | `0` | `0` | `0` | **`0`** *(no stale arm)* | Hold | `SPI-TC-06` |
| **TT-02** | `1` | `0` | `0` | `1` | `0` | **`1`** *(unarmed read)* | `0` | Hold | `SPI-TC-07` |
| **TT-03** | `1` | `0` | `1` | `0` | `0` | `1` | **`1`** *(armed)* | Hold | `SPI-TC-03` |
| **TT-04** | `1` | `1` | `0` | `1` | `0` | **`0`** *(cleared)* | **`0`** *(disarmed)* | Hold | `SPI-TC-03`, `SPI-TC-04` |
| **TT-05** | `0` / `1` | `0` / `1` | `0` | `0` | `1` | **`1`** *(HW set)* | **`0`** *(old arm invalidated)* | `shift_reg_rx` | `SPI-TC-02`, `SPI-TC-08` |
| **TT-06** | `1` | `1` | `0` | `1` | `1` | **`1`** *(HW wins)* | **`0`** *(old arm invalidated)* | `shift_reg_rx` | `SPI-TC-08` |
| **TT-07** | `1` | `0` / `1` | `0` *(SETUP / WAIT / ILLEGAL)* | `0` *(SETUP / WAIT / ILLEGAL)* | `0` | Hold | Hold | Hold | `SPI-TC-02`, `SPI-TC-05`, `SPI-TC-09..12` |

---

## 4. Requirement-to-Test, Assertion & Scoreboard Mapping

| Test / Checker ID | Scenario / Assertion | Mapped Decision / Row | Implementation (`apb_spi_regression.test.mjs`) | Status (`Icarus 12.0`) |
| :---: | :--- | :--- | :--- | :---: |
| **SPI-TC-01** | Asynchronous Reset Defaults & Scoreboard Baseline | Reset | Section `1. Reset check` + `sb_check_regs("reset")` | **PASS** |
| **SPI-TC-02** | APB Setup Phase Guard (`penable=0`) | **B-01**, **TT-07** | Section `2` & `2c` (`4'h3` & `4'h5`) | **PASS** |
| **SPI-TC-03** | APB Access Phase Read-Clear Handshake | **B-01**, **B-02**, **TT-03**, **TT-04** | Section `2` & `3` | **PASS** |
| **SPI-TC-04** | Back-to-Back Transfers (No Idle Gap) | **B-01**, **B-02**, **TT-04** | Section `4. BACK-TO-BACK TRANSFERS` | **PASS** |
| **SPI-TC-05** | Illegal Access `PSLVERR`, `prdata==32'h0` & Zero Side Effects | **`AMB-SPI-02`**, **TT-07** | Section `2b` (unmapped `4'h4`/`4'hF` read, RO `4'h3` write, unmapped `4'h7` write while `spif=1 && spisr_read=1`) + `sb_check_regs` | **PASS** |
| **SPI-TC-06** | Unset-`SPIF` Poll Guard (`TT-01`) | **`AMB-SPI-03`**, **TT-01** | Section `5. TRUTH TABLE TT-01` | **PASS** |
| **SPI-TC-07** | Unarmed `SPIDR` Read Guard (`TT-02`) | **`AMB-SPI-03`**, **TT-02** | Section `6. TRUTH TABLE TT-02` | **PASS** |
| **SPI-TC-08** | Same-Cycle Collision (`TT-06`) & Stale Arm Invalidation (`TT-05`) | **`AMB-SPI-03`**, **TT-05**, **TT-06** | Section `7` (verifies HW wins, `spisr_read=0`, and subsequent direct `SPIDR` read does NOT clear new `SPIF`) | **PASS** |
| **SPI-TC-09..13** | Parameterized Wait States: **`WAIT_CYCLES = 0, 1, 2, 5, 10`** | **`AMB-SPI-01`**, **B-02**, **TT-07** | 5 concurrent `apb_ws_checker #(.WC(0/1/2/5/10))` instances verifying exact `pready=0` wait cycles | **PASS** |
| **ASSERT-A1..A3** | Continuous Protocol Assertions (`pslverr` gating, unmapped `prdata==0`, `irq` equivalence) | **`AMB-SPI-02`**, **B-01/B-02** | `always @(posedge pclk)` protocol assertions in `tb_apb_spi_regression` & `apb_ws_checker` | **PASS** |
| **SB-01** | Reference Register Scoreboard | All write & illegal-access scenarios | `sb_check_regs` verified at reset, post-config, post-illegal-accesses, post-collision, final | **PASS** |
