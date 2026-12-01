import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import { getStoredUser } from '../api/auth';

export default function ProjectsPage() {
    const user = getStoredUser();
    const [projects, setProjects] = useState([]);
    const [stats, setStats] = useState(null);
    const [keyword, setKeyword] = useState('');
    const [pincode, setPincode] = useState('');
    const [zone, setZone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const loadStats = async (pin = '', zn = '') => {
        try {
            const params = {};
            if (pin.trim()) params.pincode = pin.trim();
            if (zn.trim()) params.zone = zn.trim();
            const res = await api.get('/projects/stats', { params });
            setStats(res.data);
        } catch {
            // Keep project list usable even if stats call fails
        }
    };

    const fetchAllProjects = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/projects');
            setProjects(Array.isArray(res.data) ? res.data : []);
            await loadStats('', '');
        } catch (err) {
            setError(err.response?.data || 'Failed to load projects.');
        } finally {
            setLoading(false);
        }
    };

    const fetchMyArea = async () => {
        if (!user?.userId) return;
        setLoading(true);
        setError('');
        try {
            const res = await api.get(`/projects/myarea/${user.userId}`);
            const list = Array.isArray(res.data) ? res.data : [];
            setProjects(list);
            const pin = user.pincode || '';
            const zn = user.zone || '';
            setPincode(pin);
            setZone(zn);
            await loadStats(pin, zn);
        } catch (err) {
            setError(err.response?.data || 'Failed to load area projects.');
        } finally {
            setLoading(false);
        }
    };

    const handleLocalityFilter = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const cleanPin = pincode.trim();
            const cleanZone = zone.trim();
            const res = await api.get('/projects/locality', {
                params: { pincode: cleanPin, zone: cleanZone },
            });
            setProjects(Array.isArray(res.data) ? res.data : []);
            await loadStats(cleanPin, cleanZone);
        } catch (err) {
            setError(err.response?.data || 'Failed to filter projects.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setKeyword('');
        setPincode('');
        setZone('');
        fetchAllProjects();
    };

    useEffect(() => {
        fetchAllProjects();
    }, []);

    const visibleProjects = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        if (!q) return projects;
        return projects.filter((p) =>
            [p.name, p.title, p.description, p.zone, p.pincode, p.status]
                .filter(Boolean)
                .some((val) => String(val).toLowerCase().includes(q))
        );
    }, [projects, keyword]);

    return (
        <main className="page-shell">
            <div className="page-header">
                <span className="badge" style={{ marginBottom: '8px' }}>Infrastructure Tracker</span>
                <h2 className="page-title">Municipal Projects</h2>
                <p className="page-subtitle">Track active works, budgets, and locality updates across wards.</p>
            </div>

            {stats && (
                <section className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-label">Total Projects</div>
                        <div className="stat-value">{stats.totalProjects ?? 0}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">In Progress</div>
                        <div className="stat-value">{stats.inProgressProjects ?? 0}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Completed</div>
                        <div className="stat-value">{stats.completedProjects ?? 0}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Delayed</div>
                        <div className="stat-value">{stats.delayedProjects ?? 0}</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-label">Total Budget</div>
                        <div className="stat-value">₹{Number(stats.totalBudgetAllocated ?? 0).toLocaleString('en-IN')}</div>
                    </div>
                </section>
            )}

            <div className="card" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-secondary" onClick={fetchAllProjects}>
                        All Projects
                    </button>
                    {user?.userId && (
                        <button type="button" className="btn btn-secondary" onClick={fetchMyArea}>
                            My Area Projects
                        </button>
                    )}
                    <button type="button" className="btn btn-ghost" onClick={handleReset}>
                        Reset
                    </button>
                </div>

                <div style={{ marginBottom: '12px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Search projects by name, description, status, zone, or pincode..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </div>

                <form onSubmit={handleLocalityFilter} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <input
                        type="text"
                        className="input"
                        style={{ flex: '1 1 160px' }}
                        placeholder="Pincode"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                    />
                    <input
                        type="text"
                        className="input"
                        style={{ flex: '1 1 180px' }}
                        placeholder="Zone / Ward"
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">
                        Filter Locality
                    </button>
                </form>
            </div>

            {error && <div className="alert-error">{String(error)}</div>}

            {loading ? (
                <div className="card">Loading projects...</div>
            ) : visibleProjects.length === 0 ? (
                <div className="card">No projects found.</div>
            ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                    {visibleProjects.map((project) => (
                        <article key={project.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                                <h3 className="card-title">{project.name || project.title || `Project #${project.id}`}</h3>
                                {project.status && <span className="badge badge-success">{project.status}</span>}
                            </div>
                            {project.description && <p className="card-desc">{project.description}</p>}
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                {project.pincode && <span className="badge badge-warn">Pincode: {project.pincode}</span>}
                                {project.zone && <span className="badge badge-warn">Zone: {project.zone}</span>}
                                {project.budgetAllocated != null && (
                                    <span className="badge">
                    Allocated: ₹{Number(project.budgetAllocated).toLocaleString('en-IN')}
                  </span>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}