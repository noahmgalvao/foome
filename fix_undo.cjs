const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const oldUndo = /const handleUndoInstantPost = async \(\) => \{[\s\S]*?setUndoInstantPost\(null\);\n  \};/;
const newUndo = `
  const handleUndoInstantPost = async () => {
      if (!undoInstantPost) return;
      try {
          await deleteDoc(doc(db, 'posts', undoInstantPost));
      } catch(e) {}
      setUndoInstantPost(null);
  };
`;
code = code.replace(oldUndo, newUndo);

code = code.replace(/setUndoInstantPost\(newPostId\);/g, "setUndoInstantPost(docRef.id);");

fs.writeFileSync('App.tsx', code);
