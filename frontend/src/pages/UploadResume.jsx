import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, X, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';

const ALLOWED_TYPES = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const UploadResume = () => {
    const navigate = useNavigate();
    const inputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const [autoAnalyze, setAutoAnalyze] = useState(true);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const validateAndSetFile = (selected) => {
        setError('');
        if (!selected) return;

        if (!ALLOWED_TYPES.includes(selected.type)) {
            setError('Only PDF and DOCX files are allowed.');
            return;
        }
        if (selected.size > 5 * 1024 * 1024) {
            setError('File size must be under 5MB.');
            return;
        }
        setFile(selected);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        validateAndSetFile(e.dataTransfer.files?.[0]);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a PDF or DOCX resume first.');
            return;
        }

        setError('');
        setLoading(true);
        setStatus('Uploading and extracting resume text...');

        try {
            const formData = new FormData();
            formData.append('resume', file);

            const { data } = await api.post('/resumes/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const resumeId = data.resume._id;

            if (autoAnalyze) {
                setStatus('Running Groq AI ATS analysis...');
                try {
                    await api.post(`/resumes/${resumeId}/analyze`);
                } catch {
                    // Still navigate to resume page where user can retry analysis
                }
            }

            navigate(`/resumes/${resumeId}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Resume upload failed. Please try again.');
            setStatus('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout
            title="Upload Resume"
            subtitle="Upload a PDF or DOCX resume (max 5MB) for automatic text extraction and ATS analysis"
        >
            <div className="max-w-2xl mx-auto">
                <form
                    onSubmit={handleUpload}
                    className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs"
                >
                    {error && (
                        <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div
                        onDragOver={(e) => {
                            e.preventDefault();
                            setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={handleDrop}
                        onClick={() => inputRef.current?.click()}
                        className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                            dragActive
                                ? 'border-emerald-500 bg-emerald-50/50'
                                : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50/60'
                        }`}
                    >
                        <input
                            ref={inputRef}
                            type="file"
                            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            className="hidden"
                            onChange={(e) => validateAndSetFile(e.target.files?.[0])}
                        />

                        <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                            <UploadCloud className="h-7 w-7" />
                        </div>

                        <p className="text-base font-semibold text-slate-900">
                            Drag and drop your resume here
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                            or <span className="text-emerald-600 font-medium">browse files</span> from your computer
                        </p>
                        <p className="text-xs text-slate-400 mt-3">
                            Supports PDF and DOCX up to 5MB
                        </p>
                    </div>

                    {file && (
                        <div className="mt-5 flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-slate-900 truncate">
                                        {file.name}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {(file.size / 1024).toFixed(1)} KB
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setFile(null)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                aria-label="Remove file"
                            >
                                <X className="h-4.5 w-4.5" />
                            </button>
                        </div>
                    )}

                    <label className="mt-5 flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={autoAnalyze}
                            onChange={(e) => setAutoAnalyze(e.target.checked)}
                            className="h-4 w-4 rounded accent-emerald-600"
                        />
                        <div className="flex items-center gap-2 text-sm text-slate-700">
                            <Sparkles className="h-4 w-4 text-emerald-600" />
                            <span>Automatically run Groq AI ATS analysis after upload</span>
                        </div>
                    </label>

                    {status && (
                        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-700">
                            <CheckCircle2 className="h-4 w-4 animate-pulse" />
                            <span>{status}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !file}
                        className="mt-6 w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer"
                    >
                        {loading ? 'Processing...' : 'Upload & Continue'}
                    </button>
                </form>
            </div>
        </Layout>
    );
};

export default UploadResume;
