import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import {
  ArrowLeft, Pencil, Trash2, Calendar,
  Clock, CheckCircle2, Circle, AlertTriangle,
} from 'lucide-react';

const PRIORITY_BADGE = {
  high:   'tf-badge-high',
  medium: 'tf-badge-medium',
  low:    'tf-badge-low',
};

const STATUS_ICONS = {
  pending:     <Circle       size={15} />,
  in_progress: <Clock        size={15} />,
  completed:   <CheckCircle2 size={15} />,
};

const STATUS_CLS = {
  pending:     'tf-status-pending',
  in_progress: 'tf-status-progress',
  completed:   'tf-status-done',
};

export default function Details() {
  const { id }                = useParams();
  const navigate              = useNavigate();
  const [task,    setTask]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    tasksAPI.getOne(id)
      .then(({ data }) => setTask(data.task))
      .catch(() => setError("Task not found or you don't have permission to view it."))
      .finally(() => setLoading(false));
  }, [id]);

  function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this task? This cannot be undone.')) return;
    tasksAPI.remove(id)
      .then(() => navigate('/list'))
      .catch(console.error);
  }

  function handleStatusCycle() {
    const cycle = { pending: 'in_progress', in_progress: 'completed', completed: 'pending' };
    tasksAPI.patchStatus(id, cycle[task.status])
      .then(({ data }) => setTask(data.task))
      .catch(console.error);
  }

  if (loading) return (
    <div className="tf-fullscreen-center" style={{ minHeight: '70vh' }}>
      <div className="spinner-border tf-spinner" role="status" />
    </div>
  );

  if (error) return (
    <div className="tf-page">
      <div className="container py-5">
        <div className="tf-empty-state">
          <AlertTriangle size={48} className="text-danger mb-3" />
          <h5>{error}</h5>
          <Link to="/list" className="btn tf-btn-primary mt-2">
            Back to Tasks
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="tf-page">
      <div className="container py-4">

        {/* Back button */}
        <button className="btn tf-btn-ghost mb-4" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} className="me-1" />
          Back
        </button>

        {/* Bootstrap centering */}
        <div className="row justify-content-center">
          <div className="col-12 col-lg-8">
            <div className="tf-detail-card">

              {/* Priority accent bar on the left */}
              <div className={`tf-detail-accent tf-accent-${task.priority}`} />

              <div className="tf-detail-body">

                {/* Title + priority badge */}
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                  <h3 className="tf-detail-title mb-0">{task.title}</h3>
                  <span className={`badge tf-badge ${PRIORITY_BADGE[task.priority]}`}>
                    {task.priority} priority
                  </span>
                </div>

                {/* Status pill — click to cycle */}
                <button
                  className={`tf-status-pill tf-status-pill-lg ${STATUS_CLS[task.status]} mb-4`}
                  onClick={handleStatusCycle}
                  title="Click to advance status"
                >
                  {STATUS_ICONS[task.status]}
                  <span className="text-capitalize">
                    {task.status.replace('_', ' ')}
                  </span>
                  <span className="tf-cycle-hint">— click to change</span>
                </button>

                {/* Description */}
                <div className="mb-4">
                  <div className="tf-label mb-2">Description</div>
                  <p className="tf-detail-desc">
                    {task.description
                      ? task.description
                      : <span className="text-muted fst-italic">No description provided.</span>
                    }
                  </p>
                </div>

                {/* Meta info — Bootstrap row */}
                <div className="row g-3 mb-4">
                  <div className="col-6">
                    <div className="tf-meta-item">
                      <Calendar size={14} className="text-muted mt-1 flex-shrink-0" />
                      <div>
                        <div className="tf-label">Due Date</div>
                        <div className="tf-meta-value">
                          {task.due_date
                            ? new Date(task.due_date).toLocaleDateString('en-GB', {
                                day: 'numeric', month: 'long', year: 'numeric',
                              })
                            : <span className="text-muted">Not set</span>
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="tf-meta-item">
                      <Clock size={14} className="text-muted mt-1 flex-shrink-0" />
                      <div>
                        <div className="tf-label">Created</div>
                        <div className="tf-meta-value">
                          {new Date(task.created_at).toLocaleDateString('en-GB', {
                            day: 'numeric', month: 'short', year: 'numeric',
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="d-flex gap-3 flex-wrap">
                  <Link to={`/edit/${task.id}`} className="btn tf-btn-primary">
                    <Pencil size={15} className="me-2" />
                    Edit Task
                  </Link>
                  <button className="btn tf-btn-danger" onClick={handleDelete}>
                    <Trash2 size={15} className="me-2" />
                    Delete Task
                  </button>
                  <Link to="/list" className="btn tf-btn-ghost">
                    ← All Tasks
                  </Link>
                </div>

              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}