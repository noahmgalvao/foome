     1	import React, { useState, useEffect, useRef, useMemo, forwardRef } from 'react';
     2	import { 
     3	  Heart, MessageCircle, Share2, Plus, Salad, Pizza, Search, Leaf, Flame, X, 
     4	  ChefHat, Utensils, PartyPopper, Cookie, Sandwich, Globe, MapPin, Camera, 
     5	  Image as ImageIcon, Aperture, Send, MoreHorizontal, Map as MapIcon, 
     6	  User, Star, TrendingUp, Bookmark, Folder, Bell, ChevronLeft, ChevronRight,
     7	  ArrowLeft, Clock, Trash2, Edit2, Check, Share, AlertCircle, EyeOff, Loader2,
     8	  Copy, Settings, Grid, Upload
     9	} from 'lucide-react';
    10	
    11	// --- TYPES ---
    12	
    13	interface Comment {
    14	  id: number;
    15	  user: string;
    16	  text: string;
    17	  likes: number;
    18	  isLiked: boolean;
    19	  replies: Comment[];
    20	}
    21	
    22	interface Post {
    23	  id: number;
    24	  user: string;
    25	  avatar: string;
    26	  images: string[];
    27	  description: string;
    28	  likes: number;
    29	  category: 'fit' | 'fun';
    30	  tags: string[];
    31	  location: string;
    32	  time: string;
    33	  isLiked: boolean;
    34	  showComments: boolean;
    35	  commentsList: Comment[];
    36	}
    37	
    38	interface TagConfig {
    39	  id: string;
    40	  label: string;
    41	  icon?: React.ReactNode;
    42	}
    43	
    44	interface Collection {
    45	  id: string;
    46	  name: string;
    47	  isSystem?: boolean;
    48	}
    49	
    50	interface Notification {
    51	    id: number;
    52	    text: string;
    53	    time: string;
    54	    read: boolean;
    55	    type: 'like' | 'comment' | 'follow';
    56	}
    57	
    58	interface UserProfile {
    59	    name: string;
    60	    handle: string;
    61	    bio: string;
    62	    avatar: string;
    63	    cover: string;
    64	}
    65	
    66	// --- DADOS E CONFIGURAÇÕES ---
    67	const DEFAULT_TAGS: TagConfig[] = [
    68	  { id: 'todos', label: 'Todos', icon: null },
    69	  { id: 'diy', label: 'DIY (Caseiro)', icon: <ChefHat className="w-3 h-3" /> },
    70	  { id: 'restaurante', label: 'Restaurante', icon: <Utensils className="w-3 h-3" /> },
    71	  { id: 'banquete', label: 'Banquete', icon: <PartyPopper className="w-3 h-3" /> },
    72	  { id: 'doce', label: 'Doce', icon: <Cookie className="w-3 h-3" /> },
    73	  { id: 'salgado', label: 'Salgado', icon: <Sandwich className="w-3 h-3" /> },
    74	];
    75	
    76	const locationsConfig = [
    77	  { id: 'mundo', label: 'Mundo', icon: <Globe className="w-4 h-4"/> },
    78	  { id: 'pais', label: 'Meu País', icon: <MapIcon className="w-4 h-4"/> },
    79	  { id: 'cidade', label: 'Minha Cidade', icon: <MapPin className="w-4 h-4"/> },
    80	];
    81	
    82	const INITIAL_POSTS: Post[] = [
    83	    { id: 1, user: "Julia_FitLife", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800", "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800"], description: "Salada colorida para o almoço! 🥗", likes: 124, category: 'fit', tags: ['diy', 'salgado'], location: 'cidade', time: "2h", isLiked: false, showComments: false, commentsList: [{id: 101, user: "Fit_Guy", text: "Que delícia!", likes: 10, isLiked: false, replies: []}, {id: 102, user: "Ana_S", text: "Receita?", likes: 5, isLiked: false, replies: []}] },
    84	    { id: 2, user: "Burger_Fan", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800"], description: "Hambúrguer artesanal! 🍔", likes: 89, category: 'fun', tags: ['restaurante', 'salgado'], location: 'mundo', time: "4h", isLiked: false, showComments: false, commentsList: [] },
    85	    { id: 3, user: "Chef_Ana", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800"], description: "Bolo de morango feito em casa 🍰", likes: 230, category: 'fun', tags: ['diy', 'doce'], location: 'cidade', time: "5h", isLiked: false, showComments: false, commentsList: [] },
    86	    { id: 4, user: "Você", avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800"], description: "Minha especialidade!", likes: 12, category: 'fit', tags: ['diy'], location: 'cidade', time: "1d", isLiked: false, showComments: false, commentsList: [] },
    87	];
    88	
    89	const INITIAL_NOTIFICATIONS: Notification[] = [
    90	    { id: 1, text: "Fit_Guy curtiu sua foto.", time: "2min", read: false, type: 'like' },
    91	    { id: 2, text: "Ana_S começou a seguir você.", time: "1h", read: false, type: 'follow' },
    92	    { id: 3, text: "Chef_Ana comentou: 'Uau!'", time: "3h", read: true, type: 'comment' },
    93	];
    94	
    95	const INITIAL_PROFILE: UserProfile = {
    96	    name: "Você",
    97	    handle: "@voce",
    98	    bio: "Apaixonado por gastronomia e aventuras culinárias! 🌮🥗",
    99	    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200",
   100	    cover: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=800"
   101	};
   102	
   103	// --- COMPONENTE SWIPEABLE MODAL ---
   104	interface SwipeableModalProps {
   105	    children: React.ReactNode;
   106	    isOpen: boolean;
   107	    onClose: () => void;
   108	}
   109	
   110	const SwipeableModal: React.FC<SwipeableModalProps> = ({ children, isOpen, onClose }) => {
   111	    const modalRef = useRef<HTMLDivElement>(null);
   112	    const contentRef = useRef<HTMLDivElement>(null);
   113	    const dragRef = useRef({ startY: 0, currentY: 0, isDragging: false });
   114	
   115	    useEffect(() => {
   116	        if (isOpen) {
   117	            document.body.style.overflow = 'hidden';
   118	            if (modalRef.current) modalRef.current.style.transform = 'translateY(0)';
   119	        } else {
   120	            document.body.style.overflow = '';
   121	        }
   122	        return () => { document.body.style.overflow = ''; };
   123	    }, [isOpen]);
   124	
   125	    if (!isOpen) return null;
   126	
   127	    const handleTouchStart = (e: React.TouchEvent) => {
   128	        if (contentRef.current && contentRef.current.scrollTop > 0) return;
   129	        dragRef.current.startY = e.touches[0].clientY;
   130	        dragRef.current.isDragging = true;
   131	        dragRef.current.currentY = 0;
   132	        if(modalRef.current) modalRef.current.style.transition = 'none';
   133	    };
   134	
   135	    const handleTouchMove = (e: React.TouchEvent) => {
   136	        if (!dragRef.current.isDragging) return;
   137	        if (contentRef.current && contentRef.current.scrollTop > 0) {
   138	            dragRef.current.isDragging = false;
   139	            return;
   140	        }
   141	        const currentY = e.touches[0].clientY;
   142	        const diff = currentY - dragRef.current.startY;
   143	        let effectiveDiff = diff;
   144	        if (diff < 0) { effectiveDiff = diff * 0.25; }
   145	        if (e.cancelable && (diff > 0 || (diff < 0 && contentRef.current?.scrollTop === 0))) { e.preventDefault(); }
   146	        dragRef.current.currentY = effectiveDiff;
   147	        if (modalRef.current) modalRef.current.style.transform = `translateY(${effectiveDiff}px)`;
   148	    };
   149	
   150	    const handleTouchEnd = () => {
   151	        if (!dragRef.current.isDragging) return;
   152	        dragRef.current.isDragging = false;
   153	        if (modalRef.current) {
   154	            modalRef.current.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)';
   155	            if (dragRef.current.currentY > 100) {
   156	                modalRef.current.style.transform = `translateY(100%)`;
   157	                setTimeout(onClose, 300);
   158	            } else {
   159	                modalRef.current.style.transform = `translateY(0)`;
   160	            }
   161	        }
   162	    };
   163	
   164	    return (
   165	        <div className="fixed inset-0 z-50 flex items-end justify-center">
   166	            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}/>
   167	            <div ref={modalRef} className="bg-white w-full max-w-md rounded-t-[32px] h-[90vh] flex flex-col relative z-10 shadow-2xl overflow-hidden will-change-transform animate-slide-up">
   168	                <div className="w-full pt-3 pb-1 flex justify-center flex-shrink-0 touch-none z-20 bg-white cursor-grab active:cursor-grabbing" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
   169	                    <div className="w-12 h-1.5 bg-gray-300/50 rounded-full"/>
   170	                </div>
   171	                <div ref={contentRef} className="flex-1 overflow-y-auto overscroll-contain flex flex-col" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
   172	                    {children}
   173	                </div>
   174	            </div>
   175	        </div>
   176	    );
   177	};
   178	
   179	// --- DIALOG MODAL ---
   180	interface ConfirmationDialogProps {
   181	    isOpen: boolean;
   182	    title: string;
   183	    type: 'confirm' | 'prompt';
   184	    defaultValue?: string;
   185	    onConfirm: (value?: string) => void;
   186	    onCancel: () => void;
   187	}
   188	
   189	const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({ isOpen, title, type, defaultValue, onConfirm, onCancel }) => {
   190	    const [value, setValue] = useState(defaultValue || '');
   191	    
   192	    useEffect(() => {
   193	        if (isOpen) setValue(defaultValue || '');
   194	    }, [isOpen, defaultValue]);
   195	
   196	    if (!isOpen) return null;
   197	
   198	    return (
   199	        <div className="fixed inset-0 z-dialog flex items-center justify-center p-4">
   200	             <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel}/>
   201	             <div className="bg-white rounded-2xl w-full max-w-xs p-6 relative z-10 shadow-2xl animate-scale-in">
   202	                 <h3 className="font-bold text-lg mb-4 text-center font-brand">{title}</h3>
   203	                 {type === 'prompt' && (
   204	                     <input 
   205	                        autoFocus
   206	                        type="text" 
   207	                        value={value} 
   208	                        onChange={e => setValue(e.target.value)}
   209	                        className="w-full bg-gray-100 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-black outline-none mb-6"
   210	                        placeholder="Digite aqui..."
   211	                        onKeyDown={e => { if(e.key === 'Enter') onConfirm(value); }}
   212	                     />
   213	                 )}
   214	                 {type === 'confirm' && (
   215	                     <p className="text-gray-500 text-center text-sm mb-6">Tem certeza? Esta ação não pode ser desfeita.</p>
   216	                 )}
   217	                 <div className="flex gap-3">
   218	                     <button onClick={onCancel} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold text-sm text-gray-500 hover:bg-gray-200">Cancelar</button>
   219	                     <button 
   220	                        onClick={() => onConfirm(value)} 
   221	                        className={`flex-1 py-3 rounded-xl font-bold text-sm text-white shadow-lg ${type==='confirm' ? 'bg-red-500 hover:bg-red-600' : 'bg-black hover:bg-gray-800'}`}
   222	                     >
   223	                        {type === 'confirm' ? 'Sim, excluir' : 'Confirmar'}
   224	                     </button>
   225	                 </div>
   226	             </div>
   227	        </div>
   228	    );
   229	};
   230	
   231	// --- CARROSSEL ---
   232	interface CarouselImageProps {
   233	    post: Post;
   234	    imageIndex: number;
   235	    setImageIndex: (index: number) => void;
   236	    onDoubleTap: (id: number) => void;
   237	    likeAnimations: number[];
   238	}
   239	
   240	const CarouselImage: React.FC<CarouselImageProps> = ({ post, imageIndex, setImageIndex, onDoubleTap, likeAnimations }) => {
   241	  const images = post.images || [];
   242	  const multi = images.length > 1;
   243	  const containerRef = useRef<HTMLDivElement>(null);
   244	  const touchRef = useRef({ startX: 0, startY: 0, width: 0, isDragging: false, isScrolling: false });
   245	
   246	  useEffect(() => {
   247	    if (containerRef.current) touchRef.current.width = containerRef.current.offsetWidth;
   248	  }, []);
   249	
   250	  useEffect(() => {
   251	    if (containerRef.current) {
   252	        containerRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
   253	        containerRef.current.style.transform = `translateX(-${imageIndex * 100}%)`;
   254	    }
   255	  }, [imageIndex]);
   256	
   257	  const handleStart = (clientX: number, clientY: number) => {
   258	    if (multi) {
   259	      touchRef.current.startX = clientX;
   260	      touchRef.current.startY = clientY;
   261	      touchRef.current.isDragging = false;
   262	      touchRef.current.isScrolling = false;
   263	      if (containerRef.current) {
   264	          touchRef.current.width = containerRef.current.offsetWidth;
   265	          containerRef.current.style.transition = 'none';
   266	      }
   267	    }
   268	  };
   269	
   270	  const handleMove = (clientX: number, clientY: number, e?: React.TouchEvent | MouseEvent) => {
   271	    if (!multi || touchRef.current.isScrolling) return;
   272	    if(e && 'touches' in e) e.stopPropagation();
   273	
   274	    const diffX = clientX - touchRef.current.startX;
   275	    const diffY = clientY - touchRef.current.startY;
   276	    
   277	    if (!touchRef.current.isDragging && Math.abs(diffY) > Math.abs(diffX)) {
   278	        touchRef.current.isScrolling = true;
   279	        return;
   280	    }
   281	    if (!touchRef.current.isDragging && Math.abs(diffX) > 5) touchRef.current.isDragging = true;
   282	    
   283	    if (touchRef.current.isDragging) {
   284	        if (e && e.cancelable) e.preventDefault();
   285	        const currentOffset = -(imageIndex * 100);
   286	        const percent = (diffX / touchRef.current.width) * 100;
   287	        let effectivePercent = percent;
   288	        if ((imageIndex === 0 && diffX > 0) || (imageIndex === images.length - 1 && diffX < 0)) {
   289	            effectivePercent = percent * 0.2; 
   290	        }
   291	        if (containerRef.current) containerRef.current.style.transform = `translateX(${currentOffset + effectivePercent}%)`;
   292	    }
   293	  };
   294	
   295	  const handleEnd = (clientX: number) => {
   296	    if (!multi) return;
   297	    if (touchRef.current.isScrolling) { touchRef.current.isScrolling = false; return; }
   298	
   299	    if (!touchRef.current.isDragging) {
   300	        if (containerRef.current) {
   301	             containerRef.current.style.transition = 'transform 0.3s ease';
   302	             containerRef.current.style.transform = `translateX(-${imageIndex * 100}%)`;
   303	        }
   304	        return;
   305	    }
   306	    const diffX = clientX - touchRef.current.startX;
   307	    const threshold = touchRef.current.width * 0.20;
   308	    let newIndex = imageIndex;
   309	    if (diffX < -threshold && imageIndex < images.length - 1) newIndex = imageIndex + 1;
   310	    else if (diffX > threshold && imageIndex > 0) newIndex = imageIndex - 1;
   311	    setImageIndex(newIndex);
   312	    if (containerRef.current) {
   313	        containerRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
   314	        containerRef.current.style.transform = `translateX(-${newIndex * 100}%)`;
   315	    }
   316	    touchRef.current.isDragging = false;
   317	  };
   318	
   319	  return (
   320	    <div 
   321	      className={`relative aspect-square bg-gray-100 select-none overflow-hidden ${multi ? 'cursor-grab active:cursor-grabbing carousel-no-swipe' : ''}`}
   322	      style={{ touchAction: 'pan-y' }}
   323	      onDoubleClick={() => onDoubleTap(post.id)}
   324	      onTouchStart={(e) => { e.stopPropagation(); handleStart(e.touches[0].clientX, e.touches[0].clientY); }}
   325	      onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY, e)}
   326	      onTouchEnd={(e) => { e.stopPropagation(); handleEnd(e.changedTouches[0].clientX); }}
   327	      onMouseDown={(e) => { e.preventDefault(); handleStart(e.clientX, e.clientY); }}
   328	      onMouseMove={(e) => { if(e.buttons === 1) handleMove(e.clientX, e.clientY); }}
   329	      onMouseUp={(e) => handleEnd(e.clientX)}
   330	      onMouseLeave={(e) => handleEnd(e.clientX)}
   331	    >
   332	      <div ref={containerRef} className="flex h-full w-full will-change-transform">
   333	        {images.map((img, i) => (
   334	            <div key={i} className="relative h-full min-w-full flex-shrink-0 w-full">
   335	                <img src={img} className="w-full h-full object-cover pointer-events-none select-none" alt=""/>
   336	            </div>
   337	        ))}
   338	      </div>
   339	      {multi && <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-white z-10 pointer-events-none">{imageIndex + 1}/{images.length}</div>}
   340	      
   341	      {multi && imageIndex > 0 && (
   342	          <button onClick={(e) => { e.stopPropagation(); setImageIndex(imageIndex - 1); }} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-full text-white z-20 hover:bg-black/50"><ChevronLeft size={20} /></button>
   343	      )}
   344	      {multi && imageIndex < images.length - 1 && (
   345	          <button onClick={(e) => { e.stopPropagation(); setImageIndex(imageIndex + 1); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-full text-white z-20 hover:bg-black/50"><ChevronRight size={20} /></button>
   346	      )}
   347	      {multi && (<div className="absolute bottom-4 w-full flex justify-center gap-1.5 z-10">{images.map((_, i) => (<button key={i} onClick={(e) => { e.stopPropagation(); setImageIndex(i); }} className={`h-1.5 rounded-full transition-all duration-300 shadow-sm ${i===imageIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`}/>))}</div>)}
   348	      
   349	      {likeAnimations.map((timestamp) => (
   350	          <div key={timestamp} className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
   351	              <Heart className="w-24 h-24 text-white fill-white drop-shadow-xl animate-like"/>
   352	          </div>
   353	      ))}
   354	    </div>
   355	  );
   356	};
   357	
   358	// --- POST ITEM ---
   359	interface PostItemProps {
   360	    post: Post;
   361	    activeTab: string;
   362	    imageIndex: number;
   363	    setImageIndex: (idx: number) => void;
   364	    onLike: (id: number) => void;
   365	    onDoubleTap: (id: number) => void;
   366	    openComments: (id: number) => void;
   367	    openSave: (id: number) => void;
   368	    openOptions: (id: number, e: React.MouseEvent) => void;
   369	    openShare: (post: Post) => void;
   370	    likeAnimations: number[];
   371	    isSaved: boolean;
   372	    showCategoryBadge?: boolean;
   373	}
   374	
   375	const PostItem: React.FC<PostItemProps> = ({ post, activeTab, imageIndex, setImageIndex, onLike, onDoubleTap, openComments, openSave, openOptions, openShare, likeAnimations, isSaved, showCategoryBadge }) => {
   376	  const badgeColor = post.category === 'fit' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100';
   377	  const locLabel = (locationsConfig.find(l => l.id === post.location)?.label || "Mundo");
   378	  const topComments = [...(post.commentsList || [])].sort((a,b) => b.likes - a.likes).slice(0, 2);
   379	
   380	  return (
   381	    <article id={`post-${post.id}`} className="bg-white md:rounded-2xl shadow-sm border-b md:border border-gray-100 overflow-hidden mb-3">
   382	      <div className="px-4 py-3 flex items-center justify-between">
   383	        <div className="flex items-center gap-2.5">
   384	          <div className={`w-10 h-10 rounded-full p-[2px] border bg-white ${post.category==='fit'?'border-green-400':'border-orange-400'}`}>
   385	            <img src={post.avatar} alt={post.user} className="w-full h-full rounded-full object-cover"/>
   386	          </div>
   387	          <div className="flex flex-col">
   388	             <div className="flex items-center gap-2">
   389	                <h3 className="font-bold text-gray-900 text-sm leading-none font-brand">{post.user}</h3>
   390	                {showCategoryBadge && (
   391	                   <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border flex items-center gap-0.5 ${post.category === 'fit' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'}`}>
   392	                       {post.category === 'fit' ? <Leaf size={8}/> : <Flame size={8}/>} {post.category}
   393	                   </span>
   394	                )}
   395	             </div>
   396	            <span className="text-[11px] text-gray-500 flex items-center gap-1 font-medium leading-none mt-1">
   397	                {post.location === 'mundo' ? <Globe className="w-3 h-3"/> : <MapPin className="w-3 h-3"/>} 
   398	                {locLabel} • {post.time}
   399	            </span>
   400	          </div>
   401	        </div>
   402	        <button onClick={(e) => openOptions(post.id, e)} className="p-1"><MoreHorizontal className="w-6 h-6 text-gray-400"/></button>
   403	      </div>
   404	      <CarouselImage post={post} imageIndex={imageIndex} setImageIndex={setImageIndex} onDoubleTap={onDoubleTap} likeAnimations={likeAnimations}/>
   405	      <div className="p-4 pb-4">
   406	        <div className="flex items-center gap-5 mb-3">
   407	          <button onClick={() => onLike(post.id)} className="active:scale-90 transition-transform"><Heart className={`w-7 h-7 transition-colors ${post.isLiked?'text-red-500 fill-red-500':'text-gray-900 stroke-[1.5]'}`}/></button>
   408	          <button onClick={() => openComments(post.id)} className="active:scale-90 transition-transform"><MessageCircle className="w-7 h-7 stroke-[1.5] text-gray-900"/></button>
   409	          <div className="flex ml-auto gap-4">
   410	            <button onClick={() => openShare(post)} className="active:scale-90 transition-transform"><Share2 className="w-6 h-6 text-gray-900 stroke-[1.5]"/></button>
   411	            <button onClick={() => openSave(post.id)} className="active:scale-90 transition-transform"><Bookmark className={`w-6 h-6 stroke-[1.5] ${isSaved ? 'fill-black text-black' : 'text-gray-900'}`}/></button>
   412	          </div>
   413	        </div>
   414	        <div className="flex flex-wrap gap-1.5 mb-2.5">
   415	           {(post.tags || []).map(tagId => {
   416	              const t = DEFAULT_TAGS.find(x=>x.id===tagId);
   417	              const label = t ? t.label : tagId;
   418	              const icon = t ? t.icon : null;
   419	              if (label === 'Todos') return null;
   420	              return <button key={tagId} onClick={(e)=>{ e.stopPropagation(); /* prevent feed tab switch */ }} className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border flex items-center gap-1 ${badgeColor}`}>{icon} {label}</button>
   421	           })}
   422	        </div>
   423	        <div className="mb-2 text-sm text-gray-800 leading-snug">
   424	            <span className="font-bold mr-2 font-brand">{post.user}</span>
   425	            {post.description}
   426	        </div>
   427	        {topComments.length > 0 && (
   428	            <div className="mt-2 space-y-1">
   429	                {topComments.map(c => (
   430	                    <div key={c.id} className="text-xs text-gray-600 cursor-pointer" onClick={() => openComments(post.id)}>
   431	                        <span className="font-bold text-gray-900 mr-1">{c.user}</span>
   432	                        {c.text}
   433	                    </div>
   434	                ))}
   435	            </div>
   436	        )}
   437	        {(post.commentsList || []).length > 2 && (
   438	            <button onClick={() => openComments(post.id)} className="text-xs text-gray-400 mt-2 font-medium">
   439	                Ver todos os {(post.commentsList || []).length} comentários
   440	            </button>
   441	        )}
   442	      </div>
   443	    </article>
   444	  );
   445	};
   446	
   447	// --- FEED OVERLAY ---
   448	interface FeedOverlayProps {
   449	  title: string;
   450	  posts: Post[];
   451	  initialPostId: number | null;
   452	  onClose: () => void;
   453	  activeTab: string;
   454	  imageIndices: Record<number, number>;
   455	  setImageIndices: (indices: Record<number, number>) => void;
   456	  onLike: (id: number) => void;
   457	  onDoubleTap: (id: number) => void;
   458	  openComments: (id: number) => void;
   459	  openSave: (id: number) => void;
   460	  openOptions: (id: number, e: React.MouseEvent) => void;
   461	  openShare: (post: Post) => void;
   462	  likeAnimationsMap: Record<number, number[]>;
   463	  savedPosts: {postId: number, collection: string}[];
   464	  isSearchFeed?: boolean;
   465	  onSearch?: (q: string) => void;
   466	}
   467	
   468	const FeedOverlay: React.FC<FeedOverlayProps> = (props) => {
   469	    const scrollRef = useRef<HTMLDivElement>(null);
   470	    const [searchVal, setSearchVal] = useState(props.title.replace('Busca: "', '').replace('"', ''));
   471	
   472	    useEffect(() => {
   473	        if (props.initialPostId && scrollRef.current) {
   474	            const el = document.getElementById(`post-${props.initialPostId}`);
   475	            if (el) el.scrollIntoView({ behavior: 'auto', block: 'center' });
   476	        }
   477	    }, []);
   478	
   479	    return (
   480	        <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col animate-fade-in">
   481	            <div className="bg-white px-4 h-14 flex items-center gap-4 border-b border-gray-200 shrink-0">
   482	                <button onClick={props.onClose} className="p-2 hover:bg-gray-100 rounded-full">
   483	                    <ArrowLeft size={24} />
   484	                </button>
   485	                {props.isSearchFeed ? (
   486	                    <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2">
   487	                       <Search size={18} className="text-gray-400"/>
   488	                       <input 
   489	                         type="text" 
   490	                         value={searchVal}
   491	                         onChange={(e) => setSearchVal(e.target.value)}
   492	                         placeholder="Buscar..." 
   493	                         className="bg-transparent border-none outline-none w-full text-sm font-medium"
   494	                         onKeyDown={(e) => { if(e.key === 'Enter' && props.onSearch) props.onSearch(e.currentTarget.value) }}
   495	                       />
   496	                   </div>
   497	                ) : (
   498	                    <h2 className="font-bold font-brand text-lg truncate">{props.title}</h2>
   499	                )}
   500	            </div>
   501	            <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar pb-safe">
   502	                <div className="max-w-xl mx-auto py-2">
   503	                    {props.posts.length === 0 ? (
   504	                        <div className="py-20 text-center text-gray-500 font-brand">Nenhum post encontrado.</div>
   505	                    ) : (
   506	                        props.posts.map(p => (
   507	                            <PostItem 
   508	                                key={p.id} 
   509	                                post={p} 
   510	                                activeTab={props.activeTab} 
   511	                                imageIndex={props.imageIndices[p.id]||0} 
   512	                                setImageIndex={idx => props.setImageIndices({...props.imageIndices, [p.id]: idx})} 
   513	                                onLike={props.onLike} 
   514	                                onDoubleTap={props.onDoubleTap} 
   515	                                openComments={props.openComments} 
   516	                                openSave={props.openSave} 
   517	                                openOptions={props.openOptions}
   518	                                openShare={props.openShare}
   519	                                likeAnimations={props.likeAnimationsMap[p.id] || []} 
   520	                                isSaved={props.savedPosts.some(s => s.postId === p.id)}
   521	                                showCategoryBadge={true}
   522	                            /> 
   523	                        ))
   524	                    )}
   525	                </div>
   526	            </div>
   527	        </div>
   528	    );
   529	}
   530	
   531	// --- ELASTIC SCROLL ---
   532	interface ElasticScrollProps {
   533	    children: React.ReactNode;
   534	    onRefresh: () => Promise<void>;
   535	    isRefreshing: boolean;
   536	    isEmpty: boolean;
   537	    onScroll?: (e: React.UIEvent<HTMLDivElement>) => void;
   538	    topSpacerHeight?: number;
   539	}
   540	
   541	const ElasticScroll = forwardRef<HTMLDivElement, ElasticScrollProps>(({ children, onRefresh, isRefreshing, isEmpty, onScroll, topSpacerHeight = 180 }, ref) => {
   542	    const internalRef = useRef<HTMLDivElement>(null);
   543	    const [pullY, setPullY] = useState(0);
   544	    const isDragging = useRef(false);
   545	    const startY = useRef(0);
   546	    const [showBottomMessage, setShowBottomMessage] = useState(false);
   547	
   548	    // Sync ref
   549	    useEffect(() => {
   550	        if (!ref) return;
   551	        if (typeof ref === 'function') {
   552	            ref(internalRef.current);
   553	        } else {
   554	            ref.current = internalRef.current;
   555	        }
   556	    }, [ref]);
   557	
   558	    const handleStart = (e: React.TouchEvent) => {
   559	        if (internalRef.current) {
   560	            startY.current = e.touches[0].clientY;
   561	            isDragging.current = true;
   562	        }
   563	    };
   564	
   565	    const handleMove = (e: React.TouchEvent) => {
   566	        if (!isDragging.current) return;
   567	        const currentY = e.touches[0].clientY;
   568	        const diff = currentY - startY.current;
   569	
   570	        // Top Pull (Refresh)
   571	        if (diff > 0 && internalRef.current && internalRef.current.scrollTop <= 0) {
   572	            if (e.cancelable) e.preventDefault(); 
   573	            setPullY(diff * 0.25); 
   574	        } 
   575	        
   576	        // Bottom Pull
   577	        const maxScroll = (internalRef.current?.scrollHeight || 0) - (internalRef.current?.clientHeight || 0);
   578	        const atBottom = maxScroll > 0 && Math.abs((internalRef.current?.scrollTop || 0) - maxScroll) < 5;
   579	        
   580	        if (diff < 0 && atBottom) {
   581	             if (e.cancelable) e.preventDefault();
   582	             setPullY(diff * 0.25); 
   583	             if (!isEmpty) setShowBottomMessage(true);
   584	        } else if (diff > 0) {
   585	             setShowBottomMessage(false);
   586	        }
   587	    };
   588	
   589	    const handleEnd = () => {
   590	        isDragging.current = false;
   591	        if (pullY > 70) {
   592	            onRefresh();
   593	        }
   594	        setPullY(0);
   595	        setTimeout(() => setShowBottomMessage(false), 2000);
   596	    };
   597	
   598	    return (
   599	        <div 
   600	            ref={internalRef}
   601	            className="h-full overflow-y-auto no-scrollbar relative"
   602	            style={{ touchAction: 'pan-y' }}
   603	            onTouchStart={handleStart}
   604	            onTouchMove={handleMove}
   605	            onTouchEnd={handleEnd}
   606	            onScroll={onScroll}
   607	        >
   608	            <div 
   609	                className="absolute top-0 w-full flex justify-center pt-8 transition-all duration-200 z-10 pointer-events-none"
   610	                style={{ 
   611	                    transform: `translateY(${pullY > 0 ? pullY + 30 : 20}px)`,
   612	                    opacity: pullY > 5 || isRefreshing ? 1 : 0
   613	                }}
   614	            >
   615	                <div className="bg-white p-2 rounded-full shadow-md">
   616	                     {isRefreshing ? <Loader2 className="animate-spin text-green-600" size={20}/> : <Leaf className={`text-gray-400 ${pullY > 70 ? 'rotate-180 transition-transform' : ''}`} size={20}/>}
   617	                </div>
   618	            </div>
   619	            
   620	            <div style={{ transform: `translateY(${pullY}px)`, transition: isDragging.current ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
   621	                {/* Spacer to push content below the fixed header initially */}
   622	                <div style={{ height: topSpacerHeight }} className="w-full shrink-0"/>
   623	                {children}
   624	                {!isEmpty && (
   625	                    <div className={`pb-20 pt-4 text-center text-xs text-gray-400 font-brand opacity-80 transition-opacity duration-300 ${showBottomMessage ? 'opacity-100' : 'opacity-0'}`}>
   626	                        Você chegou ao fim.
   627	                    </div>
   628	                )}
   629	            </div>
   630	        </div>
   631	    );
   632	});
   633	
   634	// Helper to compress images
   635	const compressImage = (dataUrl: string, maxWidth: number, quality: number): Promise<string> => {
   636	    return new Promise((resolve) => {
   637	        const img = new Image();
   638	        img.src = dataUrl;
   639	        img.onload = () => {
   640	            const canvas = document.createElement('canvas');
   641	            const ratio = maxWidth / img.width;
   642	            canvas.width = maxWidth;
   643	            canvas.height = img.height * ratio;
   644	            const ctx = canvas.getContext('2d');
   645	            if (ctx) {
   646	                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
   647	                resolve(canvas.toDataURL('image/jpeg', quality));
   648	            } else {
   649	                resolve(dataUrl);
   650	            }
   651	        };
   652	        img.onerror = () => resolve(dataUrl);
   653	    });
   654	};
   655	
   656	// --- APP ---
   657	const App = () => {
   658	  const [posts, setPosts] = useState<Post[]>(() => {
   659	      try { return JSON.parse(localStorage.getItem('foome_posts_v8')!) || INITIAL_POSTS; } catch { return INITIAL_POSTS; }
   660	  });
   661	  const [savedPosts, setSavedPosts] = useState<{postId: number, collection: string, savedAt: number}[]>(() => { 
   662	      try { return JSON.parse(localStorage.getItem('foome_saved_v8')!) || []; } catch { return []; }
   663	  });
   664	  const [collections, setCollections] = useState<Collection[]>(() => {
   665	      try { return JSON.parse(localStorage.getItem('foome_collections_v9')!) || [{id: 'geral', name: 'Geral', isSystem: true}, {id: 'receitas', name: 'Receitas'}, {id: 'ir', name: 'Para ir'}]; } catch { return [{id: 'geral', name: 'Geral', isSystem: true}, {id: 'receitas', name: 'Receitas'}, {id: 'ir', name: 'Para ir'}]; }
   666	  });
   667	  const [customTags, setCustomTags] = useState<string[]>(() => {
   668	      try { return JSON.parse(localStorage.getItem('foome_tags_v1')!) || []; } catch { return []; }
   669	  });
   670	  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
   671	    try { return JSON.parse(localStorage.getItem('foome_searches_v1')!) || []; } catch { return []; }
   672	  });
   673	  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
   674	    try { return JSON.parse(localStorage.getItem('foome_profile_v1')!) || INITIAL_PROFILE; } catch { return INITIAL_PROFILE; }
   675	  });
   676	  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
   677	
   678	  useEffect(() => {
   679	      if (typeof window !== 'undefined') {
   680	          try {
   681	            localStorage.setItem('foome_posts_v8', JSON.stringify(posts));
   682	            localStorage.setItem('foome_saved_v8', JSON.stringify(savedPosts));
   683	            localStorage.setItem('foome_collections_v9', JSON.stringify(collections));
   684	            localStorage.setItem('foome_tags_v1', JSON.stringify(customTags));
   685	            localStorage.setItem('foome_searches_v1', JSON.stringify(recentSearches));
   686	            localStorage.setItem('foome_profile_v1', JSON.stringify(userProfile));
   687	          } catch (e) {
   688	              console.error("Storage Error", e);
   689	          }
   690	      }
   691	  }, [posts, savedPosts, collections, customTags, recentSearches, userProfile]);
   692	
   693	  // UI STATE
   694	  const [currentView, setCurrentView] = useState('feed'); 
   695	  const [activeTab, setActiveTab] = useState<'fit' | 'fun'>('fit');
   696	  const [activeTags, setActiveTags] = useState(['todos']); 
   697	  const [activeLocation, setActiveLocation] = useState('mundo');
   698	  const [showLocationMenu, setShowLocationMenu] = useState(false);
   699	  const [imageIndices, setImageIndices] = useState<Record<number, number>>({});
   700	  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});
   701	  const [replyingToState, setReplyingToState] = useState<Record<number, {id: number, user: string}>>({});
   702	  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
   703	  const [likeAnimationsMap, setLikeAnimationsMap] = useState<Record<number, number[]>>({});
   704	  const [screenWidth, setScreenWidth] = useState(375);
   705	  const [showFooter, setShowFooter] = useState(true);
   706	  const [headerVisible, setHeaderVisible] = useState(true);
   707	  const [isRefreshing, setIsRefreshing] = useState(false);
   708	  const [isDragging, setIsDragging] = useState(false);
   709	
   710	  // MODALS & OVERLAYS
   711	  const [isSearching, setIsSearching] = useState(false);
   712	  const [isProfileSearching, setIsProfileSearching] = useState(false);
   713	  const [profileTab, setProfileTab] = useState<'collections' | 'likes'>('collections');
   714	  const [overlayFeed, setOverlayFeed] = useState<{title: string, posts: Post[], initialPostId: number | null, isSearch?: boolean} | null>(null);
   715	  const [activePostComments, setActivePostComments] = useState<number | null>(null);
   716	  const [activeSavePostId, setActiveSavePostId] = useState<number | null>(null); 
   717	  const [isComposeOpen, setIsComposeOpen] = useState(false);
   718	  const [isCameraOpen, setIsCameraOpen] = useState(false);
   719	  const [isPlateMode, setIsPlateMode] = useState(false);
   720	  const [isTagsModalOpen, setIsTagsModalOpen] = useState(false);
   721	  const [tagSortMode, setTagSortMode] = useState<'popular' | 'alpha'>('popular');
   722	  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
   723	  const [activePostOptionsId, setActivePostOptionsId] = useState<number | null>(null);
   724	  
   725	  // EDIT PROFILE
   726	  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
   727	  const [editProfileData, setEditProfileData] = useState<UserProfile>(userProfile);
   728	  const coverInputRef = useRef<HTMLInputElement>(null);
   729	  const avatarInputRef = useRef<HTMLInputElement>(null);
   730	
   731	  // NEW POST
   732	  const [newPostText, setNewPostText] = useState('');
   733	  const [newPostTags, setNewPostTags] = useState<string[]>([]);
   734	  const [newPostImages, setNewPostImages] = useState<string[]>([]);
   735	  const [newPostCategory, setNewPostCategory] = useState<'fit' | 'fun'>('fit');
   736	  const [customTagInput, setCustomTagInput] = useState('');
   737	  const [showCustomTagInput, setShowCustomTagInput] = useState(false);
   738	
   739	  // DIALOG STATE
   740	  const [dialogConfig, setDialogConfig] = useState<{isOpen: boolean, type: 'confirm'|'prompt', title: string, defaultValue?: string, onConfirm: (val?: string) => void, onCancel: () => void}>({
   741	      isOpen: false, type: 'confirm', title: '', onConfirm: () => {}, onCancel: () => {}
   742	  });
   743	
   744	  // REFS
   745	  const videoRef = useRef<HTMLVideoElement>(null);
   746	  const canvasRef = useRef<HTMLCanvasElement>(null);
   747	  const fileInputRef = useRef<HTMLInputElement>(null);
   748	  const touchRef = useRef({ startX: 0, startY: 0, isDragging: false, isScrolling: false });
   749	  const containerRef = useRef<HTMLDivElement>(null);
   750	  const feedSliderRef = useRef<HTMLDivElement>(null);
   751	  const scrollRef = useRef(0);
   752	  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
   753	  const fitFeedScrollRef = useRef<HTMLDivElement>(null);
   754	  const funFeedScrollRef = useRef<HTMLDivElement>(null);
   755	
   756	  // --- HELPERS ---
   757	
   758	  const getAllTags = useMemo(() => {
   759	      const allTags = [...DEFAULT_TAGS.filter(t => t.id !== 'todos')];
   760	      // Add custom created tags
   761	      customTags.forEach(t => {
   762	          if (!allTags.find(dt => dt.id === t)) allTags.push({ id: t, label: t });
   763	      });
   764	      // Add tags from posts
   765	      const usedTags = new Set<string>();
   766	      posts.forEach(p => p.tags.forEach(t => usedTags.add(t)));
   767	      usedTags.forEach(t => {
   768	          if (!allTags.find(dt => dt.id === t)) allTags.push({ id: t, label: t });
   769	      });
   770	      return allTags;
   771	  }, [posts, customTags]);
   772	
   773	  const getTopTags = () => {
   774	      const counts: Record<string, number> = {};
   775	      posts.forEach(p => p.tags.forEach(t => counts[t] = (counts[t] || 0) + 1));
   776	      return getAllTags
   777	          .sort((a,b) => (counts[b.id] || 0) - (counts[a.id] || 0))
   778	          .slice(0, 5);
   779	  };
   780	  
   781	  // Combine Active Tags + Top Tags for the header list
   782	  const visibleTags = useMemo(() => {
   783	      const top = getTopTags();
   784	      const active = activeTags.filter(t => t !== 'todos').map(id => getAllTags.find(t => t.id === id)).filter(Boolean) as TagConfig[];
   785	      const combined = new Map<string, TagConfig>();
   786	      active.forEach(t => combined.set(t.id, t));
   787	      top.forEach(t => combined.set(t.id, t));
   788	      return Array.from(combined.values());
   789	  }, [activeTags, posts, customTags]);
   790	
   791	  useEffect(() => {
   792	    const handleResize = () => setScreenWidth(typeof window !== 'undefined' ? window.innerWidth : 375);
   793	    window.addEventListener('resize', handleResize);
   794	    handleResize();
   795	    return () => { window.removeEventListener('resize', handleResize); };
   796	  }, []);
   797	  
   798	  // Scroll visibility handler
   799	  const handleFeedScroll = (e: React.UIEvent<HTMLDivElement>) => {
   800	     const currentY = e.currentTarget.scrollTop;
   801	     const diff = currentY - scrollRef.current;
   802	     if (diff > 10 && currentY > 50) { // Scrolling Down
   803	         setHeaderVisible(false);
   804	         setShowFooter(false);
   805	     } else if (diff < -10) { // Scrolling Up
   806	         setHeaderVisible(true);
   807	         setShowFooter(true);
   808	     }
   809	     scrollRef.current = currentY;
   810	  };
   811	
   812	  // --- ACTIONS ---
   813	
   814	  const scrollToTop = () => {
   815	    if (currentView !== 'feed') {
   816	        setCurrentView('feed');
   817	    }
   818	    const ref = activeTab === 'fit' ? fitFeedScrollRef : funFeedScrollRef;
   819	    if (ref.current) {
   820	        ref.current.scrollTo({ top: 0, behavior: 'smooth' });
   821	    }
   822	    // Also scroll window to top in case
   823	    window.scrollTo({ top: 0, behavior: 'smooth' });
   824	    // Reset header visibility
   825	    setHeaderVisible(true);
   826	    setShowFooter(true);
   827	  };
   828	
   829	  const toggleLike = (pid: number) => { setPosts(p => p.map(x => x.id===pid ? {...x, isLiked:!x.isLiked, likes:!x.isLiked?x.likes+1:x.likes-1} : x)); };
   830	  
   831	  const handleDoubleTap = (pid: number) => { 
   832	      setPosts(p => p.map(x => x.id===pid ? (x.isLiked ? x : {...x, isLiked: true, likes: x.likes+1}) : x)); 
   833	      setLikeAnimationsMap(prev => ({ ...prev, [pid]: [...(prev[pid] || []), Date.now() + Math.random()] }));
   834	  };
   835	  
   836	  const onLikeComment = (pid: number, cid: number, isReply: boolean = false, parentId: number | null = null) => { 
   837	      setPosts(prev => prev.map(post => { 
   838	          if (post.id !== pid) return post; 
   839	          const toggle = (c: Comment) => ({...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1}); 
   840	          let newList = [...post.commentsList]; 
   841	          if (isReply && parentId !== null) {
   842	              newList = newList.map(c => c.id === parentId ? {...c, replies: c.replies.map(r => r.id === cid ? toggle(r) : r)} : c); 
   843	          } else {
   844	              newList = newList.map(c => c.id === cid ? toggle(c) : c); 
   845	          }
   846	          return {...post, commentsList: newList}; 
   847	      })); 
   848	  };
   849	  
   850	  const onReply = (pid: number, cid: number, user: string) => { 
   851	      setReplyingToState(prev => ({...prev, [pid]: { id: cid, user }}));
   852	      setCommentDrafts(prev => ({...prev, [pid]: `@${user} `})); 
   853	      setExpandedReplies(p => ({...p, [`${pid}-${cid}`]: true}));
   854	  };
   855	  
   856	  const submitComment = (pid: number) => { 
   857	      const txt = commentDrafts[pid]; 
   858	      if(!txt?.trim()) return; 
   859	      
   860	      const newComment: Comment = { id: Date.now(), user: "Você", text: txt, likes: 0, isLiked: false, replies: [] }; 
   861	      const replyInfo = replyingToState[pid];
   862	
   863	      setPosts(prev => prev.map(p => { 
   864	          if (p.id !== pid) return p; 
   865	          let updatedList = [...(p.commentsList || [])]; 
   866	          if (replyInfo && (txt.includes(`@${replyInfo.user}`))) {
   867	             updatedList = updatedList.map(c => {
   868	                 if(c.id === replyInfo.id) return { ...c, replies: [...c.replies, newComment] };
   869	                 if(c.replies.some(r => r.id === replyInfo.id)) return { ...c, replies: [...c.replies, newComment] };
   870	                 return c;
   871	             });
   872	          } else {
   873	             updatedList.push(newComment); 
   874	          }
   875	          return { ...p, commentsList: updatedList }; 
   876	      })); 
   877	      setCommentDrafts({...commentDrafts,[pid]:''}); 
   878	      setReplyingToState(prev => { const n = {...prev}; delete n[pid]; return n; });
   879	  };
   880	  
   881	  const toggleSavePost = (postId: number) => {
   882	      const isSaved = savedPosts.some(s => s.postId === postId && s.collection === 'geral');
   883	      if (isSaved) {
   884	           setSavedPosts(savedPosts.filter(s => !(s.postId === postId && s.collection === 'geral')));
   885	      } else {
   886	           setSavedPosts([...savedPosts, { postId, collection: 'geral', savedAt: Date.now() }]);
   887	      }
   888	  };
   889	
   890	  const addToCollection = (postId: number, collectionId: string) => {
   891	       if (savedPosts.some(s => s.postId === postId && s.collection === collectionId)) {
   892	           setSavedPosts(savedPosts.filter(s => !(s.postId === postId && s.collection === collectionId)));
   893	       } else {
   894	           setSavedPosts([...savedPosts, { postId, collection: collectionId, savedAt: Date.now() }]);
   895	       }
   896	  };
   897	  
   898	  const openDialog = (type: 'confirm'|'prompt', title: string, defaultValue = '', onConfirm: (val?: string) => void) => {
   899	      setDialogConfig({
   900	          isOpen: true,
   901	          type,
   902	          title,
   903	          defaultValue,
   904	          onConfirm: (val) => { onConfirm(val); setDialogConfig(prev => ({...prev, isOpen: false})); },
   905	          onCancel: () => setDialogConfig(prev => ({...prev, isOpen: false}))
   906	      });
   907	  };
   908	
   909	  const handleCreateCollection = () => { 
   910	      openDialog('prompt', 'Nova Coleção', '', (name) => {
   911	          if (name && name.trim()) {
   912	              const id = name.trim().toLowerCase().replace(/\s/g,'_') + Date.now();
   913	              setCollections(prev => [...prev, { id, name: name.trim() }]); 
   914	          }
   915	      });
   916	  };
   917	  
   918	  const handleDeleteCollection = (id: string) => { 
   919	      openDialog('confirm', 'Excluir coleção?', '', () => {
   920	          setCollections(prev => prev.filter(c => c.id !== id)); 
   921	          setSavedPosts(prev => prev.filter(s => s.collection !== id)); 
   922	      });
   923	  };
   924	  
   925	  const handleRenameCollection = (id: string, currentName: string) => { 
   926	      openDialog('prompt', 'Renomear Coleção', currentName, (newName) => {
   927	          if(newName && newName.trim()) {
   928	              setCollections(prev => prev.map(c => c.id === id ? {...c, name: newName.trim()} : c)); 
   929	          }
   930	      });
   931	  };
   932	  
   933	  const handleDeleteTag = (tag: string) => {
   934	      openDialog('confirm', `Excluir tag "${tag}"?`, '', () => {
   935	          setCustomTags(customTags.filter(t => t !== tag));
   936	          if (activeTags.includes(tag)) toggleFeedTag(tag);
   937	      });
   938	  };
   939	
   940	  const handleCollectionLongPress = (c: Collection) => {
   941	      if (c.isSystem) return;
   942	      openDialog('confirm', `Gerenciar "${c.name}"?`, '', () => {
   943	          setTimeout(() => {
   944	             handleRenameCollection(c.id, c.name);
   945	          }, 100);
   946	      });
   947	  };
   948	
   949	  const toggleFeedTag = (id: string) => {
   950	      if (id === 'todos') {
   951	          setActiveTags(['todos']);
   952	      } else {
   953	          setActiveTags(prev => {
   954	              const withoutTodos = prev.filter(t => t !== 'todos');
   955	              if (withoutTodos.includes(id)) {
   956	                  const remains = withoutTodos.filter(t => t !== id);
   957	                  return remains.length === 0 ? ['todos'] : remains;
   958	              } else {
   959	                  return [...withoutTodos, id];
   960	              }
   961	          });
   962	      }
   963	  };
   964	  
   965	  const filterPosts = (cat: 'fit' | 'fun', sourcePosts = posts) => sourcePosts.filter(p => { const matchesCat = p.category === cat; const hasTags = activeTags.includes('todos') || activeTags.every(activeTag => (p.tags || []).includes(activeTag)); let matchesLoc = true; if (activeLocation === 'pais') matchesLoc = ['pais', 'cidade'].includes(p.location); if (activeLocation === 'cidade') matchesLoc = p.location === 'cidade'; return matchesCat && hasTags && matchesLoc; });
   966	  const activeLocObj = locationsConfig.find(l => l.id === activeLocation) || locationsConfig[0];
   967	
   968	  const handleSearch = (query: string) => {
   969	      if(query.trim().length > 0 && !recentSearches.includes(query)) {
   970	          setRecentSearches(prev => [query, ...prev].slice(0, 5));
   971	      }
   972	      const lowerQ = query.toLowerCase();
   973	      // If we are in profile search mode, filter by current user only
   974	      const targetPosts = isProfileSearching 
   975	          ? posts.filter(p => p.user === userProfile.name)
   976	          : posts;
   977	
   978	      const results = targetPosts.filter(p => p.description.toLowerCase().includes(lowerQ) || p.tags.some(t => t.toLowerCase().includes(lowerQ)) || p.commentsList.some(c => c.text.toLowerCase().includes(lowerQ)));
   979	      setOverlayFeed({ 
   980	          title: isProfileSearching ? `Busca em Perfil: "${query}"` : `Busca: "${query}"`, 
   981	          posts: results, 
   982	          initialPostId: null, 
   983	          isSearch: true 
   984	      });
   985	      setIsSearching(false);
   986	      setIsProfileSearching(false);
   987	  };
   988	
   989	  const handleShare = async (post: Post) => {
   990	      try { 
   991	          if (navigator.share && window.isSecureContext) {
   992	             const shareData = { 
   993	                title: `Foome - ${post.user}`, 
   994	                text: post.description, 
   995	                url: window.location.href 
   996	             };
   997	             await navigator.share(shareData); 
   998	          } else {
   999	            throw new Error("Share API unavailable");
  1000	          }
  1001	      } catch (err) { 
  1002	          alert("Link copiado para a área de transferência!"); 
  1003	      }
  1004	  };
  1005	
  1006	  const handleProfileImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatar' | 'cover') => {
  1007	      if (e.target.files && e.target.files[0]) {
  1008	          const reader = new FileReader();
  1009	          reader.onload = async (ev) => {
  1010	              if (ev.target?.result) {
  1011	                  // Compress image to avoid local storage crash
  1012	                  const compressed = await compressImage(ev.target.result as string, 800, 0.7);
  1013	                  setEditProfileData(prev => ({...prev, [field]: compressed}));
  1014	              }
  1015	          };
  1016	          reader.readAsDataURL(e.target.files[0]);
  1017	      }
  1018	  };
  1019	
  1020	  const saveProfileChanges = () => {
  1021	      setUserProfile(editProfileData);
  1022	      setIsEditProfileOpen(false);
  1023	  };
  1024	
  1025	  // --- GESTURES ---
  1026	  useEffect(() => {
  1027	    if (isComposeOpen || activePostComments || activeSavePostId || overlayFeed || isSearching || isTagsModalOpen || isNotificationsOpen || activePostOptionsId || isEditProfileOpen || dialogConfig.isOpen || isProfileSearching) return;
  1028	    const el = containerRef.current; if (!el) return;
  1029	    
  1030	    const handleStart = (e: any) => { 
  1031	        if (e.target.closest('.carousel-no-swipe')) return; 
  1032	        if (e.target.closest('.no-swipe-zone')) return;
  1033	        
  1034	        touchRef.current.startX = e.touches[0].clientX; 
  1035	        touchRef.current.startY = e.touches[0].clientY; 
  1036	        touchRef.current.isDragging = false; 
  1037	        touchRef.current.isScrolling = false; 
  1038	        if (feedSliderRef.current) feedSliderRef.current.style.transition = 'none'; 
  1039	    };
  1040	    
  1041	    const handleMove = (e: any) => { 
  1042	        if (e.target.closest('.carousel-no-swipe')) return; 
  1043	        if (e.target.closest('.no-swipe-zone')) return;
  1044	        if (touchRef.current.isScrolling) return;
  1045	        
  1046	        const x = e.touches[0].clientX; const y = e.touches[0].clientY; const diffX = x - touchRef.current.startX; const diffY = y - touchRef.current.startY; 
  1047	        if (!touchRef.current.isDragging) { 
  1048	            if (Math.abs(diffY) > Math.abs(diffX)) { touchRef.current.isScrolling = true; return; }
  1049	            if (Math.abs(diffX) > 5 && Math.abs(diffX) > Math.abs(diffY)) { touchRef.current.isDragging = true; setIsDragging(true); } 
  1050	        } 
  1051	        if (touchRef.current.isDragging) { 
  1052	            if (e.cancelable) e.preventDefault(); 
  1053	            const currentOffset = activeTab === 'fit' ? 0 : -screenWidth; 
  1054	            let move = diffX; 
  1055	            if ((activeTab === 'fit' && diffX > 0) || (activeTab === 'fun' && diffX < 0)) { move = diffX * 0.3; } 
  1056	            if (feedSliderRef.current) feedSliderRef.current.style.transform = `translateX(${currentOffset + move}px)`; 
  1057	        } 
  1058	    };
  1059	    
  1060	    const handleEnd = (e: any) => { 
  1061	        setIsDragging(false); 
  1062	        if (!touchRef.current.isDragging) { if (feedSliderRef.current) { feedSliderRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'; feedSliderRef.current.style.transform = `translateX(${activeTab === 'fit' ? 0 : -screenWidth}px)`; } return; } 
  1063	        const diffX = e.changedTouches[0].clientX - touchRef.current.startX; const threshold = screenWidth * 0.15; 
  1064	        if (activeTab === 'fit' && diffX < -threshold) setActiveTab('fun'); else if (activeTab === 'fun' && diffX > threshold) setActiveTab('fit'); 
  1065	        touchRef.current.isDragging = false; 
  1066	        if (feedSliderRef.current) { feedSliderRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'; feedSliderRef.current.style.transform = `translateX(${activeTab === 'fit' ? 0 : -screenWidth}px)`; } 
  1067	    };
  1068	    
  1069	    el.addEventListener('touchstart', handleStart, { passive: false }); el.addEventListener('touchmove', handleMove, { passive: false }); el.addEventListener('touchend', handleEnd, { passive: false }); 
  1070	    return () => { el.removeEventListener('touchstart', handleStart); el.removeEventListener('touchmove', handleMove); el.removeEventListener('touchend', handleEnd); };
  1071	  }, [activeTab, screenWidth, currentView, isComposeOpen, activePostComments, activeSavePostId, overlayFeed, isSearching, isTagsModalOpen, isNotificationsOpen, activePostOptionsId, isEditProfileOpen, dialogConfig.isOpen, isProfileSearching]);
  1072	
  1073	  useEffect(() => { if (feedSliderRef.current) { feedSliderRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'; feedSliderRef.current.style.transform = `translateX(${activeTab === 'fit' ? 0 : -screenWidth}px)`; } }, [activeTab, screenWidth]);
  1074	
  1075	  // --- CAMERA & POST ---
  1076	  const takePhoto = () => { 
  1077	    if(!videoRef.current || !canvasRef.current) return; 
  1078	    const ctx = canvasRef.current.getContext('2d'); 
  1079	    if(!ctx) return;
  1080	    const w = videoRef.current.videoWidth;
  1081	    const h = videoRef.current.videoHeight;
  1082	    canvasRef.current.width = w; canvasRef.current.height = h; 
  1083	    if (isPlateMode) {
  1084	        const centerX = w / 2; const centerY = h / 2; const outerRadius = Math.min(w, h) * 0.4; const innerRadius = outerRadius * 0.6;
  1085	        ctx.filter = 'blur(15px)'; ctx.drawImage(videoRef.current, 0, 0, w, h); ctx.filter = 'none';
  1086	        const gradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, outerRadius);
  1087	        gradient.addColorStop(0, 'rgba(0,0,0,1)'); gradient.addColorStop(1, 'rgba(0,0,0,0)'); 
  1088	        ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
  1089	        ctx.globalCompositeOperation = 'destination-over'; ctx.drawImage(videoRef.current, 0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
  1090	    } else { ctx.drawImage(videoRef.current, 0, 0); }
  1091	    const canvas = canvasRef.current;
  1092	    if (canvas) {
  1093	        setNewPostImages(p => [...p, canvas.toDataURL('image/jpeg', 0.8)]); 
  1094	    }
  1095	    setIsCameraOpen(false); 
  1096	  };
  1097	  useEffect(() => { if(isCameraOpen) { navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(s => { if(videoRef.current) videoRef.current.srcObject = s; }).catch(e => console.log(e)); } }, [isCameraOpen]);
  1098	
  1099	  const handleNewPost = () => {
  1100	      if (newPostImages.length === 0) return;
  1101	      const newPost: Post = {
  1102	          id: Date.now(),
  1103	          user: userProfile.name,
  1104	          avatar: userProfile.avatar,
  1105	          images: newPostImages,
  1106	          description: newPostText,
  1107	          likes: 0,
  1108	          category: newPostCategory,
  1109	          tags: newPostTags.length > 0 ? newPostTags : ['diy'], 
  1110	          location: activeLocation, 
  1111	          time: "Agora", 
  1112	          isLiked: false, 
  1113	          showComments: false, 
  1114	          commentsList: []
  1115	      };
  1116	      setPosts(prev => [newPost, ...prev]);
  1117	      setNewPostText(''); setNewPostTags([]); setNewPostImages([]); setNewPostCategory('fit');
  1118	      setIsComposeOpen(false);
  1119	      if(currentView !== 'feed') setCurrentView('feed');
  1120	      setActiveTab(newPostCategory);
  1121	      setTimeout(() => {
  1122	          const ref = newPostCategory === 'fit' ? fitFeedScrollRef : funFeedScrollRef;
  1123	          if (ref.current) ref.current.scrollTo({ top: 0, behavior: 'smooth' });
  1124	      }, 100);
  1125	  };
  1126	
  1127	  const getThumbnailForCollection = (collectionId: string) => {
  1128	      const savedInCollection = savedPosts.filter(s => s.collection === collectionId).sort((a,b) => b.savedAt - a.savedAt);
  1129	      if (savedInCollection.length === 0) return null;
  1130	      const post = posts.find(p => p.id === savedInCollection[0].postId);
  1131	      return post ? post.images[0] : null;
  1132	  };
  1133	  
  1134	  const refreshFeed = async () => { setIsRefreshing(true); await new Promise(r => setTimeout(r, 1500)); setIsRefreshing(false); };
  1135	
  1136	  const renderFeedColumn = (category: 'fit' | 'fun', postsSource: Post[]) => { 
  1137	      const pList = filterPosts(category, postsSource); 
  1138	      return (
  1139	        <ElasticScroll 
  1140	            ref={category === 'fit' ? fitFeedScrollRef : funFeedScrollRef}
  1141	            onRefresh={refreshFeed} 
  1142	            isRefreshing={isRefreshing} 
  1143	            isEmpty={pList.length === 0}
  1144	            onScroll={handleFeedScroll}
  1145	            topSpacerHeight={180}
  1146	        >
  1147	          <div className="max-w-xl mx-auto pb-20">
  1148	             {currentView === 'feed' && (
  1149	               <div onClick={()=>setIsComposeOpen(true)} className="mx-4 md:mx-0 mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer active:scale-95 transition-transform">
  1150	                 <div className="w-11 h-11 rounded-full bg-gray-100 p-0.5 border"><img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=100" className="w-full h-full rounded-full object-cover"/></div>
  1151	                 <div className="flex-1"><span className="block text-xs font-bold text-gray-300 font-brand">{category === 'fit' ? 'O QUE VOCÊ COMEU HOJE?' : 'JÁ PODE COMER?'}</span><span className="block text-sm text-gray-500 font-bold font-brand mt-0.5">Postar refeição {category.toUpperCase()}...</span></div>
  1152	                 <div className={`${category==='fit'?'bg-green-50 text-green-600':'bg-orange-50 text-orange-500'} p-2.5 rounded-xl shadow-sm`}><Camera size={22}/></div>
  1153	               </div>
  1154	             )}
  1155	             {pList.length === 0 ? <div className="py-20 text-center text-gray-400 font-brand text-sm">Nada aqui ainda!</div> : pList.map(p => ( 
  1156	                <PostItem key={p.id} post={p} activeTab={activeTab} imageIndex={imageIndices[p.id]||0} setImageIndex={idx => setImageIndices({...imageIndices, [p.id]: idx})} onLike={toggleLike} onDoubleTap={handleDoubleTap} openComments={(pid) => setActivePostComments(pid)} openSave={(pid) => { toggleSavePost(pid); if (!savedPosts.some(s => s.postId === pid && s.collection === 'geral')) setActiveSavePostId(pid); }} openOptions={(pid, e) => { e.stopPropagation(); setActivePostOptionsId(pid); }} openShare={handleShare} likeAnimations={likeAnimationsMap[p.id] || []} isSaved={savedPosts.some(s => s.postId === p.id)} /> 
  1157	             ))}
  1158	          </div>
  1159	        </ElasticScroll>
  1160	      );
  1161	  };
  1162	
  1163	  return (
  1164	    <div className="bg-gray-50 h-screen font-sans text-gray-900 overflow-x-hidden" ref={containerRef}>
  1165	      <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  1166	      <style>{`.font-brand { font-family: 'Montserrat', sans-serif; } .no-scrollbar::-webkit-scrollbar { display: none; } .animate-slide-up { animation: slide-up 0.3s ease-out forwards; } @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }`}</style>
  1167	      
  1168	      {/* GLOBAL DIALOG */}
  1169	      <ConfirmationDialog 
  1170	          isOpen={dialogConfig.isOpen} 
  1171	          type={dialogConfig.type} 
  1172	          title={dialogConfig.title} 
  1173	          defaultValue={dialogConfig.defaultValue} 
  1174	          onConfirm={dialogConfig.onConfirm} 
  1175	          onCancel={dialogConfig.onCancel} 
  1176	      />
  1177	
  1178	      {/* HEADER */}
  1179	      <div className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 transition-transform duration-300" style={{ transform: headerVisible ? 'translateY(0)' : 'translateY(-100%)' }}>
  1180	          {isSearching || isProfileSearching ? (
  1181	              <div className="flex items-center px-4 h-16 gap-3">
  1182	                   <button onClick={() => { setIsSearching(false); setIsProfileSearching(false); }}><ArrowLeft size={24} className="text-gray-600"/></button>
  1183	                   <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2">
  1184	                       <Search size={18} className="text-gray-400"/>
  1185	                       <input autoFocus type="text" placeholder={isProfileSearching ? "Buscar no perfil..." : "Buscar..."} className="bg-transparent border-none outline-none w-full text-sm font-medium" onKeyDown={(e) => { if(e.key === 'Enter') handleSearch(e.currentTarget.value) }}/>
  1186	                   </div>
  1187	              </div>
  1188	          ) : (
  1189	             <>
  1190	                {currentView !== 'profile' ? (
  1191	                    <>
  1192	                        <div className="flex justify-between items-center px-4 h-16">
  1193	                            <div className="flex items-center gap-2 cursor-pointer" onClick={scrollToTop}>
  1194	                                <div className={`p-1.5 rounded-xl transition-colors ${activeTab==='fit'?'bg-green-100 text-green-600':'bg-orange-100 text-orange-600'}`}>{activeTab==='fit'?<Leaf size={22}/>:<Flame size={22}/>}</div>
  1195	                                <h1 className={`text-3xl tracking-tight font-brand ${activeTab==='fit'?'text-green-600':'text-orange-500'}`}>foo<span className="font-extrabold">me</span></h1>
  1196	                            </div>
  1197	                            <div className="flex gap-2">
  1198	                                <button onClick={() => setIsSearching(true)} className="p-2.5 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600"><Search size={20}/></button>
  1199	                                <button onClick={() => setIsNotificationsOpen(true)} className="p-2.5 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600 relative"><Bell size={20}/>{notifications.some(n=>!n.read) && <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"/>}</button>
  1200	                            </div>
  1201	                        </div>
  1202	                        <div className="pb-3">
  1203	                            <div className="px-4 mb-3"><div className="flex bg-gray-100 p-1 rounded-2xl relative"><button onClick={()=>setActiveTab('fit')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all ${activeTab==='fit'?'bg-white shadow-sm text-green-600 scale-100':'text-gray-400 scale-95'}`}><Salad size={16}/> FIT</button><button onClick={()=>setActiveTab('fun')} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all ${activeTab==='fun'?'bg-white shadow-sm text-orange-500 scale-100':'text-gray-400 scale-95'}`}><Pizza size={16}/> FUN</button></div></div>
  1204	                            <div className="flex items-center px-4 gap-3 relative">
  1205	                                <div className="relative z-50"><button onClick={() => setShowLocationMenu(!showLocationMenu)} className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 border border-transparent">{activeLocObj.icon}</button>{showLocationMenu && (<><div className="fixed inset-0 z-40" onClick={()=>setShowLocationMenu(false)}/><div className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 w-52 overflow-hidden z-50 origin-top-left">{locationsConfig.map(l => (<button key={l.id} onClick={()=>{setActiveLocation(l.id); setShowLocationMenu(false)}} className={`w-full text-left px-4 py-3.5 text-xs flex items-center gap-3 hover:bg-gray-50 ${activeLocation===l.id?'font-bold text-black bg-gray-50':'text-gray-500'}`}>{l.icon} {l.label}</button>))}</div></>)}</div>
  1206	                                <div className="w-px h-6 bg-gray-200"></div>
  1207	                                <div 
  1208	                                    className="flex overflow-x-auto gap-2 no-scrollbar pb-1 flex-1 touch-pan-x no-swipe-zone"
  1209	                                    onTouchStart={(e) => e.stopPropagation()} 
  1210	                                    onTouchMove={(e) => e.stopPropagation()}
  1211	                                >
  1212	                                    <button onClick={(e)=>{ e.stopPropagation(); toggleFeedTag('todos')}} className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] font-bold font-brand border transition-colors ${activeTags.includes('todos') ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-500 border-gray-200'}`}>Todos</button>
  1213	                                    {visibleTags.map(t => (<button key={t.id} onClick={(e)=>{ e.stopPropagation(); toggleFeedTag(t.id)}} className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] font-bold font-brand border transition-colors ${activeTags.includes(t.id) ? (activeTab==='fit'?'bg-green-600 text-white border-green-600':'bg-orange-500 text-white border-orange-500') : 'bg-white text-gray-500 border-gray-200'}`}>{t.label}</button>))}<button onClick={() => setIsTagsModalOpen(true)} className="px-3 py-1.5 rounded-full bg-gray-100 border border-gray-200 text-gray-500"><Plus size={14}/></button></div>
  1214	                            </div>
  1215	                        </div>
  1216	                    </>
  1217	                ) : (
  1218	                    <div className="flex items-center px-4 h-16 justify-center relative">
  1219	                         <h1 className="font-bold text-lg font-brand">Meu Perfil</h1>
  1220	                         <div className="absolute right-4 flex gap-2">
  1221	                             <button onClick={() => setIsProfileSearching(true)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600"><Search size={20}/></button>
  1222	                             <button onClick={() => setIsNotificationsOpen(true)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600 relative"><Bell size={20}/>{notifications.some(n=>!n.read) && <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"/>}</button>
  1223	                             <button onClick={() => {}} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600"><Settings size={20}/></button>
  1224	                         </div>
  1225	                    </div>
  1226	                )}
  1227	             </>
  1228	          )}
  1229	          {isSearching && recentSearches.length > 0 && !isProfileSearching && (
  1230	              <div className="absolute top-16 left-0 right-0 bg-white border-t border-gray-100 shadow-xl p-4 animate-fade-in z-50">
  1231	                  <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase">Recentes</h3>
  1232	                  {recentSearches.map((s, i) => (<div key={i} onClick={() => handleSearch(s)} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0 cursor-pointer hover:bg-gray-50"><Clock size={16} className="text-gray-400"/><span className="text-sm text-gray-700">{s}</span></div>))}
  1233	              </div>
  1234	          )}
  1235	      </div>
  1236	      
  1237	      {/* CONTENT */}
  1238	      <div className={`h-screen relative overflow-hidden`}>
  1239	         <div ref={feedSliderRef} className="flex w-[200vw] will-change-transform items-start h-full">
  1240	             <div className="w-screen px-0 md:px-4 h-full" style={{ height: '100%' }}>
  1241	                 {currentView === 'feed' && renderFeedColumn('fit', posts)}
  1242	                 {currentView === 'explore' && <div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><h2 className="text-lg font-bold font-brand mb-4 flex items-center gap-2"><TrendingUp size={18}/> Trending FIT</h2><div className="grid grid-cols-3 gap-1">{filterPosts('fit').slice(0, 9).map(p=><img key={p.id} onClick={()=>setOverlayFeed({title:`Trending FIT`, posts: filterPosts('fit'), initialPostId: p.id})} src={p.images?.[0]} className="w-full aspect-square object-cover bg-gray-100 rounded cursor-pointer active:opacity-80"/>)}</div><h2 className="text-lg font-bold font-brand mb-4 mt-8 flex items-center gap-2"><Star size={18}/> O que comer?</h2><div className="space-y-3 pb-24">{[{name: "Green House", rating: 4.9, dist: "0.5km", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400", cat: 'fit', type: "Salad Bar"}].filter(r=>r.cat==='fit').map((r,i)=><div key={i} className="flex gap-3 bg-white p-2 rounded-xl border shadow-sm"><img src={r.img} className="w-16 h-16 rounded-lg object-cover"/><div className="flex-1"><h3 className="font-bold text-sm">{r.name}</h3><p className="text-xs text-gray-500">{r.type}</p><div className="flex gap-2 text-xs font-bold mt-1"><span className="text-yellow-500">★ {r.rating}</span><span className="text-blue-500">{r.dist}</span></div></div></div>)}</div></div>}
  1243	                 {currentView === 'saved' && (<div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><div className="flex mb-6 border-b border-gray-200"><button onClick={()=>setProfileTab('collections')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='collections'?'border-black text-black':'border-transparent text-gray-400'}`}>Coleções</button><button onClick={()=>setProfileTab('likes')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='likes'?'border-black text-black':'border-transparent text-gray-400'}`}>Curtidos</button></div>{profileTab === 'collections' ? (<div className="grid grid-cols-2 gap-3 pb-24">{collections.map(c => { const thumb = getThumbnailForCollection(c.id); return (<div key={c.id} onTouchStart={() => { longPressTimer.current = setTimeout(() => handleCollectionLongPress(c), 600); }} onTouchMove={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onTouchEnd={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onClick={() => setOverlayFeed({title: c.name, posts: posts.filter(p => savedPosts.some(s => s.collection === c.id && s.postId === p.id)), initialPostId: null})} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-transform cursor-pointer"><div className="aspect-square bg-gray-100 rounded-xl mb-3 overflow-hidden relative">{thumb ? <img src={thumb} className="w-full h-full object-cover"/> : <div className="flex items-center justify-center h-full text-gray-300"><Folder size={32}/></div>}<div className="absolute inset-0 bg-black/10"/></div><h3 className="font-bold text-sm truncate font-brand">{c.name}</h3><p className="text-[10px] text-gray-500 font-bold">{savedPosts.filter(s=>s.collection===c.id).length} items</p></div>); })}<button onClick={handleCreateCollection} className="flex flex-col items-center justify-center bg-gray-50 p-3 rounded-2xl border-2 border-dashed border-gray-200 aspect-[3/4] gap-2 text-gray-400"><Plus size={24}/><span className="text-xs font-bold">Nova</span></button></div>) : (<div className="grid grid-cols-3 gap-1 pb-24">{posts.filter(p => p.isLiked && p.category === 'fun').map(p => (<img key={p.id} onClick={() => setOverlayFeed({title: 'Curtidos', posts: posts.filter(x=>x.isLiked && x.category==='fun'), initialPostId: p.id})} src={p.images[0]} className="w-full aspect-square object-cover rounded bg-gray-100 cursor-pointer active:opacity-80"/>))}</div>)}</div>)}
  1244	                 {currentView === 'profile' && (
  1245	                    <ElasticScroll 
  1246	                        ref={null} 
  1247	                        onRefresh={refreshFeed} 
  1248	                        isRefreshing={isRefreshing} 
  1249	                        isEmpty={false}
  1250	                        onScroll={handleFeedScroll}
  1251	                        topSpacerHeight={64}
  1252	                    >
  1253	                        <div className="pb-24">
  1254	                            <div className="relative mb-16">
  1255	                                <div className="h-32 w-full bg-gradient-to-r from-orange-100 to-amber-100 relative overflow-hidden">
  1256	                                    <img src={userProfile.cover} className="w-full h-full object-cover opacity-80"/>
  1257	                                </div>
  1258	                                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
  1259	                                    <div className="w-24 h-24 bg-white p-1 rounded-full shadow-lg">
  1260	                                        <img src={userProfile.avatar} className="w-full h-full object-cover rounded-full"/>
  1261	                                    </div>
  1262	                                </div>
  1263	                            </div>
  1264	                            <div className="text-center px-6">
  1265	                                <h2 className="text-xl font-bold font-brand">{userProfile.name}</h2>
  1266	                                <p className="text-gray-400 text-sm font-medium">{userProfile.handle}</p>
  1267	                                <p className="text-gray-600 text-sm mt-3 leading-relaxed">{userProfile.bio}</p>
  1268	                                
  1269	                                <button onClick={() => setIsEditProfileOpen(true)} className="mt-4 px-6 py-2 bg-gray-100 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-200 transition-colors">Editar Perfil</button>
  1270	                            </div>
  1271	                            
  1272	                            <div className="flex justify-center gap-8 mt-8 border-y border-gray-100 py-4 mx-4">
  1273	                                <div className="text-center">
  1274	                                    <div className="font-bold text-lg">{posts.filter(p=>p.user==="Você").length}</div>
  1275	                                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">Posts</div>
  1276	                                </div>
  1277	                                <div className="text-center">
  1278	                                    <div className="font-bold text-lg">124</div>
  1279	                                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">Seguidores</div>
  1280	                                </div>
  1281	                                <div className="text-center">
  1282	                                    <div className="font-bold text-lg">89</div>
  1283	                                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">Seguindo</div>
  1284	                                </div>
  1285	                            </div>
  1286	                            
  1287	                            <div className="mt-4 px-2">
  1288	                                <div className="flex items-center gap-2 mb-3 px-2">
  1289	                                    <Grid size={16} className="text-gray-400"/>
  1290	                                    <span className="text-xs font-bold text-gray-500 uppercase">Seus Posts</span>
  1291	                                </div>
  1292	                                <div className="grid grid-cols-3 gap-1">
  1293	                                    {posts.filter(p=>p.user==='Você').map(p => (
  1294	                                        <img key={p.id} onClick={()=>setOverlayFeed({title:"Seus Posts", posts: posts.filter(p=>p.user==='Você'), initialPostId: p.id})} src={p.images[0]} className="w-full aspect-square object-cover bg-gray-100 rounded cursor-pointer hover:opacity-90 transition-opacity"/>
  1295	                                    ))}
  1296	                                </div>
  1297	                                {posts.filter(p=>p.user==='Você').length === 0 && (
  1298	                                    <div className="text-center py-12 text-gray-400 text-sm">
  1299	                                        <p>Nenhum post ainda.</p>
  1300	                                        <button onClick={()=>setIsComposeOpen(true)} className="text-blue-500 font-bold mt-2">Criar agora</button>
  1301	                                    </div>
  1302	                                )}
  1303	                            </div>
  1304	                        </div>
  1305	                    </ElasticScroll>
  1306	                )}
  1307	             </div>
  1308	             
  1309	             <div className="w-screen px-0 md:px-4 h-full" style={{ height: '100%' }}>
  1310	                 {currentView === 'feed' && renderFeedColumn('fun', posts)}
  1311	                 {currentView === 'explore' && <div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><h2 className="text-lg font-bold font-brand mb-4 flex items-center gap-2"><TrendingUp size={18}/> Trending FUN</h2><div className="grid grid-cols-3 gap-1">{filterPosts('fun').slice(0, 9).map(p=><img key={p.id} onClick={()=>setOverlayFeed({title:`Trending FUN`, posts: filterPosts('fun'), initialPostId: p.id})} src={p.images?.[0]} className="w-full aspect-square object-cover bg-gray-100 rounded cursor-pointer active:opacity-80"/>)}</div><h2 className="text-lg font-bold font-brand mb-4 mt-8 flex items-center gap-2"><Star size={18}/> O que comer?</h2><div className="space-y-3 pb-24">{[{name: "Burger King", rating: 4.5, dist: "2.5km", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400", cat: 'fun', type: "Fast Food"}].filter(r=>r.cat==='fun').map((r,i)=><div key={i} className="flex gap-3 bg-white p-2 rounded-xl border shadow-sm"><img src={r.img} className="w-16 h-16 rounded-lg object-cover"/><div className="flex-1"><h3 className="font-bold text-sm">{r.name}</h3><p className="text-xs text-gray-500">{r.type}</p><div className="flex gap-2 text-xs font-bold mt-1"><span className="text-yellow-500">★ {r.rating}</span><span className="text-blue-500">{r.dist}</span></div></div></div>)}</div></div>}
  1312	                 {currentView === 'saved' && (<div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><div className="flex mb-6 border-b border-gray-200"><button onClick={()=>setProfileTab('collections')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='collections'?'border-black text-black':'border-transparent text-gray-400'}`}>Coleções</button><button onClick={()=>setProfileTab('likes')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='likes'?'border-black text-black':'border-transparent text-gray-400'}`}>Curtidos</button></div>{profileTab === 'collections' ? (<div className="grid grid-cols-2 gap-3 pb-24">{collections.map(c => { const thumb = getThumbnailForCollection(c.id); return (<div key={c.id} onTouchStart={() => { longPressTimer.current = setTimeout(() => handleCollectionLongPress(c), 600); }} onTouchMove={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onTouchEnd={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onClick={() => setOverlayFeed({title: c.name, posts: posts.filter(p => savedPosts.some(s => s.collection === c.id && s.postId === p.id)), initialPostId: null})} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-transform cursor-pointer"><div className="aspect-square bg-gray-100 rounded-xl mb-3 overflow-hidden relative">{thumb ? <img src={thumb} className="w-full h-full object-cover"/> : <div className="flex items-center justify-center h-full text-gray-300"><Folder size={32}/></div>}<div className="absolute inset-0 bg-black/10"/></div><h3 className="font-bold text-sm truncate font-brand">{c.name}</h3><p className="text-[10px] text-gray-500 font-bold">{savedPosts.filter(s=>s.collection===c.id).length} items</p></div>); })}<button onClick={handleCreateCollection} className="flex flex-col items-center justify-center bg-gray-50 p-3 rounded-2xl border-2 border-dashed border-gray-200 aspect-[3/4] gap-2 text-gray-400"><Plus size={24}/><span className="text-xs font-bold">Nova</span></button></div>) : (<div className="grid grid-cols-3 gap-1 pb-24">{posts.filter(p => p.isLiked && p.category === 'fun').map(p => (<img key={p.id} onClick={() => setOverlayFeed({title: 'Curtidos', posts: posts.filter(x=>x.isLiked && x.category==='fun'), initialPostId: p.id})} src={p.images[0]} className="w-full aspect-square object-cover rounded bg-gray-100 cursor-pointer active:opacity-80"/>))}</div>)}</div>)}
  1313	                 {currentView === 'profile' && <div className="p-6 text-center"><p className="text-gray-400">Arraste para mudar de modo</p></div>}
  1314	             </div>
  1315	         </div>
  1316	      </div>
  1317	
  1318	      {/* FOOTER */}
  1319	      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 py-2 pb-safe flex justify-around items-center z-40 transition-transform duration-300" style={{ transform: showFooter ? 'translateY(0)' : 'translateY(160%)' }}>
  1320	          <button onClick={scrollToTop} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform">{currentView === 'feed' ? (activeTab==='fit'?<Leaf className="text-green-600 w-6 h-6"/>:<Flame className="text-orange-500 w-6 h-6"/>) : (activeTab==='fit'?<Leaf className="text-gray-300 w-6 h-6"/>:<Flame className="text-gray-300 w-6 h-6"/>)}</button>
  1321	          <button onClick={() => { if (currentView === 'explore') setIsSearching(true); else { setCurrentView('explore'); window.scrollTo({top:0}); }}} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform"><Search className={`w-6 h-6 ${currentView === 'explore' ? 'text-black' : 'text-gray-300'}`}/></button>
  1322	          <div className="relative"><button onClick={() => setIsComposeOpen(true)} className={`p-4 -mt-12 rounded-full text-white shadow-lg border-4 border-white active:scale-90 transition-all ${activeTab==='fit'?'bg-green-600 shadow-green-200':'bg-orange-500 shadow-orange-200'}`}><Plus size={28}/></button></div>
  1323	          <button onClick={() => { setCurrentView('saved'); window.scrollTo({top:0}); }} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform"><Bookmark className={`w-6 h-6 ${currentView === 'saved' ? 'text-black fill-black' : 'text-gray-300'}`}/></button>
  1324	          <button onClick={() => { setCurrentView('profile'); window.scrollTo({top:0}); }} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform"><User className={`w-6 h-6 ${currentView === 'profile' ? 'text-black' : 'text-gray-300'}`}/></button>
  1325	      </div>
  1326	
  1327	      {/* MODALS & OVERLAYS */}
  1328	      {overlayFeed && (
  1329	          <FeedOverlay 
  1330	             title={overlayFeed.title} posts={overlayFeed.posts} initialPostId={overlayFeed.initialPostId} onClose={() => setOverlayFeed(null)}
  1331	             activeTab={activeTab} imageIndices={imageIndices} setImageIndices={setImageIndices} onLike={toggleLike} onDoubleTap={handleDoubleTap} openComments={setActivePostComments} openSave={(pid) => {toggleSavePost(pid); setActiveSavePostId(pid)}} openOptions={(pid, e) => { e.stopPropagation(); setActivePostOptionsId(pid); }} openShare={handleShare} likeAnimationsMap={likeAnimationsMap} savedPosts={savedPosts}
  1332	             isSearchFeed={overlayFeed.isSearch} onSearch={handleSearch}
  1333	          />
  1334	      )}
  1335	      
  1336	      <SwipeableModal isOpen={!!activePostComments} onClose={() => setActivePostComments(null)}>
  1337	        {activePostComments && (<div className="flex flex-col h-full"><div className="flex justify-between items-center px-4 pb-2 border-b border-gray-100 flex-shrink-0"><h3 className="font-bold text-center flex-1 font-brand">Comentários</h3><button onClick={() => setActivePostComments(null)}><X size={20} className="text-gray-400"/></button></div><div className="flex-1 p-4 space-y-4">{posts.find(p=>p.id===activePostComments)?.commentsList?.map(c => (<div key={c.id} className="text-sm flex gap-3"><div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0"/><div className="flex-1"><div className="flex items-baseline justify-between"><p><span className="font-bold mr-2 text-xs font-brand">{c.user}</span>{c.text}</p><button onClick={() => onLikeComment(activePostComments, c.id)} className="flex flex-col items-center text-[10px] text-gray-400 gap-0.5"><Heart size={14} className={c.isLiked ? 'fill-red-500 text-red-500' : ''}/>{c.likes > 0 && c.likes}</button></div><button onClick={() => onReply(activePostComments, c.id, c.user)} className="text-[10px] font-bold text-gray-400 mt-1 uppercase">Responder</button>{c.replies?.length > 0 && (<div><button onClick={()=>setExpandedReplies(p=>({...p, [`${activePostComments}-${c.id}`]: !p[`${activePostComments}-${c.id}`]}))} className="text-[10px] text-gray-500 font-bold mt-2 flex items-center gap-1"><div className="w-6 h-px bg-gray-300"/>{expandedReplies[`${activePostComments}-${c.id}`] ? "Ocultar" : `Ver ${c.replies.length}`} respostas</button>{expandedReplies[`${activePostComments}-${c.id}`] && c.replies.map(r => (<div key={r.id} className="flex gap-3 mt-3"><div className="w-6 h-6 rounded-full bg-gray-200 flex-shrink-0"/><div className="flex-1 flex justify-between"><p><span className="font-bold mr-2 text-xs font-brand">{r.user}</span>{r.text}</p><Heart size={12} className={`text-gray-400 ${r.isLiked ? 'fill-red-500 text-red-500' : ''}`} onClick={() => onLikeComment(activePostComments, r.id, true, c.id)}/></div></div>))}</div>)}</div></div>))}</div><div className="p-3 border-t bg-white pb-safe"><div className="flex gap-2 items-center bg-gray-50 p-2 rounded-full border"><input autoFocus type="text" placeholder={replyingToState[activePostComments] ? `Resposta...` : "Adicione um comentário..."} className="flex-1 bg-transparent border-none p-1 text-sm focus:ring-0 focus:outline-none" value={commentDrafts[activePostComments] || ''} onChange={(e) => setCommentDrafts({...commentDrafts, [activePostComments]: e.target.value})}/><button onClick={() => submitComment(activePostComments)} className="p-2 rounded-full bg-black text-white"><Send size={16}/></button></div></div></div>)}
  1338	      </SwipeableModal>
  1339	      
  1340	      <SwipeableModal isOpen={!!activeSavePostId} onClose={() => setActiveSavePostId(null)}>
  1341	        <div className="flex flex-col max-h-[50vh] bg-white rounded-t-[32px] overflow-hidden">
  1342	            <div className="px-6 pt-6 pb-2 shrink-0 bg-white z-20 flex justify-center border-b border-transparent">
  1343	                <h3 className="font-bold text-lg text-center font-brand">Salvar em...</h3>
  1344	            </div>
  1345	            <div className="px-4 pb-2 shrink-0 bg-white z-20">
  1346	                <button onClick={(e) => { e.stopPropagation(); handleCreateCollection(); }} className="w-full p-3 border-2 border-dashed border-gray-200 rounded-xl flex items-center gap-3 font-bold text-sm text-gray-500 hover:bg-gray-50 justify-center transition-colors">
  1347	                    <Plus size={18}/> Nova Coleção
  1348	                </button>
  1349	            </div>
  1350	            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2">
  1351	                <div className="mb-2">
  1352	                    <button onClick={(e) => { e.stopPropagation(); if(activeSavePostId) addToCollection(activeSavePostId, 'geral'); }} className="w-full p-4 bg-gray-100 rounded-xl flex items-center gap-3 font-bold text-sm hover:bg-gray-200 transition-colors">
  1353	                        <div className="p-2 bg-white rounded-lg shadow-sm"><Folder size={20}/></div>
  1354	                        Geral
  1355	                        {activeSavePostId && savedPosts.some(s => s.postId === activeSavePostId && s.collection === 'geral') && <Check className="ml-auto text-green-600" size={20}/>}
  1356	                    </button>
  1357	                </div>
  1358	                {collections.filter(c => !c.isSystem).map(c => (
  1359	                    <div key={c.id} className="flex items-center gap-2">
  1360	                        <button onClick={(e) => { e.stopPropagation(); if(activeSavePostId) addToCollection(activeSavePostId, c.id); }} className="flex-1 p-4 bg-gray-50 rounded-xl flex items-center gap-3 font-bold text-sm hover:bg-gray-100 transition-colors">
  1361	                            <div className="p-2 bg-white rounded-lg shadow-sm"><Folder size={20}/></div>
  1362	                            {c.name}
  1363	                            {activeSavePostId && savedPosts.some(s => s.postId === activeSavePostId && s.collection === c.id) && <Check className="ml-auto text-green-600" size={20}/>}
  1364	                        </button>
  1365	                        <button onClick={(e)=>{ e.stopPropagation(); handleRenameCollection(c.id, c.name); }} className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:text-gray-600 transition-colors"><Edit2 size={16}/></button>
  1366	                        <button onClick={(e)=>{ e.stopPropagation(); handleDeleteCollection(c.id); }} className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
  1367	                    </div>
  1368	                ))}
  1369	            </div>
  1370	        </div>
  1371	      </SwipeableModal>
  1372	      
  1373	      <SwipeableModal isOpen={isComposeOpen} onClose={() => setIsComposeOpen(false)}>
  1374	          <div className="p-6 h-full flex flex-col">
  1375	              <h2 className="text-xl font-bold mb-4 font-brand">Novo Post</h2>
  1376	              <div className="flex bg-gray-100 p-1 rounded-xl mb-4 flex-shrink-0"><button onClick={()=>setNewPostCategory('fit')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all ${newPostCategory==='fit'?'bg-white shadow text-green-600':'text-gray-400'}`}>FIT</button><button onClick={()=>setNewPostCategory('fun')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all ${newPostCategory==='fun'?'bg-white shadow text-orange-500':'text-gray-400'}`}>FUN</button></div>
  1377	              <div className="flex gap-3 overflow-x-auto pb-2 mb-4 no-scrollbar flex-shrink-0">{newPostImages.map((src, i) => (<div key={i} className="relative w-28 h-36 flex-shrink-0"><img src={src} className="w-full h-full object-cover rounded-2xl border border-gray-100"/><button onClick={()=>setNewPostImages(p=>p.filter((_,x)=>x!==i))} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1.5 backdrop-blur-sm"><X size={12}/></button></div>))}<button onClick={()=>setIsCameraOpen(true)} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><Camera size={24}/><span className="text-xs mt-1 font-bold font-brand">FOTO</span></button><button onClick={()=>{ if(fileInputRef.current) fileInputRef.current.click() }} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><ImageIcon size={24}/><span className="text-xs mt-1 font-bold font-brand">GALERIA</span></button></div>
  1378	              <textarea className="w-full p-4 bg-gray-50 rounded-2xl mb-4 text-sm focus:ring-2 focus:ring-gray-200 focus:outline-none resize-none flex-shrink-0" placeholder="Escreva uma legenda deliciosa..." rows={3} value={newPostText} onChange={e=>setNewPostText(e.target.value)}/>
  1379	              <div className="flex flex-wrap gap-2 mb-6 flex-shrink-0">
  1380	                  {getTopTags().map(t => (<button key={t.id} onClick={() => setNewPostTags(prev => prev.includes(t.id) ? prev.filter(x=>x!==t.id) : [...prev, t.id])} className={`px-3 py-1.5 text-xs rounded-lg border font-bold font-brand transition-colors ${newPostTags.includes(t.id) ? 'bg-gray-900 text-white border-transparent' : 'bg-white text-gray-500 border-gray-200'}`}>{t.label}</button>))}
  1381	                  <button onClick={()=>setShowCustomTagInput(!showCustomTagInput)} className="px-3 py-1.5 rounded-lg border bg-gray-50 text-xs font-bold font-brand flex items-center gap-1"><Plus size={12}/> Tag</button>
  1382	                  {showCustomTagInput && <div className="flex items-center gap-2 w-full animate-fade-in"><input type="text" autoFocus className="bg-gray-100 rounded px-2 py-1 text-xs border-none outline-none flex-1" placeholder="Nova tag..." value={customTagInput} onChange={e=>setCustomTagInput(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' && customTagInput) { setNewPostTags([...newPostTags, customTagInput]); setCustomTagInput(''); setShowCustomTagInput(false); } }}/><button onClick={() => { if(customTagInput) { setNewPostTags([...newPostTags, customTagInput]); setCustomTagInput(''); setShowCustomTagInput(false); }}} className="text-xs font-bold text-green-600">Add</button></div>}
  1383	              </div>
  1384	              <input type="file" multiple ref={fileInputRef} className="hidden" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files) Array.from(e.target.files).forEach((f: File) => { const r = new FileReader(); r.onloadend = () => setNewPostImages(p => [...p, r.result as string]); r.readAsDataURL(f); }) }}/>
  1385	              <div className="flex gap-3 mt-auto"><button onClick={()=>setIsComposeOpen(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold font-brand text-gray-500 hover:bg-gray-200">Cancelar</button><button onClick={handleNewPost} disabled={!newPostImages.length} className={`flex-[2] py-4 rounded-2xl font-bold font-brand text-white shadow-xl transition-all ${newPostCategory==='fit'?'bg-green-600 shadow-green-200':'bg-orange-500 shadow-orange-200'} disabled:opacity-50 disabled:shadow-none`}>Publicar</button></div>
  1386	          </div>
  1387	      </SwipeableModal>
  1388	      
  1389	      <SwipeableModal isOpen={isTagsModalOpen} onClose={() => setIsTagsModalOpen(false)}>
  1390	          <div className="flex flex-col h-full p-6">
  1391	              <div className="flex justify-between items-center mb-6">
  1392	                 <h3 className="font-bold text-lg font-brand">Explorar Tags</h3>
  1393	                 <div className="flex bg-gray-100 rounded-lg p-0.5">
  1394	                    <button onClick={()=>setTagSortMode('popular')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${tagSortMode==='popular'?'bg-white shadow text-black':'text-gray-400'}`}>Populares</button>
  1395	                    <button onClick={()=>setTagSortMode('alpha')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${tagSortMode==='alpha'?'bg-white shadow text-black':'text-gray-400'}`}>A-Z</button>
  1396	                 </div>
  1397	              </div>
  1398	              <div className="flex gap-2 mb-6">
  1399	                  <input 
  1400	                      type="text" 
  1401	                      placeholder="Criar nova tag..." 
  1402	                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-black transition-colors"
  1403	                      value={customTagInput}
  1404	                      onChange={e => setCustomTagInput(e.target.value)}
  1405	                  />
  1406	                  <button 
  1407	                      onClick={() => {
  1408	                          if (customTagInput.trim()) {
  1409	                              setCustomTags(prev => [...prev, customTagInput.trim()]);
  1410	                              setCustomTagInput('');
  1411	                          }
  1412	                      }}
  1413	                      className="bg-black text-white px-4 rounded-xl font-bold text-xs"
  1414	                  >
  1415	                      Criar
  1416	                  </button>
  1417	              </div>
  1418	              <div className="flex-1 overflow-y-auto">
  1419	                  <div className="flex flex-wrap gap-2">
  1420	                      {(tagSortMode === 'popular' 
  1421	                          ? getAllTags.sort((a,b) => {
  1422	                              const countA = posts.filter(p=>p.tags.includes(a.id)).length;
  1423	                              const countB = posts.filter(p=>p.tags.includes(b.id)).length;
  1424	                              return countB - countA;
  1425	                          }) 
  1426	                          : getAllTags.sort((a,b)=>a.label.localeCompare(b.label))
  1427	                      ).map(t => (
  1428	                          <button 
  1429	                            key={t.id} 
  1430	                            onClick={()=>{ toggleFeedTag(t.id); }} 
  1431	                            onContextMenu={(e) => { e.preventDefault(); if(!DEFAULT_TAGS.find(dt=>dt.id===t.id)) handleDeleteTag(t.id); }}
  1432	                            className={`px-3 py-1.5 border rounded-lg text-xs font-bold transition-colors ${activeTags.includes(t.id) ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200 active:bg-gray-100'}`}
  1433	                          >
  1434	                             {t.label}
  1435	                          </button>
  1436	                      ))}
  1437	                  </div>
  1438	              </div>
  1439	          </div>
  1440	      </SwipeableModal>
  1441	
  1442	      {/* EDIT PROFILE MODAL */}
  1443	      <SwipeableModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)}>
  1444	          <div className="flex flex-col h-full bg-white">
  1445	               <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
  1446	                   <h3 className="font-bold text-lg font-brand">Editar Perfil</h3>
  1447	                   <button onClick={saveProfileChanges} className="text-sm font-bold text-blue-600">Salvar</button>
  1448	               </div>
  1449	               <div className="flex-1 overflow-y-auto p-6">
  1450	                   <div className="mb-8">
  1451	                       <label className="block text-xs font-bold text-gray-400 uppercase mb-3">Foto de Capa</label>
  1452	                       <div className="h-32 w-full bg-gray-100 rounded-2xl overflow-hidden relative group cursor-pointer" onClick={() => coverInputRef.current?.click()}>
  1453	                           <img src={editProfileData.cover} className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity"/>
  1454	                           <div className="absolute inset-0 flex items-center justify-center">
  1455	                               <div className="bg-black/30 p-2 rounded-full text-white backdrop-blur-sm"><Upload size={20}/></div>
  1456	                           </div>
  1457	                           <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleProfileImageUpload(e, 'cover')}/>
  1458	                       </div>
  1459	                   </div>
  1460	                   
  1461	                   <div className="mb-8 flex justify-center">
  1462	                       <div className="relative">
  1463	                            <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden cursor-pointer group" onClick={() => avatarInputRef.current?.click()}>
  1464	                                 <img src={editProfileData.avatar} className="w-full h-full object-cover group-hover:opacity-60 transition-opacity"/>
  1465	                                 <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
  1466	                                      <Upload size={24} className="text-white drop-shadow-md"/>
  1467	                                 </div>
  1468	                            </div>
  1469	                            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleProfileImageUpload(e, 'avatar')}/>
  1470	                       </div>
  1471	                   </div>
  1472	
  1473	                   <div className="space-y-4">
  1474	                       <div>
  1475	                           <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nome</label>
  1476	                           <input type="text" value={editProfileData.name} onChange={e => setEditProfileData({...editProfileData, name: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-gray-200"/>
  1477	                       </div>
  1478	                       <div>
  1479	                           <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Bio</label>
  1480	                           <textarea rows={3} value={editProfileData.bio} onChange={e => setEditProfileData({...editProfileData, bio: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-gray-200 resize-none"/>
  1481	                       </div>
  1482	                   </div>
  1483	               </div>
  1484	          </div>
  1485	      </SwipeableModal>
  1486	      
  1487	      <SwipeableModal isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)}>
  1488	          <div className="flex flex-col h-full p-4">
  1489	              <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg font-brand">Notificações</h3><button onClick={() => setNotifications(notifications.map(n=>({...n, read: true})))} className="text-xs text-blue-500 font-bold">Marcar como lidas</button></div>
  1490	              <div className="space-y-2 overflow-y-auto">
  1491	                  {notifications.map(n => (
  1492	                      <div key={n.id} className={`flex items-start gap-3 p-3 rounded-xl ${n.read ? 'bg-white' : 'bg-blue-50'}`}>
  1493	                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${n.type==='like'?'bg-red-100 text-red-500':(n.type==='comment'?'bg-green-100 text-green-500':'bg-blue-100 text-blue-500')}`}>{n.type==='like'?<Heart size={18}/>:(n.type==='comment'?<MessageCircle size={18}/>:<User size={18}/>)}</div>
  1494	                          <div className="flex-1"><p className="text-sm">{n.text}</p><span className="text-xs text-gray-400">{n.time}</span></div>
  1495	                          {!n.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"/>}
  1496	                      </div>
  1497	                  ))}
  1498	              </div>
  1499	          </div>
  1500	      </SwipeableModal>
  1501	      
  1502	      {/* Dropdown Menu for Post Options */}
  1503	      {!!activePostOptionsId && (
  1504	          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
  1505	              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setActivePostOptionsId(null)}/>
  1506	              <div className="bg-white w-full max-w-sm rounded-t-2xl sm:rounded-2xl relative z-10 m-0 sm:m-4 overflow-hidden animate-scale-in shadow-2xl">
  1507	                  <div className="p-4 border-b border-gray-100">
  1508	                      <h3 className="font-bold text-center text-gray-900 text-sm">Opções</h3>
  1509	                  </div>
  1510	                  <div className="p-2 space-y-1">
  1511	                      <button className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-red-500"><AlertCircle size={18}/> Reportar</button>
  1512	                      <button className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-gray-700"><EyeOff size={18}/> Não tenho interesse</button>
  1513	                      <button className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-gray-700"><Copy size={18}/> Copiar Link</button>
  1514	                      <button onClick={() => { const p = posts.find(x=>x.id===activePostOptionsId); if(p) handleShare(p); setActivePostOptionsId(null); }} className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-gray-700"><Share size={18}/> Compartilhar fora</button>
  1515	                  </div>
  1516	              </div>
  1517	          </div>
  1518	      )}
  1519	
  1520	      {isCameraOpen && (<div className="fixed inset-0 z-[60] bg-black flex flex-col animate-fade-in"><div className="relative flex-1 overflow-hidden bg-black rounded-b-3xl"><video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"/><canvas ref={canvasRef} className="hidden"/>{isPlateMode && <div className="absolute inset-0 pointer-events-none z-10 backdrop-blur-[8px]" style={{maskImage:'radial-gradient(circle, transparent 35%, black 60%)', WebkitMaskImage:'radial-gradient(circle, transparent 35%, black 60%)'}}></div>}{isPlateMode && <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"><div className="w-[70vw] h-[70vw] border border-white/30 rounded-full shadow-[0_0_0_2000px_rgba(0,0,0,0.5)]"></div><div className="absolute top-8 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-white text-xs font-bold font-brand border border-white/10">Modo Prato</div></div>}</div><div className="h-44 flex flex-col justify-end pb-8 bg-black"><div className="flex justify-around items-center px-6"><button onClick={()=>setIsCameraOpen(false)} className="p-4 bg-gray-900 rounded-full text-white hover:bg-gray-800 transition-colors"><X size={24}/></button><button onClick={takePhoto} className="w-20 h-20 bg-white rounded-full border-4 border-gray-400 p-1 active:scale-95 transition-transform"><div className="w-full h-full bg-white rounded-full border-2 border-gray-200"></div></button><button onClick={() => setIsPlateMode(!isPlateMode)} className={`p-4 rounded-full transition-colors flex flex-col items-center gap-1 ${isPlateMode ? 'bg-yellow-400 text-black' : 'bg-gray-900 text-gray-400'}`}><Aperture size={24}/></button></div></div></div>)}
  1521	    </div>
  1522	  );
  1523	};
  1524	
  1525	export default App;