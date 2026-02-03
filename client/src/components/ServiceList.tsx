import React from "react";
import { 
  Shield, Flame, Ambulance, Lock, Eye, Siren, 
  Wifi, Zap, Radio, Truck, UserCheck 
} from "lucide-react";
import { dispatchService } from "../lib/api";
import { useMutation } from "@tanstack/react-query";
import clsx from "clsx";

const SERVICES = [
  { id: 1, name: "Police Dispatch", icon: Shield, color: "text-blue-400" },
  { id: 2, name: "Fire Department", icon: Flame, color: "text-red-500" },
  { id: 3, name: "Medical Emergency", icon: Ambulance, color: "text-emerald-500" },
  { id: 4, name: "Cyber Crime Unit", icon: Lock, color: "text-purple-500" },
  { id: 5, name: "Women Safety", icon: UserCheck, color: "text-pink-500" },
  { id: 6, name: "Traffic Control", icon: Siren, color: "text-amber-500" },
  { id: 7, name: "Surveillance Ops", icon: Eye, color: "text-cyan-400" },
  { id: 8, name: "Grid Security", icon: Zap, color: "text-yellow-300" },
  { id: 9, name: "Comms Relay", icon: Wifi, color: "text-indigo-400" },
  { id: 10, name: "Disaster Response", icon: Radio, color: "text-orange-500" },
  { id: 11, name: "Logistics Support", icon: Truck, color: "text-slate-400" },
];

export const ServiceList = () => {
  const mutation = useMutation({
    mutationFn: ({ type, loc }: { type: string; loc: string }) => dispatchService(type, loc),
    onSuccess: () => {
      // Could show toast here
      console.log("Dispatch successful");
    },
  });

  const handleDispatch = (serviceName: string) => {
    // For prototype, we default location or ask user. 
    // Here we'll simulate a targeted dispatch.
    mutation.mutate({ type: serviceName, loc: "Sector 7, Cyber Towers" });
  };

  return (
    <div className="w-80 border-r border-white/10 bg-background/50 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-white/10">
        <h2 className="text-primary font-mono text-sm tracking-wider">ACTIVE UNITS</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {SERVICES.map((service) => (
          <button
            key={service.id}
            onClick={() => handleDispatch(service.name)}
            disabled={mutation.isPending}
            className={clsx(
              "w-full flex items-center gap-4 p-3 rounded border border-white/5 hover:border-primary/50 hover:bg-white/5 transition-all group text-left",
              mutation.isPending && "opacity-50 cursor-not-allowed"
            )}
          >
            <div className={clsx("p-2 rounded bg-white/5 group-hover:bg-white/10", service.color)}>
              <service.icon size={20} />
            </div>
            <span className="font-mono text-sm text-white/80 group-hover:text-white">
              {service.name}
            </span>
            {mutation.isPending && mutation.variables?.type === service.name && (
               <div className="ml-auto w-2 h-2 bg-primary animate-ping rounded-full" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
