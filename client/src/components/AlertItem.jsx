// components/AlertItem.jsx
import React from "react";
import { AlertTriangle, CheckCircle2, ShieldCheck, Clock } from "lucide-react";
import { format } from "date-fns";

const statusStyles = {
  active: "bg-risk-critical/10 text-risk-critical border-risk-critical/30",
  acknowledged: "bg-ochre-500/10 text-ochre-600 border-ochre-500/30",
  resolved: "bg-risk-low/10 text-risk-low border-risk-low/30",
};

const AlertItem = ({ alert, onAcknowledge, onResolve, isAdmin }) => {
  const riskColor = alert.riskLevel === "Critical" ? "text-risk-critical" : "text-risk-high";

  return (
    <div className="panel p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-current/10 ${riskColor}`}>
        <AlertTriangle className="h-5 w-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-sm font-display font-semibold ${riskColor}`}>{alert.riskLevel} Risk</span>
          <span className="text-xs font-mono text-basalt-400">{alert.sensorId}</span>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full border capitalize ${statusStyles[alert.status]}`}
          >
            {alert.status}
          </span>
        </div>
        <p className="text-sm text-basalt-700 dark:text-basalt-300 mt-1">{alert.message}</p>
        <p className="flex items-center gap-1 text-xs text-basalt-400 mt-1.5">
          <Clock className="h-3.5 w-3.5" /> {format(new Date(alert.createdAt), "dd MMM yyyy, HH:mm")} · {alert.zone}
        </p>
      </div>

      <div className="flex gap-2 shrink-0">
        {alert.status === "active" && (
          <button onClick={() => onAcknowledge(alert._id)} className="btn-secondary !px-3 !py-2 text-xs">
            <CheckCircle2 className="h-4 w-4" /> Acknowledge
          </button>
        )}
        {isAdmin && alert.status !== "resolved" && (
          <button onClick={() => onResolve(alert._id)} className="btn-primary !px-3 !py-2 text-xs">
            <ShieldCheck className="h-4 w-4" /> Resolve
          </button>
        )}
      </div>
    </div>
  );
};

export default AlertItem;
