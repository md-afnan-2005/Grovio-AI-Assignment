import React, { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Editor({ note, onChange, onSave, saving, saved }) {
  const textareaRef = useRef(null);

  // Focus textarea when note changes
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [note?.id]);

  if (!note) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-content">
          <span className="editor-empty-icon">📄</span>
          <h2>No note selected</h2>
          <p>Select a note from the sidebar or create a new one.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="editor-container">
      {/* Title bar */}
      <div className="editor-titlebar">
        <input
          className="title-input"
          type="text"
          placeholder="Note title…"
          value={note.title}
          onChange={(e) => onChange({ title: e.target.value })}
        />
        <div className="editor-actions">
          {saving && <span className="save-status saving">Saving…</span>}
          {!saving && saved && <span className="save-status saved">✓ Saved</span>}
          <button className="btn-save" onClick={onSave} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {/* Split panes */}
      <div className="split-panes">
        {/* Left: editor */}
        <div className="pane pane-editor">
          <div className="pane-header">
            <span>✏️ Editor</span>
            <span className="char-count">{(note.content || "").length} chars</span>
          </div>
          <textarea
            ref={textareaRef}
            className="markdown-textarea"
            placeholder={`# Your note title\n\nStart writing Markdown here…\n\n**Bold**, *italic*, \`code\`, [links](https://example.com)\n\n- List item\n- Another item\n\n## Heading\n\n> Blockquote`}
            value={note.content}
            onChange={(e) => onChange({ content: e.target.value })}
            spellCheck={true}
          />
        </div>

        {/* Right: preview */}
        <div className="pane pane-preview">
          <div className="pane-header">
            <span>👁 Preview</span>
          </div>
          <div className="markdown-preview">
            {note.content ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {note.content}
              </ReactMarkdown>
            ) : (
              <p className="preview-placeholder">Preview will appear here as you type…</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
