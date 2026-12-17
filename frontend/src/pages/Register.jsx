import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ft-auth container-xl">
      <div className="ft-auth-card">
        <p className="ft-eyebrow">create account</p>
        <h1 className="ft-auth-title">Join Fast Type</h1>
        <p className="ft-muted">Save your tests, track progress and review your history.</p>

        <ErrorMessage message={error} />

        <form onSubmit={handleSubmit} className="ft-form" noValidate>
          <label className="ft-field">
            <span className="ft-field-label">Name</span>
            <input
              type="text"
              name="name"
              className="form-control ft-input"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              minLength={2}
              maxLength={60}
              required
            />
          </label>

          <label className="ft-field">
            <span className="ft-field-label">Email</span>
            <input
              type="email"
              name="email"
              className="form-control ft-input"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>

          <label className="ft-field">
            <span className="ft-field-label">Password</span>
            <input
              type="password"
              name="password"
              className="form-control ft-input"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
            <span className="ft-field-hint">At least 8 characters.</span>
          </label>

          <label className="ft-field">
            <span className="ft-field-label">Confirm password</span>
            <input
              type="password"
              name="confirm"
              className="form-control ft-input"
              value={form.confirm}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>

          <button type="submit" className="ft-btn ft-btn-primary w-100" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="ft-auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
