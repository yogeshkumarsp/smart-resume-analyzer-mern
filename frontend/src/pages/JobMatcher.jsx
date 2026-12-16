import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Briefcase, Sparkles, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import ScoreGauge from '../components/ScoreGauge';

const JobMatcher = () => {
    const [searchParams] = useSearchParams();
    const initialId = searchParams.get('resumeId') || '';

    const [resumes, setResumes] = useState([]);
    const [selectedResumeId, setSelectedResumeId] = useState(initialId);
    const [jobTitle, setJobTitle] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [matchResult, setMatchResult] = useState(null);
    const [loadingResumes, setLoadingResumes] = useState(true);
    const [matching, setMatching] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchResumes = async () => {
            try {
                const { data } = await api.get('/resumes/history');
                const list = data.resumes || [];
                setResumes(list);
                if (!initialId && list.length > 0) {
                    setSelectedResumeId(list[0]._id);
                }
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load resumes');
            } finally {
                setLoadingResumes(false);
            }
        };
        fetchResumes();
    }, [initialId]);

    const handleMatch = async (e) => {
        e.preventDefault();
        setError('');
        if (!selectedResumeId) {
            setError('Please select a resume first.');
            return;
        }
        setMatching(true);
        try {
            const { data } = await api.post(`/resumes/${selectedResumeId}/match`, {
                jobTitle: jobTitle || 'Target Role',
                jobDescription
            });
            setMatchResult(data.match);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to match job description');
        } finally {
            setMatching(false);
        }
    };

    return (
        <Layout
            title="Job Description Matcher"
            subtitle="Compare your resume against any job posting to uncover skill gaps"
        >
            {error && (
                <div className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                </div>
            )}

            {loadingResumes ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
                    Loading your resumes...
                </div>
            ) : resumes.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
                    <p className="text-sm font-semibold text-slate-900">No resumes available</p>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                        Upload a resume first to match it against a job description.
                    </p>
                    <Link
                        to="/upload"
                        className="inline-flex px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium"
                    >
                        Upload Resume
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Input Form */}
                    <form
                        onSubmit={handleMatch}
                        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5"
                    >
                        <div>
                            <label htmlFor="matcher-resume" className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Select Resume
                            </label>
                            <select
                                id="matcher-resume"
                                value={selectedResumeId}
                                onChange={(e) => setSelectedResumeId(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                            >
                                {resumes.map((r) => (
                                    <option key={r._id} value={r._id}>
                                        {r.fileName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="matcher-job-title" className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Target Job Title
                            </label>
                            <input
                                id="matcher-job-title"
                                type="text"
                                value={jobTitle}
                                onChange={(e) => setJobTitle(e.target.value)}
                                placeholder="e.g., Senior Full Stack MERN Developer"
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="matcher-job-desc" className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Job Description
                            </label>
                            <textarea
                                id="matcher-job-desc"
                                required
                                rows={8}
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                placeholder="Paste the full job description, required skills, and responsibilities here..."
                                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={matching}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 transition-colors cursor-pointer"
                        >
                            <Sparkles className="h-4 w-4" />
                            <span>{matching ? 'Comparing with Groq AI...' : 'Calculate Match Score'}</span>
                        </button>
                    </form>

                    {/* Match Results */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
                        {!matchResult ? (
                            <div className="h-full flex flex-col items-center justify-center text-center py-12">
                                <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                                    <Briefcase className="h-6 w-6" />
                                </div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Job Match Results
                                </h3>
                                <p className="text-sm text-slate-500 mt-1 max-w-sm">
                                    Paste a job description and click Calculate Match Score to see your fit, matched skills, and missing keywords.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex flex-col items-center pb-4 border-b border-slate-100">
                                    <ScoreGauge
                                        score={matchResult.matchScore}
                                        label={`${matchResult.jobTitle} Match`}
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center gap-2 mb-2.5">
                                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
                                        <h4 className="text-sm font-bold text-slate-900">Matched Skills</h4>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {(matchResult.matchedSkills || []).map((skill, idx) => (
                                            <span
                                                key={idx}
                                                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center gap-2 mb-2.5">
                                        <XCircle className="h-4.5 w-4.5 text-rose-500" />
                                        <h4 className="text-sm font-bold text-slate-900">Missing Skills</h4>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {(matchResult.missingSkills || []).map((skill, idx) => (
                                            <span
                                                key={idx}
                                                className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 mb-2">
                                        Tailoring Recommendations
                                    </h4>
                                    <ul className="space-y-2">
                                        {(matchResult.recommendations || []).map((rec, idx) => (
                                            <li key={idx} className="text-sm text-slate-600 flex items-start gap-2">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                                                <span>{rec}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default JobMatcher;
