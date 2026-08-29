const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

// 1. Fix handleNewPost to close immediately
const oldHandle = /const handleNewPost = async \(\) => \{[\s\S]*?try \{[\s\S]*?await addDoc\(collection\(db, 'posts'\), newPost\);[\s\S]*?\} catch \(e\) \{[\s\S]*?console\.error\("Error adding doc", e\);[\s\S]*?\}[\s\S]*?setNewPostText\(''\); setNewPostTags\(\[\]\); setNewPostImages\(\[\]\); setNewPostCategory\('fit'\); setFoodTags\(\[\]\);[\s\S]*?setIsComposeOpen\(false\);[\s\S]*?if\(currentView !== 'feed'\) setCurrentView\('feed'\);[\s\S]*?if \(postCategory !== 'mixed'\) setActiveTab\(postCategory\);[\s\S]*?setTimeout\(\(\) => \{[\s\S]*?const ref = postCategory === 'fit' \? fitFeedScrollRef : funFeedScrollRef;[\s\S]*?if \(ref\.current\) ref\.current\.scrollTo\(\{ top: 0, behavior: 'smooth' \}\);[\s\S]*?\}, 100\);[\s\S]*?\};/;

const newHandle = `const handleNewPost = () => {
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
          type: postType,
          foodTags: postType === 'food' ? foodTags : [],
          commentsList: []
      };

      // Optimistic UI updates
      setNewPostText(''); setNewPostTags([]); setNewPostImages([]); setNewPostCategory('fit'); setFoodTags([]);
      setIsComposeOpen(false);
      
      if(currentView !== 'feed') setCurrentView('feed');
      if (postCategory !== 'mixed') setActiveTab(postCategory);
      
      setTimeout(() => {
          const ref = postCategory === 'fit' ? fitFeedScrollRef : funFeedScrollRef;
          if (ref.current) ref.current.scrollTo({ top: 0, behavior: 'smooth' });
          window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);

      // Background upload
      addDoc(collection(db, 'posts'), newPost).catch(e => {
          console.error("Error adding doc", e);
      });
  };`;

code = code.replace(oldHandle, newHandle);

// 2. Disable slider when mixed
code = code.replace(
    '<div ref={feedSliderRef} className="flex w-[200vw] will-change-transform items-start h-full">',
    '<div ref={feedSliderRef} className={`flex ${activeTab === \'mixed\' ? \'w-[100vw]\' : \'w-[200vw]\'} will-change-transform items-start h-full`}>'
);

code = code.replace(
    "{currentView === 'feed' && renderFeedColumn('fun', posts)}",
    "{activeTab !== 'mixed' && currentView === 'feed' && renderFeedColumn('fun', posts)}"
);

fs.writeFileSync('App.tsx', code);
