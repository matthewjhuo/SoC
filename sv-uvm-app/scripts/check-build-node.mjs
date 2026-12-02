const [major, minor] = process.versions.node.split('.').map(Number);
const supported = major === 22 && minor >= 3 || major === 24 && minor >= 22;
if (!supported) {
  console.error(`Unsupported build runtime: Node ${process.versions.node}. Use Node 22.3+ or 24.22+.`);
  console.error('This workspace observed Vite exiting after transform with Node 24.4.1; CI uses Node 22.');
  process.exitCode = 1;
}
