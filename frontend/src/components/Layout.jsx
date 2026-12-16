import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    UploadCloud,
    History,
    Briefcase,
    Bot,
    UserCog,
    LogOut,
    Menu,
    X,
    Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/upload', label: 'Upload Resume', icon: UploadCloud },
    { to: '/history', label: 'Resume History', icon: History },
    { to: '/job-matcher', label: 'Job Matcher', icon: Briefcase },
    { to: '/assistant', label: 'AI Assistant', icon: Bot },
    { to: '/profile', label: 'Profile & Settings', icon: UserCog }
];

const SidebarContent = ({ user, initials, onLogout, onClose }) => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
        <div className="flex items-center gap-2.5 px-6 h-16 border-b border-slate-100">
            <div className="h-9 w-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm">
                <Sparkles className="h-5 w-5" />
            </div>
            <div>
                <span className="font-bold text-slate-900 tracking-tight text-base block leading-none">
                    ResumeIQ
                </span>
                <span className="text-[11px] font-medium text-emerald-600">
                    Smart Analyzer
                </span>
            </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
            {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                    key={to}
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                            isActive
                                ? 'bg-emerald-50 text-emerald-700 shadow-xs'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`
                    }
                >
                    {({ isActive }) => (
                        <>
                            <Icon
                                className={`h-4.5 w-4.5 ${
                                    isActive ? 'text-emerald-600' : 'text-slate-400'
                                }`}
                            />
                            <span>{label}</span>
                        </>
                    )}
                </NavLink>
            ))}
        </nav>

        <div className="p-3 border-t border-slate-100">
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 mb-2">
                <div className="h-9 w-9 rounded-full bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials}
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                        {user?.name || 'User'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                        {user?.email || ''}
                    </p>
                </div>
            </div>
            <button
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
            >
                <LogOut className="h-4.5 w-4.5" />
                <span>Sign Out</span>
            </button>
        </div>
    </div>
);

const Layout = ({ children, title, subtitle }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const initials = (user?.name || 'U')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
                <SidebarContent
                    user={user}
                    initials={initials}
                    onLogout={handleLogout}
                    onClose={() => setMobileOpen(false)}
                />
            </aside>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileOpen(false)}
                            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
                        />
                        <motion.aside
                            initial={{ x: -280 }}
                            animate={{ x: 0 }}
                            exit={{ x: -280 }}
                            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                            className="fixed inset-y-0 left-0 w-64 z-50 lg:hidden"
                        >
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="absolute top-4 right-3 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                                aria-label="Close navigation"
                            >
                                <X className="h-5 w-5" />
                            </button>
                            <SidebarContent
                                user={user}
                                initials={initials}
                                onLogout={handleLogout}
                                onClose={() => setMobileOpen(false)}
                            />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                            aria-label="Open navigation"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="text-lg font-bold text-slate-900 truncate">
                                {title || 'Dashboard'}
                            </h1>
                            {subtitle && (
                                <p className="text-xs text-slate-500 truncate hidden sm:block">
                                    {subtitle}
                                </p>
                            )}
                        </div>
                    </div>

                    <NavLink
                        to="/upload"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-xs transition-colors"
                    >
                        <UploadCloud className="h-4 w-4" />
                        <span className="hidden sm:inline">Upload Resume</span>
                    </NavLink>
                </header>

                <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        {children}
                    </motion.div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
