const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const oldHandleNewPost = /const handleNewPost = \(\) => \{[\s\S]*?100\);\n  \};/;
const newHandleNewPost = `
  const handleNewPost = async () => {
      if (postType !== 'food' && newPostImages.length === 0) return;
      if (postType === 'food' && foodTags.length === 0) return;

      let postCategory = newPostCategory;
      if (mixedModeEnabled && activeTab === 'mixed') {
          postCategory = 'mixed';
      }

      const newPost = {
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
          isLiked: false, 
          showComments: false, 
          commentsList: [],
          type: postType,
          foodTags: postType === 'food' ? foodTags : []
      };

      try {
          await addDoc(collection(db, 'posts'), newPost);
      } catch (e) {
          console.error("Error adding doc", e);
      }

      setNewPostText(''); setNewPostTags([]); setNewPostImages([]); setNewPostCategory('fit'); setFoodTags([]);
      setIsComposeOpen(false);
      if(currentView !== 'feed') setCurrentView('feed');
      if (postCategory !== 'mixed') setActiveTab(postCategory);
      setTimeout(() => {
          const ref = postCategory === 'fit' ? fitFeedScrollRef : funFeedScrollRef;
          if (ref.current) ref.current.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
  };
`;
code = code.replace(oldHandleNewPost, newHandleNewPost);

const oldComposeModal = /<SwipeableModal isOpen=\{isComposeOpen\} onClose=\{\(\) => setIsComposeOpen\(false\)\}>[\s\S]*?<\/SwipeableModal>/;

