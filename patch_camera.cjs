const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

// 1. Add state for Undo Toast
const stateAnchor = "const [isCameraOpen, setIsCameraOpen] = useState(false);";
const undoState = "const [undoToast, setUndoToast] = useState<{docId: string, timestamp: number} | null>(null);\nconst [hasPromptedInstant, setHasPromptedInstant] = useState(() => { try { return JSON.parse(localStorage.getItem('foome_prompted_instant') || 'false'); } catch { return false; } });\n";
code = code.replace(stateAnchor, stateAnchor + "\n  " + undoState);

// 2. Fix onPointerDown dataset error
// The error was because we used `e.currentTarget` inside setTimeout.
// We already fixed it slightly, but maybe there's another onPointerDown.
// Let's replace the whole header logic again just to be 100% safe.
const oldHeader = /onPointerDown=\{\(e\) => \{[\s\S]*?className=\{`flex-1/g;
// Actually, let's just replace `e.currentTarget.dataset` with a local variable for target.
code = code.replace(/onPointerDown=\{\(e\) => \{/g, 'onPointerDown={(e) => { const target = e.currentTarget; ');
code = code.replace(/e\.currentTarget\.dataset/g, 'target.dataset');
// Wait, `onPointerUp` and `onPointerLeave` also use `e.currentTarget`.
code = code.replace(/onPointerUp=\{\(e\) => \{/g, 'onPointerUp={(e) => { const target = e.currentTarget; ');
code = code.replace(/onPointerLeave=\{\(e\) => \{/g, 'onPointerLeave={(e) => { const target = e.currentTarget; ');

// 3. takePhoto logic
const oldTakePhoto = /const takePhoto = \(\) => \{[\s\S]*?setIsCameraOpen\(false\); \n  \};/;
const newTakePhoto = `const takePhoto = async () => { 
    if(!videoRef.current || !canvasRef.current) return; 
    const ctx = canvasRef.current.getContext('2d'); 
    if(!ctx) return;
    const w = videoRef.current.videoWidth;
    const h = videoRef.current.videoHeight;
    canvasRef.current.width = w; canvasRef.current.height = h; 
    if (isPlateMode) {
        const centerX = w / 2; const centerY = h / 2; const outerRadius = Math.min(w, h) * 0.4; const innerRadius = outerRadius * 0.6;
        ctx.filter = 'blur(15px)'; ctx.drawImage(videoRef.current, 0, 0, w, h); ctx.filter = 'none';
        const gradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, outerRadius);
        gradient.addColorStop(0, 'rgba(0,0,0,1)'); gradient.addColorStop(1, 'rgba(0,0,0,0)'); 
        ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(videoRef.current, 0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
    } else { ctx.drawImage(videoRef.current, 0, 0); }
    
    const canvas = canvasRef.current;
    if (canvas) {
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (postType === 'instant') {
            const newPost = {
                id: Date.now(),
                user: userProfile.name,
                userId: currentUser?.uid || 'anon',
                avatar: userProfile.avatar,
                images: [dataUrl],
                description: '',
                likes: 0,
                category: newPostCategory,
                tags: [], 
                location: activeLocation, 
                time: "Agora", 
                type: 'instant',
                foodTags: [],
                commentsList: []
            };
            try {
                const docRef = await addDoc(collection(db, 'posts'), newPost);
                setUndoToast({ docId: docRef.id, timestamp: Date.now() });
                
                // Hide undo toast after 5s
                setTimeout(() => {
                    setUndoToast(prev => prev && prev.docId === docRef.id ? null : prev);
                }, 5000);
            } catch (e) {
                console.error("Error posting instant:", e);
            }
            if(currentView !== 'feed') setCurrentView('feed');
            if (newPostCategory !== 'mixed') setActiveTab(newPostCategory);
            setTimeout(() => {
                const ref = newPostCategory === 'fit' ? fitFeedScrollRef : funFeedScrollRef;
                if (ref.current) ref.current.scrollTo({ top: 0, behavior: 'smooth' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 100);
        } else {
            setNewPostImages(p => [...p, dataUrl]); 
        }
    }
    setIsCameraOpen(false); 
  };`;
code = code.replace(oldTakePhoto, newTakePhoto);

// 4. Camera overlay changes
const oldCameraRender = /\{isCameraOpen && \(\<div className="fixed inset-0 z-\[60\] bg-black flex flex-col animate-fade-in"\>[\s\S]*?<\/div>\)\}/;
const newCameraRender = `{isCameraOpen && (<div className="fixed inset-0 z-[60] bg-black flex flex-col animate-fade-in"><div className="relative flex-1 overflow-hidden bg-black rounded-b-3xl"><video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"/><canvas ref={canvasRef} className="hidden"/>{isPlateMode && <div className="absolute inset-0 pointer-events-none z-10 backdrop-blur-[8px]" style={{maskImage:'radial-gradient(circle, transparent 35%, black 60%)', WebkitMaskImage:'radial-gradient(circle, transparent 35%, black 60%)'}}></div>}{isPlateMode && <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"><div className="w-[70vw] h-[70vw] border border-white/30 rounded-full shadow-[0_0_0_2000px_rgba(0,0,0,0.5)]"></div><div className="absolute top-8 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-white text-xs font-bold font-brand border border-white/10">Modo Prato</div></div>}
    
    <div className="absolute top-8 left-0 right-0 flex justify-center z-50">
        <div className="bg-black/50 backdrop-blur-md rounded-full px-4 py-2 flex gap-4">
             <button onClick={()=>{ setPostType('instant'); localStorage.setItem('foome_last_post_type', 'instant'); }} className={\`text-xs font-bold font-brand \${postType === 'instant' ? 'text-white' : 'text-gray-400'}\`}>Instant</button>
             <button onClick={()=>{ setPostType('post'); localStorage.setItem('foome_last_post_type', 'post'); setIsCameraOpen(false); setIsComposeOpen(true); }} className={\`text-xs font-bold font-brand \${postType === 'post' ? 'text-white' : 'text-gray-400'}\`}>Post</button>
        </div>
    </div>
</div>
<div className="h-44 flex flex-col justify-end pb-8 bg-black"><div className="flex justify-around items-center px-6"><button onClick={()=>setIsCameraOpen(false)} className="p-4 bg-gray-900 rounded-full text-white hover:bg-gray-800 transition-colors"><X size={24}/></button><button onClick={() => {
    if (postType === 'instant' && !hasPromptedInstant) {
        setDialogConfig({
            isOpen: true, type: 'confirm', title: 'Post Instantâneo',
            defaultValue: 'No modo Instant, ao tirar a foto ela será postada automaticamente. Tem certeza?',
            onConfirm: () => { setHasPromptedInstant(true); localStorage.setItem('foome_prompted_instant', 'true'); takePhoto(); },
            onCancel: () => {}
        });
    } else {
        takePhoto();
    }
}} className="w-20 h-20 bg-white rounded-full border-4 border-gray-400 p-1 active:scale-95 transition-transform"><div className="w-full h-full bg-white rounded-full border-2 border-gray-200"></div></button><button onClick={() => setIsPlateMode(!isPlateMode)} className={\`p-4 rounded-full transition-colors flex flex-col items-center gap-1 \${isPlateMode ? 'bg-yellow-400 text-black' : 'bg-gray-900 text-gray-400'}\`}><Aperture size={24}/></button></div></div></div>)}`;
code = code.replace(oldCameraRender, newCameraRender);

// Undo Toast Render
const undoToastJSX = `
      {undoToast && (
          <div className="fixed bottom-24 left-4 right-4 z-50 animate-slide-up flex justify-center">
              <div 
                className="bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-4 cursor-pointer"
                onPointerDown={(e) => { e.currentTarget.dataset.startX = e.clientX.toString(); }}
                onPointerUp={(e) => {
                    const startX = parseFloat(e.currentTarget.dataset.startX || '0');
                    if (e.clientX - startX > 50) {
                        setUndoToast(null); // Swipe right to dismiss
                    }
                }}
              >
                  <span className="text-sm font-medium">Post publicado.</span>
                  <button onClick={async () => {
                      if (undoToast.docId) {
                          try {
                              await deleteDoc(doc(db, 'posts', undoToast.docId));
                              setUndoToast(null);
                          } catch (e) { console.error("Error undoing:", e); }
                      }
                  }} className="text-red-400 font-bold text-sm bg-white/10 px-3 py-1 rounded-lg">Desfazer</button>
              </div>
          </div>
      )}
`;
code = code.replace("{/* FOOTER */}", undoToastJSX + "\n      {/* FOOTER */}");


// Reset states when closing Compose
code = code.replace(/<SwipeableModal isOpen=\{isComposeOpen\} onClose=\{\(\) => setIsComposeOpen\(false\)\}>/, 
`<SwipeableModal isOpen={isComposeOpen} onClose={() => { setIsComposeOpen(false); setNewPostImages([]); setNewPostText(''); setFoodTags([]); }}>`);


fs.writeFileSync('App.tsx', code);
