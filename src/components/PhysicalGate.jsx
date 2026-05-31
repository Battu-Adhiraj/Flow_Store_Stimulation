import React from 'react';
import { useStore } from '../context/StoreContext';
import { Lock, Unlock, Zap } from 'lucide-react';

const PhysicalGate = () => {
  const { gateState } = useStore();
  const { locked, open, shake, code } = gateState; // code: 'GREEN' | 'RED' | 'ORANGE' | 'IDLE'

  // Determine light color based on code/lock state
  const getLightColor = () => {
      if (code === 'ORANGE') return 'bg-orange-500 text-orange-500';
      if (code === 'RED') return 'bg-red-500 text-red-500';
      if (code === 'GREEN' || open) return 'bg-green-500 text-green-500';
      return locked ? 'bg-red-500 text-red-500' : 'bg-green-500 text-green-500';
  };

  const lightColorClass = getLightColor();

  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between hover:border-white/20 transition-colors h-full">
      <h3 className="text-[10px] font-mono text-purple-400 uppercase tracking-widest mb-6 flex justify-between">
        <span>Gate Hardware Twin</span>
        <span className="text-slate-500">LATENCY: 4ms</span>
      </h3>
      
      <div className="flex-1 flex items-center justify-center perspective-[1000px] bg-slate-900/30 rounded-xl border border-white/5 relative overflow-hidden">
         {/* Floor */}
        <div className="absolute bottom-4 left-0 right-0 h-px bg-white/10" />

        <div className="relative w-64 h-40 flex items-end justify-between px-6 pb-4">
          {/* Left Post */}
          <div className="w-10 h-32 bg-gradient-to-b from-slate-700 to-slate-800 rounded-t-lg relative border-t border-l border-r border-white/10 shadow-2xl z-10 flex justify-center pt-4">
             <div className={`w-4 h-4 rounded-full shadow-[0_0_15px_currentColor] transition-colors duration-300 ${lightColorClass}`} />
          </div>
          
          {/* Flapper Gate (Animated) */}
          <div className="absolute left-16 bottom-4 w-32 h-24 gate-perspective z-0">
            <div className={`w-full h-full bg-white/5 border border-white/10 rounded-r-2xl gate-door flex items-center justify-center backdrop-blur-sm ${open ? 'gate-open' : ''} ${shake ? 'gate-shake' : ''}`}>
              <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center">
                {locked ? <Lock className="w-4 h-4 text-white/30" /> : <Unlock className="w-4 h-4 text-green-400" />}
              </div>
              {/* Stripes */}
              <div className="absolute bottom-2 left-2 right-2 h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
            </div>
          </div>

          {/* Right Post */}
          <div className="w-10 h-32 bg-gradient-to-b from-slate-700 to-slate-800 rounded-t-lg relative border-t border-l border-r border-white/10 shadow-2xl z-10 flex justify-center pt-4">
               <div className={`w-4 h-4 rounded-full shadow-[0_0_15px_currentColor] transition-colors duration-300 ${lightColorClass}`} />
          </div>
        </div>
      </div>

      {/* Telemetry */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-white/5 rounded p-2 border border-white/5">
          <div className="text-[9px] text-slate-500 font-mono uppercase">Servo State</div>
          <div className={`text-sm font-mono font-bold ${open ? 'text-green-400' : 'text-red-400'}`}>
            {open ? 'OPEN' : 'LOCKED'}
          </div>
        </div>
        <div className="bg-white/5 rounded p-2 border border-white/5 flex items-center justify-between">
           <div>
            <div className="text-[9px] text-slate-500 font-mono uppercase">RFID Power</div>
            <div className="text-sm font-mono font-bold text-blue-400">30.0 dBm</div>
           </div>
           <Zap className="w-4 h-4 text-amber-400 opacity-50" />
        </div>
      </div>
    </div>
  );
};

export default PhysicalGate;