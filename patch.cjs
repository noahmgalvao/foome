const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

// Imports
code = code.replace(
  "import {",
  "import { db, auth } from './firebase';\nimport { collection, onSnapshot, addDoc, updateDoc, doc, deleteDoc, query, orderBy, setDoc, getDocs, writeBatch } from 'firebase/firestore';\nimport { signInAnonymously, onAuthStateChanged } from 'firebase/auth';\nimport {"
);

// Post category
code = code.replace(
  "category: 'fit' | 'fun';",
  "category: 'fit' | 'fun' | 'mixed';"
);

fs.writeFileSync('App.tsx', code);
