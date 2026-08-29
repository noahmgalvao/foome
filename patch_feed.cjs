const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const oldFilterPosts = /const filterPosts = \(cat: 'fit' \| 'fun', sourcePosts = posts\) => sourcePosts.filter\(p => \{ const matchesCat = p.category === cat; const hasTags = activeTags.includes\('todos'\) \|\| activeTags.every\(activeTag => \(p.tags \|\| \[\]\).includes\(activeTag\)\); let matchesLoc = true; if \(activeLocation === 'pais'\) matchesLoc = \['pais', 'cidade'\].includes\(p.location\); if \(activeLocation === 'cidade'\) matchesLoc = p.location === 'cidade'; return matchesCat && hasTags && matchesLoc; \}\);/;

const newFilterPosts = `const filterPosts = (cat: 'fit' | 'fun' | 'mixed', sourcePosts = posts) => sourcePosts.filter(p => { 
    const matchesCat = cat === 'mixed' ? true : p.category === cat; 
    const hasTags = activeTags.includes('todos') || activeTags.every(activeTag => (p.tags || []).includes(activeTag)); 
    let matchesLoc = true; 
    if (activeLocation === 'pais') matchesLoc = ['pais', 'cidade'].includes(p.location); 
    if (activeLocation === 'cidade') matchesLoc = p.location === 'cidade'; 
    return matchesCat && hasTags && matchesLoc; 
});`;

code = code.replace(oldFilterPosts, newFilterPosts);

const oldRenderCol = /const renderFeedColumn = \(category: 'fit' \| 'fun', postsSource: Post\[\]\) => \{/;
const newRenderCol = "const renderFeedColumn = (category: 'fit' | 'fun' | 'mixed', postsSource: Post[]) => {";
code = code.replace(oldRenderCol, newRenderCol);

fs.writeFileSync('App.tsx', code);
