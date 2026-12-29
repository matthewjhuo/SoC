// Playground Multi-File Workspace Persistence, Export/Import & Error Locator (M3-02)

export const PLAYGROUND_WORKSPACE_STORAGE_KEY = 'sv_uvm_playground_workspace_v1';

export function createDefaultWorkspace(project) {
  return {
    schemaVersion: 1,
    projectId: project.id,
    activeFile: Object.keys(project.defaultFiles)[0] || 'sync_fifo.sv',
    files: { ...project.defaultFiles },
    savedAt: new Date().toISOString(),
  };
}

export function loadPlaygroundWorkspace(project, storage = globalThis.localStorage) {
  const fallback = createDefaultWorkspace(project);
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(PLAYGROUND_WORKSPACE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.projectId !== project.id || !parsed.files || typeof parsed.files !== 'object') {
      return fallback;
    }
    const mergedFiles = { ...project.defaultFiles };
    for (const [k, v] of Object.entries(parsed.files)) {
      if (typeof v === 'string' && /^[A-Za-z0-9_-]+\.(sv|svh|v|vh)$/.test(k)) {
        mergedFiles[k] = v;
      }
    }
    const activeFile = mergedFiles[parsed.activeFile] ? parsed.activeFile : fallback.activeFile;
    return {
      schemaVersion: 1,
      projectId: project.id,
      activeFile,
      files: mergedFiles,
      savedAt: parsed.savedAt || new Date().toISOString(),
    };
  } catch {
    return fallback;
  }
}

export function savePlaygroundWorkspace(workspace, storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    storage.setItem(PLAYGROUND_WORKSPACE_STORAGE_KEY, JSON.stringify({
      ...workspace,
      savedAt: new Date().toISOString(),
    }));
    return true;
  } catch {
    return false;
  }
}

export function exportWorkspaceJson(workspace) {
  return JSON.stringify({
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    projectId: workspace.projectId,
    activeFile: workspace.activeFile,
    files: workspace.files,
  }, null, 2);
}

export function importWorkspaceJson(jsonString, project) {
  const parsed = JSON.parse(String(jsonString || ''));
  if (!parsed || typeof parsed !== 'object' || !parsed.files || typeof parsed.files !== 'object') {
    throw new Error('Invalid workspace JSON: missing files object');
  }
  const files = {};
  for (const [name, content] of Object.entries(parsed.files)) {
    if (!/^[A-Za-z0-9_-]+\.(sv|svh|v|vh)$/.test(name)) {
      throw new Error(`Invalid filename in workspace import: ${name}`);
    }
    if (typeof content !== 'string') {
      throw new Error(`Invalid content for file ${name}`);
    }
    files[name] = content;
  }
  if (Object.keys(files).length === 0) {
    throw new Error('Workspace import contains no valid HDL files');
  }
  const activeFile = files[parsed.activeFile] ? parsed.activeFile : Object.keys(files)[0];
  return {
    schemaVersion: 1,
    projectId: project.id,
    activeFile,
    files,
    savedAt: new Date().toISOString(),
  };
}

/**
 * Parse Icarus Verilog / Verilator compiler diagnostics into structured { file, line, severity, message } entries.
 */
export function parseCompilerErrors(logs) {
  const out = [];
  for (const rawLine of String(logs || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    // Icarus format: sync_fifo.sv:42: syntax error
    const ic = line.match(/^([A-Za-z0-9_-]+\.(?:sv|svh|v|vh)):(\d+):\s*(.+)$/);
    if (ic) {
      out.push({
        file: ic[1],
        line: Number(ic[2]),
        severity: /warning/i.test(ic[3]) ? 'warning' : 'error',
        message: ic[3],
      });
      continue;
    }
    // Verilator format: %Error: sync_fifo.sv:42:10: ...
    const ver = line.match(/^%(Error|Warning)(?:-[A-Z0-9_]+)?:\s*([A-Za-z0-9_-]+\.(?:sv|svh|v|vh)):(\d+)(?::\d+)?:\s*(.+)$/);
    if (ver) {
      out.push({
        file: ver[2],
        line: Number(ver[3]),
        severity: ver[1].toLowerCase(),
        message: ver[4],
      });
    }
  }
  return out;
}
