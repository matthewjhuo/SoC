// M4.4 P0-02: Trusted Authoritative Mutation Manifest per Project (lightweight, zero SV source bloat)
// NEVER trust submitted requiredMutantCount from client/imported payloads!

export const TRUSTED_MUTATION_MANIFEST = Object.freeze({
  'sync-fifo-v1': Object.freeze({
    requiredCount: 12,
    requiredIds: Object.freeze([
      'MUT-01', 'MUT-02', 'MUT-03', 'MUT-04', 'MUT-05', 'MUT-06',
      'MUT-07', 'MUT-08', 'MUT-09', 'MUT-10', 'MUT-11', 'MUT-12',
    ]),
  }),
  'apb-regbank-v1': Object.freeze({
    requiredCount: 5,
    requiredIds: Object.freeze(['APB-M01', 'APB-M02', 'APB-M03', 'APB-M04', 'APB-M05']),
  }),
  'uart-ctrl-v1': Object.freeze({
    requiredCount: 5,
    requiredIds: Object.freeze(['UART-M01', 'UART-M02', 'UART-M03', 'UART-M04', 'UART-M05']),
  }),
  'spi-ctrl-v1': Object.freeze({
    requiredCount: 5,
    requiredIds: Object.freeze(['SPI-M01', 'SPI-M02', 'SPI-M03', 'SPI-M04', 'SPI-M05']),
  }),
  'axi4lite-slave-v1': Object.freeze({
    requiredCount: 5,
    requiredIds: Object.freeze(['AXI-M01', 'AXI-M02', 'AXI-M03', 'AXI-M04', 'AXI-M05']),
  }),
  'mini-soc-v1': Object.freeze({
    requiredCount: 5,
    requiredIds: Object.freeze(['SOC-M01', 'SOC-M02', 'SOC-M03', 'SOC-M04', 'SOC-M05']),
  }),
  'final-credit-arbiter-v1': Object.freeze({
    requiredCount: 4,
    requiredIds: Object.freeze(['FA-M01', 'FA-M02', 'FA-M03', 'FA-M04']),
  }),
});

export const FINAL_ASSESSMENT_DUT_ID = 'final-credit-arbiter-v1';
