import { useEffect, useState } from 'react';
import api from '../api/client';
import { getStoredUser } from '../api/auth';

export default function SchemesPage() {
    const user = getStoredUser();
    const [schemes, setSchemes] = useState([]);
    const [query, setQuery] = useState('');
    const [mode, setMode] = useState('all');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchSchemes = async (nextMode = mode, searchText = query) => {
        setLoading(true);
        setError('');
        try {
            let res;
            if (searchText.trim()) {
                res = await api.get('/schemes/search', { params: { q: searchText.trim() } });
            } else if (nextMode === 'eligible' && user?.userId) {
                res = await api.get(`/schemes/eligible/${user.userId}`);
            } else {
                res = await api.get('/schemes');
            }
            setSchemes(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            setError(err.response?.data || 'Failed to load schemes.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchemes('all', '');
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchSchemes(mode, query);
    };

    const handleModeChange = (nextMode) => {
        setMode(nextMode);
        setQuery('');
        fetchSchemes(nextMode, '');
    };

    return (
        <main className="page-shell">
            <div className="page-header">
                <span className="badge" style={{ marginBottom: '8px' }}>Welfare Directory</span>
                <h2 className="page-title">Welfare Schemes</h2>
                <p className="page-subtitle">Browse municipal and public welfare schemes or check eligibility.</p>
            </div>

            <div className="card" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className={`btn ${mode === 'all' && !query ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => handleModeChange('all')}
                    >
                        All Schemes
                    </button>
                    {user?.userId && (
                        <button
                            type="button"
                            className={`btn ${mode === 'eligible' && !query ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => handleModeChange('eligible')}
                        >
                            Eligible for Me
                        </button>
                    )}
                </div>

                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Search schemes by name or benefit..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">Search</button>
                </form>
            </div>

            {error && <div className="alert-error">{String(error)}</div>}

            {loading ? (
                <div className="card">Loading schemes...</div>
            ) : schemes.length === 0 ? (
                <div className="card">No schemes found.</div>
            ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                    {schemes.map((scheme) => (
                        <article key={scheme.id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
                                <h3 className="card-title">{scheme.name || scheme.title || `Scheme #${scheme.id}`}</h3>
                                {scheme.requiresBpl && <span className="badge">BPL Required</span>}
                            </div>
                            {scheme.description && <p className="card-desc">{scheme.description}</p>}
                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                {scheme.maxIncome != null && (
                                    <span className="badge badge-warn">
                    Max Income: ₹{Number(scheme.maxIncome).toLocaleString('en-IN')}
                  </span>
                                )}
                                {(scheme.minAge != null || scheme.maxAge != null) && (
                                    <span className="badge badge-warn">
                    Age: {scheme.minAge ?? 'Any'} – {scheme.maxAge ?? 'Any'}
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