const StatCard = ({ title, value, subtitle, icon: Icon, trend }) => {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {title}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
                    {subtitle && (
                        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
                    )}
                </div>
                {Icon && (
                    <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                        <Icon className="h-5 w-5" />
                    </div>
                )}
            </div>
            {trend && (
                <div className="mt-3 pt-3 border-t border-slate-100 text-xs font-medium text-emerald-600">
                    {trend}
                </div>
            )}
        </div>
    );
};

export default StatCard;
