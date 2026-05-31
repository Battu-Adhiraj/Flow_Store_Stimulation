import React, { useRef, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ZONES } from '../data/inventory';
import PhysicalGate from './PhysicalGate';
import { Server, MapPin, Grid, RefreshCw, Trash2, AlertTriangle } from 'lucide-react';

const AdminDashboard = () => {
  const { logs, userPos, sessionId, currentZone, warpToZone, resetSession, simulateOrangeFlow } = useStore();
  const logContainerRef = useRef(null);

  // CRITICAL FIX: Sort zones visually for CSS Grid (Row 0/Top to Row 4/Bottom)
  // The data has Row 4 first, but CSS Grid renders Top->Bottom. 
  // We must reverse the data order to match the Y-coordinate system (0% is Top).
  const sortedZones = useMemo(() => {
    return [...ZONES].sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row; // Ascending: 0 (Top) -> 4 (Bottom)
        return a.col - b.col; // Left -> Right
    });
  }, []);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="w-full md:w-7/12 bg-slate-950 p-6 lg:p-10 flex flex-col gap-8 h-full overflow-hidden relative">
      
      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none"></div>

      {/* Header */}
      <div className="flex justify-between items-center relative z-10">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Store Control Center</h1>
          <div className="flex gap-2 items-center mt-2">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm text-slate-400 font-mono">SYSTEM: ONLINE</span>
            <span className="text-sm text-slate-600 px-2">|</span>
            <span className="text-sm text-slate-400 font-mono">ZONES: {ZONES.length} ACTIVE</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
             <button 
                onClick={simulateOrangeFlow}
                className="flex items-center gap-2 px-4 py-3 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 rounded-lg border border-orange-500/30 text-sm font-bold transition-all active:scale-95"
            >
                <AlertTriangle className="w-4 h-4" /> SIMULATE ORANGE CODE
            </button>
            <button 
                onClick={resetSession}
                className="flex items-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/30 text-sm font-bold transition-all active:scale-95"
            >
                <RefreshCw className="w-4 h-4" /> REBOOT
            </button>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0 relative z-10">
        
        {/* Map Panel */}
        <div className="glass-panel rounded-2xl p-6 relative flex flex-col group hover:border-white/20 transition-colors">
            <h3 className="text-xs font-mono text-purple-400 uppercase tracking-widest mb-4 flex justify-between">
                <span>Live Floor Plan</span>
                <span className="text-slate-500 flex items-center gap-1"><Grid className="w-4 h-4" /> CLICK TO WARP</span>
            </h3>
            
            <div className="flex-1 relative bg-slate-900/80 rounded-xl border border-white/10 overflow-hidden shadow-inner">
                {/* 20-Zone Grid Overlay */}
                {/* CSS Grid renders LTR, Top-Down. We sorted zones 0->4 to match. */}
                <div className="absolute inset-0 grid grid-cols-4 grid-rows-5 gap-1 p-1">
                  {sortedZones.map((zone) => (
                    <div 
                      key={zone.id}
                      onClick={() => warpToZone(zone)}
                      className={`
                        relative border border-white/5 flex flex-col items-center justify-center cursor-pointer transition-all duration-300
                        ${currentZone.id === zone.id ? 'bg-white/10 ring-1 ring-purple-500/50' : 'hover:bg-white/5'}
                      `}
                    >
                      <span className="text-[10px] text-white/50 font-mono text-center leading-tight px-1 font-bold">
                        {zone.name}
                      </span>
                      {/* Bin Indicator */}
                      {zone.id === 'smart_bags' && (
                          <Trash2 className="absolute bottom-1 right-1 w-3 h-3 text-orange-400 opacity-60" />
                      )}
                      {/* Highlight active zone */}
                      {currentZone.id === zone.id && (
                        <div className="absolute inset-0 bg-purple-500/10 animate-pulse"></div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Entry Indicator (Visually at Bottom/Row 4) */}
                <div className="absolute bottom-0 left-0 w-1/4 h-1.5 bg-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.5)] z-20"></div>

                {/* Live User Dot */}
                <div 
                    className="absolute w-8 h-8 transition-all duration-1000 ease-[cubic-bezier(0.25,1,0.5,1)] z-30 pointer-events-none"
                    style={{ top: `${userPos.y}%`, left: `${userPos.x}%`, transform: 'translate(-50%, -50%)' }}
                >
                    <div className="w-full h-full bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,1)] border-2 border-white relative">
                        <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-75"></div>
                    </div>
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs bg-slate-900/90 px-3 py-1.5 rounded border border-white/10 text-white font-mono shadow-xl backdrop-blur z-40">
                        U-{sessionId}
                    </div>
                </div>
            </div>
            
            <div className="mt-4 flex justify-between items-center text-xs font-mono text-slate-400">
              <div>LAT: {userPos.y.toFixed(2)} | LONG: {userPos.x.toFixed(2)}</div>
              <div>ZONE: {currentZone.name.toUpperCase()}</div>
            </div>
        </div>

        {/* Gate Panel */}
        <PhysicalGate />

      </div>

      {/* Terminal */}
      <div className="h-1/3 glass-panel rounded-2xl p-0 flex flex-col font-mono text-sm overflow-hidden relative z-10 border-t border-white/10">
        <div className="flex justify-between items-center px-6 py-3 border-b border-white/5 bg-black/20">
            <span className="text-purple-400 font-bold tracking-wide flex items-center gap-3"><Server className="w-4 h-4"/> FlowStore_OS Terminal</span>
            <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
            </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-2 scroll-smooth bg-black/40" ref={logContainerRef}>
            {logs.map((log, i) => (
                <div key={i} className="break-all font-medium opacity-90 hover:opacity-100 transition-opacity hover:bg-white/5 px-2 py-0.5 rounded flex">
                    <span className="text-slate-500 select-none mr-4">{log.time}</span>
                    <span className={`${log.color} font-bold mr-3`}>[{log.source}]:</span>
                    <span className="text-slate-200 typing-effect">{log.message}</span>
                </div>
            ))}
             <div className="h-6"></div>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;