import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, CheckSquare } from 'lucide-react';

export default function Register() {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: ''
  });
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
    if (!form.name.trim())                     errs.name     = 'Full name is required.';
    if (!form.email)                           errs.email    = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email   = 'Enter a valid email address.';
    if (!form.password)                        errs.password = 'Password is required.';
    else if (form.password.length < 6)         errs.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirm)        errs.confirm  = 'Passwords do not match.';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/home');
    } catch (err) {
      setServerError(
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.error ||
        'Registration failed. Please try again.'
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

        <h4 className="tf-auth-title">Create your account</h4>
        <p className="tf-auth-subtitle">Get started with TaskFlow for free.</p>

        {/* Server error */}
        {serverError && (
          <div className="alert tf-alert py-2 px-3 mb-3" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Name */}
          <div className="mb-3">
            <label htmlFor="name" className="form-label tf-label">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              className={`form-control tf-input ${errors.name ? 'is-invalid' : ''}`}
              placeholder="Jane Doe"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
            />
            {errors.name && (
              <div className="invalid-feedback">{errors.name}</div>
            )}
          </div>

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
          <div className="mb-3">
            <label htmlFor="password" className="form-label tf-label">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className={`form-control tf-input ${errors.password ? 'is-invalid' : ''}`}
              placeholder="Minimum 6 characters"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
            {errors.password && (
              <div className="invalid-feedback">{errors.password}</div>
            )}
          </div>

          {/* Confirm password */}
          <div className="mb-4">
            <label htmlFor="confirm" className="form-label tf-label">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirm"
              name="confirm"
              className={`form-control tf-input ${errors.confirm ? 'is-invalid' : ''}`}
              placeholder="Repeat your password"
              value={form.confirm}
              onChange={handleChange}
              autoComplete="new-password"
            />
            {errors.confirm && (
              <div className="invalid-feedback">{errors.confirm}</div>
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
                Creating account…
              </>
            ) : (
              <>
                <UserPlus size={16} className="me-2" />
                Create Account
              </>
            )}
          </button>

        </form>

        <p className="tf-auth-footer mt-4 mb-0 text-center">
          Already have an account?{' '}
          <Link to="/login" className="tf-link">Sign in →</Link>
        </p>

      </div>
    </div>
  );
}