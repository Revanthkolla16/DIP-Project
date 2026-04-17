import { useRef } from 'react';

function Toolbar({ onLoadImage, onRunPipeline, onExport, onImport, isProcessing, hasImage, sourcePreview }) {
  const imageInputRef = useRef(null);
  const importInputRef = useRef(null);

  return (
    <header className="flex items-center gap-4 px-6 py-3 bg-[#0f111a]/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-20 shadow-sm transition-all">
      
      {/* Source Image Area */}
      <div className="flex items-center gap-3 pr-5 border-r border-white/10 h-10 w-fit">
        <div className={`w-10 h-10 rounded-lg overflow-hidden border border-white/10 flex items-center justify-center bg-white/5 transition-all duration-300 ${hasImage ? 'shadow-lg shadow-indigo-500/20 ring-2 ring-indigo-500/50' : ''}`}>
          {sourcePreview ? (
            <img src={sourcePreview} alt="Source" className="w-full h-full object-cover" />
          ) : (
            <svg className="w-5 h-5 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )}
        </div>
        
        <div className="flex flex-col justify-center">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files[0]) onLoadImage(e.target.files[0]);
            }}
          />
          <button
            onClick={() => imageInputRef.current?.click()}
            className="text-sm font-bold text-slate-200 hover:text-indigo-400 transition-colors text-left w-max pr-2"
          >
            {hasImage ? 'Change Image' : 'Load New Image'}
          </button>
          <span className="text-[10px] text-slate-500 font-semibold tracking-wide uppercase mt-0.5">Input Source</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 ml-1">
        <button
          onClick={onRunPipeline}
          disabled={!hasImage || isProcessing}
          className="relative group overflow-hidden rounded-lg px-6 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] disabled:shadow-none"
        >
          {/* Button Background & Gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-600 transition-transform duration-300 group-hover:scale-105"></div>
          
          <div className="relative flex items-center gap-2 text-white font-bold text-sm tracking-wide">
            {isProcessing ? (
              <svg className="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              </svg>
            )}
            <span className="drop-shadow-md">
              {isProcessing ? 'Processing Graph...' : 'Run Pipeline'}
            </span>
          </div>
        </button>
      </div>

      <div className="flex-1" />

      {/* Utility Actions */}
      <div className="flex items-center gap-1.5 bg-white/[0.03] p-1.5 rounded-xl border border-white/5 shadow-inner">
        <input
          ref={importInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={(e) => {
            if (e.target.files[0]) onImport(e.target.files[0]);
          }}
        />
        
        <button
          onClick={() => importInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold text-slate-400 hover:text-white hover:bg-white/10 active:bg-white/5 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Import
        </button>
        
        <div className="w-px h-5 bg-white/10 mx-0.5"></div>
        
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold text-slate-400 hover:text-white hover:bg-white/10 active:bg-white/5 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export
        </button>
      </div>

    </header>
  );
}

export default Toolbar;
