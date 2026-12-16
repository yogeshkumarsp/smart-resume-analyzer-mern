import { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Bot, Send, User, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import api from '../api/axios';
import Layout from '../components/Layout';
import ChatMessageMarkdown from '../components/ChatMessageMarkdown';

const QUICK_PROMPTS = [
    'Rewrite my summary to sound more impactful for senior roles.',
    'Which bullet points lack measurable metrics?',
    'What technical skills should I highlight more prominently?',
    'Suggest 3 interview questions based on my resume.'
];

const AIAssistant = () => {
    const [searchParams] = useSearchParams();
    const initialId = searchParams.get('resumeId') || '';
    const bottomRef = useRef(null);

    const [resumes, setResumes] = useState([]);
    const [selectedResumeId, setSelectedResumeId] = useState(initialId);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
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
                setLoading(false);
            }
        };
        fetchResumes();
    }, [initialId]);

    useEffect(() => {
        if (!selectedResumeId) return;
        const loadChatHistory = async () => {
            try {
                const { data } = await api.get(`/resumes/${selectedResumeId}`);
                setMessages(data.resume?.chatHistory || []);
            } catch {
                // Ignore if switching quickly
            }
        };
        loadChatHistory();
    }, [selectedResumeId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, sending]);

    const sendMessage = async (text) => {
        if (sending) return;
        const trimmed = (text ?? input).trim();
        if (!trimmed || !selectedResumeId) return;

        const previousInput = input;
        const optimisticId = `temp-${crypto.randomUUID()}`;
        const optimisticUserMsg = { _id: optimisticId, role: 'user', content: trimmed };

        setError('');
        setInput('');
        setMessages((prev) => [...prev, optimisticUserMsg]);
        setSending(true);

        try {
            const { data } = await api.post(`/resumes/${selectedResumeId}/chat`, {
                message: trimmed
            });
            setMessages(data.chatHistory || []);
        } catch (err) {
            setMessages((prev) => prev.filter((m) => m._id !== optimisticId));
            setInput(previousInput || trimmed);
            setError(err.response?.data?.message || 'Failed to get AI response. Please try again.');
        } finally {
            setSending(false);
        }
    };

    return (
        <Layout
            title="AI Resume Assistant"
            subtitle="Chat with Groq AI grounded in your selected resume"
        >
            {error && (
                <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
                    Loading assistant...
                </div>
            ) : resumes.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
                    <p className="text-sm font-semibold text-slate-900">No resumes uploaded yet</p>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                        Upload a resume first so the AI assistant can tailor its advice.
                    </p>
                    <Link
                        to="/upload"
                        className="inline-flex px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium"
                    >
                        Upload Resume
                    </Link>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-[calc(100vh-11rem)] min-h-[500px]">
                    {/* Top Context Selector */}
                    <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <label
                            htmlFor="assistant-resume-select"
                            className="flex items-center gap-2 text-sm font-semibold text-slate-700"
                        >
                            <Bot className="h-5 w-5 text-emerald-600" />
                            <span>Resume Context:</span>
                        </label>
                        <select
                            id="assistant-resume-select"
                            disabled={sending}
                            value={selectedResumeId}
                            onChange={(e) => setSelectedResumeId(e.target.value)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-60 max-w-xs"
                        >
                            {resumes.map((r) => (
                                <option key={r._id} value={r._id}>
                                    {r.fileName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-4">
                        {messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
                                <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                                    <Sparkles className="h-6 w-6" />
                                </div>
                                <h3 className="text-base font-bold text-slate-900">
                                    How can I help with your resume?
                                </h3>
                                <p className="text-xs text-slate-500 mt-1 mb-5">
                                    Try one of these prompts or ask anything about your experience and formatting.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                                    {QUICK_PROMPTS.map((prompt, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={sending}
                                            onClick={() => sendMessage(prompt)}
                                            className="p-3 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 disabled:opacity-50 text-left text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((msg, idx) => {
                                const isUser = msg.role === 'user';
                                return (
                                    <div
                                        key={msg._id || idx}
                                        className={`flex items-start gap-3 ${
                                            isUser ? 'justify-end' : 'justify-start'
                                        }`}
                                    >
                                        {!isUser && (
                                            <div className="h-8 w-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                                <Bot className="h-4 w-4" />
                                            </div>
                                        )}
                                        <div
                                            className={`max-w-[85%] sm:max-w-[80%] min-w-0 rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                                isUser
                                                    ? 'bg-emerald-600 text-white whitespace-pre-wrap break-words'
                                                    : 'bg-slate-100 text-slate-800 overflow-hidden'
                                            }`}
                                        >
                                            {isUser ? (
                                                msg.content
                                            ) : (
                                                <ChatMessageMarkdown content={msg.content} />
                                            )}
                                        </div>
                                        {isUser && (
                                            <div className="h-8 w-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                                                <User className="h-4 w-4" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                        {sending && (
                            <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                    <Bot className="h-4 w-4" />
                                </div>
                                <div className="rounded-2xl px-4 py-3 bg-slate-100 text-slate-500 text-sm inline-flex items-center gap-2">
                                    <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                                    <span>Analyzing resume &amp; crafting response...</span>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input Bar */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            sendMessage();
                        }}
                        className="p-4 border-t border-slate-100 flex items-center gap-3"
                    >
                        <input
                            type="text"
                            maxLength={2000}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask for bullet rewrites, ATS tips, or interview prep..."
                            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        />
                        <button
                            type="submit"
                            disabled={sending || !input.trim()}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors cursor-pointer"
                        >
                            {sending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                            <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
                        </button>
                    </form>
                </div>
            )}
        </Layout>
    );
};

export default AIAssistant;
