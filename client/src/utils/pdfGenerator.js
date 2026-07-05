// utils/pdfGenerator.js
// -----------------------------------------------------------------------
// Builds a downloadable PDF safety report client-side using jsPDF +
// jspdf-autotable. Takes the report metadata returned by
// POST /api/reports/generate (summary stats + raw predictions/alerts)
// and renders it into a formatted document.
// -----------------------------------------------------------------------

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";

export function generateReportPDF({ report, predictions = [], alerts = [] }) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // ---- Header ----
  doc.setFillColor(13, 17, 21);
  doc.rect(0, 0, pageWidth, 28, "F");
  doc.setTextColor(232, 165, 50);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Rockfall Sentinel", 14, 14);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("AI-Based Rockfall Prediction and Alert System — Open-Pit Mine Safety Report", 14, 21);

  let y = 38;
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(report.title, 14, y);
  y += 7;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(90, 90, 90);
  doc.text(
    `Report type: ${report.type.toUpperCase()}   |   Period: ${format(new Date(report.dateRange.from), "dd MMM yyyy")} – ${format(
      new Date(report.dateRange.to),
      "dd MMM yyyy"
    )}   |   Generated: ${format(new Date(), "dd MMM yyyy, HH:mm")}`,
    14,
    y
  );
  y += 10;

  // ---- Summary stats table ----
  autoTable(doc, {
    startY: y,
    head: [["Metric", "Value"]],
    body: [
      ["Total Predictions Run", report.summary.totalPredictions],
      ["Total Alerts Generated", report.summary.totalAlerts],
      ["Critical Risk Alerts", report.summary.criticalAlerts],
      ["High Risk Alerts", report.summary.highAlerts],
      ["Average Risk Score", `${report.summary.averageRiskScore} / 100`],
      ["Sensors Monitored", report.summary.sensorsMonitored],
      ["Zones Covered", report.zones?.join(", ") || "—"],
    ],
    theme: "grid",
    headStyles: { fillColor: [232, 165, 50], textColor: [13, 17, 21] },
    styles: { fontSize: 9 },
    margin: { left: 14, right: 14 },
  });

  y = doc.lastAutoTable.finalY + 10;

  // ---- Alerts table ----
  if (alerts.length > 0) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Alert Log", 14, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [["Date", "Sensor", "Zone", "Risk Level", "Status"]],
      body: alerts
        .slice(0, 40)
        .map((a) => [format(new Date(a.createdAt), "dd MMM, HH:mm"), a.sensorId, a.zone, a.riskLevel, a.status]),
      theme: "striped",
      headStyles: { fillColor: [55, 63, 73], textColor: [255, 255, 255] },
      styles: { fontSize: 8 },
      margin: { left: 14, right: 14 },
    });

    y = doc.lastAutoTable.finalY + 10;
  }

  // ---- Predictions table ----
  if (predictions.length > 0) {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Prediction Log", 14, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [["Date", "Sensor", "Risk Level", "Score", "Confidence"]],
      body: predictions
        .slice(0, 60)
        .map((p) => [
          format(new Date(p.createdAt), "dd MMM, HH:mm"),
          p.sensorId,
          p.riskLevel,
          `${p.riskScore}/100`,
          `${p.confidence}%`,
        ]),
      theme: "striped",
      headStyles: { fillColor: [55, 63, 73], textColor: [255, 255, 255] },
      styles: { fontSize: 8 },
      margin: { left: 14, right: 14 },
    });
  }

  // ---- Footer with notes ----
  if (report.notes) {
    const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : y;
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(90, 90, 90);
    doc.text(`Notes: ${report.notes}`, 14, finalY, { maxWidth: pageWidth - 28 });
  }

  doc.save(`${report.title.replace(/\s+/g, "_")}.pdf`);
}
