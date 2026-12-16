import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
    Sparkles,
    CheckCircle2,
    AlertTriangle,
    Lightbulb,
    FileText,
    Trash2,
    Briefcase,
    Bot,
    ChevronDown,
    ChevronUp,
    RefreshCw,
    AlertCircle
} from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import ScoreGauge from '../components/ScoreGauge';
import ConfirmModal from '../components/ConfirmModal';

const ResumeAnalysis = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);
    const [showText, setShowText] = useState(false);
    const [error, setError] = useState('');
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            try {
                const { data } = await api.get(`/resumes/${id}`);
                if (!cancelled) setResume(data.resume);
            } catch (err) {
                if (!cancelled) {
                    setError(err.response?.data?.message || 'Failed to load resume details');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [id]);

    const handleAnalyze = async () => {
        setError('');
        setAnalyzing(true);
        try {
            const { data } = await api.post(`/resumes/${id}/analyze`);
            setResume(data.resume);
        } catch (err) {
            setError(err.response?.data?.message || 'AI analysis failed. Please check GROQ_API_KEY.');
        } finally {
            setAnalyzing(false);
        }
    };

    const handleConfirmDelete = async () => {
        setDeleteError('');
        setDeleting(true);
        try {
            await api.delete(`/resumes/${id}`);
            navigate('/history');
        } catch (err) {
            setDeleteError(err.response?.data?.message || 'Failed to delete resume');
            setDeleting(false);
        }
    };

    const analysis = resume?.analysis;
    const hasAnalysis = typeof analysis?.atsScore === 'number';

    return (
        <Layout
            title={resume?.fileName || 'Resume Analysis'}
            subtitle="Detailed ATS compatibility breakdown and AI improvement recommendations"
        >
            {error && (
                <div className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-sm text-slate-500">
                    Loading resume analysis...
                </div>
            ) : !resume ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
                    <p className="text-sm text-slate-600 mb-4">Resume not found.</p>
                    <Link to="/history" className="text-sm font-semibold text-emerald-600">
                        Back to History
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Top Action Bar */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-slate-900">{resume.fileName}</h2>
                                <p className="text-xs text-slate-500">
                                    Uploaded {new Date(resume.createdAt).toLocaleString()}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <button
                                onClick={handleAnalyze}
                                disabled={analyzing}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                            >
                                {analyzing ? (
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Sparkles className="h-4 w-4" />
                                )}
                                <span>
                                    {analyzing
                                        ? 'Analyzing...'
                                        : hasAnalysis
                                        ? 'Re-run AI Analysis'
                                        : 'Run AI Analysis'}
                                </span>
                            </button>

                            <Link
                                to={`/job-matcher?resumeId=${resume._id}`}
                                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors"
                            >
                                <Briefcase className="h-4 w-4 text-emerald-600" />
                                <span>Match Job</span>
                            </Link>

                            <Link
                                to={`/assistant?resumeId=${resume._id}`}
                                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors"
                            >
                                <Bot className="h-4 w-4 text-emerald-600" />
                                <span>Ask AI</span>
                            </Link>

                            <button
                                type="button"
                                onClick={() => {
                                    setDeleteError('');
                                    setDeleteModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors cursor-pointer"
                            >
                                <Trash2 className="h-4 w-4" />
                                <span>Delete</span>
                            </button>
                        </div>
                    </div>

                    {!hasAnalysis ? (
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center shadow-xs">
                            <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                                <Sparkles className="h-6 w-6" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                                Ready for AI Analysis
                            </h3>
                            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                                Click &ldquo;Run AI Analysis&rdquo; above to calculate your ATS score, detect missing skills, and generate actionable suggestions.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Score + Category Breakdown */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col items-center justify-center">
                                    <ScoreGauge score={analysis.atsScore} label="Overall ATS Score" />
                                    {analysis.analyzedAt && (
                                        <p className="mt-2 text-xs text-slate-400">
                                            Analyzed {new Date(analysis.analyzedAt).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>

                                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900 mb-2">
                                            Executive Summary
                                        </h3>
                                        <p className="text-sm text-slate-600 leading-relaxed">
                                            {analysis.summary}
                                        </p>
                                    </div>

                                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {Object.entries(analysis.categoryScores || {}).map(([key, val]) => (
                                            <div key={key} className="space-y-1.5">
                                                <div className="flex justify-between text-xs font-semibold">
                                                    <span className="capitalize text-slate-700">{key}</span>
                                                    <span className="text-emerald-600">{val}%</span>
                                                </div>
                                                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                                        style={{ width: `${val}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Strengths & Weaknesses */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                                    <div className="flex items-center gap-2 mb-4">
                                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                        <h3 className="text-base font-bold text-slate-900">Key Strengths</h3>
                                    </div>
                                    <ul className="space-y-2.5">
                                        {(analysis.strengths || []).map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                                    <div className="flex items-center gap-2 mb-4">
                                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                                        <h3 className="text-base font-bold text-slate-900">Areas to Improve</h3>
                                    </div>
                                    <ul className="space-y-2.5">
                                        {(analysis.weaknesses || []).map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                                                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Missing Skills */}
                            {analysis.missingSkills?.length > 0 && (
                                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                                    <h3 className="text-base font-bold text-slate-900 mb-3">
                                        Recommended Missing Skills & Keywords
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {analysis.missingSkills.map((skill, idx) => (
                                            <span
                                                key={idx}
                                                className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-800 text-xs font-semibold"
                                            >
                                                + {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Actionable Suggestions */}
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                                <div className="flex items-center gap-2 mb-4">
                                    <Lightbulb className="h-5 w-5 text-emerald-600" />
                                    <h3 className="text-base font-bold text-slate-900">
                                        Actionable Improvement Suggestions
                                    </h3>
                                </div>
                                <div className="space-y-3">
                                    {(analysis.suggestions || []).map((item, idx) => (
                                        <div
                                            key={idx}
                                            className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                        >
                                            <div>
                                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                                                    {item.section}
                                                </span>
                                                <p className="text-sm text-slate-700 mt-0.5">{item.suggestion}</p>
                                            </div>
                                            <span
                                                className={`self-start sm:self-center shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                                                    item.priority === 'high'
                                                        ? 'bg-rose-100 text-rose-700'
                                                        : item.priority === 'medium'
                                                        ? 'bg-amber-100 text-amber-700'
                                                        : 'bg-slate-200 text-slate-700'
                                                }`}
                                            >
                                                {item.priority} priority
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {/* Extracted Text Collapsible */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                        <button
                            onClick={() => setShowText((prev) => !prev)}
                            className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                            <span className="text-sm font-bold text-slate-900">
                                Extracted Resume Text
                            </span>
                            {showText ? (
                                <ChevronUp className="h-4.5 w-4.5 text-slate-500" />
                            ) : (
                                <ChevronDown className="h-4.5 w-4.5 text-slate-500" />
                            )}
                        </button>
                        {showText && (
                            <div className="px-6 pb-6 border-t border-slate-100">
                                <pre className="mt-4 p-4 rounded-xl bg-slate-50 text-xs text-slate-700 whitespace-pre-wrap font-mono max-h-96 overflow-y-auto">
                                    {resume.extractedText}
                                </pre>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <ConfirmModal
                isOpen={deleteModalOpen}
                title="Delete Resume"
                description={`Are you sure you want to delete "${resume?.fileName || 'this resume'}"? All ATS scores, job matches, and AI chat history will be permanently removed.`}
                confirmLabel="Delete Resume"
                loading={deleting}
                error={deleteError}
                onConfirm={handleConfirmDelete}
                onCancel={() => !deleting && setDeleteModalOpen(false)}
            />
        </Layout>
    );
};

export default ResumeAnalysis;
