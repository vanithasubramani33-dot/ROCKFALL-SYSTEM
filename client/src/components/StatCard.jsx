// components/StatCard.jsx
import React from "react";

const StatCard = ({ icon: Icon, label, value, accent = "ochre", sublabel }) => {
  const accentClasses = {
    ochre: "bg-ochre-500/10 text-ochre-500",
    low: "bg-risk-low/10 text-risk-low",
    high: "bg-risk-high/10 text-risk-high",
    critical: "bg-risk-critical/10 text-risk-critical",
    info: "bg-sky-500/10 text-sky-500",
  };

  return (
    <div className="panel p-4 lg:p-5 flex items-start gap-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${accentClasses[accent]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-basalt-500 dark:text-basalt-400">{label}</p>
        <p className="font-display text-2xl font-semibold text-basalt-900 dark:text-white mt-0.5">{value}</p>
        {sublabel && <p className="text-xs text-basalt-500 dark:text-basalt-400 mt-0.5">{sublabel}</p>}
      </div>
    </div>
  );
};

export default StatCard;
