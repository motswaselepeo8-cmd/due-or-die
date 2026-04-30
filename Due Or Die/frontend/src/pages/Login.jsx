import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, CheckSquare } from 'lucide-react';

export default function Login() {
  const { login }   = useAuth();
  const navigate    = useNavigate();

  const [form,        setForm]        = useState({ email: '', password: '' });
  const [errors,      setErrors]      = useState({});
  const [serverError, setServerError] = useState('');
  const [loading,     setLoading]     = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    setServerError('');
  }

  function validate() {
    const errs = {};
    if (!form.email)    errs.email    = 'Email is required.';
    if (!form.password) errs.password = 'Password is required.';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/home');
    } catch (err) {
      setServerError(
        err.response?.data?.error || 'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tf-auth-page">
      <div className="tf-auth-card">

        {/* Logo */}
        <div className="tf-auth-logo">
          <CheckSquare size={28} />
          <span>Due or Die</span>
        </div>

        <h4 className="tf-auth-title">Welcome back</h4>
        <p className="tf-auth-subtitle">Sign in to your account to continue.</p>

        {/* Server error */}
        {serverError && (
          <div className="alert tf-alert py-2 px-3 mb-3" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Email */}
          <div className="mb-3">
            <label htmlFor="email" className="form-label tf-label">
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className={`form-control tf-input ${errors.email ? 'is-invalid' : ''}`}
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
            {errors.email && (
              <div className="invalid-feedback">{errors.email}</div>
            )}
          </div>

          {/* Password */}
          <div className="mb-4">
            <label htmlFor="password" className="form-label tf-label">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className={`form-control tf-input ${errors.password ? 'is-invalid' : ''}`}
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
            />
            {errors.password && (
              <div className="invalid-feedback">{errors.password}</div>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn tf-btn-primary w-100"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" />
                Signing in…
              </>
            ) : (
              <>
                <LogIn size={16} className="me-2" />
                Sign In
              </>
            )}
          </button>

        </form>

        <p className="tf-auth-footer mt-4 mb-0 text-center">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="tf-link">Create one →</Link>
        </p>

      </div>
    </div>
  );
}