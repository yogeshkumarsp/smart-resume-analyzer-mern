import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const UploadResume = lazy(() => import('./pages/UploadResume'));
const ResumeAnalysis = lazy(() => import('./pages/ResumeAnalysis'));
const JobMatcher = lazy(() => import('./pages/JobMatcher'));
const History = lazy(() => import('./pages/History'));
const AIAssistant = lazy(() => import('./pages/AIAssistant'));
const Profile = lazy(() => import('./pages/Profile'));

const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
            <div className="h-9 w-9 rounded-full border-3 border-emerald-500 border-t-transparent animate-spin" />
            <p className="text-sm font-medium text-slate-500">Loading page...</p>
        </div>
    </div>
);

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Suspense fallback={<PageLoader />}>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/upload"
                            element={
                                <ProtectedRoute>
                                    <UploadResume />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/resumes/:id"
                            element={
                                <ProtectedRoute>
                                    <ResumeAnalysis />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/job-matcher"
                            element={
                                <ProtectedRoute>
                                    <JobMatcher />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/history"
                            element={
                                <ProtectedRoute>
                                    <History />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/assistant"
                            element={
                                <ProtectedRoute>
                                    <AIAssistant />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/profile"
                            element={
                                <ProtectedRoute>
                                    <Profile />
                                </ProtectedRoute>
                            }
                        />

                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </Suspense>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
