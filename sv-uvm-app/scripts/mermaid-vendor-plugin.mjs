import { build } from 'esbuild';
import fs from 'node:fs/promises';
import path from 'node:path';

// Isolate Mermaid's large diagram graph from Rollup's Windows build crash.
// Keep all diagram types available locally, including when offline.
export function mermaidVendorPlugin() {
    let root;
    return {
        name: 'local-mermaid-vendor',
        apply: 'build',
        configResolved(config) { root = config.root; },
        async buildStart() {
            const outdir = path.join(root, 'public/vendor/mermaid');
            await fs.rm(outdir, { recursive: true, force: true });
            await build({
                absWorkingDir: root,
                entryPoints: { mermaid: 'mermaid' },
                bundle: true,
                format: 'esm',
                outdir,
                splitting: true,
                minify: true,
                target: 'es2020'
            });
        }
    };
}
