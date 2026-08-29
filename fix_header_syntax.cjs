const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const startIndex = code.indexOf('<div className="px-4 mb-3">');
let endIndex = code.indexOf('<div className="flex items-center px-4 gap-3 relative">');

const fixedHeader = `
<div className="px-4 mb-3">
    {mixedModeEnabled && activeTab === 'mixed' ? (
        <div className="flex bg-gradient-to-r from-green-500 to-orange-500 p-1 rounded-2xl relative shadow-md">
            <button onClick={()=>setActiveTab('fit')} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50 p-2"><ChevronLeft size={20}/></button>
            <button 
                onTouchStart={(e) => { e.currentTarget.dataset.start = Date.now().toString(); }}
                onTouchEnd={(e) => { 
                    const start = e.currentTarget.dataset.start; 
                    if (start && Date.now() - parseFloat(start) > 500) { 
                        setMixedModeEnabled(false); setActiveTab('fit'); 
                    } 
                }}
                onContextMenu={(e) => { e.preventDefault(); setMixedModeEnabled(false); setActiveTab('fit'); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand bg-white/10 text-white shadow-sm"
            >
                <Salad size={16} /> FIT + FUN <Pizza size={16} />
            </button>
            <button onClick={()=>setActiveTab('fun')} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 p-2"><ChevronRight size={20}/></button>
        </div>
    ) : (
        <div className="flex bg-gray-100 p-1 rounded-2xl relative">
            <button 
                onClick={()=>setActiveTab('fit')}
                className={\`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all \${activeTab==='fit'?'bg-white shadow-sm text-green-600 scale-100':'text-gray-400 scale-95'}\`}
            >
                <Salad size={16}/> FIT
            </button>
            <div 
                className="w-10 absolute left-1/2 top-0 bottom-0 -translate-x-1/2 z-10 cursor-pointer"
                onClick={() => { 
                    if(mixedModeEnabled || hasPromptedMixed) { 
                        setMixedModeEnabled(true); setActiveTab('mixed'); setHasPromptedMixed(true); localStorage.setItem('foome_prompted_mixed', 'true');
                    } else {
                        setDialogConfig({
                            isOpen: true, type: 'confirm', title: 'Modo FIT + FUN', 
                            defaultValue: 'Deseja mesclar os feeds FIT e FUN para ver as duas categorias ao mesmo tempo?',
                            onConfirm: () => { setMixedModeEnabled(true); setActiveTab('mixed'); setHasPromptedMixed(true); localStorage.setItem('foome_prompted_mixed', 'true'); },
                            onCancel: () => {}
                        });
                    } 
                }}
            />
            <button 
                onClick={()=>setActiveTab('fun')}
                className={\`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all \${activeTab==='fun'?'bg-white shadow-sm text-orange-500 scale-100':'text-gray-400 scale-95'}\`}
            >
                <Pizza size={16}/> FUN
            </button>
        </div>
    )}
</div>
                            `;

code = code.substring(0, startIndex) + fixedHeader + code.substring(endIndex);
fs.writeFileSync('App.tsx', code);
