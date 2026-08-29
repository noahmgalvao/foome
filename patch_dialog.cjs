const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const oldDialogContent = `{type === 'confirm' && (
                     <p className="text-gray-500 text-center text-sm mb-6">Tem certeza? Esta ação não pode ser desfeita.</p>
                 )}`;

const newDialogContent = `{type === 'confirm' && (
                     <p className="text-gray-500 text-center text-sm mb-6">{defaultValue || 'Tem certeza? Esta ação não pode ser desfeita.'}</p>
                 )}`;

code = code.replace(oldDialogContent, newDialogContent);
fs.writeFileSync('App.tsx', code);
