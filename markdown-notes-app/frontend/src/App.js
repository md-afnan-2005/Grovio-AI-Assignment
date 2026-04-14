import React, { useState, useEffect, useCallback, useRef } from "react";
import NotesList from "./components/NotesList";
import Editor from "./components/Editor";
import { fetchNotes, createNote, updateNote, deleteNote } from "./services/api";
import "./App.css";

const AUTOSAVE_DELAY = 1500; // ms debounce for auto-save

export default function App() {
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("darkMode") === "true");

  const autoSaveTimer = useRef(null);
  const pendingChanges = useRef(false);

  // ─── Dark mode ────────────────────────────────────────────────
  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // ─── Load notes ───────────────────────────────────────────────
  const loadNotes = useCallback(async (q = "") => {
    try {
      setLoading(true);
      const data = await fetchNotes(q ? { search: q } : {});
      setNotes(data.notes || []);
    } catch (err) {
      setError("Failed to load notes. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // ─── Search with debounce ─────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => loadNotes(search), 300);
    return () => clearTimeout(t);
  }, [search, loadNotes]);

  // ─── Auto-save on content change ──────────────────────────────
  const triggerAutoSave = useCallback(() => {
    if (!pendingChanges.current || !activeNote?.id) return;

    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      if (!pendingChanges.current || !activeNote?.id) return;
      try {
        setSaving(true);
        const updated = await updateNote(activeNote.id, {
          title: activeNote.title,
          content: activeNote.content,
        });
        pendingChanges.current = false;
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        setNotes((prev) =>
          prev.map((n) => (n.id === updated.id ? updated : n))
        );
      } catch {
        setError("Auto-save failed.");
      } finally {
        setSaving(false);
      }
    }, AUTOSAVE_DELAY);
  }, [activeNote]);

  // ─── Create note ──────────────────────────────────────────────
  const handleNew = async () => {
    try {
      const note = await createNote({ title: "Untitled", content: "" });
      setNotes((prev) => [note, ...prev]);
      setActiveNote(note);
      pendingChanges.current = false;
    } catch {
      setError("Failed to create note.");
    }
  };

  // ─── Select note ──────────────────────────────────────────────
  const handleSelect = (note) => {
    setActiveNote({ ...note });
    pendingChanges.current = false;
    setSaved(false);
  };

  // ─── Change (in editor) ───────────────────────────────────────
  const handleChange = (patch) => {
    setActiveNote((prev) => ({ ...prev, ...patch }));
    pendingChanges.current = true;
    triggerAutoSave();
  };

  // ─── Manual save ─────────────────────────────────────────────
  const handleSave = async () => {
    if (!activeNote?.id) return;
    clearTimeout(autoSaveTimer.current);
    try {
      setSaving(true);
      const updated = await updateNote(activeNote.id, {
        title: activeNote.title,
        content: activeNote.content,
      });
      pendingChanges.current = false;
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      setNotes((prev) =>
        prev.map((n) => (n.id === updated.id ? updated : n))
      );
    } catch {
      setError("Save failed.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Delete note ──────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this note? This cannot be undone.")) return;
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (activeNote?.id === id) {
        setActiveNote(null);
      }
    } catch {
      setError("Failed to delete note.");
    }
  };

  // ─── Keyboard shortcut: Ctrl+S / Cmd+S ───────────────────────
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  return (
    <div className={`app-root ${darkMode ? "dark" : ""}`}>
      {/* Error toast */}
      {error && (
        <div className="error-toast" onClick={() => setError(null)}>
          ⚠️ {error} <span className="toast-close">✕</span>
        </div>
      )}

      {/* Dark mode toggle */}
      <button
        className="darkmode-toggle"
        title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        onClick={() => setDarkMode((d) => !d)}
      >
        {darkMode ? "☀️" : "🌙"}
      </button>

      {loading ? (
        <div className="loading-screen">
          <span className="loading-spinner" />
          <p>Loading notes…</p>
        </div>
      ) : (
        <div className="app-layout">
          <NotesList
            notes={notes}
            activeId={activeNote?.id}
            onSelect={handleSelect}
            onNew={handleNew}
            onDelete={handleDelete}
            search={search}
            onSearch={setSearch}
          />
          <main className="main-content">
            <Editor
              note={activeNote}
              onChange={handleChange}
              onSave={handleSave}
              saving={saving}
              saved={saved}
            />
          </main>
        </div>
      )}
    </div>
  );
}
