import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, AlertCircle, X } from 'lucide-react';

const ConfirmModal = ({
    isOpen,
    title = 'Confirm Deletion',
    description = 'Are you sure you want to proceed? This action cannot be undone.',
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    loading = false,
    error = '',
    onConfirm,
    onCancel
}) => {
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !loading) {
                onCancel();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, loading, onCancel]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="confirm-modal-title"
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => !loading && onCancel()}
                        className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ duration: 0.18 }}
                        className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-xl"
                    >
                        <button
                            type="button"
                            disabled={loading}
                            onClick={onCancel}
                            aria-label="Close modal"
                            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                        >
                            <X className="h-4.5 w-4.5" />
                        </button>

                        <div className="flex items-start gap-3.5">
                            <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 pr-6">
                                <h3
                                    id="confirm-modal-title"
                                    className="text-base font-bold text-slate-900"
                                >
                                    {title}
                                </h3>
                                <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
                                    {description}
                                </p>
                            </div>
                        </div>

                        {error && (
                            <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <button
                                type="button"
                                disabled={loading}
                                onClick={onCancel}
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 transition-colors cursor-pointer"
                            >
                                {cancelLabel}
                            </button>
                            <button
                                type="button"
                                disabled={loading}
                                onClick={onConfirm}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors cursor-pointer"
                            >
                                {loading ? 'Deleting...' : confirmLabel}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ConfirmModal;
