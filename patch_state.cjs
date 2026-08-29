const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

// Replace App state and add auth + firestore sync
const newState = `
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const [savedPosts, setSavedPosts] = useState<{postId: number, collection: string, savedAt: number}[]>(() => { 
      try { return JSON.parse(localStorage.getItem('foome_saved_v8')!) || []; } catch { return []; }
  });
  const [collections, setCollections] = useState<Collection[]>(() => {
      try { return JSON.parse(localStorage.getItem('foome_collections_v9')!) || [{id: 'geral', name: 'Geral', isSystem: true}, {id: 'receitas', name: 'Receitas'}, {id: 'ir', name: 'Para ir'}]; } catch { return [{id: 'geral', name: 'Geral', isSystem: true}, {id: 'receitas', name: 'Receitas'}, {id: 'ir', name: 'Para ir'}]; }
  });
  const [customTags, setCustomTags] = useState<string[]>(() => {
      try { return JSON.parse(localStorage.getItem('foome_tags_v1')!) || []; } catch { return []; }
  });
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('foome_searches_v1')!) || []; } catch { return []; }
  });
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try { return JSON.parse(localStorage.getItem('foome_profile_v1')!) || INITIAL_PROFILE; } catch { return INITIAL_PROFILE; }
  });
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  // Added Settings and Mixed Mode states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mixedModeEnabled, setMixedModeEnabled] = useState(() => {
    try { return JSON.parse(localStorage.getItem('foome_mixed_enabled') || 'false'); } catch { return false; }
  });
  const [postType, setPostType] = useState<'instant' | 'post' | 'food'>('post');
  const [foodTags, setFoodTags] = useState<string[]>([]);
  const [newFoodTag, setNewFoodTag] = useState('');
  const [undoInstantPost, setUndoInstantPost] = useState<number | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        // Ensure initial profile is created
        await setDoc(doc(db, 'users', user.uid), userProfile, { merge: true });
      } else {
        signInAnonymously(auth);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'posts'), orderBy('id', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const p = snapshot.docs.map(doc => ({ id: doc.data().id, ...doc.data(), docId: doc.id })) as any;
      setPosts(p);
      setLoadingPosts(false);
    });
    return () => unsub();
  }, [currentUser]);

  // Seed initial posts if empty
  useEffect(() => {
    const seed = async () => {
      if (currentUser && posts.length === 0 && !loadingPosts) {
        const snap = await getDocs(collection(db, 'posts'));
        if (snap.empty) {
          const batch = writeBatch(db);
          INITIAL_POSTS.forEach(p => {
            const d = doc(collection(db, 'posts'));
            batch.set(d, { ...p, userId: currentUser.uid });
          });
          await batch.commit();
        }
      }
    };
    seed();
  }, [currentUser, posts, loadingPosts]);
`;

code = code.replace(
  /const \[posts, setPosts.*?INITIAL_NOTIFICATIONS\);/s,
  newState
);

fs.writeFileSync('App.tsx', code);
