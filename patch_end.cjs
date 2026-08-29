const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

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
  settingsModal + "    </div>\n  );\n};\nexport default App;"
);

fs.writeFileSync('App.tsx', code);
