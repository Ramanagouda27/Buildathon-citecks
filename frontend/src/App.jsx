import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { getStoredUser } from './api/auth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import SchemesPage from './pages/SchemesPage';
import ProjectsPage from './pages/ProjectsPage';
import FeedbackPage from './pages/FeedbackPage';
import AiAssistantPage from './pages/AiAssistantPage';

function ProtectedRoute({ children }) {
    const user = getStoredUser();
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

export default function App() {
    return (
        <BrowserRouter>
            <Navbar />
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                    path="/schemes"
                    element={
                        <ProtectedRoute>
                            <SchemesPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/projects"
                    element={
                        <ProtectedRoute>
                            <ProjectsPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/feedback"
                    element={
                        <ProtectedRoute>
                            <FeedbackPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/ai-assistant"
                    element={
                        <ProtectedRoute>
                            <AiAssistantPage />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Footer />
        </BrowserRouter>
    );
}