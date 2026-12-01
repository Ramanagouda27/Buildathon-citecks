import { NavLink, Link, useNavigate } from 'react-router-dom';
import { getStoredUser, logoutUser } from '../api/auth';

export function BrandLogo() {
    return (
        <svg className="brand-logo" viewBox="0 0 32 32" aria-hidden="true">
            <defs>
                <linearGradient id="nd-g" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#38bdf8" />
                    <stop offset="1" stopColor="#0369a1" />
                </linearGradient>
            </defs>
            <rect width="32" height="32" rx="10" fill="url(#nd-g)" />
            <path d="M7 24V13l5-3v14M13 24V8l6-3v19M20 24V14l5 3v7" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
    );
}

export default function Navbar() {
    const navigate = useNavigate();
    const user = getStoredUser();

    const handleLogout = () => {
        logoutUser();
        navigate('/login');
    };

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
                    <Link to="/" className="brand-mark">
                        <BrandLogo />
                        <span>NagarDrishti</span>
                    </Link>

                    <nav className="nav-links">
                        <NavLink
                            to="/"
                            end
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                        >
                            Home
                        </NavLink>
                        {user && (
                            <>
                                <NavLink
                                    to="/schemes"
                                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                >
                                    Schemes
                                </NavLink>
                                <NavLink
                                    to="/projects"
                                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                >
                                    Projects
                                </NavLink>
                                <NavLink
                                    to="/feedback"
                                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                >
                                    Feedback
                                </NavLink>
                                <NavLink
                                    to="/ai-assistant"
                                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                                >
                                    AI Assistant
                                </NavLink>
                            </>
                        )}
                    </nav>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {user ? (
                        <>
                            <span className="badge">
                                {user.fullName} · {user.role || 'CITIZEN'}
                            </span>
                            <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-ghost">
                                Login
                            </Link>
                            <Link to="/register" className="btn btn-primary">
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}