const StatCard = ({ label, value, icon: Icon, tone = "blue", className = "" }) => {
  const tones = {
    blue: "bg-[#6EC1FF]/25 text-[#0369A1]",
    teal: "bg-[#8BD35F]/25 text-[#2F6B1E]",
    amber: "bg-[#F5E01A]/35 text-[#6B5B00]",
    rose: "bg-[#FF7A5C]/20 text-[#B42318]"
  };
  return (
    <div className={`rounded-2xl border border-[#2A2A28]/10 bg-white p-3.5 sm:p-5 shadow-[0_6px_18px_rgba(42,42,40,0.05)] flex items-center justify-between gap-2 transition hover:shadow-[0_10px_24px_rgba(42,42,40,0.08)] min-w-0 ${className}`}>
      <div className="min-w-0">
        <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-[#5A5A55] leading-tight truncate">{label}</p>
        <p className="mt-1 sm:mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#2A2A28] tabular-nums">{value ?? 0}</p>
      </div>
      {Icon && (
        <div className={`shrink-0 rounded-xl p-2 sm:p-3 ${tones[tone] || tones.blue}`}>
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
      )}
    </div>
  );
};

export default StatCard;
