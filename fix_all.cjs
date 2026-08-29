const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

// 1. Firebase Auth Error bypass
const oldAuth = /signInAnonymously\(auth\);/g;
const newAuth = `
        signInAnonymously(auth).catch(err => {
          console.log("Auth failed, using local mock UID", err);
          let localUid = localStorage.getItem('foome_mock_uid');
          if (!localUid) {
            localUid = 'mock_' + Date.now();
            localStorage.setItem('foome_mock_uid', localUid);
          }
          setCurrentUser({ uid: localUid });
        });
`;
code = code.replace(oldAuth, newAuth);

// 2. Initial state with localStorage for last preferences
code = code.replace(
  "const [activeLocation, setActiveLocation] = useState('mundo');",
  "const [activeLocation, setActiveLocation] = useState(() => localStorage.getItem('foome_last_location') || 'mundo');"
);
code = code.replace(
  "const [activeTags, setActiveTags] = useState(['todos']);",
  "const [activeTags, setActiveTags] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('foome_last_tags')!) || ['todos']; } catch { return ['todos']; } });"
);
code = code.replace(
  "const [newPostCategory, setNewPostCategory] = useState<'fit' | 'fun'>('fit');",
  "const [newPostCategory, setNewPostCategory] = useState<'fit' | 'fun'>(() => (localStorage.getItem('foome_last_post_cat') as 'fit' | 'fun') || 'fit');"
);
code = code.replace(
  "const [postType, setPostType] = useState<'instant' | 'post' | 'food'>('post');",
  "const [postType, setPostType] = useState<'instant' | 'post' | 'food'>(() => (localStorage.getItem('foome_last_post_type') as any) || 'post');"
);

// Add useEffects to sync with localStorage
const syncEffects = `
  useEffect(() => { localStorage.setItem('foome_last_location', activeLocation); }, [activeLocation]);
  useEffect(() => { localStorage.setItem('foome_last_tags', JSON.stringify(activeTags)); }, [activeTags]);
  useEffect(() => { localStorage.setItem('foome_last_post_cat', newPostCategory); }, [newPostCategory]);
  useEffect(() => { localStorage.setItem('foome_last_post_type', postType); }, [postType]);
`;
code = code.replace(
  "const [isPlateMode, setIsPlateMode] = useState(false);",
  "const [isPlateMode, setIsPlateMode] = useState(false);\n" + syncEffects
);

// 3. FIT + FUN long press and skip prompt
code = code.replace(
  /const \[mixedModeEnabled, setMixedModeEnabled\] = useState\(\(\) => \{[\s\S]*?\}\);/,
  `const [mixedModeEnabled, setMixedModeEnabled] = useState(() => {
    try { return JSON.parse(localStorage.getItem('foome_mixed_enabled') || 'false'); } catch { return false; }
  });
  const [hasPromptedMixed, setHasPromptedMixed] = useState(() => {
    try { return JSON.parse(localStorage.getItem('foome_prompted_mixed') || 'false'); } catch { return false; }
  });`
);

// Update Header logic
const oldHeader = /\{mixedModeEnabled && activeTab === 'mixed' \? \([\s\S]*?\}\)/;
const newHeader = `{mixedModeEnabled && activeTab === 'mixed' ? (
                                    <div className="flex bg-gradient-to-r from-green-500 to-orange-500 p-1 rounded-2xl relative shadow-md">
                                        <button onClick={()=>setActiveTab('fit')} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50 p-2"><ChevronLeft size={20}/></button>
                                        <button 
                                            onTouchStart={(e) => { e.currentTarget.dataset.start = Date.now(); }}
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
                                )}`;
code = code.replace(oldHeader, newHeader);

// 4. Click 'instant' opens camera directly (and when opening compose modal)
const oldComposeBtn = /<div onClick=\{\(\)=>setIsComposeOpen\(true\)\} className="mx-4 md:mx-0 mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer active:scale-95 transition-transform">/g;
const newComposeBtn = `<div onClick={()=>{ if(postType === 'instant') { setIsCameraOpen(true); } else { setIsComposeOpen(true); } }} className="mx-4 md:mx-0 mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer active:scale-95 transition-transform">`;
code = code.replace(oldComposeBtn, newComposeBtn);

