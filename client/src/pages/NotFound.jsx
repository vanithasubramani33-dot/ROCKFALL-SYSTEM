// pages/NotFound.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Mountain } from "lucide-react";

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-basalt-950 text-center px-6">
    <Mountain className="h-12 w-12 text-ochre-500 mb-4" />
    <h1 className="font-display text-3xl font-semibold text-white mb-2">404 — Zone Not Mapped</h1>
    <p className="text-basalt-400 text-sm mb-6 max-w-sm">
      This page doesn't exist on the monitoring grid. Let's get you back to a known zone.
    </p>
    <Link to="/dashboard" className="btn-primary">
      Back to Dashboard
    </Link>
  </div>
);

export default NotFound;
