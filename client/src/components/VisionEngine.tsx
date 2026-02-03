import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getLogs, analyzeImage } from "../lib/api";
import { useSound } from "../lib/useSound";
import { Shield, Eye, AlertTriangle, Camera, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const VisionEngine = () => {
  const [privacyMode, setPrivacyMode] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [mirrorMode, setMirrorMode] = useState(false); // New Mirror State
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const queryClient = useQueryClient();
  const { playWarning } = useSound();

  const { data: logs } = useQuery({ queryKey: ["logs"], queryFn: getLogs });

  const analyzeMutation = useMutation({
    mutationFn: analyzeImage,
    onSuccess: (data) => {
      setAnalysisResult(data);
      queryClient.invalidateQueries({ queryKey: ["logs"] }); 
      queryClient.invalidateQueries({ queryKey: ["alerts"] }); 
      
      if (data.severity === "Critical" || data.severity === "High") {
        playWarning();
      }
    },
  });

  // Start/Stop Webcam
  const toggleCamera = async () => {
    if (isLive) {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(track => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
      setIsLive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsLive(true);
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        alert("Camera access denied. Please enable permissions.");
      }
    }
  };

  // Capture & Analyze Loop (Every 5s if Live)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLive) {
      interval = setInterval(() => {
        if (videoRef.current && canvasRef.current) {
          const context = canvasRef.current.getContext("2d");
          if (context) {
            // Draw raw image to canvas for AI (ignoring mirror/blur effects)
            context.drawImage(videoRef.current, 0, 0, 640, 480);
            const base64Image = canvasRef.current.toDataURL("image/jpeg");
            analyzeMutation.mutate(base64Image);
          }
        }
      }, 5000); 
    }
    return () => clearInterval(interval);
  }, [isLive]);

  const isAnomaly = analysisResult?.severity === "Critical" || analysisResult?.severity === "High";

  return (
    <div className="flex h-full border border-white/10 bg-black/40 rounded overflow-hidden relative group">
      {/* Video Feed Area */}
      <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
        
        {/* Real Webcam or Placeholder */}
        {isLive ? (
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${privacyMode ? 'blur-2xl opacity-50' : 'opacity-100'} ${mirrorMode ? 'scale-x-[-1]' : ''}`} 
          />
        ) : (
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550945939-2d1163471018?q=80&w=2600&auto=format&fit=crop')] bg-cover bg-center opacity-60"></div>
        )}
        
        {/* Hidden Canvas for Capture */}
        <canvas ref={canvasRef} width="640" height="480" className="hidden" />

        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80 pointer-events-none" />
        
        {/* Scanning Line Animation */}
        <div className="absolute inset-0 pointer-events-none animate-scanline bg-gradient-to-b from-transparent via-primary/20 to-transparent h-[20%] w-full z-10" />

        {/* Anomaly Bounding Box */}
        <AnimatePresence>
          {isAnomaly && (
             <motion.div 
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.8, opacity: 0 }}
               className={`absolute w-64 h-48 border-2 border-red-500 rounded flex flex-col items-center justify-center z-20 shadow-[0_0_30px_rgba(239,68,68,0.4)] ${privacyMode ? 'backdrop-blur-none' : ''}`}
             >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-500 text-black text-[10px] font-bold px-2 py-0.5 rounded-sm tracking-widest shadow-[0_0_10px_#ef4444]">
                  {analysisResult?.type.toUpperCase() || "ANOMALY DETECTED"}
                </div>
                <AlertTriangle className="text-red-500/80 w-12 h-12 animate-pulse drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
             </motion.div>
          )}
        </AnimatePresence>

        {/* Controls Overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-30">
          <div className="flex gap-2">
            <button 
               onClick={() => setPrivacyMode(!privacyMode)}
               className="flex items-center gap-2 bg-black/60 backdrop-blur border border-white/20 px-3 py-1.5 rounded text-xs hover:bg-white/10 transition-colors"
            >
               {privacyMode ? <Shield className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4 text-white/60" />}
               <span className="font-mono text-white/90">{privacyMode ? "PRIVACY: ACTIVE" : "PRIVACY: OFF"}</span>
            </button>
            <button 
               onClick={() => setMirrorMode(!mirrorMode)}
               className="flex items-center gap-2 bg-black/60 backdrop-blur border border-white/20 px-3 py-1.5 rounded text-xs hover:bg-white/10 transition-colors"
            >
               <span className="font-mono text-white/90">MIRROR: {mirrorMode ? "ON" : "OFF"}</span>
            </button>
          </div>

          <button 
             onClick={toggleCamera}
             className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs transition-colors border ${isLive ? 'bg-red-500/20 border-red-500 text-red-400' : 'bg-emerald-500/20 border-emerald-500 text-emerald-400'}`}
          >
             {isLive ? <Activity className="w-4 h-4 animate-pulse" /> : <Camera className="w-4 h-4" />}
             <span className="font-mono font-bold">{isLive ? "LIVE FEED ACTIVE" : "ACTIVATE CAMERA"}</span>
          </button>
        </div>
      </div>

      {/* Causal Reasoning HUD */}
      <div className="w-80 border-l border-white/10 bg-black/60 backdrop-blur flex flex-col z-20">
         <div className="p-3 border-b border-white/10 flex justify-between items-center bg-white/5">
            <h3 className="font-mono text-xs text-primary tracking-wider font-bold">CAUSAL REASONING</h3>
            <div className={`w-1.5 h-1.5 rounded-full ${analyzeMutation.isPending ? 'bg-amber-400 animate-ping' : 'bg-primary'}`} />
         </div>
         <div className="flex-1 overflow-y-auto p-3 font-mono text-[11px] space-y-3 custom-scrollbar">
            {logs?.map((log) => (
               <div key={log.id} className="border-l-2 border-white/20 pl-2 py-1 text-white/70 animate-in slide-in-from-right-2 fade-in duration-300">
                  <span className="text-white/30 block mb-0.5 text-[9px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  {log.content}
               </div>
            ))}
            {!logs?.length && (
              <div className="space-y-2 opacity-50">
                 <div className="text-emerald-500">System Initialized...</div>
                 <div className="text-emerald-500">Connecting to City Cameras...</div>
                 <div className="text-emerald-500">Awaiting Telemetry...</div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};
