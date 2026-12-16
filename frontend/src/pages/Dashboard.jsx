import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FileText,
    Award,
    TrendingUp,
    Briefcase,
    UploadCloud,
    ArrowRight,
    Sparkles,
    Bot
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';

const Dashboard = () => {
    const { user } = useAuth();
    const [resumes, setResumes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const { data } = await api.get('/resumes/history');
                setResumes(data.resumes || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const analyzedResumes = resumes.filter((r) => typeof r.analysis?.atsScore === 'number');
    const avgScore = analyzedResumes.length
        ? Math.round(
              analyzedResumes.reduce((sum, r) => sum + r.analysis.atsScore, 0) /
                  analyzedResumes.length
          )
        : 0;
    const bestScore = analyzedResumes.length
        ? Math.max(...analyzedResumes.map((r) => r.analysis.atsScore))
        : 0;
    const totalMatches = resumes.reduce((sum, r) => sum + (r.jobMatches?.length || 0), 0);

    return (
        <Layout
            title={`Welcome back, ${user?.name?.split(' ')[0] || 'there'}`}
            subtitle="Track your ATS readiness, resume analyses, and job matches"
        >
            {error && (
                <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error}
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <StatCard
                    title="Total Resumes"
                    value={loading ? '—' : resumes.length}
                    subtitle="Uploaded PDF & DOCX files"
                    icon={FileText}
                />
                <StatCard
                    title="Average ATS Score"
                    value={loading ? '—' : analyzedResumes.length ? `${avgScore}%` : 'N/A'}
                    subtitle={`Across ${analyzedResumes.length} analyzed`}
                    icon={TrendingUp}
                />
                <StatCard
                    title="Highest ATS Score"
                    value={loading ? '—' : analyzedResumes.length ? `${bestScore}%` : 'N/A'}
                    subtitle="Best performing resume"
                    icon={Award}
                />
                <StatCard
                    title="Job Matches"
                    value={loading ? '—' : totalMatches}
                    subtitle="Tailored JD comparisons"
                    icon={Briefcase}
                />
            </div>

            {/* Quick Actions + Recent Resumes */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Resumes */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">Recent Resumes</h2>
                            <p className="text-xs text-slate-500">
                                Click any resume to inspect or run AI analysis
                            </p>
                        </div>
                        <Link
                            to="/history"
                            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
                        >
                            View all <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="p-8 text-center text-sm text-slate-500">
                            Loading your resumes...
                        </div>
                    ) : resumes.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                                <UploadCloud className="h-6 w-6" />
                            </div>
                            <p className="text-sm font-semibold text-slate-900">No resumes uploaded yet</p>
                            <p className="text-xs text-slate-500 mt-1 mb-4">
                                Upload a PDF or DOCX resume to unlock AI ATS scoring and coaching.
                            </p>
                            <Link
                                to="/upload"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
                            >
                                <UploadCloud className="h-4 w-4" />
                                Upload First Resume
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {resumes.slice(0, 5).map((resume) => {
                                const score = resume.analysis?.atsScore;
                                return (
                                    <Link
                                        key={resume._id}
                                        to={`/resumes/${resume._id}`}
                                        className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/80 transition-colors"
                                    >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-900 truncate">
                                                    {resume.fileName}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Uploaded {new Date(resume.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 shrink-0">
                                            {typeof score === 'number' ? (
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                        score >= 75
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : score >= 50
                                                            ? 'bg-amber-50 text-amber-700'
                                                            : 'bg-rose-50 text-rose-700'
                                                    }`}
                                                >
                                                    ATS: {score}%
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                                                    Not analyzed
                                                </span>
                                            )}
                                            <ArrowRight className="h-4 w-4 text-slate-400" />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Quick Actions */}
                <div className="space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                        <h2 className="text-base font-bold text-slate-900 mb-1">Quick Actions</h2>
                        <p className="text-xs text-slate-500 mb-4">
                            Jump straight into your AI career toolkit
                        </p>
                        <div className="space-y-2.5">
                            <Link
                                to="/upload"
                                className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/70 hover:bg-emerald-50 text-emerald-800 transition-colors"
                            >
                                <Sparkles className="h-5 w-5 text-emerald-600 shrink-0" />
                                <div>
                                    <p className="text-sm font-semibold">Analyze New Resume</p>
                                    <p className="text-xs text-emerald-700/80">Get instant ATS score & tips</p>
                                </div>
                            </Link>
                            <Link
                                to="/job-matcher"
                                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors"
                            >
                                <Briefcase className="h-5 w-5 text-emerald-600 shrink-0" />
                                <div>
                                    <p className="text-sm font-semibold">Match Job Description</p>
                                    <p className="text-xs text-slate-500">Find missing role keywords</p>
                                </div>
                            </Link>
                            <Link
                                to="/assistant"
                                className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors"
                            >
                                <Bot className="h-5 w-5 text-emerald-600 shrink-0" />
                                <div>
                                    <p className="text-sm font-semibold">Ask AI Resume Coach</p>
                                    <p className="text-xs text-slate-500">Rewrite bullets & prep interviews</p>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
