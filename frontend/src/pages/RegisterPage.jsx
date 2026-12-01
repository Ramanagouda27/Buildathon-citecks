import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/auth';

export default function RegisterPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        fullName: '',
        phoneNumber: '',
        password: '',
        age: '',
        annualIncome: '',
        bpl: false,
        pincode: '',
        state: '',
        zone: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await registerUser({
                ...form,
                age: form.age ? Number(form.age) : null,
                annualIncome: form.annualIncome ? Number(form.annualIncome) : null,
            });
            navigate('/login');
        } catch (err) {
            setError(err.response?.data || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="page-shell">
            <div className="card auth-box" style={{ maxWidth: '500px' }}>
                <div className="page-header" style={{ marginBottom: '18px' }}>
                    <span className="badge" style={{ marginBottom: '8px' }}>New Profile</span>
                    <h2 className="page-title" style={{ fontSize: '1.45rem' }}>Citizen Registration</h2>
                    <p className="page-subtitle">Add your details for tailored welfare and ward insights.</p>
                </div>

                {error && <div className="alert-error">{String(error)}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
                    <input className="input" name="fullName" placeholder="Full Name" value={form.fullName} onChange={handleChange} required />
                    <input className="input" name="phoneNumber" placeholder="Phone Number" value={form.phoneNumber} onChange={handleChange} required />
                    <input className="input" type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <input className="input" type="number" name="age" placeholder="Age" value={form.age} onChange={handleChange} />
                        <input className="input" type="number" name="annualIncome" placeholder="Annual Income (₹)" value={form.annualIncome} onChange={handleChange} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                        <input className="input" name="pincode" placeholder="Pincode" value={form.pincode} onChange={handleChange} />
                        <input className="input" name="state" placeholder="State" value={form.state} onChange={handleChange} />
                        <input className="input" name="zone" placeholder="Zone / Ward" value={form.zone} onChange={handleChange} />
                    </div>
                    <label style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.92rem', padding: '4px 0' }}>
                        <input type="checkbox" name="bpl" checked={form.bpl} onChange={handleChange} />
                        BPL Card Holder
                    </label>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Registering...' : 'Register'}
                    </button>
                </form>

                <p style={{ marginTop: '16px', marginBottom: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </main>
    );
}