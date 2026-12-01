import { Link } from 'react-router-dom';
import { getStoredUser } from '../api/auth';
import { BrandLogo } from './Navbar';

export default function Footer() {
    const user = getStoredUser();
    return (
        <footer className="site-footer">
            <div className="footer-inner">
                <div>
                    <div className="footer-brand">
                        <BrandLogo />
                        NagarDrishti
                    </div>
                    <p>Transparent civic services and ward progress, in one clear portal for citizens.</p>
                </div>
                <div>
                    <h4>Explore</h4>
                    <Link to="/">Home</Link>
                    <Link to={user ? '/schemes' : '/login'}>Welfare schemes</Link>
                    <Link to={user ? '/projects' : '/login'}>Municipal projects</Link>
                    <Link to={user ? '/feedback' : '/login'}>Citizen feedback</Link>
                    <Link to={user ? '/ai-assistant' : '/login'}>AI scheme assistant</Link>
                </div>
                <div>
                    <h4>Account</h4>
                    {user ? (
                        <Link to="/schemes">Your dashboard</Link>
                    ) : (
                        <>
                            <Link to="/login" className="footer-link">Login</Link>
                            <Link to="/register" className="footer-link">Register</Link>
                        </>
                    )}
                </div>
            </div>
            <div className="footer-bottom">© {new Date().getFullYear()} NagarDrishti. All rights reserved.</div>
        </footer>
    );
}