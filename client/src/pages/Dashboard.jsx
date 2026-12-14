import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStats } from '../api/applications';
import { getErrorMessage } from '../api/client';
import { STATUSES } from '../constants';
import StatusBadge from '../components/StatusBadge';
import { daysUntil, formatDate } from '../utils/dates';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!stats) return <p className="muted center">Loading dashboard…</p>;

  if (stats.total === 0) {
    return (
      <div className="card empty">
        <h2>No applications yet</h2>
        <p className="muted">Add the internships you have applied to and track them here.</p>
        <Link to="/applications" className="btn">Add your first application</Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <Link to="/applications" className="btn">View applications</Link>
      </div>

      <div className="stats-grid">
        <div className="card stat">
          <span className="stat-number">{stats.total}</span>
          <span className="muted">Total</span>
        </div>
        {STATUSES.map((status) => (
          <Link to={`/applications?status=${status}`} key={status} className="card stat">
            <span className="stat-number">{stats.byStatus[status]}</span>
            <StatusBadge status={status} />
          </Link>
        ))}
      </div>

      <section className="card">
        <h2>Deadlines in the next 7 days</h2>
        {stats.upcomingDeadlines.length === 0 ? (
          <p className="muted">Nothing due this week.</p>
        ) : (
          <ul className="deadline-list">
            {stats.upcomingDeadlines.map((app) => {
              const days = daysUntil(app.deadline);
              return (
                <li key={app._id}>
                  <div>
                    <strong>{app.company}</strong> <span className="muted">– {app.role}</span>
                  </div>
                  <span className={days <= 1 ? 'due-soon' : 'muted'}>
                    {formatDate(app.deadline)} ({days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`})
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
