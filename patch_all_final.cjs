const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

// 1. ADD showMixedInSeparated state
const stateAnchor = "const [mixedModeEnabled, setMixedModeEnabled]";
if (!code.includes("showMixedInSeparated")) {
    const newState = `const [showMixedInSeparated, setShowMixedInSeparated] = useState(() => { try { return JSON.parse(localStorage.getItem('foome_show_mixed') || 'false'); } catch { return false; } });\n  useEffect(() => { localStorage.setItem('foome_show_mixed', JSON.stringify(showMixedInSeparated)); }, [showMixedInSeparated]);\n`;
    code = code.replace(stateAnchor, newState + stateAnchor);
}

// 2. UPDATE filterPosts to respect showMixedInSeparated
const oldFilter = /const filterPosts = \(cat: 'fit' \| 'fun' \| 'mixed', sourcePosts = posts\) => sourcePosts.filter\(p => \{[\s\S]*?const matchesCat = cat === 'mixed' \? true : p\.category === cat;[\s\S]*?const hasTags = activeTags\.includes\('todos'\)/;
const newFilter = `const filterPosts = (cat: 'fit' | 'fun' | 'mixed', sourcePosts = posts) => sourcePosts.filter(p => { 
    const matchesCat = cat === 'mixed' ? true : (p.category === cat || (showMixedInSeparated && p.category === 'mixed'));
    const hasTags = activeTags.includes('todos')`;
code = code.replace(oldFilter, newFilter);

// 3. FIX header transitions
code = code.replace(
    /className="fixed top-0 left-0 right-0 z-40 bg-white\/95 backdrop-blur-md border-b border-gray-100 transition-transform duration-300"/,
    'className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 transition-transform duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"'
);

// 4. FIX footer transitions
code = code.replace(
    /className="fixed bottom-0 left-0 right-0 bg-white\/95 backdrop-blur-xl border-t border-gray-100 py-2 pb-safe flex justify-around items-center z-40 transition-transform duration-300"/,
    'className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 py-2 pb-safe flex justify-around items-center z-40 transition-transform duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"'
);

// 5. UPDATE header pointer logic
const startIndex = code.indexOf('<div className="px-4 mb-3">');
let endIndex = code.indexOf('<div className="flex items-center px-4 gap-3 relative">');

const fixedHeader = `
<div className="px-4 mb-3">
    {mixedModeEnabled && activeTab === 'mixed' ? (
        <div className="flex bg-gradient-to-r from-green-500 to-orange-500 p-1 rounded-2xl relative shadow-md">
            <button onClick={()=>setActiveTab('fit')} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50 p-2"><ChevronLeft size={20}/></button>
            <button 
                onPointerDown={(e) => {
                    e.currentTarget.dataset.longpressed = 'false';
                    const timeout = setTimeout(() => {
                        e.currentTarget.dataset.longpressed = 'true';
                        setMixedModeEnabled(false); setActiveTab('fit');
                    }, 500);
                    e.currentTarget.dataset.timeout = timeout.toString();
                }}
                onPointerUp={(e) => {
                    if (e.currentTarget.dataset.timeout) clearTimeout(parseInt(e.currentTarget.dataset.timeout));
                }}
                onPointerLeave={(e) => {
                    if (e.currentTarget.dataset.timeout) clearTimeout(parseInt(e.currentTarget.dataset.timeout));
                }}
                onContextMenu={(e) => e.preventDefault()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand bg-white/10 text-white shadow-sm"
            >
                <Salad size={16} /> FIT + FUN <Pizza size={16} />
            </button>
            <button onClick={()=>setActiveTab('fun')} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 p-2"><ChevronRight size={20}/></button>
        </div>
    ) : (
        <div className="flex bg-gray-100 p-1 rounded-2xl relative">
            <button 
                onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const side = (e.clientX - rect.left) > rect.width / 2 ? 'right' : 'left';
                    e.currentTarget.dataset.longpressed = 'false';
                    const timeout = setTimeout(() => {
                        e.currentTarget.dataset.longpressed = 'true';
                        if (side === 'right') {
                            setMixedModeEnabled(true); setActiveTab('mixed');
                        } else {
                            setDialogConfig({
                                isOpen: true, type: 'confirm', title: 'Posts FIT + FUN',
                                defaultValue: showMixedInSeparated ? 'Ocultar posts mistos (FIT + FUN) deste feed?' : 'Mostrar posts mistos (FIT + FUN) neste feed?',
                                onConfirm: () => { setShowMixedInSeparated(prev => !prev); },
                                onCancel: () => {}
                            });
                        }
                    }, 500);
                    e.currentTarget.dataset.timeout = timeout.toString();
                }}
                onPointerUp={(e) => {
                    if (e.currentTarget.dataset.timeout) clearTimeout(parseInt(e.currentTarget.dataset.timeout));
                    if (e.currentTarget.dataset.longpressed !== 'true') setActiveTab('fit');
                }}
                onPointerLeave={(e) => {
                    if (e.currentTarget.dataset.timeout) clearTimeout(parseInt(e.currentTarget.dataset.timeout));
                }}
                onContextMenu={(e) => e.preventDefault()}
                className={\`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all \${activeTab==='fit'?'bg-white shadow-sm text-green-600 scale-100':'text-gray-400 scale-95'}\`}
            >
                <Salad size={16}/> FIT
            </button>
            <button 
                onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const side = (e.clientX - rect.left) > rect.width / 2 ? 'right' : 'left';
                    e.currentTarget.dataset.longpressed = 'false';
                    const timeout = setTimeout(() => {
                        e.currentTarget.dataset.longpressed = 'true';
                        if (side === 'left') {
                            setMixedModeEnabled(true); setActiveTab('mixed');
                        } else {
                            setDialogConfig({
                                isOpen: true, type: 'confirm', title: 'Posts FIT + FUN',
                                defaultValue: showMixedInSeparated ? 'Ocultar posts mistos (FIT + FUN) deste feed?' : 'Mostrar posts mistos (FIT + FUN) neste feed?',
                                onConfirm: () => { setShowMixedInSeparated(prev => !prev); },
                                onCancel: () => {}
                            });
                        }
                    }, 500);
                    e.currentTarget.dataset.timeout = timeout.toString();
                }}
                onPointerUp={(e) => {
                    if (e.currentTarget.dataset.timeout) clearTimeout(parseInt(e.currentTarget.dataset.timeout));
                    if (e.currentTarget.dataset.longpressed !== 'true') setActiveTab('fun');
                }}
                onPointerLeave={(e) => {
                    if (e.currentTarget.dataset.timeout) clearTimeout(parseInt(e.currentTarget.dataset.timeout));
                }}
                onContextMenu={(e) => e.preventDefault()}
                className={\`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all \${activeTab==='fun'?'bg-white shadow-sm text-orange-500 scale-100':'text-gray-400 scale-95'}\`}
            >
                <Pizza size={16}/> FUN
            </button>
        </div>
    )}
</div>
                            `;

code = code.substring(0, startIndex) + fixedHeader + code.substring(endIndex);


// 6. Fix commentsList for new post!
const oldNewPost = /const newPost = \{[\s\S]*?id: Date\.now\(\),[\s\S]*?user: userProfile\.name,[\s\S]*?foodTags: postType === 'food' \? foodTags : \[\][\s\S]*?\};/;
const newNewPost = `const newPost = {
          id: Date.now(),
          user: userProfile.name,
          userId: currentUser?.uid || 'anon',
          avatar: userProfile.avatar,
          images: newPostImages,
          description: newPostText,
          likes: 0,
          category: postCategory,
          tags: newPostTags.length > 0 ? newPostTags : ['diy'], 
          location: activeLocation, 
          time: "Agora", 
          type: postType,
          foodTags: postType === 'food' ? foodTags : [],
          commentsList: []
      };`;
code = code.replace(oldNewPost, newNewPost);

fs.writeFileSync('App.tsx', code);
