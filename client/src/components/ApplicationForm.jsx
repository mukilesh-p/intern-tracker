import { useState } from 'react';
import { STATUSES } from '../constants';
import { getErrorMessage } from '../api/client';
import { toInputDate } from '../utils/dates';

const EMPTY = {
  company: '',
  role: '',
  status: 'Applied',
  location: '',
  jobLink: '',
  appliedDate: toInputDate(new Date()),
  deadline: '',
  notes: '',
};

// Checks the form on the client before sending it, for instant feedback.
// The server validates again, because client checks can be bypassed.
function validate(values) {
  const errors = {};
  if (!values.company.trim()) errors.company = 'Company is required';
  if (!values.role.trim()) errors.role = 'Role is required';
  if (values.jobLink && !/^https?:\/\/\S+\.\S+/.test(values.jobLink.trim())) {
    errors.jobLink = 'Enter a full URL starting with http:// or https://';
  }
  if (values.notes.length > 1000) errors.notes = 'Notes must be at most 1000 characters';
  return errors;
}

// Used for both "add" and "edit". `initial` is the application being edited, if any.
export default function ApplicationForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    initial
      ? {
          ...EMPTY,
          ...initial,
          appliedDate: toInputDate(initial.appliedDate),
          deadline: toInputDate(initial.deadline),
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError('');
    try {
      const { company, role, status, location, jobLink, appliedDate, deadline, notes } = values;
      await onSubmit({ company, role, status, location, jobLink: jobLink.trim(), appliedDate, deadline, notes });
    } catch (err) {
      setServerError(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{initial ? 'Edit application' : 'Add application'}</h2>
      {serverError && <div className="alert">{serverError}</div>}

      <div className="grid-2">
        <Field label="Company *" error={errors.company}>
          <input name="company" value={values.company} onChange={handleChange} maxLength={100} autoFocus />
        </Field>
        <Field label="Role *" error={errors.role}>
          <input name="role" value={values.role} onChange={handleChange} maxLength={100} />
        </Field>
        <Field label="Status">
          <select name="status" value={values.status} onChange={handleChange}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Location">
          <input name="location" value={values.location} onChange={handleChange} placeholder="Remote / Coimbatore" maxLength={100} />
        </Field>
        <Field label="Applied on">
          <input type="date" name="appliedDate" value={values.appliedDate} onChange={handleChange} />
        </Field>
        <Field label="Deadline">
          <input type="date" name="deadline" value={values.deadline} onChange={handleChange} />
        </Field>
      </div>

      <Field label="Job link" error={errors.jobLink}>
        <input name="jobLink" value={values.jobLink} onChange={handleChange} placeholder="https://…" />
      </Field>
      <Field label={`Notes (${values.notes.length}/1000)`} error={errors.notes}>
        <textarea name="notes" rows={3} value={values.notes} onChange={handleChange} />
      </Field>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}
