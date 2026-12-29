# M4-07D Engineering Portfolio Specification

- **Route**: `/portfolio` (`sv-uvm-app/src/pages/PortfolioPage.jsx`, lazy-loaded)
- **Exporter**: `sv-uvm-app/src/utils/portfolioExporter.js`
- **Export Formats**: Markdown (`.md`), JSON (`.json`), Offline HTML (`.html`), and PDF (`window.print()`).
- **Privacy & Governance**: Stored 100% locally in browser storage, user-initiated export only, selectable project list, one-click Privacy Scrub (`anonymizePersonalInfo`), explicit provenance badges (`Self-Reported`, `Local Simulation Verified`, `Instructor Reviewed`), zero automatic code upload, zero forged certifications.
