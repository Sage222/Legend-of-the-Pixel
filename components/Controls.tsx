import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Backpack, ScrollText } from 'lucide-react';

interface ControlsProps {
  onMove: (dx: number, dy: number) => void;
  onInteract: () => void;
  onMenu: () => void;
  onStats: () => void;
}

export const DPad: React.FC<ControlsProps> = ({ onMove, onInteract, onMenu, onStats }) => {
  return (
    <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto mt-4 gap-4 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
      <div className="grid grid-cols-3 gap-2">
        {/* Top Row */}
        <button 
          onClick={onStats}
          className="w-16 h-16 bg-blue-900/50 active:bg-blue-800 rounded-lg flex items-center justify-center shadow-[0_4px_0_0_rgba(30,58,138,1)] active:shadow-none active:translate-y-1 transition-all border-t border-blue-800"
        >
          <ScrollText className="text-blue-200 w-6 h-6" />
        </button>
        <button 
          onClick={() => onMove(0, -1)}
          className="w-16 h-16 bg-slate-700 active:bg-slate-600 rounded-lg flex items-center justify-center shadow-[0_4px_0_0_rgba(15,23,42,1)] active:shadow-none active:translate-y-1 transition-all border-t border-slate-600"
        >
          <ArrowUp className="text-white w-8 h-8" />
        </button>
        <div className="w-16 h-16"></div>

        {/* Middle Row */}
        <button 
          onClick={() => onMove(-1, 0)}
          className="w-16 h-16 bg-slate-700 active:bg-slate-600 rounded-lg flex items-center justify-center shadow-[0_4px_0_0_rgba(15,23,42,1)] active:shadow-none active:translate-y-1 transition-all border-t border-slate-600"
        >
          <ArrowLeft className="text-white w-8 h-8" />
        </button>
        <button 
          onClick={onInteract}
          className="w-16 h-16 bg-amber-700 active:bg-amber-600 rounded-lg flex items-center justify-center shadow-[0_4px_0_0_rgba(69,25,10,1)] active:shadow-none active:translate-y-1 transition-all border-t border-amber-600"
        >
          <div className="w-4 h-4 bg-white rounded-full"></div>
        </button>
        <button 
          onClick={() => onMove(1, 0)}
          className="w-16 h-16 bg-slate-700 active:bg-slate-600 rounded-lg flex items-center justify-center shadow-[0_4px_0_0_rgba(15,23,42,1)] active:shadow-none active:translate-y-1 transition-all border-t border-slate-600"
        >
          <ArrowRight className="text-white w-8 h-8" />
        </button>

        {/* Bottom Row */}
        <button 
          onClick={onMenu}
          className="w-16 h-16 bg-indigo-700 active:bg-indigo-600 rounded-lg flex items-center justify-center shadow-[0_4px_0_0_rgba(30,27,75,1)] active:shadow-none active:translate-y-1 transition-all border-t border-indigo-600"
        >
          <Backpack className="text-white w-6 h-6" />
        </button>
        <button 
          onClick={() => onMove(0, 1)}
          className="w-16 h-16 bg-slate-700 active:bg-slate-600 rounded-lg flex items-center justify-center shadow-[0_4px_0_0_rgba(15,23,42,1)] active:shadow-none active:translate-y-1 transition-all border-t border-slate-600"
        >
          <ArrowDown className="text-white w-8 h-8" />
        </button>
        <div className="w-16 h-16"></div>
      </div>
    </div>
  );
};