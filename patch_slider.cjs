const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

code = code.replace(
  /translateX\(\$\{activeTab === 'fit' \? 0 : -screenWidth\}px\)/g,
  "translateX(${activeTab === 'fun' ? -screenWidth : 0}px)"
);

const oldColumns = /{currentView === 'feed' && renderFeedColumn\('fit', posts\)}[\s\S]*?{currentView === 'saved' && /;

const newColumns = `{currentView === 'feed' && (activeTab === 'mixed' ? renderFeedColumn('mixed', posts) : renderFeedColumn('fit', posts))}
                 {currentView === 'explore' && <div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><h2 className="text-lg font-bold font-brand mb-4 flex items-center gap-2"><TrendingUp size={18}/> Trending FIT</h2><div className="grid grid-cols-3 gap-1">{filterPosts('fit').slice(0, 9).map(p=><img key={p.id} onClick={()=>setOverlayFeed({title:\`Trending FIT\`, posts: filterPosts('fit'), initialPostId: p.id})} src={p.images?.[0]} className="w-full aspect-square object-cover bg-gray-100 rounded cursor-pointer active:opacity-80"/>)}</div><h2 className="text-lg font-bold font-brand mb-4 mt-8 flex items-center gap-2"><Star size={18}/> O que comer?</h2><div className="space-y-3 pb-24">{[{name: "Green House", rating: 4.9, dist: "0.5km", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400", cat: 'fit', type: "Salad Bar"}].filter(r=>r.cat==='fit').map((r,i)=><div key={i} className="flex gap-3 bg-white p-2 rounded-xl border shadow-sm"><img src={r.img} className="w-16 h-16 rounded-lg object-cover"/><div className="flex-1"><h3 className="font-bold text-sm">{r.name}</h3><p className="text-xs text-gray-500">{r.type}</p><div className="flex gap-2 text-xs font-bold mt-1"><span className="text-yellow-500">★ {r.rating}</span><span className="text-blue-500">{r.dist}</span></div></div></div>)}</div></div>}
                 {currentView === 'saved' && `;

code = code.replace(oldColumns, newColumns);

// Update renderFeedColumn('fun')
const oldFun = /<div className="w-screen px-0 md:px-4 h-full flex-shrink-0" style={{ height: '100%' }}>[\s\S]*?{currentView === 'feed' && renderFeedColumn\('fun', posts\)}/;
const newFun = `<div className="w-screen px-0 md:px-4 h-full flex-shrink-0" style={{ height: '100%' }}>
             {currentView === 'feed' && renderFeedColumn('fun', posts)}`;

code = code.replace(oldFun, newFun);

fs.writeFileSync('App.tsx', code);
