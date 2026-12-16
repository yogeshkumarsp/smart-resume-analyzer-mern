import { motion } from 'framer-motion';

const ScoreGauge = ({ score = 0, size = 140, label = 'ATS Score' }) => {
    const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
    const strokeWidth = 10;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (safeScore / 100) * circumference;

    const getColor = (val) => {
        if (val >= 75) return '#10b981'; // emerald-500
        if (val >= 50) return '#f59e0b'; // amber-500
        return '#ef4444'; // rose-500
    };

    const getTextClass = (val) => {
        if (val >= 75) return 'text-emerald-600';
        if (val >= 50) return 'text-amber-600';
        return 'text-rose-600';
    };

    return (
        <div className="flex flex-col items-center justify-center">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="-rotate-90">
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="transparent"
                        stroke="#e2e8f0"
                        strokeWidth={strokeWidth}
                    />
                    <motion.circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="transparent"
                        stroke={getColor(safeScore)}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-bold ${getTextClass(safeScore)}`}>
                        {safeScore}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                        / 100
                    </span>
                </div>
            </div>
            {label && (
                <p className="mt-2.5 text-sm font-semibold text-slate-700">{label}</p>
            )}
        </div>
    );
};

export default ScoreGauge;
