// components/RiskCoreSample.jsx
// -----------------------------------------------------------------------
// SIGNATURE VISUAL ELEMENT of the dashboard.
//
// Rather than a generic colored badge/pill, risk is displayed as a
// vertical "core sample" strip — a nod to the geological core samples
// mining engineers actually examine to assess rock strata. The strip is
// divided into four bands (Low/Medium/High/Critical) and a marker shows
// exactly where the current composite risk score falls, with the
// confidence rendered as the marker's opacity/sharpness.
// -----------------------------------------------------------------------

import React from "react";

const BAND_COLORS = {
  Low: "bg-risk-low",
  Medium: "bg-risk-medium",
  High: "bg-risk-high",
  Critical: "bg-risk-critical",
};

const RiskCoreSample = ({ riskScore = 0, riskLevel = "Low", confidence = 0, height = 96 }) => {
  // Marker position: 0 (top, score=100/critical) to 100% (bottom, score=0/safe)
  const markerTop = `${100 - Math.min(100, Math.max(0, riskScore))}%`;

  return (
    <div className="flex items-center gap-3">
      <div
        className="relative w-3.5 rounded-full overflow-hidden border border-basalt-300 dark:border-basalt-700"
        style={{ height }}
        role="img"
        aria-label={`Risk core sample showing ${riskLevel} risk at ${riskScore} out of 100`}
      >
        {/* Strata bands, Critical at top (danger), Low at bottom (safe) — mirrors how risk "rises" up a core */}
        <div className="absolute inset-0 flex flex-col">
          <div className="flex-1 bg-risk-critical/80" />
          <div className="flex-1 bg-risk-high/80" />
          <div className="flex-1 bg-risk-medium/80" />
          <div className="flex-1 bg-risk-low/80" />
        </div>
        {/* Marker line showing exact current reading */}
        <div
          className="absolute left-0 right-0 h-[3px] bg-white shadow-[0_0_0_1px_rgba(13,17,21,0.6)]"
          style={{ top: markerTop, opacity: 0.5 + confidence / 200 }}
        />
      </div>
      <div className="flex flex-col">
        <span className={`text-sm font-display font-semibold ${BAND_COLORS[riskLevel] ? "" : ""}`}>
          <span
            className="inline-block h-2 w-2 rounded-full mr-1.5 align-middle"
            style={{
              backgroundColor:
                riskLevel === "Critical"
                  ? "#dc2626"
                  : riskLevel === "High"
                  ? "#dd6b20"
                  : riskLevel === "Medium"
                  ? "#e8a532"
                  : "#3fa66e",
            }}
          />
          <span className="align-middle text-basalt-800 dark:text-basalt-100">{riskLevel} Risk</span>
        </span>
        <span className="text-xs font-mono text-basalt-500 dark:text-basalt-400 mt-1">
          Score {riskScore}/100 · {confidence}% confidence
        </span>
      </div>
    </div>
  );
};

export default RiskCoreSample;
