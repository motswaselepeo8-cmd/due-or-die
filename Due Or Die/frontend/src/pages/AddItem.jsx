import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import { Save, ArrowLeft, PlusCircle } from 'lucide-react';

const EMPTY_FORM = {
  title:       '',
  description: '',
  priority:    'medium',
  status:      'pending',
  due_date:    '',
};

export default function AddItem() {
  const { id }          = useParams();
  const isEdit          = Boolean(id);
  const navigate        = useNavigate();

  const [form,        setForm]        = useState(EMPTY_FORM);
  const [errors,      setErrors]      = useState({});
  const [serverError, setServerError] = useState('');
  const [loading,     setLoading]     = useState(isEdit);
  const [submitting,  setSubmitting]  = useState(false);

  // If editing, fetch the existing task and pre-fill the form
  useEffect(() => {
    if (!isEdit) return;

    tasksAPI.getOne(id)
      .then(({ data }) => {
        const t = data.task;
        setForm({
          title:       t.title       || '',
          description: t.description || '',
          priority:    t.priority    || 'medium',
          status:      t.status      || 'pending',
          due_date:    t.due_date    || '',
        });
      })
      .catch(() => setServerError('Could not load task data.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    setServerError('');
  }

  function validate() {
    const errs = {};
    if (!form.title.trim())      errs.title = 'Title is required.';
    if (form.title.length > 200) errs.title = 'Title must be under 200 characters.';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const payload = { ...form, due_date: form.due_date || null };

      if (isEdit) {
        await tasksAPI.update(id, payload);
      } else {
        await tasksAPI.create(payload);
      }

      navigate('/list');
    } catch (err) {
      setServerError(
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.error ||
        'Something went wrong. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return (
    <div className="tf-fullscreen-center" style={{ minHeight: '70vh' }}>
      <div className="spinner-border tf-spinner" role="status" />
    </div>
  );

  const today = new Date().toISOString().split('T')[0];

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
          <div className="col-12 col-lg-7">
            <div className="tf-form-card">

              {/* Card header */}
              <div className="tf-form-header">
                {isEdit
                  ? <><Save size={20} className="me-2" />Edit Task</>
                  : <><PlusCircle size={20} className="me-2" />New Task</>
                }
              </div>

              {serverError && (
                <div className="alert tf-alert py-2 px-3 mb-3" role="alert">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>

                {/* Title */}
                <div className="mb-3">
                  <label htmlFor="title" className="form-label tf-label">
                    Task Title <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    className={`form-control tf-input ${errors.title ? 'is-invalid' : ''}`}
                    placeholder="e.g. Finish the project report"
                    value={form.title}
                    onChange={handleChange}
                  />
                  {errors.title && (
                    <div className="invalid-feedback">{errors.title}</div>
                  )}
                </div>

                {/* Description */}
                <div className="mb-3">
                  <label htmlFor="description" className="form-label tf-label">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    className="form-control tf-input"
                    rows={4}
                    placeholder="Optional — add details, context, or notes…"
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                {/* Priority + Status side by side — Bootstrap row */}
                <div className="row g-3 mb-3">
                  <div className="col-12 col-sm-6">
                    <label htmlFor="priority" className="form-label tf-label">
                      Priority
                    </label>
                    <select
                      id="priority"
                      name="priority"
                      className="form-select tf-input"
                      value={form.priority}
                      onChange={handleChange}
                    >
                      <option value="low">🟢  Low</option>
                      <option value="medium">🟡  Medium</option>
                      <option value="high">🔴  High</option>
                    </select>
                  </div>

                  <div className="col-12 col-sm-6">
                    <label htmlFor="status" className="form-label tf-label">
                      Status
                    </label>
                    <select
                      id="status"
                      name="status"
                      className="form-select tf-input"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="pending">⬜  Pending</option>
                      <option value="in_progress">🔄  In Progress</option>
                      <option value="completed">✅  Completed</option>
                    </select>
                  </div>
                </div>

                {/* Due date */}
                <div className="mb-4">
                  <label htmlFor="due_date" className="form-label tf-label">
                    Due Date
                  </label>
                  <input
                    type="date"
                    id="due_date"
                    name="due_date"
                    className="form-control tf-input"
                    value={form.due_date}
                    onChange={handleChange}
                    min={today}
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="btn tf-btn-primary w-100"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" />
                      {isEdit ? 'Saving…' : 'Creating…'}
                    </>
                  ) : isEdit ? (
                    <><Save size={16} className="me-2" />Save Changes</>
                  ) : (
                    <><PlusCircle size={16} className="me-2" />Create Task</>
                  )}
                </button>

              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}