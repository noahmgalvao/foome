const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf8');

const oldTakePhoto = /const takePhoto = \(\) => \{[\s\S]*?setIsCameraOpen\(false\);\n  \};/;
const newTakePhoto = `
  const takePhoto = async () => {
    if(!videoRef.current || !canvasRef.current) return; 
    const ctx = canvasRef.current.getContext('2d'); 
    if(!ctx) return;
    const w = videoRef.current.videoWidth;
    const h = videoRef.current.videoHeight;
    canvasRef.current.width = w; canvasRef.current.height = h; 
    if (isPlateMode) {
        const centerX = w / 2; const centerY = h / 2; const outerRadius = Math.min(w, h) * 0.4; const innerRadius = outerRadius * 0.6;
        ctx.filter = 'blur(15px)'; ctx.drawImage(videoRef.current, 0, 0, w, h); ctx.filter = 'none';
        const gradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, outerRadius);
        gradient.addColorStop(0, 'rgba(0,0,0,1)'); gradient.addColorStop(1, 'rgba(0,0,0,0)'); 
        ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(videoRef.current, 0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
    } else { ctx.drawImage(videoRef.current, 0, 0); }
    const canvas = canvasRef.current;
    if (canvas) {
        const imgData = canvas.toDataURL('image/jpeg', 0.8);
        if (postType === 'instant') {
            const newPostId = Date.now();
            let postCategory = newPostCategory;
            if (mixedModeEnabled && activeTab === 'mixed') postCategory = 'mixed';
            
            const newPost = {
                id: newPostId,
                user: userProfile.name,
                userId: currentUser?.uid || 'anon',
                avatar: userProfile.avatar,
                images: [imgData],
                description: '',
                likes: 0,
                category: postCategory,
                tags: ['instant'], 
                location: activeLocation, 
                time: "Agora", 
                isLiked: false, 
                showComments: false, 
                commentsList: [],
                type: 'instant',
                foodTags: []
            };

            try {
                const docRef = await addDoc(collection(db, 'posts'), newPost);
                setUndoInstantPost(newPostId);
                setTimeout(() => {
                    setUndoInstantPost(null);
                }, 5000); // Hide undo after 5 seconds
            } catch (e) { console.error(e); }
            
        } else {
            setNewPostImages(p => [...p, imgData]); 
        }
    }
    setIsCameraOpen(false); 
  };

  const handleUndoInstantPost = async () => {
      if (!undoInstantPost) return;
      const postToRemove = posts.find(p => p.id === undoInstantPost);
      if (postToRemove && postToRemove.docId) {
          try {
              await deleteDoc(doc(db, 'posts', postToRemove.docId));
          } catch(e) {}
      }
      setUndoInstantPost(null);
  };
`;
code = code.replace(oldTakePhoto, newTakePhoto);
fs.writeFileSync('App.tsx', code);
