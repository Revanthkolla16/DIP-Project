import { useState } from 'react';
import { getOperationsByCategory, OPERATIONS } from '../constants';

function Sidebar() {
  const categories = getOperationsByCategory();
  const [openCategory, setOpenCategory] = useState(null);

  const onDragStart = (event, operationType) => {
    event.dataTransfer.setData('application/reactflow-type', operationType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const toggleCategory = (cat) => {
    setOpenCategory((prev) => (prev === cat ? null : cat));
  };

  return (
    <aside className="flex flex-col h-full w-72 z-20 transition-all duration-300 bg-[#0f111a]/95 border-r border-white/10 shadow-[4px_0_24px_rgba(0,0,0,0.5)] backdrop-blur-xl relative">
      {/* Brand / Logo Area */}
      <div className="px-6 py-6 border-b border-white/10 flex items-center gap-4 bg-gradient-to-br from-indigo-900/10 to-transparent">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <span className="text-white text-lg font-bold tracking-tighter">DI</span>
        </div>
        <div>
          <h1 className="text-white font-semibold text-lg tracking-wide">VisionFlow</h1>
          <p className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase mt-0.5">Studio Pipeline</p>
        </div>
      </div>

      {/* Explorer / Categories */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-3 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent hover:scrollbar-thumb-white/20">
        <p className="text-[10px] text-white/40 uppercase font-extrabold tracking-widest pl-2 mb-2">Node Library</p>
        
        {Object.entries(categories).map(([category, ops]) => (
          <div key={category} className="mb-2">
            <button
              onClick={() => toggleCategory(category)}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-lg transition-all duration-300 group ${openCategory === category ? 'bg-indigo-500/10 border border-indigo-500/20' : 'bg-transparent border border-transparent hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold tracking-wide transition-colors duration-300 ${openCategory === category ? 'text-indigo-300' : 'text-slate-400 group-hover:text-slate-200'}`}>
                  {category}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${openCategory === category ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/5 text-white/40 group-hover:bg-white/10'}`}>
                  {ops.length}
                </span>
              </div>
              <svg 
                className={`w-4 h-4 transition-transform duration-300 ${openCategory === category ? 'rotate-180 text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'}`}
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openCategory === category ? 'max-h-[800px] opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
              <div className="space-y-2 pl-3 border-l border-indigo-500/20 ml-4 pb-2 pt-1">
                {ops.map((op) => (
                  <div
                    key={op.type}
                    draggable
                    onDragStart={(e) => onDragStart(e, op.type)}
                    className="flex items-center gap-3 p-2.5 rounded-lg cursor-grab active:cursor-grabbing bg-white/[0.02] border border-white/5 hover:bg-[#1a1f35] hover:border-indigo-500/40 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(99,102,241,0.15)] transition-all duration-300 group relative overflow-hidden"
                  >
                    {/* Glowing effect on hover */}
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-500/0 rounded-full blur-xl translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-inner transition-transform group-hover:scale-110 duration-300"
                      style={{ 
                        background: `linear-gradient(135deg, ${op.color}33, ${op.color}11)`,
                        border: `1px solid ${op.color}44`
                      }}
                    >
                      <span className="drop-shadow-md">{op.icon}</span>
                    </div>

                    <div className="flex-1 min-w-0 z-10">
                      <p className="text-[13px] font-semibold text-slate-300 truncate group-hover:text-white transition-colors">
                        {op.type.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 truncate group-hover:text-slate-400">
                        {op.filters.join(', ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="px-6 py-4 border-t border-white/10 bg-black/40">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-2 font-medium">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
            </span>
            System Ready
          </span>
          <span className="font-semibold text-slate-400 bg-white/5 px-2 py-1 rounded-md">{Object.keys(OPERATIONS).length} Nodes</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
