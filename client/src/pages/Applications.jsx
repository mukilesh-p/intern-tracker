import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  updateApplication,
} from '../api/applications';
import { getErrorMessage } from '../api/client';
import { SORT_OPTIONS, STATUSES } from '../constants';
import ApplicationForm from '../components/ApplicationForm';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/dates';

export default function Applications() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [search, setSearch] = useState(searchText); // debounced copy used for fetching
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, object = edit

  // Wait 300ms after typing stops before searching, to avoid a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Re-fetch whenever a filter changes. `ignore` drops stale responses
  // if the filters change again before the previous request finishes.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    fetchApplications({ status: status || undefined, search: search || undefined, sort })
      .then((data) => {
        if (!ignore) {
          setApplications(data);
          setError('');
        }
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [status, search, sort]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const handleSave = async (payload) => {
    if (editing?._id) {
      const updated = await updateApplication(editing._id, payload);
      setApplications((list) => list.map((a) => (a._id === updated._id ? updated : a)));
    } else {
      const created = await createApplication(payload);
      setApplications((list) => [created, ...list]);
    }
    setEditing(null);
  };

  const handleQuickStatus = async (app, newStatus) => {
    try {
      await updateApplication(app._id, { status: newStatus });
      const refreshed = await fetchApplications({
        status: status || undefined,
        search: search || undefined,
        sort,
      });
      setApplications(refreshed);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Delete your application to ${app.company}?`)) return;
    try {
      await deleteApplication(app._id);
      setApplications((list) => list.filter((a) => a._id !== app._id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const hasFilters = status || search;

  return (
    <>
      <div className="page-header">
        <h1>Applications</h1>
        {!editing && <button className="btn" onClick={() => setEditing({})}>+ Add application</button>}
      </div>

      {editing && (
        <ApplicationForm
          key={editing._id || 'new'}
          initial={editing._id ? editing : null}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="filters">
        <input
          type="search"
          placeholder="Search company or role…"
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            updateParam('search', e.target.value.trim());
          }}
        />
        <select value={status} onChange={(e) => updateParam('status', e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={(e) => updateParam('sort', e.target.value === 'newest' ? '' : e.target.value)}>
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {error && <div className="alert">{error}</div>}

      {loading ? (
        <p className="muted center">Loading…</p>
      ) : applications.length === 0 ? (
        <div className="card empty">
          <p className="muted">
            {hasFilters ? 'No applications match these filters.' : 'No applications yet. Add your first one above.'}
          </p>
        </div>
      ) : (
        <div className="app-list">
          {applications.map((app) => (
            <article key={app._id} className="card app-card">
              <div className="app-main">
                <div>
                  <h3>{app.company}</h3>
                  <p className="muted">{app.role}{app.location && ` · ${app.location}`}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
              <div className="app-meta muted">
                <span>Applied: {formatDate(app.appliedDate)}</span>
                <span>Deadline: {formatDate(app.deadline)}</span>
                {app.jobLink && <a href={app.jobLink} target="_blank" rel="noreferrer">Job posting ↗</a>}
              </div>
              {app.notes && <p className="app-notes">{app.notes}</p>}
              <div className="app-actions">
                <select
                  aria-label="Change status"
                  value={app.status}
                  onChange={(e) => handleQuickStatus(app, e.target.value)}
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="btn btn-ghost" onClick={() => setEditing(app)}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(app)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
