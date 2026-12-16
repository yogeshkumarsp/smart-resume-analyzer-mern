import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search, Trash2, ArrowRight, UploadCloud, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import ConfirmModal from '../components/ConfirmModal';

const History = () => {
    const [resumes, setResumes] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const { data } = await api.get('/resumes/history');
                setResumes(data.resumes || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load resume history');
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleteError('');
        setDeleting(true);
        try {
            await api.delete(`/resumes/${deleteTarget._id}`);
            setResumes((prev) => prev.filter((r) => r._id !== deleteTarget._id));
            setDeleteTarget(null);
        } catch (err) {
            setDeleteError(err.response?.data?.message || 'Failed to delete resume');
        } finally {
            setDeleting(false);
        }
    };

    const filtered = resumes.filter((r) =>
        r.fileName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Layout
            title="Resume History"
            subtitle="View, inspect, or manage all your uploaded resumes and ATS reports"
        >
            {error && (
                <div className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by file name..."
                            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                    </div>
                    <Link
                        to="/upload"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
                    >
                        <UploadCloud className="h-4 w-4" />
                        Upload New
                    </Link>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        Loading resume history...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="p-12 text-center">
                        <p className="text-sm font-semibold text-slate-900">
                            {search ? 'No matching resumes found' : 'No resumes uploaded yet'}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            {search ? 'Try a different search term.' : 'Upload a PDF or DOCX resume to get started.'}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {filtered.map((resume) => {
                            const score = resume.analysis?.atsScore;
                            return (
                                <div
                                    key={resume._id}
                                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                                >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <Link
                                                to={`/resumes/${resume._id}`}
                                                className="text-sm font-semibold text-slate-900 hover:text-emerald-600 truncate block"
                                            >
                                                {resume.fileName}
                                            </Link>
                                            <p className="text-xs text-slate-500">
                                                {new Date(resume.createdAt).toLocaleString()} •{' '}
                                                {resume.jobMatches?.length || 0} job matches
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
                                                Pending analysis
                                            </span>
                                        )}

                                        <Link
                                            to={`/resumes/${resume._id}`}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-xs font-semibold transition-colors"
                                        >
                                            <span>Open</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setDeleteError('');
                                                setDeleteTarget(resume);
                                            }}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors cursor-pointer"
                                            aria-label={`Delete ${resume.fileName}`}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={Boolean(deleteTarget)}
                title="Delete Resume"
                description={`Are you sure you want to delete "${deleteTarget?.fileName || ''}"? All associated ATS analyses, job matches, and chat history will be permanently removed.`}
                confirmLabel="Delete Resume"
                loading={deleting}
                error={deleteError}
                onConfirm={handleConfirmDelete}
                onCancel={() => !deleting && setDeleteTarget(null)}
            />
        </Layout>
    );
};

export default History;
