const express = require("express");
const router = express.Router();
const db = require("../database");

// GET /notes — fetch all notes (with optional search)
router.get("/", (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let query;
  let params;

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query = `
      SELECT id, title, content, created_at, updated_at
      FROM notes
      WHERE title LIKE ? OR content LIKE ?
      ORDER BY updated_at DESC
      LIMIT ? OFFSET ?
    `;
    params = [term, term, parseInt(limit), offset];
  } else {
    query = `
      SELECT id, title, content, created_at, updated_at
      FROM notes
      ORDER BY updated_at DESC
      LIMIT ? OFFSET ?
    `;
    params = [parseInt(limit), offset];
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch notes", detail: err.message });
    }

    // Get total count for pagination
    const countQuery = search && search.trim()
      ? `SELECT COUNT(*) as total FROM notes WHERE title LIKE ? OR content LIKE ?`
      : `SELECT COUNT(*) as total FROM notes`;
    const countParams = search && search.trim()
      ? [`%${search.trim()}%`, `%${search.trim()}%`]
      : [];

    db.get(countQuery, countParams, (cErr, countRow) => {
      if (cErr) {
        return res.status(500).json({ error: "Failed to count notes", detail: cErr.message });
      }
      res.json({
        notes: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countRow.total,
          totalPages: Math.ceil(countRow.total / parseInt(limit)),
        },
      });
    });
  });
});

// GET /notes/:id — fetch a single note
router.get("/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM notes WHERE id = ?", [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch note", detail: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json(row);
  });
});

// POST /notes — create a new note
router.post("/", (req, res) => {
  const { title = "Untitled", content = "" } = req.body;

  if (typeof title !== "string" || typeof content !== "string") {
    return res.status(400).json({ error: "title and content must be strings" });
  }

  db.run(
    "INSERT INTO notes (title, content) VALUES (?, ?)",
    [title.trim() || "Untitled", content],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Failed to create note", detail: err.message });
      }
      db.get("SELECT * FROM notes WHERE id = ?", [this.lastID], (gErr, row) => {
        if (gErr) {
          return res.status(500).json({ error: "Note created but failed to retrieve it" });
        }
        res.status(201).json(row);
      });
    }
  );
});

// PUT /notes/:id — update an existing note
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  if (title === undefined && content === undefined) {
    return res.status(400).json({ error: "Provide at least title or content to update" });
  }

  // Build dynamic update query
  const fields = [];
  const params = [];

  if (title !== undefined) {
    fields.push("title = ?");
    params.push(title.trim() || "Untitled");
  }
  if (content !== undefined) {
    fields.push("content = ?");
    params.push(content);
  }
  params.push(id);

  db.run(
    `UPDATE notes SET ${fields.join(", ")} WHERE id = ?`,
    params,
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Failed to update note", detail: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Note not found" });
      }
      db.get("SELECT * FROM notes WHERE id = ?", [id], (gErr, row) => {
        if (gErr) {
          return res.status(500).json({ error: "Updated but failed to retrieve note" });
        }
        res.json(row);
      });
    }
  );
});

// DELETE /notes/:id — delete a note
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM notes WHERE id = ?", [id], function (err) {
    if (err) {
      return res.status(500).json({ error: "Failed to delete note", detail: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json({ message: "Note deleted successfully", id: parseInt(id) });
  });
});

module.exports = router;
