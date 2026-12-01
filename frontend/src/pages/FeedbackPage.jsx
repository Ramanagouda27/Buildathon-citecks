import { useState } from 'react';
import api from '../api/client';
import { getStoredUser } from '../api/auth';

export default function FeedbackPage() {
    const user = getStoredUser();
    const [form, setForm] = useState({
        type: 'SCHEME',
        relatedId: '',
        relatedName: '',
        description: '',
        complaintCategory: '',
        schemeReceived: false,
        amountReceived: '',
    });
    const [lookupId, setLookupId] = useState('');
    const [summary, setSummary] = useState(null);
    const [items, setItems] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const loadRelatedFeedback = async (idToLoad) => {
        const cleanId = idToLoad.trim();
        if (!cleanId) return;
        setError('');
        try {
            const [listRes, summaryRes] = await Promise.all([
                api.get(`/feedback/related/${encodeURIComponent(cleanId)}`),
                api.get(`/feedback/summary/${encodeURIComponent(cleanId)}`),
            ]);
            setItems(Array.isArray(listRes.data) ? listRes.data : []);
            setSummary(summaryRes.data);
        } catch (err) {
            setError(err.response?.data || 'Failed to load feedback for this ID.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        try {
            const payload = {
                ...form,
                userId: user?.userId ?? null,
                amountReceived: form.amountReceived !== '' ? Number(form.amountReceived) : null,
            };
            await api.post('/feedback', payload);
            setMessage('Feedback submitted successfully.');
            const targetId = form.relatedId.trim();
            setForm((prev) => ({
                ...prev,
                description: '',
                complaintCategory: '',
                amountReceived: '',
            }));
            if (targetId) {
                setLookupId(targetId);
                await loadRelatedFeedback(targetId);
            }
        } catch (err) {
            setError(err.response?.data || 'Failed to submit feedback.');
        }
    };

    const handleUpvote = async (id) => {
        setError('');
        try {
            await api.put(`/feedback/${id}/upvote`);
            await loadRelatedFeedback(lookupId || form.relatedId);
        } catch (err) {
            setError(err.response?.data || 'Failed to upvote.');
        }
    };

    return (
        <main className="page-shell">
            <div className="page-header">
                <span className="badge" style={{ marginBottom: '8px' }}>Citizen Voice</span>
                <h2 className="page-title">Citizen Feedback & Reporting</h2>
                <p className="page-subtitle">Share benefit updates, report issues, and upvote community reports.</p>
            </div>

            {message && <div className="alert-success">{message}</div>}
            {error && <div className="alert-error">{String(error)}</div>}

            <section className="card" style={{ marginBottom: '22px' }}>
                <h3 className="card-title" style={{ marginBottom: '12px' }}>Submit New Feedback</h3>
                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '11px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                        <select className="select" name="type" value={form.type} onChange={handleChange}>
                            <option value="SCHEME">Scheme</option>
                            <option value="PROJECT">Project</option>
                            <option value="COMPLAINT">Complaint</option>
                        </select>
                        <input
                            className="input"
                            name="relatedId"
                            placeholder="Related Scheme / Project ID"
                            value={form.relatedId}
                            onChange={handleChange}
                            required
                        />
                        <input
                            className="input"
                            name="relatedName"
                            placeholder="Scheme or Project Name"
                            value={form.relatedName}
                            onChange={handleChange}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                        <input
                            className="input"
                            name="complaintCategory"
                            placeholder="Complaint / Issue Category (optional)"
                            value={form.complaintCategory}
                            onChange={handleChange}
                        />
                        <input
                            type="number"
                            step="0.01"
                            className="input"
                            name="amountReceived"
                            placeholder="Amount Received (₹, optional)"
                            value={form.amountReceived}
                            onChange={handleChange}
                        />
                    </div>

                    <textarea
                        className="textarea"
                        name="description"
                        placeholder="Describe your experience, benefit status, or issue..."
                        value={form.description}
                        onChange={handleChange}
                        rows={3}
                        required
                    />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <label style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.92rem' }}>
                            <input
                                type="checkbox"
                                name="schemeReceived"
                                checked={form.schemeReceived}
                                onChange={handleChange}
                            />
                            Benefit / Scheme Received
                        </label>
                        <button type="submit" className="btn btn-primary">
                            Submit Feedback
                        </button>
                    </div>
                </form>
            </section>

            <section className="card">
                <h3 className="card-title" style={{ marginBottom: '12px' }}>View Feedback by Related ID</h3>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Enter Scheme or Project ID..."
                        value={lookupId}
                        onChange={(e) => setLookupId(e.target.value)}
                    />
                    <button type="button" className="btn btn-secondary" onClick={() => loadRelatedFeedback(lookupId)}>
                        Load Feedback
                    </button>
                </div>

                {summary && (
                    <div className="stats-grid" style={{ marginBottom: '18px' }}>
                        <div className="stat-card">
                            <div className="stat-label">Total Responses</div>
                            <div className="stat-value">{summary.totalResponses ?? 0}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Received Count</div>
                            <div className="stat-value">{summary.receivedCount ?? 0}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Amount Reported</div>
                            <div className="stat-value">₹{Number(summary.totalAmountReported ?? 0).toLocaleString('en-IN')}</div>
                        </div>
                    </div>
                )}

                <div style={{ display: 'grid', gap: '10px' }}>
                    {items.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                border: '1px solid var(--border-card)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '14px',
                                background: '#fcfdff',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <strong>{item.userName || 'Anonymous Citizen'}</strong>
                                <span className="badge">{item.status || 'PENDING'}</span>
                            </div>
                            <p className="card-desc" style={{ marginTop: '8px' }}>{item.description}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                <small style={{ color: 'var(--text-secondary)' }}>
                                    Type: {item.type} {item.relatedName ? `• ${item.relatedName}` : ''}
                                </small>
                                <button type="button" className="btn btn-ghost" onClick={() => handleUpvote(item.id)}>
                                    Upvote ({item.upvoteCount ?? 0})
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}