const newComposeModal = `
      <SwipeableModal isOpen={isComposeOpen} onClose={() => setIsComposeOpen(false)}>
          <div className="p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold font-brand">Novo Post</h2>
                  <div className="flex bg-gray-100 p-1 rounded-lg">
                      <button onClick={()=>setPostType('post')} className={\`px-3 py-1 text-xs font-bold rounded-md transition-all \${postType==='post'?'bg-white shadow text-black':'text-gray-400'}\`}>Post</button>
                      <button onClick={()=>setPostType('instant')} className={\`px-3 py-1 text-xs font-bold rounded-md transition-all \${postType==='instant'?'bg-white shadow text-black':'text-gray-400'}\`}>Instant</button>
                      <button onClick={()=>setPostType('food')} className={\`px-3 py-1 text-xs font-bold rounded-md transition-all \${postType==='food'?'bg-white shadow text-black':'text-gray-400'}\`}>Food</button>
                  </div>
              </div>

              {postType === 'instant' ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                          <Camera size={40} />
                      </div>
                      <h3 className="font-bold text-gray-800 mb-2">Câmera Direta</h3>
                      <p className="text-sm text-gray-500 mb-6">Tire uma foto e poste instantaneamente. Você terá alguns segundos para desfazer.</p>
                      <button onClick={() => {
                          setIsComposeOpen(false);
                          setIsCameraOpen(true);
                      }} className="w-full py-4 rounded-2xl font-bold font-brand text-white bg-black hover:bg-gray-800 shadow-xl">
                          Abrir Câmera
                      </button>
                  </div>
              ) : postType === 'food' ? (
                  <div className="flex-1 flex flex-col">
                      <div className="flex bg-gray-100 p-1 rounded-xl mb-4 flex-shrink-0">
                          <button onClick={()=>setNewPostCategory('fit')} className={\`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all \${newPostCategory==='fit'?'bg-white shadow text-green-600':'text-gray-400'}\`}>FIT</button>
                          <button onClick={()=>setNewPostCategory('fun')} className={\`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all \${newPostCategory==='fun'?'bg-white shadow text-orange-500':'text-gray-400'}\`}>FUN</button>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                          {foodTags.map((tag, i) => (
                              <div key={i} className="px-3 py-1.5 bg-gray-900 text-white text-sm font-medium rounded-full flex items-center gap-2">
                                  {tag}
                                  <button onClick={()=>setFoodTags(p=>p.filter((_,x)=>x!==i))}><X size={14}/></button>
                              </div>
                          ))}
                      </div>
                      
                      <div className="flex gap-2 mb-6">
                          <input type="text" placeholder="O que você comeu? (ex: Arroz, Feijão)" value={newFoodTag} onChange={e=>setNewFoodTag(e.target.value)} onKeyDown={e=>{if(e.key==='Enter' && newFoodTag.trim()){ setFoodTags([...foodTags, newFoodTag.trim()]); setNewFoodTag('');}}} className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-black outline-none" />
                          <button onClick={()=>{if(newFoodTag.trim()){ setFoodTags([...foodTags, newFoodTag.trim()]); setNewFoodTag('');}}} className="bg-black text-white px-4 rounded-xl font-bold">Add</button>
                      </div>

                      <div className="flex gap-3 overflow-x-auto pb-2 mb-4 no-scrollbar flex-shrink-0">
                          {newPostImages.map((src, i) => (<div key={i} className="relative w-28 h-36 flex-shrink-0"><img src={src} className="w-full h-full object-cover rounded-2xl border border-gray-100"/><button onClick={()=>setNewPostImages(p=>p.filter((_,x)=>x!==i))} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1.5 backdrop-blur-sm"><X size={12}/></button></div>))}
                          <button onClick={()=>{ if(fileInputRef.current) fileInputRef.current.click() }} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><ImageIcon size={24}/><span className="text-xs mt-1 font-bold font-brand">GALERIA</span></button>
                      </div>

                      <div className="flex gap-3 mt-auto">
                          <button onClick={()=>setIsComposeOpen(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold font-brand text-gray-500 hover:bg-gray-200">Cancelar</button>
                          <button onClick={handleNewPost} disabled={foodTags.length === 0} className={\`flex-[2] py-4 rounded-2xl font-bold font-brand text-white shadow-xl transition-all \${newPostCategory==='fit'?'bg-green-600 shadow-green-200':'bg-orange-500 shadow-orange-200'} disabled:opacity-50 disabled:shadow-none\`}>Publicar</button>
                      </div>
                  </div>
              ) : (
                  <>
                    <div className="flex bg-gray-100 p-1 rounded-xl mb-4 flex-shrink-0"><button onClick={()=>setNewPostCategory('fit')} className={\`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all \${newPostCategory==='fit'?'bg-white shadow text-green-600':'text-gray-400'}\`}>FIT</button><button onClick={()=>setNewPostCategory('fun')} className={\`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all \${newPostCategory==='fun'?'bg-white shadow text-orange-500':'text-gray-400'}\`}>FUN</button></div>
                    <div className="flex gap-3 overflow-x-auto pb-2 mb-4 no-scrollbar flex-shrink-0">{newPostImages.map((src, i) => (<div key={i} className="relative w-28 h-36 flex-shrink-0"><img src={src} className="w-full h-full object-cover rounded-2xl border border-gray-100"/><button onClick={()=>setNewPostImages(p=>p.filter((_,x)=>x!==i))} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1.5 backdrop-blur-sm"><X size={12}/></button></div>))}<button onClick={()=>setIsCameraOpen(true)} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><Camera size={24}/><span className="text-xs mt-1 font-bold font-brand">FOTO</span></button><button onClick={()=>{ if(fileInputRef.current) fileInputRef.current.click() }} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><ImageIcon size={24}/><span className="text-xs mt-1 font-bold font-brand">GALERIA</span></button></div>
                    <textarea className="w-full p-4 bg-gray-50 rounded-2xl mb-4 text-sm focus:ring-2 focus:ring-gray-200 focus:outline-none resize-none flex-shrink-0" placeholder="Escreva uma legenda deliciosa..." rows={3} value={newPostText} onChange={e=>setNewPostText(e.target.value)}/>
                    <div className="flex flex-wrap gap-2 mb-6 flex-shrink-0">
                        {getTopTags().map(t => (<button key={t.id} onClick={() => setNewPostTags(prev => prev.includes(t.id) ? prev.filter(x=>x!==t.id) : [...prev, t.id])} className={\`px-3 py-1.5 text-xs rounded-lg border font-bold font-brand transition-colors \${newPostTags.includes(t.id) ? 'bg-gray-900 text-white border-transparent' : 'bg-white text-gray-500 border-gray-200'}\`}>{t.label}</button>))}
                        <button onClick={()=>setShowCustomTagInput(!showCustomTagInput)} className="px-3 py-1.5 rounded-lg border bg-gray-50 text-xs font-bold font-brand flex items-center gap-1"><Plus size={12}/> Tag</button>
                        {showCustomTagInput && <div className="flex items-center gap-2 w-full animate-fade-in"><input type="text" autoFocus className="bg-gray-100 rounded px-2 py-1 text-xs border-none outline-none flex-1" placeholder="Nova tag..." value={customTagInput} onChange={e=>setCustomTagInput(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' && customTagInput) { setNewPostTags([...newPostTags, customTagInput]); setCustomTagInput(''); setShowCustomTagInput(false); } }}/><button onClick={() => { if(customTagInput) { setNewPostTags([...newPostTags, customTagInput]); setCustomTagInput(''); setShowCustomTagInput(false); }}} className="text-xs font-bold text-green-600">Add</button></div>}
                    </div>
                    <input type="file" multiple ref={fileInputRef} className="hidden" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files) Array.from(e.target.files).forEach((f: File) => { const r = new FileReader(); r.onloadend = () => setNewPostImages(p => [...p, r.result as string]); r.readAsDataURL(f); }) }}/>
                    <div className="flex gap-3 mt-auto"><button onClick={()=>setIsComposeOpen(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold font-brand text-gray-500 hover:bg-gray-200">Cancelar</button><button onClick={handleNewPost} disabled={!newPostImages.length} className={\`flex-[2] py-4 rounded-2xl font-bold font-brand text-white shadow-xl transition-all \${newPostCategory==='fit'?'bg-green-600 shadow-green-200':'bg-orange-500 shadow-orange-200'} disabled:opacity-50 disabled:shadow-none\`}>Publicar</button></div>
                  </>
              )}
          </div>
      </SwipeableModal>
`;

code = code.replace(oldComposeModal, newComposeModal);

fs.writeFileSync('App.tsx', code);
