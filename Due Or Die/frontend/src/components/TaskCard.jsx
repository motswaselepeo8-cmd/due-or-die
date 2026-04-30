import { useNavigate } from 'react-router-dom';
import { Trash2, Pencil, Eye, Calendar, CheckCircle2, Clock, Circle } from 'lucide-react';

const PRIORITY_META = {
  high:   { badge: 'tf-badge-high',   label: 'High' },
  medium: { badge: 'tf-badge-medium', label: 'Medium' },
  low:    { badge: 'tf-badge-low',    label: 'Low' },
};

const STATUS_META = {
  pending:     { icon: <Circle       size={14} />, label: 'Pending',     cls: 'tf-status-pending' },
  in_progress: { icon: <Clock        size={14} />, label: 'In Progress', cls: 'tf-status-progress' },
  completed:   { icon: <CheckCircle2 size={14} />, label: 'Done',        cls: 'tf-status-done' },
};

export default function TaskCard({ task, onDelete, onStatusChange }) {
  const navigate = useNavigate();

  const priority = PRIORITY_META[task.priority] || PRIORITY_META.medium;
  const status   = STATUS_META[task.status]     || STATUS_META.pending;

  function handleStatusCycle() {
    const cycle = { pending: 'in_progress', in_progress: 'completed', completed: 'pending' };
    onStatusChange(task.id, cycle[task.status]);
  }

  return (
    <div className={`tf-task-card${task.status === 'completed' ? ' tf-task-done' : ''}`}>

      {/* Coloured left bar — changes colour with priority */}
      <div className={`tf-task-accent tf-accent-${task.priority}`} />

      <div className="tf-task-body">

        {/* Title + priority badge */}
        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
          <h6 className="tf-task-title mb-0">{task.title}</h6>
          <span className={`badge tf-badge ${priority.badge} flex-shrink-0`}>
            {priority.label}
          </span>
        </div>

        {/* Description — one line, truncated */}
        {task.description && (
          <p className="tf-task-desc text-truncate mb-0">{task.description}</p>
        )}

        {/* Bottom row */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-2">

          {/* Status pill — click to cycle to next status */}
          <button
            className={`tf-status-pill ${status.cls}`}
            onClick={handleStatusCycle}
            title="Click to change status"
          >
            {status.icon}
            <span>{status.label}</span>
          </button>

          {/* Due date */}
          {task.due_date && (
            <span className="tf-due-date">
              <Calendar size={12} className="me-1" />
              {new Date(task.due_date).toLocaleDateString()}
            </span>
          )}

          {/* Action buttons */}
          <div className="d-flex gap-2 ms-auto">
            <button
              className="btn btn-sm tf-icon-btn"
              onClick={() => navigate(`/details/${task.id}`)}
              title="View details"
            >
              <Eye size={14} />
            </button>
            <button
              className="btn btn-sm tf-icon-btn tf-icon-btn-edit"
              onClick={() => navigate(`/edit/${task.id}`)}
              title="Edit"
            >
              <Pencil size={14} />
            </button>
            <button
              className="btn btn-sm tf-icon-btn tf-icon-btn-delete"
              onClick={() => onDelete(task.id)}
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}