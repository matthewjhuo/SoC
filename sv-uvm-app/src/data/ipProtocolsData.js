// Canonical Barrel for the IP Protocol Academy (/ip-protocols)
// Covers 5 silicon domains x 15 industrial IP protocols.
import { IP_PROTOCOLS_PART1, UNIVERSAL_PROTOCOL_PLAYBOOK } from './ipProtocolsPart1.js';
import { IP_PROTOCOLS_PART2 } from './ipProtocolsPart2.js';

export { UNIVERSAL_PROTOCOL_PLAYBOOK };

export const IP_PROTOCOL_DOMAINS = Object.freeze([
    {
        id: 'peripheral',
        label: 'Peripheral 週邊協議',
        shortLabel: 'Peripheral',
        accent: 'var(--color-accent-cyan)',
        description: 'I2C/I3C、UART/RS-485、SPI/QSPI/OSPI、CAN-FD 等低中速週邊與車用控制協議。',
    },
    {
        id: 'interconnect',
        label: 'On-Chip 晶片內匯流排',
        shortLabel: 'Interconnect',
        accent: 'var(--color-accent-blue)',
        description: 'AMBA AXI4 / Stream 與多核一致性互連 AMBA CHI 排序、流控與防死鎖心法。',
    },
    {
        id: 'cpu',
        label: 'CPU 與系統架構',
        shortLabel: 'CPU / System',
        accent: 'var(--color-accent-purple)',
        description: 'RISC-V/ARM 管線 Hazard、MOESI 快取一致性與記憶體序、GIC/PLIC/MSI-X 中斷架構。',
    },
    {
        id: 'memory',
        label: 'Memory 與 DMA 子系統',
        shortLabel: 'Memory / DMA',
        accent: 'var(--color-accent-orange)',
        description: 'DDR4/DDR5/LPDDR5 關鍵時序與排程、Scatter-Gather DMA 拆包與非對齊搬移驗證。',
    },
    {
        id: 'high-speed',
        label: 'High-Speed 高速介面與 Chiplet',
        shortLabel: 'High-Speed',
        accent: 'var(--color-accent-pink)',
        description: 'PCIe Gen4/5/6、USB 3.x/4、100G/400G Ethernet 與 UCIe/CXL 先進互連實戰技巧。',
    },
]);

export const IP_PROTOCOLS = Object.freeze([
    ...IP_PROTOCOLS_PART1,
    ...IP_PROTOCOLS_PART2,
]);

export function getProtocolById(id) {
    return IP_PROTOCOLS.find(p => p.id === id) || IP_PROTOCOLS[0];
}
