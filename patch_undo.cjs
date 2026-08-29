const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const undoButton = `
      {undoInstantPost && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 animate-slide-up flex items-center bg-gray-900 text-white px-4 py-3 rounded-full shadow-2xl">
              <span className="text-sm font-medium mr-4 whitespace-nowrap">Foto postada!</span>
              <button onClick={handleUndoInstantPost} className="text-sm font-bold text-red-400 hover:text-red-300 uppercase">Desfazer</button>
              <div 
                  className="w-8 flex items-center justify-center ml-2 border-l border-gray-700 cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-400"
                  onTouchStart={(e) => { e.currentTarget.dataset.startX = e.touches[0].clientX; }}
                  onTouchMove={(e) => { 
                      const startX = parseFloat(e.currentTarget.dataset.startX); 
                      const diffX = e.touches[0].clientX - startX; 
                      if (diffX > 0) e.currentTarget.parentElement.style.transform = \`translate(calc(-50% + \${diffX}px), 0)\`; 
                  }}
                  onTouchEnd={(e) => { 
                      const startX = parseFloat(e.currentTarget.dataset.startX); 
                      const diffX = e.changedTouches[0].clientX - startX; 
                      if (diffX > 50) { 
                          e.currentTarget.parentElement.style.opacity = '0'; 
                          setTimeout(() => setUndoInstantPost(null), 300); 
                      } else { 
                          e.currentTarget.parentElement.style.transform = 'translate(-50%, 0)'; 
                      } 
                  }}
              >
                  <ChevronRight size={18}/>
              </div>
          </div>
      )}
`;

code = code.replace(
  "      {/* Settings Modal */}",
  undoButton + "\n      {/* Settings Modal */}"
);

fs.writeFileSync('App.tsx', code);
