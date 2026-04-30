import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import {
  PlusCircle, List, CheckCircle2,
  Clock, Circle, TrendingUp, AlertCircle,
} from 'lucide-react';

export default function Home() {
  const { user }              = useAuth();
  const [tasks,   setTasks]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tasksAPI.getAll()
      .then(({ data }) => setTasks(data.tasks))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Derived stats — calculated from the tasks array
  const total      = tasks.length;
  const pending    = tasks.filter(t => t.status === 'pending').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const completed  = tasks.filter(t => t.status === 'completed').length;
  const highCount  = tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;
  const progress   = total > 0 ? Math.round((completed / total) * 100) : 0;
  const recentTasks = tasks.slice(0, 4);

  return (
    <div className="tf-page">
      <div className="container py-4">

        {/* Welcome banner */}
        <div className="tf-welcome-banner mb-4">
          <div>
            <h2 className="tf-page-title mb-1">
              Welcome back, <span className="tf-accent-text">{user?.name}</span> 👋
            </h2>
            <p className="text-muted mb-0">Here&apos;s what&apos;s on your plate today.</p>
          </div>
          <Link to="/add" className="btn tf-btn-primary">
            <PlusCircle size={18} className="me-2" />
            New Task
          </Link>
        </div>

        {loading ? (
          <div className="tf-fullscreen-center" style={{ minHeight: 200 }}>
            <div className="spinner-border tf-spinner" role="status" />
          </div>
        ) : (
          <>
            {/* Stat cards — Bootstrap responsive grid */}
            <div className="row g-3 mb-4">
              <div className="col-6 col-md-3">
                <div className="tf-stat-card tf-stat-total">
                  <div className="tf-stat-icon"><List size={20} /></div>
                  <div className="tf-stat-value">{total}</div>
                  <div className="tf-stat-label">Total Tasks</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="tf-stat-card tf-stat-pending">
                  <div className="tf-stat-icon"><Circle size={20} /></div>
                  <div className="tf-stat-value">{pending}</div>
                  <div className="tf-stat-label">Pending</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="tf-stat-card tf-stat-progress">
                  <div className="tf-stat-icon"><Clock size={20} /></div>
                  <div className="tf-stat-value">{inProgress}</div>
                  <div className="tf-stat-label">In Progress</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="tf-stat-card tf-stat-done">
                  <div className="tf-stat-icon"><CheckCircle2 size={20} /></div>
                  <div className="tf-stat-value">{completed}</div>
                  <div className="tf-stat-label">Completed</div>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            {total > 0 && (
              <div className="tf-progress-section mb-4">
                <div className="d-flex justify-content-between mb-2">
                  <span className="small fw-semibold">Overall Progress</span>
                  <span className="small text-muted">{progress}% complete</span>
                </div>
                <div className="progress tf-progress">
                  <div
                    className="progress-bar tf-progress-bar"
                    role="progressbar"
                    style={{ width: `${progress}%` }}
                    aria-valuenow={progress}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  />
                </div>
              </div>
            )}

            {/* High priority alert */}
            {highCount > 0 && (
              <div
                className="alert tf-alert-high d-flex align-items-center gap-2 mb-4"
                role="alert"
              >
                <AlertCircle size={17} />
                <span>
                  You have <strong>{highCount} high-priority</strong>{' '}
                  task{highCount > 1 ? 's' : ''} that need attention.
                </span>
                <Link
                  to="/list?priority=high"
                  className="ms-auto btn btn-sm tf-btn-outline-danger"
                >
                  View
                </Link>
              </div>
            )}

            {/* Recent tasks */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="tf-section-title mb-0">
                <TrendingUp size={17} className="me-2" />
                Recent Tasks
              </h5>
              <Link to="/list" className="tf-link-sm">See all →</Link>
            </div>

            {recentTasks.length === 0 ? (
              <div className="tf-empty-state">
                <CheckCircle2 size={48} className="tf-empty-icon" />
                <h5 className="mt-2">No tasks yet!</h5>
                <p className="text-muted">Start by creating your first task.</p>
                <Link to="/add" className="btn tf-btn-primary mt-1">
                  <PlusCircle size={16} className="me-1" />
                  Create Task
                </Link>
              </div>
            ) : (
              <div className="row g-3">
                {recentTasks.map(task => (
                  <div className="col-12 col-md-6" key={task.id}>
                    <div className="tf-mini-task-card">
                      <div className={`tf-mini-accent tf-accent-${task.priority}`} />
                      <div className="flex-grow-1 overflow-hidden">
                        <div className="d-flex justify-content-between align-items-center">
                          <span className="tf-mini-title text-truncate">
                            {task.title}
                          </span>
                          <span className={`badge tf-badge tf-badge-${task.priority} ms-2 flex-shrink-0`}>
                            {task.priority}
                          </span>
                        </div>
                        <span className={`tf-mini-status ${
                          task.status === 'completed'  ? 'text-success' :
                          task.status === 'in_progress' ? 'text-warning' :
                          'text-secondary'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </>
        )}
      </div>
    </div>
  );
}