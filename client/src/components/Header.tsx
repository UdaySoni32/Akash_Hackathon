import React from "react";
import { Activity } from "lucide-react";

export const Header = () => {
  return (
    <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-background/80 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-2 h-8 bg-primary rounded-sm shadow-[0_0_10px_#10b981]" />
        <h1 className="text-2xl tracking-widest text-white font-bold truncate">
          AKSH: <span className="text-white/60 font-normal">SOVEREIGN URBAN RESILIENCE NODE [HYDERABAD]</span>
        </h1>
      </div>
      <div className="flex items-center gap-2 text-primary">
        <span className="text-sm font-mono tracking-wider">SYSTEM LIVE</span>
        <Activity className="w-5 h-5 animate-pulse" />
      </div>
    </header>
  );
};
