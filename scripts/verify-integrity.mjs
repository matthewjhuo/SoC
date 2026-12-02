// Read-only audit. Run from any directory; build-directory argument is optional.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'sv-uvm-app/package.json'));
const parser = require('@babel/parser');
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
const retiredSourceFiles = new Set([
    'sv-uvm-app/data_sources/chipverifyCourses.js',
    'sv-uvm-app/data_sources/cvUvmCourses.js',
    'sv-uvm-app/rebuild_data.mjs',
    'sv-uvm-app/scrape_chipverify.mjs',
    'sv-uvm-app/scrape_uvm.mjs'
]);
const result = { trackedFiles: files.length, readable: 0, deletedTracked: [], json: 0, javascript: 0, pdf: 0, empty: [], errors: [], build: null };
const digest = b => createHash('sha256').update(b).digest('hex');
const inventory = createHash('sha256');
for (const file of files) {
    if (!fs.existsSync(path.join(root, file))) {
        if (retiredSourceFiles.has(file)) result.deletedTracked.push(file);
        else result.errors.push({ file, error: 'Tracked file is missing' });
        continue;
    }
    try {
        const data = fs.readFileSync(path.join(root, file));
        result.readable++;
        inventory.update(file + '\0' + digest(data) + '\n');
        if (!data.length) result.empty.push(file);
        const ext = path.extname(file).toLowerCase();
        if (['.json', '.webmanifest'].includes(ext)) {
            JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data));
            result.json++;
        }
        if (['.js', '.mjs', '.jsx', '.cjs'].includes(ext)) {
            parser.parse(new TextDecoder('utf-8', { fatal: true }).decode(data), { sourceType: 'unambiguous', plugins: ['jsx'] });
            result.javascript++;
        }
        if (ext === '.pdf') {
            if (!data.subarray(0, 1024).includes(Buffer.from('%PDF-')) || !data.subarray(-2048).includes(Buffer.from('%%EOF'))) throw new Error('PDF header / EOF marker missing');
            result.pdf++;
        }
    } catch (e) { result.errors.push({ file, error: e.message }); }
}
result.inventorySha256 = inventory.digest('hex');
const publicDir = path.join(root, 'sv-uvm-app/public');
for (const name of ['svChapters', 'uvmChapters', 'socChapters']) {
    for (const chapter of JSON.parse(fs.readFileSync(path.join(publicDir, name + '.json'), 'utf8'))) {
        for (const section of chapter.sections || []) {
            if (section.img && !/^https?:\/\//.test(section.img)) {
                const target = path.join(publicDir, section.img.replace(/^\//, ''));
                if (!fs.existsSync(target)) result.errors.push({ file: chapter.id, error: 'Missing image: ' + section.img });
            }
        }
    }
}
if (process.argv[2]) {
    const build = path.resolve(process.argv[2]);
    const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
    const builtFiles = walk(build);
    const published = path.join(root, 'sites/soc-dv-learning/dist');
    result.build = { files: builtFiles.length, precache: 0, base: '/', publishedChecked: false, publishedDifferences: [], publishedExtraFiles: [] };
    if (fs.existsSync(published)) {
        result.build.publishedChecked = true;
        for (const file of builtFiles) {
            const relative = path.relative(build, file);
            const deployed = path.join(published, relative);
            if (!fs.existsSync(deployed) || digest(fs.readFileSync(file)) !== digest(fs.readFileSync(deployed))) result.build.publishedDifferences.push(relative);
        }
        result.build.publishedExtraFiles = walk(published).map(f => path.relative(published, f)).filter(f => !fs.existsSync(path.join(build, f)));
    }
    const sw = fs.readFileSync(path.join(build, 'sw.js'), 'utf8');
    const baseMatch = sw.match(/const BASE = ([^\n;]+);/);
    const swBase = baseMatch ? JSON.parse(baseMatch[1]) : '/';
    result.build.base = swBase;
    const urls = JSON.parse(sw.match(/const URLS = (\[[^\n]*\]);/)[1]);
    result.build.precache = urls.length;
    for (const url of urls) {
        const decoded = decodeURIComponent(url);
        const rel = decoded.startsWith(swBase) ? decoded.slice(swBase.length) : decoded.replace(/^\//, '');
        if (!fs.existsSync(path.join(build, rel))) result.errors.push({ file: 'sw.js', error: 'Missing precache file: ' + url });
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(build, 'manifest.webmanifest'), 'utf8'));
    for (const icon of manifest.icons) if (!fs.existsSync(path.resolve(build, icon.src))) result.errors.push({ file: 'manifest.webmanifest', error: 'Missing icon: ' + icon.src });
    if (process.argv[3]) {
        const base = new URL(process.argv[3].endsWith('/') ? process.argv[3] : `${process.argv[3]}/`);
        const queue = [...builtFiles];
        result.online = { checked: 0, errors: [], deepLinkData: [] };
        await Promise.all(Array.from({ length: 6 }, async () => {
            while (queue.length) {
                const file = queue.shift();
                const relative = path.relative(build, file).split(path.sep).join('/');
                try {
                    const response = await fetch(new URL(relative, base), { signal: AbortSignal.timeout(30000) });
                    const bytes = Buffer.from(await response.arrayBuffer());
                    if (!response.ok || digest(bytes) !== digest(fs.readFileSync(file))) throw new Error(`HTTP ${response.status}; content differs from local build`);
                    result.online.checked++;
                } catch (e) { result.online.errors.push({ file: relative, error: e.message }); }
            }
        }));
        for (const route of ['soc/soc-ch1', 'sv/sv-ch1', 'uvm/uvm-ch1']) {
            const [course, chapterId] = route.split('/');
            const dataUrl = new URL(`./${course}Chapters.json`, base);
            try {
                const pageRes = await fetch(new URL(route, base), { signal: AbortSignal.timeout(30000) });
                const pageText = await pageRes.text();
                const dataRes = await fetch(dataUrl, { signal: AbortSignal.timeout(30000) });
                const data = await dataRes.json();
                result.online.deepLinkData.push({
                    route,
                    pageOk: pageText.includes('<div id="root"></div>'),
                    dataValid: dataRes.ok && Array.isArray(data) && data.some(chapter => chapter.id === chapterId)
                });
            } catch { result.online.deepLinkData.push({ route, pageOk: false, dataValid: false }); }
        }
    }
}
console.log(JSON.stringify(result, null, 2));
process.exitCode = result.errors.length || result.online?.errors.length || result.online?.deepLinkData.some(x => !x.pageOk || !x.dataValid) ? 1 : 0;
