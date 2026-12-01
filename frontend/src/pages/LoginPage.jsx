import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/auth';

export default function LoginPage() {
    const navigate = useNavigate();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await loginUser(phoneNumber, password);
            navigate('/schemes');
        } catch (err) {
            setError(err.response?.data || 'Login failed. Check your phone number and password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="page-shell">
            <div className="card auth-box">
                <div className="page-header" style={{ marginBottom: '18px' }}>
                    <span className="badge" style={{ marginBottom: '8px' }}>Citizen Portal</span>
                    <h2 className="page-title" style={{ fontSize: '1.45rem' }}>Welcome Back</h2>
                    <p className="page-subtitle">Sign in to check eligible schemes and local projects.</p>
                </div>

                {error && <div className="alert-error">{String(error)}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Phone Number"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        className="input"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p style={{ marginTop: '16px', marginBottom: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                    New citizen? <Link to="/register">Create an account</Link>
                </p>
            </div>
        </main>
    );
}