const oldInstantTypeBtn = /<button onClick=\{\(\)=>setPostType\('instant'\)\} className=\{\`px-3 py-1 text-xs font-bold rounded-md transition-all \$\{postType==='instant'\?'bg-white shadow text-black':'text-gray-400'\}\`\}>Instant<\/button>/;
const newInstantTypeBtn = `<button onClick={()=>{setPostType('instant'); setIsComposeOpen(false); setIsCameraOpen(true);}} className={\`px-3 py-1 text-xs font-bold rounded-md transition-all \${postType==='instant'?'bg-white shadow text-black':'text-gray-400'}\`}>Instant</button>`;
code = code.replace(oldInstantTypeBtn, newInstantTypeBtn);

// 5. Settings Menu & Notifications
const settingsModal = `
      {/* Settings Modal */}
      {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsSettingsOpen(false)}/>
              <div className="bg-white w-full max-w-sm rounded-t-2xl sm:rounded-2xl relative z-10 m-0 sm:m-4 overflow-hidden animate-slide-up shadow-2xl h-[80vh] flex flex-col">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="font-bold text-gray-900 text-lg">Configurações</h3>
                      <button onClick={() => setIsSettingsOpen(false)} className="text-gray-500"><X size={20}/></button>
                  </div>
                  <div className="p-4 space-y-4 overflow-y-auto flex-1 bg-gray-50">
                      
                      <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
                          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Visualização</h4>
                          <div className="flex items-center justify-between">
                              <div>
                                  <span className="font-semibold text-gray-800 text-sm block">Modo FIT + FUN</span>
                                  <span className="text-gray-500 text-xs">Junta os dois feeds em uma única aba</span>
                              </div>
                              <button 
                                  onClick={() => {
                                      setMixedModeEnabled(!mixedModeEnabled);
                                      if (mixedModeEnabled && activeTab === 'mixed') setActiveTab('fit');
                                  }} 
                                  className={\`w-12 h-6 rounded-full relative transition-colors \${mixedModeEnabled ? 'bg-green-500' : 'bg-gray-300'}\`}
                              >
                                  <div className={\`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform \${mixedModeEnabled ? 'translate-x-7' : 'translate-x-1'}\`}/>
                              </button>
                          </div>
                      </div>

                      <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
                          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Conta</h4>
                          <button className="w-full text-left py-2 font-medium text-sm text-gray-700 flex justify-between items-center">Editar Perfil <ChevronRight size={16}/></button>
                          <button className="w-full text-left py-2 font-medium text-sm text-gray-700 flex justify-between items-center">Privacidade e Segurança <ChevronRight size={16}/></button>
                          <button className="w-full text-left py-2 font-medium text-sm text-gray-700 flex justify-between items-center">Notificações <ChevronRight size={16}/></button>
                      </div>

                      <div className="bg-white p-4 rounded-xl shadow-sm space-y-3">
                          <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Sobre</h4>
                          <button className="w-full text-left py-2 font-medium text-sm text-gray-700 flex justify-between items-center">Termos de Serviço <ChevronRight size={16}/></button>
                          <button className="w-full text-left py-2 font-medium text-sm text-red-500 flex justify-between items-center">Sair da Conta <ChevronRight size={16}/></button>
                      </div>

                  </div>
              </div>
          </div>
      )}
`;

code = code.replace(
  "    </div>\n  );\n};\nexport default App;",
  settingsModal + "\n    </div>\n  );\n};\nexport default App;"
);

// Add postId to Notifications and make them clickable
const oldNotifs = /const INITIAL_NOTIFICATIONS: Notification\[\] = \[[\s\S]*?\];/;
const newNotifs = `const INITIAL_NOTIFICATIONS: Notification[] = [
    { id: 1, text: "Fit_Guy curtiu sua foto.", time: "2min", read: false, type: 'like', postId: 1 },
    { id: 2, text: "Ana_S começou a seguir você.", time: "1h", read: false, type: 'follow' },
    { id: 3, text: "Chef_Ana comentou: 'Uau!'", time: "3h", read: true, type: 'comment', postId: 3 },
];`;
code = code.replace(oldNotifs, newNotifs);
code = code.replace(
  "type: 'like' | 'comment' | 'follow';",
  "type: 'like' | 'comment' | 'follow';\n    postId?: number;"
);

const oldNotifMap = /<div key=\{n\.id\} className=\{\`flex items-start gap-3 p-3 rounded-xl \$\{n\.read \? 'bg-white' : 'bg-blue-50'\}\`\}>/g;
const newNotifMap = `<div key={n.id} onClick={() => { if(n.postId) { setActivePostComments(n.postId); setIsNotificationsOpen(false); } }} className={\`flex items-start gap-3 p-3 rounded-xl cursor-pointer \${n.read ? 'bg-white' : 'bg-blue-50'}\`}>`;
code = code.replace(oldNotifMap, newNotifMap);

fs.writeFileSync('App.tsx', code);
