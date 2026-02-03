import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useQuery } from "@tanstack/react-query";
import { getAlerts } from "../lib/api";

const createPulseIcon = (severity: string) => {
  const color = severity === "Critical" ? "bg-red-500" : "bg-amber-500";
  return L.divIcon({
    className: "custom-div-icon",
    html: `<div class="${color} w-3 h-3 rounded-full animate-ping absolute opacity-75"></div><div class="${color} w-3 h-3 rounded-full relative shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
};

// Component to handle map effects
const MapController = ({ alerts }: { alerts: any[] | undefined }) => {
  const map = useMap();
  
  useEffect(() => {
    if (alerts && alerts.length > 0) {
      const latest = alerts[0];
      // Fly to latest alert if it's new (simple check: top of list)
      if (latest.lat && latest.lng) {
        map.flyTo([parseFloat(latest.lat), parseFloat(latest.lng)], 14, {
           duration: 2
        });
      }
    }
  }, [alerts, map]);

  return null;
};

export const EmergencyMap = () => {
  const { data: alerts } = useQuery({ 
    queryKey: ["alerts"], 
    queryFn: getAlerts,
    refetchInterval: 2000 
  });

  return (
    <div className="h-full w-full relative border border-white/10 rounded overflow-hidden bg-background">
        <MapContainer 
          center={[17.3850, 78.4867]} 
          zoom={13} 
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <MapController alerts={alerts} />
          {alerts?.map((alert) => (
             <Marker 
                key={alert.id} 
                position={[parseFloat(alert.lat || "17.385"), parseFloat(alert.lng || "78.486")]}
                icon={createPulseIcon(alert.severity)}
             >
                <Popup>
                   <div className="p-1 min-w-[150px]">
                     <h3 className="font-bold text-slate-800 text-sm">{alert.type}</h3>
                     <p className="text-xs text-slate-600">{alert.location_name}</p>
                     <span className="text-xs text-red-600 font-bold font-mono uppercase">{alert.status}</span>
                   </div>
                </Popup>
             </Marker>
          ))}
        </MapContainer>
        <div className="absolute top-4 right-4 bg-black/80 backdrop-blur px-3 py-1 rounded border border-white/10 z-[400] font-mono text-xs text-primary shadow-lg">
           LIVE FEED :: HYDERABAD GRID
        </div>
    </div>
  );
};
