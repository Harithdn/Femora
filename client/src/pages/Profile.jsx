import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api, getErrorMessage, unwrap } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ErrorState, Field, Notice, PageHeader } from '../components/common/ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [delOpen, setDelOpen] = useState(false);
  const [delError, setDelError] = useState('');

  const profile = useForm({ defaultValues: { displayName: user.displayName, dateOfBirth: user.dateOfBirth || '' } });
  const pw = useForm();
  const del = useForm();

  const saveProfile = async (v) => {
    try {
      const res = await api.patch('/users/me', { displayName: v.displayName, dateOfBirth: v.dateOfBirth || null });
      setUser(unwrap(res).user);
      toast.success('Profile updated.');
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const changePw = async (v) => {
    try {
      await api.patch('/users/me/password', { currentPassword: v.currentPassword, newPassword: v.newPassword });
      pw.reset();
      toast.success('Password changed. Other devices have been signed out.');
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  const deleteAccount = async (v) => {
    setDelError('');
    try {
      await api.delete('/users/me', { data: { password: v.password } });
      setUser(null);
      navigate('/', { replace: true });
    } catch (err) { setDelError(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Your private space" title="Profile & Settings" description={`Signed in as ${user.email}`} />

      <div className="grid items-start gap-5 lg:grid-cols-2">
      <section className="card" aria-labelledby="p-prof">
        <h2 id="p-prof" className="mb-4 journal-title">Profile</h2>
        <form onSubmit={profile.handleSubmit(saveProfile)} noValidate className="space-y-4">
          <Field label="Display name" htmlFor="displayName" error={profile.formState.errors.displayName?.message} hint="Shown on your community posts unless you choose a pseudonym.">
            <input id="displayName" className="input" {...profile.register('displayName', { required: 'Display name is required', minLength: { value: 2, message: 'At least 2 characters' }, maxLength: { value: 40, message: 'At most 40 characters' } })} />
          </Field>
          <Field label="Date of birth (optional)" htmlFor="dob">
            <input id="dob" type="date" className="input" {...profile.register('dateOfBirth')} />
          </Field>
          <button className="btn-primary" disabled={profile.formState.isSubmitting}>Save profile</button>
        </form>
        <p className="hint mt-3">Diet, activity and goals are managed under Diet &amp; Lifestyle.</p>
      </section>

      <section className="card" aria-labelledby="p-pw">
        <h2 id="p-pw" className="mb-4 journal-title">Change password</h2>
        <form onSubmit={pw.handleSubmit(changePw)} noValidate className="space-y-4">
          <Field label="Current password" htmlFor="currentPassword" error={pw.formState.errors.currentPassword?.message}>
            <input id="currentPassword" type="password" autoComplete="current-password" className="input" {...pw.register('currentPassword', { required: 'Enter your current password' })} />
          </Field>
          <Field label="New password" htmlFor="newPassword" error={pw.formState.errors.newPassword?.message} hint="At least 10 characters, with a letter and a number.">
            <input id="newPassword" type="password" autoComplete="new-password" className="input"
              {...pw.register('newPassword', { required: 'Enter a new password', minLength: { value: 10, message: 'At least 10 characters' }, validate: (x) => (/[A-Za-z]/.test(x) && /\d/.test(x)) || 'Needs a letter and a number' })} />
          </Field>
          <button className="btn-primary" disabled={pw.formState.isSubmitting}>Change password</button>
        </form>
      </section>

      </div>
      <section className="card max-w-2xl border-rose-100 !bg-rose-50/50" aria-labelledby="p-del">
        <h2 id="p-del" className="mb-2 journal-title !text-rose-700">Delete account</h2>
        <p className="text-sm text-ink-soft">Permanently deletes your account and everything linked to it: cycle and symptom records, preferences, saved items, bookmarks, community posts, comments and reactions. This cannot be undone.</p>
        {!delOpen ? (
          <button className="btn-danger mt-4" onClick={() => setDelOpen(true)}>Delete my account…</button>
        ) : (
          <form onSubmit={del.handleSubmit(deleteAccount)} noValidate className="mt-4 space-y-4">
            {delError && <ErrorState message={delError} />}
            <Notice tone="warn">Enter your password to confirm.</Notice>
            <Field label="Password" htmlFor="del-password" error={del.formState.errors.password?.message}>
              <input id="del-password" type="password" autoComplete="current-password" className="input" {...del.register('password', { required: 'Enter your password' })} />
            </Field>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary" onClick={() => setDelOpen(false)}>Cancel</button>
              <button className="btn-danger" disabled={del.formState.isSubmitting}>Permanently delete</button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
