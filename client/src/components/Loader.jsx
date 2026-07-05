// components/Loader.jsx
import React from "react";
import { Mountain } from "lucide-react";

const Loader = ({ fullScreen = false, label = "Loading..." }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 text-basalt-500 dark:text-basalt-400">
      <Mountain className="h-8 w-8 animate-pulse text-ochre-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-basalt-50 dark:bg-basalt-950">{content}</div>
    );
  }
  return <div className="flex items-center justify-center py-12">{content}</div>;
};

export default Loader;
