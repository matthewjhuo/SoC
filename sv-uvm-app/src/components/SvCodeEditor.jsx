// CodeMirror 6 SystemVerilog Editor Component (M3-02)
// Lazy-loaded exclusively inside VerificationPlaygroundPage (0 bytes on Home route).
// Features: IEEE 1800 SV syntax highlighting, line numbers, Undo/Redo, error-line jump,
// mobile-compatible touch editing, 100% offline zero-CDN operation.
import React, { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { StreamLanguage, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const SV_KEYWORDS = new Set([
  'module', 'endmodule', 'interface', 'endinterface', 'package', 'endpackage',
  'class', 'endclass', 'function', 'endfunction', 'task', 'endtask',
  'always', 'always_ff', 'always_comb', 'always_latch', 'initial', 'final',
  'begin', 'end', 'if', 'else', 'case', 'casez', 'casex', 'endcase', 'default',
  'for', 'while', 'repeat', 'forever', 'do', 'return', 'break', 'continue',
  'input', 'output', 'inout', 'ref', 'assign', 'parameter', 'localparam',
  'typedef', 'struct', 'enum', 'packed', 'union', 'automatic', 'static',
  'posedge', 'negedge', 'edge', 'or', 'and', 'not', 'assert', 'property', 'cover',
  'import', 'export', 'virtual', 'extends', 'super', 'this', 'new', 'null',
  'rand', 'randc', 'constraint', 'covergroup', 'endgroup', 'coverpoint', 'cross',
]);

const SV_TYPES = new Set([
  'logic', 'bit', 'reg', 'wire', 'int', 'integer', 'byte', 'shortint', 'longint',
  'real', 'time', 'string', 'void', 'signed', 'unsigned', 'event', 'chandle',
]);

const systemVerilogMode = StreamLanguage.define({
  startState() {
    return { inBlockComment: false };
  },
  token(stream, state) {
    if (state.inBlockComment) {
      if (stream.match('*/')) {
        state.inBlockComment = false;
      } else {
        stream.next();
      }
      return 'comment';
    }
    if (stream.eatSpace()) return null;
    if (stream.match('//')) {
      stream.skipToEnd();
      return 'comment';
    }
    if (stream.match('/*')) {
      state.inBlockComment = true;
      return 'comment';
    }
    if (stream.match(/^"([^"\\]|\\.)*"/)) return 'string';
    if (stream.match(/^`[A-Za-z_][A-Za-z0-9_]*/)) return 'meta';
    if (stream.match(/^\$[A-Za-z_][A-Za-z0-9_]*/)) return 'variableName.special';
    if (stream.match(/^\d*'[sS]?[bBdDhHoO][0-9a-fA-FxXzZ_?]+/)) return 'number';
    if (stream.match(/^'[01xXzZ]/)) return 'number';
    if (stream.match(/^\d+(?:\.\d+)?/)) return 'number';
    if (stream.match(/^[A-Za-z_][A-Za-z0-9_]*/)) {
      const word = stream.current();
      if (SV_KEYWORDS.has(word)) return 'keyword';
      if (SV_TYPES.has(word)) return 'typeName';
      return 'variableName';
    }
    stream.next();
    return null;
  },
});

const svHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: '#c084fc', fontWeight: '600' },
  { tag: tags.typeName, color: '#38bdf8' },
  { tag: tags.meta, color: '#f59e0b' },
  { tag: tags.special(tags.variableName), color: '#fb7185' },
  { tag: tags.number, color: '#34d399' },
  { tag: tags.string, color: '#fde047' },
  { tag: tags.comment, color: '#64748b', fontStyle: 'italic' },
]);

const darkEditorTheme = EditorView.theme({
  '&': {
    backgroundColor: '#0b1120',
    color: '#e2e8f0',
    fontSize: '13px',
    fontFamily: 'var(--font-mono, "JetBrains Mono", Consolas, monospace)',
    height: '100%',
    minHeight: '320px',
    maxHeight: '520px',
  },
  '.cm-scroller': {
    overflow: 'auto',
    lineHeight: '1.55',
  },
  '.cm-gutters': {
    backgroundColor: '#0f172a',
    color: '#64748b',
    borderRight: '1px solid #1e293b',
  },
  '.cm-activeLineGutter': {
    backgroundColor: '#1e293b',
    color: '#e2e8f0',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
  '.cm-cursor': {
    borderLeftColor: '#38bdf8',
  },
}, { dark: true });

export default function SvCodeEditor({ value, onChange, readOnly = false, jumpToLine = null, ariaLabel = 'SystemVerilog Code Editor' }) {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  const readOnlyComp = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!hostRef.current) return;
    const state = EditorState.create({
      doc: value || '',
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        systemVerilogMode,
        syntaxHighlighting(svHighlightStyle),
        darkEditorTheme,
        readOnlyComp.current.of(EditorState.readOnly.of(readOnly)),
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
        EditorView.updateListener.of(update => {
          if (update.docChanged && onChangeRef.current) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });
    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  // Sync external value changes (e.g. switching files or Reset Workspace)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (value !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value || '' },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyComp.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  // Jump to compiler error line when requested
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !jumpToLine || jumpToLine < 1) return;
    const targetLine = Math.min(jumpToLine, view.state.doc.lines);
    const lineInfo = view.state.doc.line(targetLine);
    view.dispatch({
      selection: { anchor: lineInfo.from },
      effects: EditorView.scrollIntoView(lineInfo.from, { y: 'center' }),
    });
    view.focus();
  }, [jumpToLine]);

  return (
    <div
      ref={hostRef}
      className="sv-cm-editor-host"
      style={{
        border: '1px solid var(--color-border)',
        borderRadius: '8px',
        overflow: 'hidden',
        background: '#0b1120',
      }}
    />
  );
}
