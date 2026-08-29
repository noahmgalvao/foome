const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const oldPostItemTop = /const badgeColor = post\.category === 'fit' \? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100';/;
const newPostItemTop = `
  const badgeColor = post.category === 'mixed' ? 'bg-gradient-to-r from-green-50 to-orange-50 text-gray-800 border-gray-200' : post.category === 'fit' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100';
`;
code = code.replace(oldPostItemTop, newPostItemTop);

const oldAvatarBorder = /className=\{\`w-10 h-10 rounded-full p-\[2px\] border bg-white \$\{post\.category==='fit'\?'border-green-400':'border-orange-400'\}\`\}/;
const newAvatarBorder = `className={\`w-10 h-10 rounded-full p-[2px] border bg-white \${post.category==='mixed' ? 'border-gray-800' : post.category==='fit'?'border-green-400':'border-orange-400'}\`}`;
code = code.replace(oldAvatarBorder, newAvatarBorder);

const oldCategoryBadge = /<span className=\{\`px-1\.5 py-0\.5 rounded text-\[9px\] font-bold uppercase tracking-wide border flex items-center gap-0\.5 \$\{post\.category === 'fit' \? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'\}\`\}>\n                       \{post\.category === 'fit' \? <Leaf size=\{8\}\/> : <Flame size=\{8\}\/>\} \{post\.category\}\n                   <\/span>/;
const newCategoryBadge = `<span className={\`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border flex items-center gap-0.5 \${post.category === 'mixed' ? 'bg-gradient-to-r from-green-100 to-orange-100 text-gray-800 border-gray-300' : post.category === 'fit' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'}\`}>
                       {post.category === 'mixed' ? <><Leaf size={8}/> MIX <Flame size={8}/></> : post.category === 'fit' ? <Leaf size={8}/> : <Flame size={8}/>} {post.category === 'mixed' ? '' : post.category}
                   </span>`;
code = code.replace(oldCategoryBadge, newCategoryBadge);

const oldDesc = /<div className="mb-2 text-sm text-gray-800 leading-snug">\n            <span className="font-bold mr-2 font-brand">\{post\.user\}<\/span>\n            \{post\.description\}\n        <\/div>/;
const newDesc = `<div className="mb-2 text-sm text-gray-800 leading-snug">
            <span className="font-bold mr-2 font-brand">{post.user}</span>
            {post.type === 'food' && post.foodTags && post.foodTags.length > 0 && (
                <span className="text-gray-500 font-medium mr-2">comeu {post.foodTags.join(', ')}</span>
            )}
            {post.description}
        </div>`;
code = code.replace(oldDesc, newDesc);

fs.writeFileSync('App.tsx', code);
