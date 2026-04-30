import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import TaskCard from '../components/TaskCard';
import { PlusCircle, Search, SlidersHorizontal } from 'lucide-react';

export default function List() {
  const [tasks,        setTasks]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  const statusFilter   = searchParams.get('status')   || '';
  const priorityFilter = searchParams.get('priority') || '';

  // Re-fetch whenever the URL filter params change
  const fetchTasks = useCallback(() => {
    setLoading(true);
    const params = {};
    if (statusFilter)   params.status   = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;

    tasksAPI.getAll(params)
      .then(({ data }) => setTasks(data.tasks))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [statusFilter, priorityFilter]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    tasksAPI.remove(id)
      .then(() => setTasks(prev => prev.filter(t => t.id !== id)))
      .catch(console.error);
  }

  function handleStatusChange(id, newStatus) {
    tasksAPI.patchStatus(id, newStatus)
      .then(({ data }) =>
        setTasks(prev => prev.map(t => t.id === id ? data.task : t))
      )
      .catch(console.error);
  }

  function setFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  // Client-side search filters by title and description
  const displayed = tasks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.description || '').toLowerCase().includes(search.toLowerCase())
  );

  const hasFilters = statusFilter || priorityFilter || search;

  return (
    <div className="tf-page">
      <div className="container py-4">

        {/* Header */}
        <div className="tf-welcome-banner mb-4">
          <h2 className="tf-page-title mb-0">My Tasks</h2>
          <Link to="/add" className="btn tf-btn-primary">
            <PlusCircle size={18} className="me-2" />
            Add Task
          </Link>
        </div>

        {/* Filter bar */}
        <div className="tf-filter-bar mb-3">

          {/* Search input */}
          <div className="input-group tf-search-group">
            <span className="input-group-text tf-search-icon">
              <Search size={15} />
            </span>
            <input
              type="text"
              className="form-control tf-search-input"
              placeholder="Search tasks…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Dropdown filters */}
          <div className="d-flex gap-2 align-items-center flex-wrap">
            <SlidersHorizontal size={15} className="text-muted d-none d-sm-inline" />

            <select
              className="form-select form-select-sm tf-input tf-filter-select"
              value={statusFilter}
              onChange={e => setFilter('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              className="form-select form-select-sm tf-input tf-filter-select"
              value={priorityFilter}
              onChange={e => setFilter('priority', e.target.value)}
            >
              <option value="">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            {hasFilters && (
              <button
                className="btn btn-sm tf-btn-outline"
                onClick={() => { setSearch(''); setSearchParams({}); }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Result count */}
        <p className="text-muted small mb-3">
          Showing <strong>{displayed.length}</strong>{' '}
          task{displayed.length !== 1 ? 's' : ''}
        </p>

        {/* Task list */}
        {loading ? (
          <div className="tf-fullscreen-center" style={{ minHeight: 200 }}>
            <div className="spinner-border tf-spinner" role="status" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="tf-empty-state">
            <Search size={42} className="tf-empty-icon" />
            <h5>No tasks found</h5>
            <p className="text-muted">
              Try adjusting your filters or add a new task.
            </p>
            <Link to="/add" className="btn tf-btn-primary mt-1">
              <PlusCircle size={16} className="me-1" />
              Create Task
            </Link>
          </div>
        ) : (
          <div className="tf-task-list">
            {displayed.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}