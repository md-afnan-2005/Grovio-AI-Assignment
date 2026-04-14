import React from "react";

export default function NotesList({ notes, activeId, onSelect, onNew, onDelete, search, onSearch }) {
  const formatDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const preview = (content) => {
    if (!content) return "No content yet…";
    return content.replace(/[#*`_>\-\[\]()]/g, "").slice(0, 80) + (content.length > 80 ? "…" : "");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="app-title">📝 MD Notes</h1>
        <button className="btn-new" onClick={onNew} title="New note">
          + New
        </button>
      </div>

      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="text"
          placeholder="Search notes…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => onSearch("")}>✕</button>
        )}
      </div>

      <div className="notes-count">
        {notes.length} note{notes.length !== 1 ? "s" : ""}
      </div>

      <ul className="notes-list">
        {notes.length === 0 && (
          <li className="notes-empty">
            {search ? "No results found." : "No notes yet. Create one!"}
          </li>
        )}
        {notes.map((note) => (
          <li
            key={note.id}
            className={`note-item ${note.id === activeId ? "active" : ""}`}
            onClick={() => onSelect(note)}
          >
            <div className="note-item-body">
              <span className="note-item-title">{note.title || "Untitled"}</span>
              <span className="note-item-preview">{preview(note.content)}</span>
              <span className="note-item-date">{formatDate(note.updated_at)}</span>
            </div>
            <button
              className="note-item-delete"
              title="Delete note"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(note.id);
              }}
            >
              🗑
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
