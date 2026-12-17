import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import ErrorMessage from '../components/common/ErrorMessage';
import { formatDateTime } from '../utils/format';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = { name: form.name.trim(), email: form.email.trim() };
    if (form.newPassword) {
      payload.currentPassword = form.currentPassword;
      payload.newPassword = form.newPassword;
    }

    try {
      await updateProfile(payload);
      setForm((previous) => ({ ...previous, currentPassword: '', newPassword: '' }));
      setSuccess('Profile updated.');
    } catch (err) {
      setError(getErrorMessage(err, 'Your profile could not be updated.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ft-page container-xl">
      <header className="ft-page-head">
        <div>
          <p className="ft-eyebrow">profile</p>
          <h1 className="ft-page-title">Your account</h1>
          <p className="ft-muted m-0">Member since {formatDateTime(user?.createdAt)}</p>
        </div>
      </header>

      <div className="ft-profile-grid">
        <form className="ft-card ft-form" onSubmit={handleSubmit} noValidate>
          <h2 className="ft-card-title">Personal details</h2>

          <ErrorMessage message={error} />
          {success && <p className="ft-inline-success">{success}</p>}

          <label className="ft-field">
            <span className="ft-field-label">Name</span>
            <input
              type="text"
              name="name"
              className="form-control ft-input"
              value={form.name}
              onChange={handleChange}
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
              required
            />
          </label>

          <hr className="ft-divider" />

          <h3 className="ft-small-title">Change password</h3>
          <p className="ft-muted ft-small">Leave both fields empty to keep your current password.</p>

          <label className="ft-field">
            <span className="ft-field-label">Current password</span>
            <input
              type="password"
              name="currentPassword"
              className="form-control ft-input"
              value={form.currentPassword}
              onChange={handleChange}
              autoComplete="current-password"
            />
          </label>

          <label className="ft-field">
            <span className="ft-field-label">New password</span>
            <input
              type="password"
              name="newPassword"
              className="form-control ft-input"
              value={form.newPassword}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
            />
          </label>

          <button type="submit" className="ft-btn ft-btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>

        <aside className="ft-card ft-card-quiet">
          <h2 className="ft-card-title">Account tips</h2>
          <p className="ft-muted">
            Your password is stored only as a bcrypt hash. Sessions use a secure, HTTP-only
            cookie, so no token is kept in the browser storage.
          </p>
          <p className="ft-muted m-0">
            Changing your email does not affect your saved tests. They stay linked to your
            account.
          </p>
        </aside>
      </div>
    </div>
  );
}
