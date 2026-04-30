const express  = require('express');
const { body, validationResult } = require('express-validator');
const auth     = require('../middleware/auth');
const { get, all, run } = require('../db');

const router = express.Router();

// Every task route requires a valid JWT
router.use(auth);

// GET /api/tasks
router.get('/', (req, res) => {
  try {
    const { status, priority } = req.query;
    let sql      = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [req.user.id];

    if (status)   { sql += ' AND status = ?';   params.push(status); }
    if (priority) { sql += ' AND priority = ?'; params.push(priority); }

    sql += ' ORDER BY created_at DESC';

    const tasks = all(sql, params);
    res.json({ tasks });
  } catch (err) {
    console.error('[GET /tasks]', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/tasks/:id
router.get('/:id', (req, res) => {
  try {
    const task = get(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    res.json({ task });
  } catch (err) {
    console.error('[GET /tasks/:id]', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/tasks
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('priority').optional().isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium, or high'),
    body('status').optional().isIn(['pending', 'in_progress', 'completed'])
      .withMessage('Invalid status'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const {
      title,
      description = null,
      priority    = 'medium',
      status      = 'pending',
      due_date    = null,
    } = req.body;

    try {
      run(
        `INSERT INTO tasks (user_id, title, description, priority, status, due_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.user.id, title, description, priority, status, due_date]
      );

      const task = get(
        'SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC LIMIT 1',
        [req.user.id]
      );

      res.status(201).json({ task });
    } catch (err) {
      console.error('[POST /tasks]', err);
      res.status(500).json({ error: 'Server error.' });
    }
  }
);

// PUT /api/tasks/:id
router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('priority').optional().isIn(['low', 'medium', 'high'])
      .withMessage('Invalid priority'),
    body('status').optional().isIn(['pending', 'in_progress', 'completed'])
      .withMessage('Invalid status'),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const existing = get(
        'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
        [req.params.id, req.user.id]
      );
      if (!existing) return res.status(404).json({ error: 'Task not found.' });

      const { title, description, priority, status, due_date } = req.body;

      run(
        `UPDATE tasks
         SET title       = ?,
             description = ?,
             priority    = ?,
             status      = ?,
             due_date    = ?,
             updated_at  = datetime('now')
         WHERE id = ? AND user_id = ?`,
        [
          title       !== undefined ? title       : existing.title,
          description !== undefined ? description : existing.description,
          priority    !== undefined ? priority    : existing.priority,
          status      !== undefined ? status      : existing.status,
          due_date    !== undefined ? due_date    : existing.due_date,
          req.params.id,
          req.user.id,
        ]
      );

      const updated = get('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
      res.json({ task: updated });
    } catch (err) {
      console.error('[PUT /tasks/:id]', err);
      res.status(500).json({ error: 'Server error.' });
    }
  }
);

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  try {
    const task = get(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (!task) return res.status(404).json({ error: 'Task not found.' });

    run(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Task deleted successfully.' });
  } catch (err) {
    console.error('[DELETE /tasks/:id]', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PATCH /api/tasks/:id/status
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;

  if (!['pending', 'in_progress', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  try {
    const task = get(
      'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (!task) return res.status(404).json({ error: 'Task not found.' });

    run(
      "UPDATE tasks SET status = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?",
      [status, req.params.id, req.user.id]
    );

    const updated = get('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ task: updated });
  } catch (err) {
    console.error('[PATCH /tasks/:id/status]', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;