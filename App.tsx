import React, { useState, useEffect, useRef, useMemo, forwardRef } from 'react';
import { db, auth } from './firebase';
import { collection, onSnapshot, addDoc, updateDoc, doc, deleteDoc, query, orderBy, setDoc, getDocs, writeBatch } from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { 
  Heart, MessageCircle, Share2, Plus, Salad, Pizza, Search, Leaf, Flame, X, 
  ChefHat, Utensils, PartyPopper, Cookie, Sandwich, Globe, MapPin, Camera, 
  Image as ImageIcon, Aperture, Send, MoreHorizontal, Map as MapIcon, 
  User, Star, TrendingUp, Bookmark, Folder, Bell, ChevronLeft, ChevronRight,
  ArrowLeft, Clock, Trash2, Edit2, Check, Share, AlertCircle, EyeOff, Loader2,
  Copy, Settings, Grid, Upload
} from 'lucide-react';

// --- TYPES ---

interface Comment {
  id: number;
  user: string;
  text: string;
  likes: number;
  isLiked: boolean;
  replies: Comment[];
}

interface Post {
  id: number;
  user: string;
  avatar: string;
  images: string[];
  description: string;
  likes: number;
  category: 'fit' | 'fun' | 'mixed';
  tags: string[];
  location: string;
  time: string;
  isLiked: boolean;
  showComments: boolean;
  commentsList: Comment[];
}

interface TagConfig {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface Collection {
  id: string;
  name: string;
  isSystem?: boolean;
}

interface Notification {
    id: number;
    text: string;
    time: string;
    read: boolean;
    type: 'like' | 'comment' | 'follow';
    postId?: number;
}

interface UserProfile {
    name: string;
    handle: string;
    bio: string;
    avatar: string;
    cover: string;
}

// --- DADOS E CONFIGURAÇÕES ---
const DEFAULT_TAGS: TagConfig[] = [
  { id: 'todos', label: 'Todos', icon: null },
  { id: 'diy', label: 'DIY (Caseiro)', icon: <ChefHat className="w-3 h-3" /> },
  { id: 'restaurante', label: 'Restaurante', icon: <Utensils className="w-3 h-3" /> },
  { id: 'banquete', label: 'Banquete', icon: <PartyPopper className="w-3 h-3" /> },
  { id: 'doce', label: 'Doce', icon: <Cookie className="w-3 h-3" /> },
  { id: 'salgado', label: 'Salgado', icon: <Sandwich className="w-3 h-3" /> },
];

const locationsConfig = [
  { id: 'mundo', label: 'Mundo', icon: <Globe className="w-4 h-4"/> },
  { id: 'pais', label: 'Meu País', icon: <MapIcon className="w-4 h-4"/> },
  { id: 'cidade', label: 'Minha Cidade', icon: <MapPin className="w-4 h-4"/> },
];

const INITIAL_POSTS: Post[] = [
    { id: 1, user: "Julia_FitLife", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800", "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800"], description: "Salada colorida para o almoço! 🥗", likes: 124, category: 'fit', tags: ['diy', 'salgado'], location: 'cidade', time: "2h", isLiked: false, showComments: false, commentsList: [{id: 101, user: "Fit_Guy", text: "Que delícia!", likes: 10, isLiked: false, replies: []}, {id: 102, user: "Ana_S", text: "Receita?", likes: 5, isLiked: false, replies: []}] },
    { id: 2, user: "Burger_Fan", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800"], description: "Hambúrguer artesanal! 🍔", likes: 89, category: 'fun', tags: ['restaurante', 'salgado'], location: 'mundo', time: "4h", isLiked: false, showComments: false, commentsList: [] },
    { id: 3, user: "Chef_Ana", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800"], description: "Bolo de morango feito em casa 🍰", likes: 230, category: 'fun', tags: ['diy', 'doce'], location: 'cidade', time: "5h", isLiked: false, showComments: false, commentsList: [] },
    { id: 4, user: "Você", avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=100", images: ["https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800"], description: "Minha especialidade!", likes: 12, category: 'fit', tags: ['diy'], location: 'cidade', time: "1d", isLiked: false, showComments: false, commentsList: [] },
];

const INITIAL_NOTIFICATIONS: Notification[] = [
    { id: 1, text: "Fit_Guy curtiu sua foto.", time: "2min", read: false, type: 'like', postId: 1 },
    { id: 2, text: "Ana_S começou a seguir você.", time: "1h", read: false, type: 'follow' },
    { id: 3, text: "Chef_Ana comentou: 'Uau!'", time: "3h", read: true, type: 'comment', postId: 3 },
];

const INITIAL_PROFILE: UserProfile = {
    name: "Você",
    handle: "@voce",
    bio: "Apaixonado por gastronomia e aventuras culinárias! 🌮🥗",
    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200",
    cover: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=800"
};

// --- COMPONENTE SWIPEABLE MODAL ---
interface SwipeableModalProps {
    children: React.ReactNode;
    isOpen: boolean;
    onClose: () => void;
}

const SwipeableModal: React.FC<SwipeableModalProps> = ({ children, isOpen, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef({ startY: 0, currentY: 0, isDragging: false });

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            if (modalRef.current) modalRef.current.style.transform = 'translateY(0)';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleTouchStart = (e: React.TouchEvent) => {
        if (contentRef.current && contentRef.current.scrollTop > 0) return;
        dragRef.current.startY = e.touches[0].clientY;
        dragRef.current.isDragging = true;
        dragRef.current.currentY = 0;
        if(modalRef.current) modalRef.current.style.transition = 'none';
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!dragRef.current.isDragging) return;
        if (contentRef.current && contentRef.current.scrollTop > 0) {
            dragRef.current.isDragging = false;
            return;
        }
        const currentY = e.touches[0].clientY;
        const diff = currentY - dragRef.current.startY;
        let effectiveDiff = diff;
        if (diff < 0) { effectiveDiff = diff * 0.25; }
        if (e.cancelable && (diff > 0 || (diff < 0 && contentRef.current?.scrollTop === 0))) { e.preventDefault(); }
        dragRef.current.currentY = effectiveDiff;
        if (modalRef.current) modalRef.current.style.transform = `translateY(${effectiveDiff}px)`;
    };

    const handleTouchEnd = () => {
        if (!dragRef.current.isDragging) return;
        dragRef.current.isDragging = false;
        if (modalRef.current) {
            modalRef.current.style.transition = 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)';
            if (dragRef.current.currentY > 100) {
                modalRef.current.style.transform = `translateY(100%)`;
                setTimeout(onClose, 300);
            } else {
                modalRef.current.style.transform = `translateY(0)`;
            }
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}/>
            <div ref={modalRef} className="bg-white w-full max-w-md rounded-t-[32px] h-[90vh] flex flex-col relative z-10 shadow-2xl overflow-hidden will-change-transform animate-slide-up">
                <div className="w-full pt-3 pb-1 flex justify-center flex-shrink-0 touch-none z-20 bg-white cursor-grab active:cursor-grabbing" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
                    <div className="w-12 h-1.5 bg-gray-300/50 rounded-full"/>
                </div>
                <div ref={contentRef} className="flex-1 overflow-y-auto overscroll-contain flex flex-col" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
                    {children}
                </div>
            </div>
        </div>
    );
};

// --- DIALOG MODAL ---
interface ConfirmationDialogProps {
    isOpen: boolean;
    title: string;
    type: 'confirm' | 'prompt';
    defaultValue?: string;
    onConfirm: (value?: string) => void;
    onCancel: () => void;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({ isOpen, title, type, defaultValue, onConfirm, onCancel }) => {
    const [value, setValue] = useState(defaultValue || '');
    
    useEffect(() => {
        if (isOpen) setValue(defaultValue || '');
    }, [isOpen, defaultValue]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-dialog flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel}/>
             <div className="bg-white rounded-2xl w-full max-w-xs p-6 relative z-10 shadow-2xl animate-scale-in">
                 <h3 className="font-bold text-lg mb-4 text-center font-brand">{title}</h3>
                 {type === 'prompt' && (
                     <input 
                        autoFocus
                        type="text" 
                        value={value} 
                        onChange={e => setValue(e.target.value)}
                        className="w-full bg-gray-100 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-black outline-none mb-6"
                        placeholder="Digite aqui..."
                        onKeyDown={e => { if(e.key === 'Enter') onConfirm(value); }}
                     />
                 )}
                 {type === 'confirm' && (
                     <p className="text-gray-500 text-center text-sm mb-6">{defaultValue || 'Tem certeza? Esta ação não pode ser desfeita.'}</p>
                 )}
                 <div className="flex gap-3">
                     <button onClick={onCancel} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold text-sm text-gray-500 hover:bg-gray-200">Cancelar</button>
                     <button 
                        onClick={() => onConfirm(value)} 
                        className={`flex-1 py-3 rounded-xl font-bold text-sm text-white shadow-lg ${type==='confirm' ? 'bg-red-500 hover:bg-red-600' : 'bg-black hover:bg-gray-800'}`}
                     >
                        {type === 'confirm' ? 'Sim, excluir' : 'Confirmar'}
                     </button>
                 </div>
             </div>
        </div>
    );
};

// --- CARROSSEL ---
interface CarouselImageProps {
    post: Post;
    imageIndex: number;
    setImageIndex: (index: number) => void;
    onDoubleTap: (id: number) => void;
    likeAnimations: number[];
}

const CarouselImage: React.FC<CarouselImageProps> = ({ post, imageIndex, setImageIndex, onDoubleTap, likeAnimations }) => {
  const images = post.images || [];
  const multi = images.length > 1;
  const containerRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef({ startX: 0, startY: 0, width: 0, isDragging: false, isScrolling: false });

  useEffect(() => {
    if (containerRef.current) touchRef.current.width = containerRef.current.offsetWidth;
  }, []);

  useEffect(() => {
    if (containerRef.current) {
        containerRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
        containerRef.current.style.transform = `translateX(-${imageIndex * 100}%)`;
    }
  }, [imageIndex]);

  const handleStart = (clientX: number, clientY: number) => {
    if (multi) {
      touchRef.current.startX = clientX;
      touchRef.current.startY = clientY;
      touchRef.current.isDragging = false;
      touchRef.current.isScrolling = false;
      if (containerRef.current) {
          touchRef.current.width = containerRef.current.offsetWidth;
          containerRef.current.style.transition = 'none';
      }
    }
  };

  const handleMove = (clientX: number, clientY: number, e?: React.TouchEvent | MouseEvent) => {
    if (!multi || touchRef.current.isScrolling) return;
    if(e && 'touches' in e) e.stopPropagation();

    const diffX = clientX - touchRef.current.startX;
    const diffY = clientY - touchRef.current.startY;
    
    if (!touchRef.current.isDragging && Math.abs(diffY) > Math.abs(diffX)) {
        touchRef.current.isScrolling = true;
        return;
    }
    if (!touchRef.current.isDragging && Math.abs(diffX) > 5) touchRef.current.isDragging = true;
    
    if (touchRef.current.isDragging) {
        if (e && e.cancelable) e.preventDefault();
        const currentOffset = -(imageIndex * 100);
        const percent = (diffX / touchRef.current.width) * 100;
        let effectivePercent = percent;
        if ((imageIndex === 0 && diffX > 0) || (imageIndex === images.length - 1 && diffX < 0)) {
            effectivePercent = percent * 0.2; 
        }
        if (containerRef.current) containerRef.current.style.transform = `translateX(${currentOffset + effectivePercent}%)`;
    }
  };

  const handleEnd = (clientX: number) => {
    if (!multi) return;
    if (touchRef.current.isScrolling) { touchRef.current.isScrolling = false; return; }

    if (!touchRef.current.isDragging) {
        if (containerRef.current) {
             containerRef.current.style.transition = 'transform 0.3s ease';
             containerRef.current.style.transform = `translateX(-${imageIndex * 100}%)`;
        }
        return;
    }
    const diffX = clientX - touchRef.current.startX;
    const threshold = touchRef.current.width * 0.20;
    let newIndex = imageIndex;
    if (diffX < -threshold && imageIndex < images.length - 1) newIndex = imageIndex + 1;
    else if (diffX > threshold && imageIndex > 0) newIndex = imageIndex - 1;
    setImageIndex(newIndex);
    if (containerRef.current) {
        containerRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
        containerRef.current.style.transform = `translateX(-${newIndex * 100}%)`;
    }
    touchRef.current.isDragging = false;
  };

  return (
    <div 
      className={`relative aspect-square bg-gray-100 select-none overflow-hidden ${multi ? 'cursor-grab active:cursor-grabbing carousel-no-swipe' : ''}`}
      style={{ touchAction: 'pan-y' }}
      onDoubleClick={() => onDoubleTap(post.id)}
      onTouchStart={(e) => { e.stopPropagation(); handleStart(e.touches[0].clientX, e.touches[0].clientY); }}
      onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY, e)}
      onTouchEnd={(e) => { e.stopPropagation(); handleEnd(e.changedTouches[0].clientX); }}
      onMouseDown={(e) => { e.preventDefault(); handleStart(e.clientX, e.clientY); }}
      onMouseMove={(e) => { if(e.buttons === 1) handleMove(e.clientX, e.clientY); }}
      onMouseUp={(e) => handleEnd(e.clientX)}
      onMouseLeave={(e) => handleEnd(e.clientX)}
    >
      <div ref={containerRef} className="flex h-full w-full will-change-transform">
        {images.map((img, i) => (
            <div key={i} className="relative h-full min-w-full flex-shrink-0 w-full">
                <img src={img} className="w-full h-full object-cover pointer-events-none select-none" alt=""/>
            </div>
        ))}
      </div>
      {multi && <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-white z-10 pointer-events-none">{imageIndex + 1}/{images.length}</div>}
      
      {multi && imageIndex > 0 && (
          <button onClick={(e) => { e.stopPropagation(); setImageIndex(imageIndex - 1); }} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-full text-white z-20 hover:bg-black/50"><ChevronLeft size={20} /></button>
      )}
      {multi && imageIndex < images.length - 1 && (
          <button onClick={(e) => { e.stopPropagation(); setImageIndex(imageIndex + 1); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-black/30 backdrop-blur-sm rounded-full text-white z-20 hover:bg-black/50"><ChevronRight size={20} /></button>
      )}
      {multi && (<div className="absolute bottom-4 w-full flex justify-center gap-1.5 z-10">{images.map((_, i) => (<button key={i} onClick={(e) => { e.stopPropagation(); setImageIndex(i); }} className={`h-1.5 rounded-full transition-all duration-300 shadow-sm ${i===imageIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`}/>))}</div>)}
      
      {likeAnimations.map((timestamp) => (
          <div key={timestamp} className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <Heart className="w-24 h-24 text-white fill-white drop-shadow-xl animate-like"/>
          </div>
      ))}
    </div>
  );
};

// --- POST ITEM ---
interface PostItemProps {
    post: Post;
    activeTab: string;
    imageIndex: number;
    setImageIndex: (idx: number) => void;
    onLike: (id: number) => void;
    onDoubleTap: (id: number) => void;
    openComments: (id: number) => void;
    openSave: (id: number) => void;
    openOptions: (id: number, e: React.MouseEvent) => void;
    openShare: (post: Post) => void;
    likeAnimations: number[];
    isSaved: boolean;
    showCategoryBadge?: boolean;
}

const PostItem: React.FC<PostItemProps> = ({ post, activeTab, imageIndex, setImageIndex, onLike, onDoubleTap, openComments, openSave, openOptions, openShare, likeAnimations, isSaved, showCategoryBadge }) => {
  
  const badgeColor = post.category === 'mixed' ? 'bg-gradient-to-r from-green-50 to-orange-50 text-gray-800 border-gray-200' : post.category === 'fit' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100';

  const locLabel = (locationsConfig.find(l => l.id === post.location)?.label || "Mundo");
  const topComments = [...(post.commentsList || [])].sort((a,b) => b.likes - a.likes).slice(0, 2);

  return (
    <article id={`post-${post.id}`} className="bg-white md:rounded-2xl shadow-sm border-b md:border border-gray-100 overflow-hidden mb-3">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-10 h-10 rounded-full p-[2px] border bg-white ${post.category==='mixed' ? 'border-gray-800' : post.category==='fit'?'border-green-400':'border-orange-400'}`}>
            <img src={post.avatar} alt={post.user} className="w-full h-full rounded-full object-cover"/>
          </div>
          <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <h3 className="font-bold text-gray-900 text-sm leading-none font-brand">{post.user}</h3>
                {showCategoryBadge && (
                   <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border flex items-center gap-0.5 ${post.category === 'mixed' ? 'bg-gradient-to-r from-green-100 to-orange-100 text-gray-800 border-gray-300' : post.category === 'fit' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-orange-100 text-orange-700 border-orange-200'}`}>
                       {post.category === 'mixed' ? <><Leaf size={8}/> MIX <Flame size={8}/></> : post.category === 'fit' ? <Leaf size={8}/> : <Flame size={8}/>} {post.category === 'mixed' ? '' : post.category}
                   </span>
                )}
             </div>
            <span className="text-[11px] text-gray-500 flex items-center gap-1 font-medium leading-none mt-1">
                {post.location === 'mundo' ? <Globe className="w-3 h-3"/> : <MapPin className="w-3 h-3"/>} 
                {locLabel} • {post.time}
            </span>
          </div>
        </div>
        <button onClick={(e) => openOptions(post.id, e)} className="p-1"><MoreHorizontal className="w-6 h-6 text-gray-400"/></button>
      </div>
      <CarouselImage post={post} imageIndex={imageIndex} setImageIndex={setImageIndex} onDoubleTap={onDoubleTap} likeAnimations={likeAnimations}/>
      <div className="p-4 pb-4">
        <div className="flex items-center gap-5 mb-3">
          <button onClick={() => onLike(post.id)} className="active:scale-90 transition-transform"><Heart className={`w-7 h-7 transition-colors ${post.isLiked?'text-red-500 fill-red-500':'text-gray-900 stroke-[1.5]'}`}/></button>
          <button onClick={() => openComments(post.id)} className="active:scale-90 transition-transform"><MessageCircle className="w-7 h-7 stroke-[1.5] text-gray-900"/></button>
          <div className="flex ml-auto gap-4">
            <button onClick={() => openShare(post)} className="active:scale-90 transition-transform"><Share2 className="w-6 h-6 text-gray-900 stroke-[1.5]"/></button>
            <button onClick={() => openSave(post.id)} className="active:scale-90 transition-transform"><Bookmark className={`w-6 h-6 stroke-[1.5] ${isSaved ? 'fill-black text-black' : 'text-gray-900'}`}/></button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-2.5">
           {(post.tags || []).map(tagId => {
              const t = DEFAULT_TAGS.find(x=>x.id===tagId);
              const label = t ? t.label : tagId;
              const icon = t ? t.icon : null;
              if (label === 'Todos') return null;
              return <button key={tagId} onClick={(e)=>{ e.stopPropagation(); /* prevent feed tab switch */ }} className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border flex items-center gap-1 ${badgeColor}`}>{icon} {label}</button>
           })}
        </div>
        <div className="mb-2 text-sm text-gray-800 leading-snug">
            <span className="font-bold mr-2 font-brand">{post.user}</span>
            {post.type === 'food' && post.foodTags && post.foodTags.length > 0 && (
                <span className="text-gray-500 font-medium mr-2">comeu {post.foodTags.join(', ')}</span>
            )}
            {post.description}
        </div>
        {topComments.length > 0 && (
            <div className="mt-2 space-y-1">
                {topComments.map(c => (
                    <div key={c.id} className="text-xs text-gray-600 cursor-pointer" onClick={() => openComments(post.id)}>
                        <span className="font-bold text-gray-900 mr-1">{c.user}</span>
                        {c.text}
                    </div>
                ))}
            </div>
        )}
        {(post.commentsList || []).length > 2 && (
            <button onClick={() => openComments(post.id)} className="text-xs text-gray-400 mt-2 font-medium">
                Ver todos os {(post.commentsList || []).length} comentários
            </button>
        )}
      </div>
    </article>
  );
};

// --- FEED OVERLAY ---
interface FeedOverlayProps {
  title: string;
  posts: Post[];
  initialPostId: number | null;
  onClose: () => void;
  activeTab: string;
  imageIndices: Record<number, number>;
  setImageIndices: (indices: Record<number, number>) => void;
  onLike: (id: number) => void;
  onDoubleTap: (id: number) => void;
  openComments: (id: number) => void;
  openSave: (id: number) => void;
  openOptions: (id: number, e: React.MouseEvent) => void;
  openShare: (post: Post) => void;
  likeAnimationsMap: Record<number, number[]>;
  savedPosts: {postId: number, collection: string}[];
  isSearchFeed?: boolean;
  onSearch?: (q: string) => void;
}

const FeedOverlay: React.FC<FeedOverlayProps> = (props) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [searchVal, setSearchVal] = useState(props.title.replace('Busca: "', '').replace('"', ''));

    useEffect(() => {
        if (props.initialPostId && scrollRef.current) {
            const el = document.getElementById(`post-${props.initialPostId}`);
            if (el) el.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
    }, []);

    return (
        <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col animate-fade-in">
            <div className="bg-white px-4 h-14 flex items-center gap-4 border-b border-gray-200 shrink-0">
                <button onClick={props.onClose} className="p-2 hover:bg-gray-100 rounded-full">
                    <ArrowLeft size={24} />
                </button>
                {props.isSearchFeed ? (
                    <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2">
                       <Search size={18} className="text-gray-400"/>
                       <input 
                         type="text" 
                         value={searchVal}
                         onChange={(e) => setSearchVal(e.target.value)}
                         placeholder="Buscar..." 
                         className="bg-transparent border-none outline-none w-full text-sm font-medium"
                         onKeyDown={(e) => { if(e.key === 'Enter' && props.onSearch) props.onSearch(e.currentTarget.value) }}
                       />
                   </div>
                ) : (
                    <h2 className="font-bold font-brand text-lg truncate">{props.title}</h2>
                )}
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar pb-safe">
                <div className="max-w-xl mx-auto py-2">
                    {props.posts.length === 0 ? (
                        <div className="py-20 text-center text-gray-500 font-brand">Nenhum post encontrado.</div>
                    ) : (
                        props.posts.map(p => (
                            <PostItem 
                                key={p.id} 
                                post={p} 
                                activeTab={props.activeTab} 
                                imageIndex={props.imageIndices[p.id]||0} 
                                setImageIndex={idx => props.setImageIndices({...props.imageIndices, [p.id]: idx})} 
                                onLike={props.onLike} 
                                onDoubleTap={props.onDoubleTap} 
                                openComments={props.openComments} 
                                openSave={props.openSave} 
                                openOptions={props.openOptions}
                                openShare={props.openShare}
                                likeAnimations={props.likeAnimationsMap[p.id] || []} 
                                isSaved={props.savedPosts.some(s => s.postId === p.id)}
                                showCategoryBadge={true}
                            /> 
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

// --- ELASTIC SCROLL ---
interface ElasticScrollProps {
    children: React.ReactNode;
    onRefresh: () => Promise<void>;
    isRefreshing: boolean;
    isEmpty: boolean;
    onScroll?: (e: React.UIEvent<HTMLDivElement>) => void;
    topSpacerHeight?: number;
}

const ElasticScroll = forwardRef<HTMLDivElement, ElasticScrollProps>(({ children, onRefresh, isRefreshing, isEmpty, onScroll, topSpacerHeight = 180 }, ref) => {
    const internalRef = useRef<HTMLDivElement>(null);
    const [pullY, setPullY] = useState(0);
    const isDragging = useRef(false);
    const startY = useRef(0);
    const [showBottomMessage, setShowBottomMessage] = useState(false);

    // Sync ref
    useEffect(() => {
        if (!ref) return;
        if (typeof ref === 'function') {
            ref(internalRef.current);
        } else {
            ref.current = internalRef.current;
        }
    }, [ref]);

    const handleStart = (e: React.TouchEvent) => {
        if (internalRef.current) {
            startY.current = e.touches[0].clientY;
            isDragging.current = true;
        }
    };

    const handleMove = (e: React.TouchEvent) => {
        if (!isDragging.current) return;
        const currentY = e.touches[0].clientY;
        const diff = currentY - startY.current;

        // Top Pull (Refresh)
        if (diff > 0 && internalRef.current && internalRef.current.scrollTop <= 0) {
            if (e.cancelable) e.preventDefault(); 
            setPullY(diff * 0.25); 
        } 
        
        // Bottom Pull
        const maxScroll = (internalRef.current?.scrollHeight || 0) - (internalRef.current?.clientHeight || 0);
        const atBottom = maxScroll > 0 && Math.abs((internalRef.current?.scrollTop || 0) - maxScroll) < 5;
        
        if (diff < 0 && atBottom) {
             if (e.cancelable) e.preventDefault();
             setPullY(diff * 0.25); 
             if (!isEmpty) setShowBottomMessage(true);
        } else if (diff > 0) {
             setShowBottomMessage(false);
        }
    };

    const handleEnd = () => {
        isDragging.current = false;
        if (pullY > 70) {
            onRefresh();
        }
        setPullY(0);
        setTimeout(() => setShowBottomMessage(false), 2000);
    };

    return (
        <div 
            ref={internalRef}
            className="h-full overflow-y-auto no-scrollbar relative"
            style={{ touchAction: 'pan-y' }}
            onTouchStart={handleStart}
            onTouchMove={handleMove}
            onTouchEnd={handleEnd}
            onScroll={onScroll}
        >
            <div 
                className="absolute top-0 w-full flex justify-center pt-8 transition-all duration-200 z-10 pointer-events-none"
                style={{ 
                    transform: `translateY(${pullY > 0 ? pullY + 30 : 20}px)`,
                    opacity: pullY > 5 || isRefreshing ? 1 : 0
                }}
            >
                <div className="bg-white p-2 rounded-full shadow-md">
                     {isRefreshing ? <Loader2 className="animate-spin text-green-600" size={20}/> : <Leaf className={`text-gray-400 ${pullY > 70 ? 'rotate-180 transition-transform' : ''}`} size={20}/>}
                </div>
            </div>
            
            <div style={{ transform: `translateY(${pullY}px)`, transition: isDragging.current ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
                {/* Spacer to push content below the fixed header initially */}
                <div style={{ height: topSpacerHeight }} className="w-full shrink-0"/>
                {children}
                {!isEmpty && (
                    <div className={`pb-20 pt-4 text-center text-xs text-gray-400 font-brand opacity-80 transition-opacity duration-300 ${showBottomMessage ? 'opacity-100' : 'opacity-0'}`}>
                        Você chegou ao fim.
                    </div>
                )}
            </div>
        </div>
    );
});

// Helper to compress images
const compressImage = (dataUrl: string, maxWidth: number, quality: number): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = dataUrl;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ratio = maxWidth / img.width;
            canvas.width = maxWidth;
            canvas.height = img.height * ratio;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            } else {
                resolve(dataUrl);
            }
        };
        img.onerror = () => resolve(dataUrl);
    });
};

// --- APP ---
const App = () => {
  
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS); // Start with mock to not break UI immediately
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
  const [showMixedInSeparated, setShowMixedInSeparated] = useState(() => { try { return JSON.parse(localStorage.getItem('foome_show_mixed') || 'false'); } catch { return false; } });
  useEffect(() => { localStorage.setItem('foome_show_mixed', JSON.stringify(showMixedInSeparated)); }, [showMixedInSeparated]);
const [mixedModeEnabled, setMixedModeEnabled] = useState(() => {
    try { return JSON.parse(localStorage.getItem('foome_mixed_enabled') || 'false'); } catch { return false; }
  });
  const [hasPromptedMixed, setHasPromptedMixed] = useState(() => {
    try { return JSON.parse(localStorage.getItem('foome_prompted_mixed') || 'false'); } catch { return false; }
  });
  const [postType, setPostType] = useState<'instant' | 'post' | 'food'>(() => (localStorage.getItem('foome_last_post_type') as any) || 'post');
  const [foodTags, setFoodTags] = useState<string[]>([]);
  const [newFoodTag, setNewFoodTag] = useState('');
  const [undoInstantPost, setUndoInstantPost] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        await setDoc(doc(db, 'users', user.uid), userProfile, { merge: true });
      } else {
        
        signInAnonymously(auth).catch(err => {
          console.log("Auth failed, using local mock UID", err);
          let localUid = localStorage.getItem('foome_mock_uid');
          if (!localUid) {
            localUid = 'mock_' + Date.now();
            localStorage.setItem('foome_mock_uid', localUid);
          }
          setCurrentUser({ uid: localUid });
        });

      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    const q = query(collection(db, 'posts'), orderBy('id', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const p = snapshot.docs.map(doc => ({ id: doc.data().id, ...doc.data(), docId: doc.id })) as any;
      if (p.length > 0) setPosts(p);
      setLoadingPosts(false);
    });
    return () => unsub();
  }, [currentUser]);

  useEffect(() => {
    const seed = async () => {
      if (currentUser && loadingPosts === false) {
        const snap = await getDocs(collection(db, 'posts'));
        if (snap.empty) {
          const batch = writeBatch(db);
          INITIAL_POSTS.forEach(p => {
            const d = doc(collection(db, 'posts'));
            batch.set(d, { ...p, userId: currentUser.uid, docId: d.id });
          });
          await batch.commit();
        }
      }
    };
    seed();
  }, [currentUser, loadingPosts]);


  useEffect(() => {
      if (typeof window !== 'undefined') {
          try {
            
            localStorage.setItem('foome_saved_v8', JSON.stringify(savedPosts));
            localStorage.setItem('foome_collections_v9', JSON.stringify(collections));
            localStorage.setItem('foome_tags_v1', JSON.stringify(customTags));
            localStorage.setItem('foome_searches_v1', JSON.stringify(recentSearches));
            localStorage.setItem('foome_profile_v1', JSON.stringify(userProfile));
            localStorage.setItem('foome_mixed_enabled', JSON.stringify(mixedModeEnabled));
          } catch (e) {
              console.error("Storage Error", e);
          }
      }
  }, [savedPosts, collections, customTags, recentSearches, userProfile, mixedModeEnabled]);

  // UI STATE
  const [currentView, setCurrentView] = useState('feed'); 
  const [activeTab, setActiveTab] = useState<'fit' | 'fun' | 'mixed'>('fit');
  const [activeTags, setActiveTags] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('foome_last_tags')!) || ['todos']; } catch { return ['todos']; } }); 
  const [activeLocation, setActiveLocation] = useState(() => localStorage.getItem('foome_last_location') || 'mundo');
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [imageIndices, setImageIndices] = useState<Record<number, number>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<number, string>>({});
  const [replyingToState, setReplyingToState] = useState<Record<number, {id: number, user: string}>>({});
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [likeAnimationsMap, setLikeAnimationsMap] = useState<Record<number, number[]>>({});
  const [screenWidth, setScreenWidth] = useState(375);
  const [showFooter, setShowFooter] = useState(true);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // MODALS & OVERLAYS
  const [isSearching, setIsSearching] = useState(false);
  const [isProfileSearching, setIsProfileSearching] = useState(false);
  const [profileTab, setProfileTab] = useState<'collections' | 'likes'>('collections');
  const [overlayFeed, setOverlayFeed] = useState<{title: string, posts: Post[], initialPostId: number | null, isSearch?: boolean} | null>(null);
  const [activePostComments, setActivePostComments] = useState<string | null>(null);
  const [activeSavePostId, setActiveSavePostId] = useState<string | null>(null); 
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [undoToast, setUndoToast] = useState<{docId: string, timestamp: number} | null>(null);
const [hasPromptedInstant, setHasPromptedInstant] = useState(() => { try { return JSON.parse(localStorage.getItem('foome_prompted_instant') || 'false'); } catch { return false; } });

  const [isPlateMode, setIsPlateMode] = useState(false);


  const [isTagsModalOpen, setIsTagsModalOpen] = useState(false);
  const [tagSortMode, setTagSortMode] = useState<'popular' | 'alpha'>('popular');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [activePostOptionsId, setActivePostOptionsId] = useState<string | null>(null);
  
  // EDIT PROFILE
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editProfileData, setEditProfileData] = useState<UserProfile>(userProfile);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // NEW POST
  const [newPostText, setNewPostText] = useState('');
  const [newPostTags, setNewPostTags] = useState<string[]>([]);
  const [newPostImages, setNewPostImages] = useState<string[]>([]);
  const [newPostCategory, setNewPostCategory] = useState<'fit' | 'fun'>(() => (localStorage.getItem('foome_last_post_cat') as 'fit' | 'fun') || 'fit');
  const [customTagInput, setCustomTagInput] = useState('');
  const [showCustomTagInput, setShowCustomTagInput] = useState(false);
  useEffect(() => { localStorage.setItem('foome_last_location', activeLocation); }, [activeLocation]);
  useEffect(() => { localStorage.setItem('foome_last_tags', JSON.stringify(activeTags)); }, [activeTags]);
  useEffect(() => { localStorage.setItem('foome_last_post_cat', newPostCategory); }, [newPostCategory]);
  useEffect(() => { localStorage.setItem('foome_last_post_type', postType); }, [postType]);


  // DIALOG STATE
  const [dialogConfig, setDialogConfig] = useState<{isOpen: boolean, type: 'confirm'|'prompt', title: string, defaultValue?: string, onConfirm: (val?: string) => void, onCancel: () => void}>({
      isOpen: false, type: 'confirm', title: '', onConfirm: () => {}, onCancel: () => {}
  });

  // REFS
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const touchRef = useRef({ startX: 0, startY: 0, isDragging: false, isScrolling: false });
  const containerRef = useRef<HTMLDivElement>(null);
  const feedSliderRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(0);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fitFeedScrollRef = useRef<HTMLDivElement>(null);
  const funFeedScrollRef = useRef<HTMLDivElement>(null);

  // --- HELPERS ---

  const getAllTags = useMemo(() => {
      const allTags = [...DEFAULT_TAGS.filter(t => t.id !== 'todos')];
      // Add custom created tags
      customTags.forEach(t => {
          if (!allTags.find(dt => dt.id === t)) allTags.push({ id: t, label: t });
      });
      // Add tags from posts
      const usedTags = new Set<string>();
      posts.forEach(p => p.tags.forEach(t => usedTags.add(t)));
      usedTags.forEach(t => {
          if (!allTags.find(dt => dt.id === t)) allTags.push({ id: t, label: t });
      });
      return allTags;
  }, [posts, customTags]);

  const getTopTags = () => {
      const counts: Record<string, number> = {};
      posts.forEach(p => p.tags.forEach(t => counts[t] = (counts[t] || 0) + 1));
      return getAllTags
          .sort((a,b) => (counts[b.id] || 0) - (counts[a.id] || 0))
          .slice(0, 5);
  };
  
  // Combine Active Tags + Top Tags for the header list
  const visibleTags = useMemo(() => {
      const top = getTopTags();
      const active = activeTags.filter(t => t !== 'todos').map(id => getAllTags.find(t => t.id === id)).filter(Boolean) as TagConfig[];
      const combined = new Map<string, TagConfig>();
      active.forEach(t => combined.set(t.id, t));
      top.forEach(t => combined.set(t.id, t));
      return Array.from(combined.values());
  }, [activeTags, posts, customTags]);

  useEffect(() => {
    const handleResize = () => setScreenWidth(typeof window !== 'undefined' ? window.innerWidth : 375);
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => { window.removeEventListener('resize', handleResize); };
  }, []);
  
  // Scroll visibility handler
  const handleFeedScroll = (e: React.UIEvent<HTMLDivElement>) => {
     const currentY = e.currentTarget.scrollTop;
     const diff = currentY - scrollRef.current;
     if (diff > 10 && currentY > 50) { // Scrolling Down
         setHeaderVisible(false);
         setShowFooter(false);
     } else if (diff < -10) { // Scrolling Up
         setHeaderVisible(true);
         setShowFooter(true);
     }
     scrollRef.current = currentY;
  };

  // --- ACTIONS ---

  const scrollToTop = () => {
    if (currentView !== 'feed') {
        setCurrentView('feed');
    }
    const ref = activeTab === 'fit' ? fitFeedScrollRef : funFeedScrollRef;
    if (ref.current) {
        ref.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // Also scroll window to top in case
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Reset header visibility
    setHeaderVisible(true);
    setShowFooter(true);
  };

  const toggleLike = (pid: number) => { setPosts(p => p.map(x => x.id===pid ? {...x, isLiked:!x.isLiked, likes:!x.isLiked?x.likes+1:x.likes-1} : x)); };
  
  const handleDoubleTap = (pid: number) => { 
      setPosts(p => p.map(x => x.id===pid ? (x.isLiked ? x : {...x, isLiked: true, likes: x.likes+1}) : x)); 
      setLikeAnimationsMap(prev => ({ ...prev, [pid]: [...(prev[pid] || []), Date.now() + Math.random()] }));
  };
  
  const onLikeComment = (pid: number, cid: number, isReply: boolean = false, parentId: number | null = null) => { 
      setPosts(prev => prev.map(post => { 
          if (post.id !== pid) return post; 
          const toggle = (c: Comment) => ({...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1}); 
          let newList = [...post.commentsList]; 
          if (isReply && parentId !== null) {
              newList = newList.map(c => c.id === parentId ? {...c, replies: c.replies.map(r => r.id === cid ? toggle(r) : r)} : c); 
          } else {
              newList = newList.map(c => c.id === cid ? toggle(c) : c); 
          }
          return {...post, commentsList: newList}; 
      })); 
  };
  
  const onReply = (pid: number, cid: number, user: string) => { 
      setReplyingToState(prev => ({...prev, [pid]: { id: cid, user }}));
      setCommentDrafts(prev => ({...prev, [pid]: `@${user} `})); 
      setExpandedReplies(p => ({...p, [`${pid}-${cid}`]: true}));
  };
  
  const submitComment = (pid: number) => { 
      const txt = commentDrafts[pid]; 
      if(!txt?.trim()) return; 
      
      const newComment: Comment = { id: Date.now(), user: "Você", text: txt, likes: 0, isLiked: false, replies: [] }; 
      const replyInfo = replyingToState[pid];

      setPosts(prev => prev.map(p => { 
          if (p.id !== pid) return p; 
          let updatedList = [...(p.commentsList || [])]; 
          if (replyInfo && (txt.includes(`@${replyInfo.user}`))) {
             updatedList = updatedList.map(c => {
                 if(c.id === replyInfo.id) return { ...c, replies: [...c.replies, newComment] };
                 if(c.replies.some(r => r.id === replyInfo.id)) return { ...c, replies: [...c.replies, newComment] };
                 return c;
             });
          } else {
             updatedList.push(newComment); 
          }
          return { ...p, commentsList: updatedList }; 
      })); 
      setCommentDrafts({...commentDrafts,[pid]:''}); 
      setReplyingToState(prev => { const n = {...prev}; delete n[pid]; return n; });
  };
  
  const toggleSavePost = (postId: number) => {
      const isSaved = savedPosts.some(s => s.postId === postId && s.collection === 'geral');
      if (isSaved) {
           setSavedPosts(savedPosts.filter(s => !(s.postId === postId && s.collection === 'geral')));
      } else {
           setSavedPosts([...savedPosts, { postId, collection: 'geral', savedAt: Date.now() }]);
      }
  };

  const addToCollection = (postId: number, collectionId: string) => {
       if (savedPosts.some(s => s.postId === postId && s.collection === collectionId)) {
           setSavedPosts(savedPosts.filter(s => !(s.postId === postId && s.collection === collectionId)));
       } else {
           setSavedPosts([...savedPosts, { postId, collection: collectionId, savedAt: Date.now() }]);
       }
  };
  
  const openDialog = (type: 'confirm'|'prompt', title: string, defaultValue = '', onConfirm: (val?: string) => void) => {
      setDialogConfig({
          isOpen: true,
          type,
          title,
          defaultValue,
          onConfirm: (val) => { onConfirm(val); setDialogConfig(prev => ({...prev, isOpen: false})); },
          onCancel: () => setDialogConfig(prev => ({...prev, isOpen: false}))
      });
  };

  const handleCreateCollection = () => { 
      openDialog('prompt', 'Nova Coleção', '', (name) => {
          if (name && name.trim()) {
              const id = name.trim().toLowerCase().replace(/\s/g,'_') + Date.now();
              setCollections(prev => [...prev, { id, name: name.trim() }]); 
          }
      });
  };
  
  const handleDeleteCollection = (id: string) => { 
      openDialog('confirm', 'Excluir coleção?', '', () => {
          setCollections(prev => prev.filter(c => c.id !== id)); 
          setSavedPosts(prev => prev.filter(s => s.collection !== id)); 
      });
  };
  
  const handleRenameCollection = (id: string, currentName: string) => { 
      openDialog('prompt', 'Renomear Coleção', currentName, (newName) => {
          if(newName && newName.trim()) {
              setCollections(prev => prev.map(c => c.id === id ? {...c, name: newName.trim()} : c)); 
          }
      });
  };
  
  const handleDeleteTag = (tag: string) => {
      openDialog('confirm', `Excluir tag "${tag}"?`, '', () => {
          setCustomTags(customTags.filter(t => t !== tag));
          if (activeTags.includes(tag)) toggleFeedTag(tag);
      });
  };

  const handleCollectionLongPress = (c: Collection) => {
      if (c.isSystem) return;
      openDialog('confirm', `Gerenciar "${c.name}"?`, '', () => {
          setTimeout(() => {
             handleRenameCollection(c.id, c.name);
          }, 100);
      });
  };

  const toggleFeedTag = (id: string) => {
      if (id === 'todos') {
          setActiveTags(['todos']);
      } else {
          setActiveTags(prev => {
              const withoutTodos = prev.filter(t => t !== 'todos');
              if (withoutTodos.includes(id)) {
                  const remains = withoutTodos.filter(t => t !== id);
                  return remains.length === 0 ? ['todos'] : remains;
              } else {
                  return [...withoutTodos, id];
              }
          });
      }
  };
  
  const filterPosts = (cat: 'fit' | 'fun' | 'mixed', sourcePosts = posts) => sourcePosts.filter(p => { 
    const matchesCat = cat === 'mixed' ? true : (p.category === cat || (showMixedInSeparated && p.category === 'mixed'));
    const hasTags = activeTags.includes('todos') || activeTags.every(activeTag => (p.tags || []).includes(activeTag)); 
    let matchesLoc = true; 
    if (activeLocation === 'pais') matchesLoc = ['pais', 'cidade'].includes(p.location); 
    if (activeLocation === 'cidade') matchesLoc = p.location === 'cidade'; 
    return matchesCat && hasTags && matchesLoc; 
});
  const activeLocObj = locationsConfig.find(l => l.id === activeLocation) || locationsConfig[0];

  const handleSearch = (query: string) => {
      if(query.trim().length > 0 && !recentSearches.includes(query)) {
          setRecentSearches(prev => [query, ...prev].slice(0, 5));
      }
      const lowerQ = query.toLowerCase();
      // If we are in profile search mode, filter by current user only
      const targetPosts = isProfileSearching 
          ? posts.filter(p => p.user === userProfile.name)
          : posts;

      const results = targetPosts.filter(p => p.description.toLowerCase().includes(lowerQ) || p.tags.some(t => t.toLowerCase().includes(lowerQ)) || p.commentsList.some(c => c.text.toLowerCase().includes(lowerQ)));
      setOverlayFeed({ 
          title: isProfileSearching ? `Busca em Perfil: "${query}"` : `Busca: "${query}"`, 
          posts: results, 
          initialPostId: null, 
          isSearch: true 
      });
      setIsSearching(false);
      setIsProfileSearching(false);
  };

  const handleShare = async (post: Post) => {
      try { 
          if (navigator.share && window.isSecureContext) {
             const shareData = { 
                title: `Foome - ${post.user}`, 
                text: post.description, 
                url: window.location.href 
             };
             await navigator.share(shareData); 
          } else {
            throw new Error("Share API unavailable");
          }
      } catch (err) { 
          alert("Link copiado para a área de transferência!"); 
      }
  };

  const handleProfileImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatar' | 'cover') => {
      if (e.target.files && e.target.files[0]) {
          const reader = new FileReader();
          reader.onload = async (ev) => {
              if (ev.target?.result) {
                  // Compress image to avoid local storage crash
                  const compressed = await compressImage(ev.target.result as string, 800, 0.7);
                  setEditProfileData(prev => ({...prev, [field]: compressed}));
              }
          };
          reader.readAsDataURL(e.target.files[0]);
      }
  };

  const saveProfileChanges = () => {
      setUserProfile(editProfileData);
      setIsEditProfileOpen(false);
  };

  // --- GESTURES ---
  useEffect(() => {
    if (isComposeOpen || activePostComments || activeSavePostId || overlayFeed || isSearching || isTagsModalOpen || isNotificationsOpen || activePostOptionsId || isEditProfileOpen || dialogConfig.isOpen || isProfileSearching) return;
    const el = containerRef.current; if (!el) return;
    
    const handleStart = (e: any) => { 
        if (e.target.closest('.carousel-no-swipe')) return; 
        if (e.target.closest('.no-swipe-zone')) return;
        
        touchRef.current.startX = e.touches[0].clientX; 
        touchRef.current.startY = e.touches[0].clientY; 
        touchRef.current.isDragging = false; 
        touchRef.current.isScrolling = false; 
        if (feedSliderRef.current) feedSliderRef.current.style.transition = 'none'; 
    };
    
    const handleMove = (e: any) => { 
        if (e.target.closest('.carousel-no-swipe')) return; 
        if (e.target.closest('.no-swipe-zone')) return;
        if (touchRef.current.isScrolling) return;
        
        const x = e.touches[0].clientX; const y = e.touches[0].clientY; const diffX = x - touchRef.current.startX; const diffY = y - touchRef.current.startY; 
        if (!touchRef.current.isDragging) { 
            if (Math.abs(diffY) > Math.abs(diffX)) { touchRef.current.isScrolling = true; return; }
            if (Math.abs(diffX) > 5 && Math.abs(diffX) > Math.abs(diffY)) { touchRef.current.isDragging = true; setIsDragging(true); } 
        } 
        if (touchRef.current.isDragging) { 
            if (e.cancelable) e.preventDefault(); 
            const currentOffset = activeTab === 'fit' ? 0 : -screenWidth; 
            let move = diffX; 
            if ((activeTab === 'fit' && diffX > 0) || (activeTab === 'fun' && diffX < 0)) { move = diffX * 0.3; } 
            if (feedSliderRef.current) feedSliderRef.current.style.transform = `translateX(${currentOffset + move}px)`; 
        } 
    };
    
    const handleEnd = (e: any) => { 
        setIsDragging(false); 
        if (!touchRef.current.isDragging) { if (feedSliderRef.current) { feedSliderRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'; feedSliderRef.current.style.transform = `translateX(${activeTab === 'fun' ? -screenWidth : 0}px)`; } return; } 
        const diffX = e.changedTouches[0].clientX - touchRef.current.startX; const threshold = screenWidth * 0.15; 
        if (activeTab === 'fit' && diffX < -threshold) setActiveTab('fun'); else if (activeTab === 'fun' && diffX > threshold) setActiveTab('fit'); 
        touchRef.current.isDragging = false; 
        if (feedSliderRef.current) { feedSliderRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'; feedSliderRef.current.style.transform = `translateX(${activeTab === 'fun' ? -screenWidth : 0}px)`; } 
    };
    
    el.addEventListener('touchstart', handleStart, { passive: false }); el.addEventListener('touchmove', handleMove, { passive: false }); el.addEventListener('touchend', handleEnd, { passive: false }); 
    return () => { el.removeEventListener('touchstart', handleStart); el.removeEventListener('touchmove', handleMove); el.removeEventListener('touchend', handleEnd); };
  }, [activeTab, screenWidth, currentView, isComposeOpen, activePostComments, activeSavePostId, overlayFeed, isSearching, isTagsModalOpen, isNotificationsOpen, activePostOptionsId, isEditProfileOpen, dialogConfig.isOpen, isProfileSearching]);

  useEffect(() => { if (feedSliderRef.current) { feedSliderRef.current.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)'; feedSliderRef.current.style.transform = `translateX(${activeTab === 'fun' ? -screenWidth : 0}px)`; } }, [activeTab, screenWidth]);

  // --- CAMERA & POST ---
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
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (postType === 'instant') {
            const newPost = {
                id: Date.now(),
                user: userProfile.name,
                userId: currentUser?.uid || 'anon',
                avatar: userProfile.avatar,
                images: [dataUrl],
                description: '',
                likes: 0,
                category: newPostCategory,
                tags: [], 
                location: activeLocation, 
                time: "Agora", 
                type: 'instant',
                foodTags: [],
                commentsList: []
            };
            try {
                const docRef = await addDoc(collection(db, 'posts'), newPost);
                setUndoToast({ docId: docRef.id, timestamp: Date.now() });
                
                // Hide undo toast after 5s
                setTimeout(() => {
                    setUndoToast(prev => prev && prev.docId === docRef.id ? null : prev);
                }, 5000);
            } catch (e) {
                console.error("Error posting instant:", e);
            }
            if(currentView !== 'feed') setCurrentView('feed');
            if (newPostCategory !== 'mixed') setActiveTab(newPostCategory);
            setTimeout(() => {
                const ref = newPostCategory === 'fit' ? fitFeedScrollRef : funFeedScrollRef;
                if (ref.current) ref.current.scrollTo({ top: 0, behavior: 'smooth' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 100);
        } else {
            setNewPostImages(p => [...p, dataUrl]); 
        }
    }
    setIsCameraOpen(false); 
  };
  useEffect(() => { if(isCameraOpen) { navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(s => { if(videoRef.current) videoRef.current.srcObject = s; }).catch(e => console.log(e)); } }, [isCameraOpen]);

  
  const handleNewPost = () => {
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
  };


  const getThumbnailForCollection = (collectionId: string) => {
      const savedInCollection = savedPosts.filter(s => s.collection === collectionId).sort((a,b) => b.savedAt - a.savedAt);
      if (savedInCollection.length === 0) return null;
      const post = posts.find(p => p.id === savedInCollection[0].postId);
      return post ? post.images[0] : null;
  };
  
  const refreshFeed = async () => { setIsRefreshing(true); await new Promise(r => setTimeout(r, 1500)); setIsRefreshing(false); };

  const renderFeedColumn = (category: 'fit' | 'fun' | 'mixed', postsSource: Post[]) => { 
      const pList = filterPosts(category, postsSource); 
      return (
        <ElasticScroll 
            ref={category === 'fit' ? fitFeedScrollRef : funFeedScrollRef}
            onRefresh={refreshFeed} 
            isRefreshing={isRefreshing} 
            isEmpty={pList.length === 0}
            onScroll={handleFeedScroll}
            topSpacerHeight={180}
        >
          <div className="max-w-xl mx-auto pb-20">
             {currentView === 'feed' && (
               <div onClick={()=>{ if(postType === 'instant') { setIsCameraOpen(true); } else { setIsComposeOpen(true); } }} className="mx-4 md:mx-0 mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer active:scale-95 transition-transform">
                 <div className="w-11 h-11 rounded-full bg-gray-100 p-0.5 border"><img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=100" className="w-full h-full rounded-full object-cover"/></div>
                 <div className="flex-1"><span className="block text-xs font-bold text-gray-300 font-brand">{category === 'fit' ? 'O QUE VOCÊ COMEU HOJE?' : 'JÁ PODE COMER?'}</span><span className="block text-sm text-gray-500 font-bold font-brand mt-0.5">Postar refeição {category.toUpperCase()}...</span></div>
                 <div className={`${category==='fit'?'bg-green-50 text-green-600':'bg-orange-50 text-orange-500'} p-2.5 rounded-xl shadow-sm`}><Camera size={22}/></div>
               </div>
             )}
             {pList.length === 0 ? <div className="py-20 text-center text-gray-400 font-brand text-sm">Nada aqui ainda!</div> : pList.map(p => ( 
                <PostItem key={p.id} post={p} activeTab={activeTab} imageIndex={imageIndices[p.id]||0} setImageIndex={idx => setImageIndices({...imageIndices, [p.id]: idx})} onLike={toggleLike} onDoubleTap={handleDoubleTap} openComments={(pid) => setActivePostComments(pid)} openSave={(pid) => { toggleSavePost(pid); if (!savedPosts.some(s => s.postId === pid && s.collection === 'geral')) setActiveSavePostId(pid); }} openOptions={(pid, e) => { e.stopPropagation(); setActivePostOptionsId(pid); }} openShare={handleShare} likeAnimations={likeAnimationsMap[p.id] || []} isSaved={savedPosts.some(s => s.postId === p.id)} /> 
             ))}
          </div>
        </ElasticScroll>
      );
  };

  return (
    <div className="bg-gray-50 h-screen font-sans text-gray-900 overflow-x-hidden" ref={containerRef}>
      <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`.font-brand { font-family: 'Montserrat', sans-serif; } .no-scrollbar::-webkit-scrollbar { display: none; } .animate-slide-up { animation: slide-up 0.3s ease-out forwards; } @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }`}</style>
      
      {/* GLOBAL DIALOG */}
      <ConfirmationDialog 
          isOpen={dialogConfig.isOpen} 
          type={dialogConfig.type} 
          title={dialogConfig.title} 
          defaultValue={dialogConfig.defaultValue} 
          onConfirm={dialogConfig.onConfirm} 
          onCancel={dialogConfig.onCancel} 
      />

      {/* HEADER */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 transition-transform duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ transform: headerVisible ? 'translateY(0)' : 'translateY(-100%)' }}>
          {isSearching || isProfileSearching ? (
              <div className="flex items-center px-4 h-16 gap-3">
                   <button onClick={() => { setIsSearching(false); setIsProfileSearching(false); }}><ArrowLeft size={24} className="text-gray-600"/></button>
                   <div className="flex-1 bg-gray-100 rounded-full px-4 py-2 flex items-center gap-2">
                       <Search size={18} className="text-gray-400"/>
                       <input autoFocus type="text" placeholder={isProfileSearching ? "Buscar no perfil..." : "Buscar..."} className="bg-transparent border-none outline-none w-full text-sm font-medium" onKeyDown={(e) => { if(e.key === 'Enter') handleSearch(e.currentTarget.value) }}/>
                   </div>
              </div>
          ) : (
             <>
                {currentView !== 'profile' ? (
                    <>
                        <div className="flex justify-between items-center px-4 h-16">
                            <div className="flex items-center gap-2 cursor-pointer" onClick={scrollToTop}>
                                <div className={`p-1.5 rounded-xl transition-colors ${activeTab==='fit'?'bg-green-100 text-green-600':'bg-orange-100 text-orange-600'}`}>{activeTab==='fit'?<Leaf size={22}/>:<Flame size={22}/>}</div>
                                <h1 className={`text-3xl tracking-tight font-brand ${activeTab==='fit'?'text-green-600':'text-orange-500'}`}>foo<span className="font-extrabold">me</span></h1>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setIsSearching(true)} className="p-2.5 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600"><Search size={20}/></button>
                                <button onClick={() => setIsNotificationsOpen(true)} className="p-2.5 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600 relative"><Bell size={20}/>{notifications.some(n=>!n.read) && <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"/>}</button>
                            </div>
                        </div>
                        <div className="pb-3">
                            
                            

<div className="px-4 mb-3">
    {mixedModeEnabled && activeTab === 'mixed' ? (
        <div className="flex bg-gradient-to-r from-green-500 to-orange-500 p-1 rounded-2xl relative shadow-md">
            <button onClick={()=>setActiveTab('fit')} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50 p-2"><ChevronLeft size={20}/></button>
            <button 
                onPointerDown={(e) => { const target = e.currentTarget; 
                    target.dataset.longpressed = 'false';
                    const timeout = setTimeout(() => {
                        target.dataset.longpressed = 'true';
                        setMixedModeEnabled(false); setActiveTab('fit');
                    }, 500);
                    target.dataset.timeout = timeout.toString();
                }}
                onPointerUp={(e) => { const target = e.currentTarget; 
                    if (target.dataset.timeout) clearTimeout(parseInt(target.dataset.timeout));
                }}
                onPointerLeave={(e) => { const target = e.currentTarget; 
                    if (target.dataset.timeout) clearTimeout(parseInt(target.dataset.timeout));
                }}
                onContextMenu={(e) => e.preventDefault()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand bg-white/10 text-white shadow-sm"
            >
                <Salad size={16} /> FIT + FUN <Pizza size={16} />
            </button>
            <button onClick={()=>setActiveTab('fun')} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 p-2"><ChevronRight size={20}/></button>
        </div>
    ) : (
        <div className="flex bg-gray-100 p-1 rounded-2xl relative">
            <button 
                onPointerDown={(e) => { const target = e.currentTarget; 
                    const rect = e.currentTarget.getBoundingClientRect();
                    const side = (e.clientX - rect.left) > rect.width / 2 ? 'right' : 'left';
                    target.dataset.longpressed = 'false';
                    const timeout = setTimeout(() => {
                        target.dataset.longpressed = 'true';
                        if (side === 'right') {
                            setMixedModeEnabled(true); setActiveTab('mixed');
                        } else {
                            setDialogConfig({
                                isOpen: true, type: 'confirm', title: 'Posts FIT + FUN',
                                defaultValue: showMixedInSeparated ? 'Ocultar posts mistos (FIT + FUN) deste feed?' : 'Mostrar posts mistos (FIT + FUN) neste feed?',
                                onConfirm: () => { setShowMixedInSeparated(prev => !prev); },
                                onCancel: () => {}
                            });
                        }
                    }, 500);
                    target.dataset.timeout = timeout.toString();
                }}
                onPointerUp={(e) => { const target = e.currentTarget; 
                    if (target.dataset.timeout) clearTimeout(parseInt(target.dataset.timeout));
                    if (target.dataset.longpressed !== 'true') setActiveTab('fit');
                }}
                onPointerLeave={(e) => { const target = e.currentTarget; 
                    if (target.dataset.timeout) clearTimeout(parseInt(target.dataset.timeout));
                }}
                onContextMenu={(e) => e.preventDefault()}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all ${activeTab==='fit'?'bg-white shadow-sm text-green-600 scale-100':'text-gray-400 scale-95'}`}
            >
                <Salad size={16}/> FIT
            </button>
            <button 
                onPointerDown={(e) => { const target = e.currentTarget; 
                    const rect = e.currentTarget.getBoundingClientRect();
                    const side = (e.clientX - rect.left) > rect.width / 2 ? 'right' : 'left';
                    target.dataset.longpressed = 'false';
                    const timeout = setTimeout(() => {
                        target.dataset.longpressed = 'true';
                        if (side === 'left') {
                            setMixedModeEnabled(true); setActiveTab('mixed');
                        } else {
                            setDialogConfig({
                                isOpen: true, type: 'confirm', title: 'Posts FIT + FUN',
                                defaultValue: showMixedInSeparated ? 'Ocultar posts mistos (FIT + FUN) deste feed?' : 'Mostrar posts mistos (FIT + FUN) neste feed?',
                                onConfirm: () => { setShowMixedInSeparated(prev => !prev); },
                                onCancel: () => {}
                            });
                        }
                    }, 500);
                    target.dataset.timeout = timeout.toString();
                }}
                onPointerUp={(e) => { const target = e.currentTarget; 
                    if (target.dataset.timeout) clearTimeout(parseInt(target.dataset.timeout));
                    if (target.dataset.longpressed !== 'true') setActiveTab('fun');
                }}
                onPointerLeave={(e) => { const target = e.currentTarget; 
                    if (target.dataset.timeout) clearTimeout(parseInt(target.dataset.timeout));
                }}
                onContextMenu={(e) => e.preventDefault()}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold font-brand transition-all ${activeTab==='fun'?'bg-white shadow-sm text-orange-500 scale-100':'text-gray-400 scale-95'}`}
            >
                <Pizza size={16}/> FUN
            </button>
        </div>
    )}
</div>
                            <div className="flex items-center px-4 gap-3 relative">
                                <div className="relative z-50"><button onClick={() => setShowLocationMenu(!showLocationMenu)} className="flex items-center justify-center w-10 h-10 bg-gray-100 rounded-full text-gray-700 hover:bg-gray-200 border border-transparent">{activeLocObj.icon}</button>{showLocationMenu && (<><div className="fixed inset-0 z-40" onClick={()=>setShowLocationMenu(false)}/><div className="absolute top-full left-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 w-52 overflow-hidden z-50 origin-top-left">{locationsConfig.map(l => (<button key={l.id} onClick={()=>{setActiveLocation(l.id); setShowLocationMenu(false)}} className={`w-full text-left px-4 py-3.5 text-xs flex items-center gap-3 hover:bg-gray-50 ${activeLocation===l.id?'font-bold text-black bg-gray-50':'text-gray-500'}`}>{l.icon} {l.label}</button>))}</div></>)}</div>
                                <div className="w-px h-6 bg-gray-200"></div>
                                <div 
                                    className="flex overflow-x-auto gap-2 no-scrollbar pb-1 flex-1 touch-pan-x no-swipe-zone"
                                    onTouchStart={(e) => e.stopPropagation()} 
                                    onTouchMove={(e) => e.stopPropagation()}
                                >
                                    <button onClick={(e)=>{ e.stopPropagation(); toggleFeedTag('todos')}} className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] font-bold font-brand border transition-colors ${activeTags.includes('todos') ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-500 border-gray-200'}`}>Todos</button>
                                    {visibleTags.map(t => (<button key={t.id} onClick={(e)=>{ e.stopPropagation(); toggleFeedTag(t.id)}} className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] font-bold font-brand border transition-colors ${activeTags.includes(t.id) ? (activeTab==='fit'?'bg-green-600 text-white border-green-600':'bg-orange-500 text-white border-orange-500') : 'bg-white text-gray-500 border-gray-200'}`}>{t.label}</button>))}<button onClick={() => setIsTagsModalOpen(true)} className="px-3 py-1.5 rounded-full bg-gray-100 border border-gray-200 text-gray-500"><Plus size={14}/></button></div>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center px-4 h-16 justify-center relative">
                         <h1 className="font-bold text-lg font-brand">Meu Perfil</h1>
                         <div className="absolute right-4 flex gap-2">
                             <button onClick={() => setIsProfileSearching(true)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600"><Search size={20}/></button>
                             <button onClick={() => setIsNotificationsOpen(true)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600 relative"><Bell size={20}/>{notifications.some(n=>!n.read) && <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"/>}</button>
                             <button onClick={() => setIsSettingsOpen(true)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 text-gray-600"><Settings size={20}/></button>
                         </div>
                    </div>
                )}
             </>
          )}
          {isSearching && recentSearches.length > 0 && !isProfileSearching && (
              <div className="absolute top-16 left-0 right-0 bg-white border-t border-gray-100 shadow-xl p-4 animate-fade-in z-50">
                  <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase">Recentes</h3>
                  {recentSearches.map((s, i) => (<div key={i} onClick={() => handleSearch(s)} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0 cursor-pointer hover:bg-gray-50"><Clock size={16} className="text-gray-400"/><span className="text-sm text-gray-700">{s}</span></div>))}
              </div>
          )}
      </div>
      
      {/* CONTENT */}
      <div className={`h-screen relative overflow-hidden`}>
         <div ref={feedSliderRef} className={`flex ${activeTab === 'mixed' ? 'w-[100vw]' : 'w-[200vw]'} will-change-transform items-start h-full`}>
             <div className="w-screen px-0 md:px-4 h-full" style={{ height: '100%' }}>
                 {currentView === 'feed' && (activeTab === 'mixed' ? renderFeedColumn('mixed', posts) : renderFeedColumn('fit', posts))}
                 {currentView === 'explore' && <div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><h2 className="text-lg font-bold font-brand mb-4 flex items-center gap-2"><TrendingUp size={18}/> Trending FIT</h2><div className="grid grid-cols-3 gap-1">{filterPosts('fit').slice(0, 9).map(p=><img key={p.id} onClick={()=>setOverlayFeed({title:`Trending FIT`, posts: filterPosts('fit'), initialPostId: p.id})} src={p.images?.[0]} className="w-full aspect-square object-cover bg-gray-100 rounded cursor-pointer active:opacity-80"/>)}</div><h2 className="text-lg font-bold font-brand mb-4 mt-8 flex items-center gap-2"><Star size={18}/> O que comer?</h2><div className="space-y-3 pb-24">{[{name: "Green House", rating: 4.9, dist: "0.5km", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400", cat: 'fit', type: "Salad Bar"}].filter(r=>r.cat==='fit').map((r,i)=><div key={i} className="flex gap-3 bg-white p-2 rounded-xl border shadow-sm"><img src={r.img} className="w-16 h-16 rounded-lg object-cover"/><div className="flex-1"><h3 className="font-bold text-sm">{r.name}</h3><p className="text-xs text-gray-500">{r.type}</p><div className="flex gap-2 text-xs font-bold mt-1"><span className="text-yellow-500">★ {r.rating}</span><span className="text-blue-500">{r.dist}</span></div></div></div>)}</div></div>}
                 {currentView === 'saved' && (<div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><div className="flex mb-6 border-b border-gray-200"><button onClick={()=>setProfileTab('collections')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='collections'?'border-black text-black':'border-transparent text-gray-400'}`}>Coleções</button><button onClick={()=>setProfileTab('likes')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='likes'?'border-black text-black':'border-transparent text-gray-400'}`}>Curtidos</button></div>{profileTab === 'collections' ? (<div className="grid grid-cols-2 gap-3 pb-24">{collections.map(c => { const thumb = getThumbnailForCollection(c.id); return (<div key={c.id} onTouchStart={() => { longPressTimer.current = setTimeout(() => handleCollectionLongPress(c), 600); }} onTouchMove={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onTouchEnd={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onClick={() => setOverlayFeed({title: c.name, posts: posts.filter(p => savedPosts.some(s => s.collection === c.id && s.postId === p.id)), initialPostId: null})} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-transform cursor-pointer"><div className="aspect-square bg-gray-100 rounded-xl mb-3 overflow-hidden relative">{thumb ? <img src={thumb} className="w-full h-full object-cover"/> : <div className="flex items-center justify-center h-full text-gray-300"><Folder size={32}/></div>}<div className="absolute inset-0 bg-black/10"/></div><h3 className="font-bold text-sm truncate font-brand">{c.name}</h3><p className="text-[10px] text-gray-500 font-bold">{savedPosts.filter(s=>s.collection===c.id).length} items</p></div>); })}<button onClick={handleCreateCollection} className="flex flex-col items-center justify-center bg-gray-50 p-3 rounded-2xl border-2 border-dashed border-gray-200 aspect-[3/4] gap-2 text-gray-400"><Plus size={24}/><span className="text-xs font-bold">Nova</span></button></div>) : (<div className="grid grid-cols-3 gap-1 pb-24">{posts.filter(p => p.isLiked && p.category === 'fun').map(p => (<img key={p.id} onClick={() => setOverlayFeed({title: 'Curtidos', posts: posts.filter(x=>x.isLiked && x.category==='fun'), initialPostId: p.id})} src={p.images[0]} className="w-full aspect-square object-cover rounded bg-gray-100 cursor-pointer active:opacity-80"/>))}</div>)}</div>)}
                 {currentView === 'profile' && (
                    <ElasticScroll 
                        ref={null} 
                        onRefresh={refreshFeed} 
                        isRefreshing={isRefreshing} 
                        isEmpty={false}
                        onScroll={handleFeedScroll}
                        topSpacerHeight={64}
                    >
                        <div className="pb-24">
                            <div className="relative mb-16">
                                <div className="h-32 w-full bg-gradient-to-r from-orange-100 to-amber-100 relative overflow-hidden">
                                    <img src={userProfile.cover} className="w-full h-full object-cover opacity-80"/>
                                </div>
                                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
                                    <div className="w-24 h-24 bg-white p-1 rounded-full shadow-lg">
                                        <img src={userProfile.avatar} className="w-full h-full object-cover rounded-full"/>
                                    </div>
                                </div>
                            </div>
                            <div className="text-center px-6">
                                <h2 className="text-xl font-bold font-brand">{userProfile.name}</h2>
                                <p className="text-gray-400 text-sm font-medium">{userProfile.handle}</p>
                                <p className="text-gray-600 text-sm mt-3 leading-relaxed">{userProfile.bio}</p>
                                
                                <button onClick={() => setIsEditProfileOpen(true)} className="mt-4 px-6 py-2 bg-gray-100 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-200 transition-colors">Editar Perfil</button>
                            </div>
                            
                            <div className="flex justify-center gap-8 mt-8 border-y border-gray-100 py-4 mx-4">
                                <div className="text-center">
                                    <div className="font-bold text-lg">{posts.filter(p=>p.user==="Você").length}</div>
                                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">Posts</div>
                                </div>
                                <div className="text-center">
                                    <div className="font-bold text-lg">124</div>
                                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">Seguidores</div>
                                </div>
                                <div className="text-center">
                                    <div className="font-bold text-lg">89</div>
                                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wide">Seguindo</div>
                                </div>
                            </div>
                            
                            <div className="mt-4 px-2">
                                <div className="flex items-center gap-2 mb-3 px-2">
                                    <Grid size={16} className="text-gray-400"/>
                                    <span className="text-xs font-bold text-gray-500 uppercase">Seus Posts</span>
                                </div>
                                <div className="grid grid-cols-3 gap-1">
                                    {posts.filter(p=>p.user==='Você').map(p => (
                                        <img key={p.id} onClick={()=>setOverlayFeed({title:"Seus Posts", posts: posts.filter(p=>p.user==='Você'), initialPostId: p.id})} src={p.images[0]} className="w-full aspect-square object-cover bg-gray-100 rounded cursor-pointer hover:opacity-90 transition-opacity"/>
                                    ))}
                                </div>
                                {posts.filter(p=>p.user==='Você').length === 0 && (
                                    <div className="text-center py-12 text-gray-400 text-sm">
                                        <p>Nenhum post ainda.</p>
                                        <button onClick={()=>setIsComposeOpen(true)} className="text-blue-500 font-bold mt-2">Criar agora</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </ElasticScroll>
                )}
             </div>
             
             <div className="w-screen px-0 md:px-4 h-full" style={{ height: '100%' }}>
                 {activeTab !== 'mixed' && currentView === 'feed' && renderFeedColumn('fun', posts)}
                 {currentView === 'explore' && <div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><h2 className="text-lg font-bold font-brand mb-4 flex items-center gap-2"><TrendingUp size={18}/> Trending FUN</h2><div className="grid grid-cols-3 gap-1">{filterPosts('fun').slice(0, 9).map(p=><img key={p.id} onClick={()=>setOverlayFeed({title:`Trending FUN`, posts: filterPosts('fun'), initialPostId: p.id})} src={p.images?.[0]} className="w-full aspect-square object-cover bg-gray-100 rounded cursor-pointer active:opacity-80"/>)}</div><h2 className="text-lg font-bold font-brand mb-4 mt-8 flex items-center gap-2"><Star size={18}/> O que comer?</h2><div className="space-y-3 pb-24">{[{name: "Burger King", rating: 4.5, dist: "2.5km", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400", cat: 'fun', type: "Fast Food"}].filter(r=>r.cat==='fun').map((r,i)=><div key={i} className="flex gap-3 bg-white p-2 rounded-xl border shadow-sm"><img src={r.img} className="w-16 h-16 rounded-lg object-cover"/><div className="flex-1"><h3 className="font-bold text-sm">{r.name}</h3><p className="text-xs text-gray-500">{r.type}</p><div className="flex gap-2 text-xs font-bold mt-1"><span className="text-yellow-500">★ {r.rating}</span><span className="text-blue-500">{r.dist}</span></div></div></div>)}</div></div>}
                 {currentView === 'saved' && (<div className="px-4 pb-20 overflow-y-auto h-full no-scrollbar pt-[180px]"><div className="flex mb-6 border-b border-gray-200"><button onClick={()=>setProfileTab('collections')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='collections'?'border-black text-black':'border-transparent text-gray-400'}`}>Coleções</button><button onClick={()=>setProfileTab('likes')} className={`flex-1 py-3 text-sm font-bold font-brand transition-all border-b-2 ${profileTab==='likes'?'border-black text-black':'border-transparent text-gray-400'}`}>Curtidos</button></div>{profileTab === 'collections' ? (<div className="grid grid-cols-2 gap-3 pb-24">{collections.map(c => { const thumb = getThumbnailForCollection(c.id); return (<div key={c.id} onTouchStart={() => { longPressTimer.current = setTimeout(() => handleCollectionLongPress(c), 600); }} onTouchMove={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onTouchEnd={() => { if(longPressTimer.current) clearTimeout(longPressTimer.current); }} onClick={() => setOverlayFeed({title: c.name, posts: posts.filter(p => savedPosts.some(s => s.collection === c.id && s.postId === p.id)), initialPostId: null})} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm active:scale-95 transition-transform cursor-pointer"><div className="aspect-square bg-gray-100 rounded-xl mb-3 overflow-hidden relative">{thumb ? <img src={thumb} className="w-full h-full object-cover"/> : <div className="flex items-center justify-center h-full text-gray-300"><Folder size={32}/></div>}<div className="absolute inset-0 bg-black/10"/></div><h3 className="font-bold text-sm truncate font-brand">{c.name}</h3><p className="text-[10px] text-gray-500 font-bold">{savedPosts.filter(s=>s.collection===c.id).length} items</p></div>); })}<button onClick={handleCreateCollection} className="flex flex-col items-center justify-center bg-gray-50 p-3 rounded-2xl border-2 border-dashed border-gray-200 aspect-[3/4] gap-2 text-gray-400"><Plus size={24}/><span className="text-xs font-bold">Nova</span></button></div>) : (<div className="grid grid-cols-3 gap-1 pb-24">{posts.filter(p => p.isLiked && p.category === 'fun').map(p => (<img key={p.id} onClick={() => setOverlayFeed({title: 'Curtidos', posts: posts.filter(x=>x.isLiked && x.category==='fun'), initialPostId: p.id})} src={p.images[0]} className="w-full aspect-square object-cover rounded bg-gray-100 cursor-pointer active:opacity-80"/>))}</div>)}</div>)}
                 {currentView === 'profile' && <div className="p-6 text-center"><p className="text-gray-400">Arraste para mudar de modo</p></div>}
             </div>
         </div>
      </div>

      
      {undoToast && (
          <div className="fixed bottom-24 left-4 right-4 z-50 animate-slide-up flex justify-center">
              <div 
                className="bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-4 cursor-pointer"
                onPointerDown={(e) => { e.currentTarget.dataset.startX = e.clientX.toString(); }}
                onPointerUp={(e) => {
                    const startX = parseFloat(e.currentTarget.dataset.startX || '0');
                    if (e.clientX - startX > 50) {
                        setUndoToast(null); // Swipe right to dismiss
                    }
                }}
              >
                  <span className="text-sm font-medium">Post publicado.</span>
                  <button onClick={async () => {
                      if (undoToast.docId) {
                          try {
                              await deleteDoc(doc(db, 'posts', undoToast.docId));
                              setUndoToast(null);
                          } catch (e) { console.error("Error undoing:", e); }
                      }
                  }} className="text-red-400 font-bold text-sm bg-white/10 px-3 py-1 rounded-lg">Desfazer</button>
              </div>
          </div>
      )}

      {/* FOOTER */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 py-2 pb-safe flex justify-around items-center z-40 transition-transform duration-[400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ transform: showFooter ? 'translateY(0)' : 'translateY(160%)' }}>
          <button onClick={scrollToTop} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform">{currentView === 'feed' ? (activeTab==='fit'?<Leaf className="text-green-600 w-6 h-6"/>:<Flame className="text-orange-500 w-6 h-6"/>) : (activeTab==='fit'?<Leaf className="text-gray-300 w-6 h-6"/>:<Flame className="text-gray-300 w-6 h-6"/>)}</button>
          <button onClick={() => { if (currentView === 'explore') setIsSearching(true); else { setCurrentView('explore'); window.scrollTo({top:0}); }}} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform"><Search className={`w-6 h-6 ${currentView === 'explore' ? 'text-black' : 'text-gray-300'}`}/></button>
          <div className="relative"><button onClick={() => setIsComposeOpen(true)} className={`p-4 -mt-12 rounded-full text-white shadow-lg border-4 border-white active:scale-90 transition-all ${activeTab==='fit'?'bg-green-600 shadow-green-200':'bg-orange-500 shadow-orange-200'}`}><Plus size={28}/></button></div>
          <button onClick={() => { setCurrentView('saved'); window.scrollTo({top:0}); }} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform"><Bookmark className={`w-6 h-6 ${currentView === 'saved' ? 'text-black fill-black' : 'text-gray-300'}`}/></button>
          <button onClick={() => { setCurrentView('profile'); window.scrollTo({top:0}); }} className="p-3 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform"><User className={`w-6 h-6 ${currentView === 'profile' ? 'text-black' : 'text-gray-300'}`}/></button>
      </div>

      {/* MODALS & OVERLAYS */}
      {overlayFeed && (
          <FeedOverlay 
             title={overlayFeed.title} posts={overlayFeed.posts} initialPostId={overlayFeed.initialPostId} onClose={() => setOverlayFeed(null)}
             activeTab={activeTab} imageIndices={imageIndices} setImageIndices={setImageIndices} onLike={toggleLike} onDoubleTap={handleDoubleTap} openComments={setActivePostComments} openSave={(pid) => {toggleSavePost(pid); setActiveSavePostId(pid)}} openOptions={(pid, e) => { e.stopPropagation(); setActivePostOptionsId(pid); }} openShare={handleShare} likeAnimationsMap={likeAnimationsMap} savedPosts={savedPosts}
             isSearchFeed={overlayFeed.isSearch} onSearch={handleSearch}
          />
      )}
      
      <SwipeableModal isOpen={!!activePostComments} onClose={() => setActivePostComments(null)}>
        {activePostComments && (<div className="flex flex-col h-full"><div className="flex justify-between items-center px-4 pb-2 border-b border-gray-100 flex-shrink-0"><h3 className="font-bold text-center flex-1 font-brand">Comentários</h3><button onClick={() => setActivePostComments(null)}><X size={20} className="text-gray-400"/></button></div><div className="flex-1 p-4 space-y-4">{posts.find(p=>p.id===activePostComments)?.commentsList?.map(c => (<div key={c.id} className="text-sm flex gap-3"><div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0"/><div className="flex-1"><div className="flex items-baseline justify-between"><p><span className="font-bold mr-2 text-xs font-brand">{c.user}</span>{c.text}</p><button onClick={() => onLikeComment(activePostComments, c.id)} className="flex flex-col items-center text-[10px] text-gray-400 gap-0.5"><Heart size={14} className={c.isLiked ? 'fill-red-500 text-red-500' : ''}/>{c.likes > 0 && c.likes}</button></div><button onClick={() => onReply(activePostComments, c.id, c.user)} className="text-[10px] font-bold text-gray-400 mt-1 uppercase">Responder</button>{c.replies?.length > 0 && (<div><button onClick={()=>setExpandedReplies(p=>({...p, [`${activePostComments}-${c.id}`]: !p[`${activePostComments}-${c.id}`]}))} className="text-[10px] text-gray-500 font-bold mt-2 flex items-center gap-1"><div className="w-6 h-px bg-gray-300"/>{expandedReplies[`${activePostComments}-${c.id}`] ? "Ocultar" : `Ver ${c.replies.length}`} respostas</button>{expandedReplies[`${activePostComments}-${c.id}`] && c.replies.map(r => (<div key={r.id} className="flex gap-3 mt-3"><div className="w-6 h-6 rounded-full bg-gray-200 flex-shrink-0"/><div className="flex-1 flex justify-between"><p><span className="font-bold mr-2 text-xs font-brand">{r.user}</span>{r.text}</p><Heart size={12} className={`text-gray-400 ${r.isLiked ? 'fill-red-500 text-red-500' : ''}`} onClick={() => onLikeComment(activePostComments, r.id, true, c.id)}/></div></div>))}</div>)}</div></div>))}</div><div className="p-3 border-t bg-white pb-safe"><div className="flex gap-2 items-center bg-gray-50 p-2 rounded-full border"><input autoFocus type="text" placeholder={replyingToState[activePostComments] ? `Resposta...` : "Adicione um comentário..."} className="flex-1 bg-transparent border-none p-1 text-sm focus:ring-0 focus:outline-none" value={commentDrafts[activePostComments] || ''} onChange={(e) => setCommentDrafts({...commentDrafts, [activePostComments]: e.target.value})}/><button onClick={() => submitComment(activePostComments)} className="p-2 rounded-full bg-black text-white"><Send size={16}/></button></div></div></div>)}
      </SwipeableModal>
      
      <SwipeableModal isOpen={!!activeSavePostId} onClose={() => setActiveSavePostId(null)}>
        <div className="flex flex-col max-h-[50vh] bg-white rounded-t-[32px] overflow-hidden">
            <div className="px-6 pt-6 pb-2 shrink-0 bg-white z-20 flex justify-center border-b border-transparent">
                <h3 className="font-bold text-lg text-center font-brand">Salvar em...</h3>
            </div>
            <div className="px-4 pb-2 shrink-0 bg-white z-20">
                <button onClick={(e) => { e.stopPropagation(); handleCreateCollection(); }} className="w-full p-3 border-2 border-dashed border-gray-200 rounded-xl flex items-center gap-3 font-bold text-sm text-gray-500 hover:bg-gray-50 justify-center transition-colors">
                    <Plus size={18}/> Nova Coleção
                </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2">
                <div className="mb-2">
                    <button onClick={(e) => { e.stopPropagation(); if(activeSavePostId) addToCollection(activeSavePostId, 'geral'); }} className="w-full p-4 bg-gray-100 rounded-xl flex items-center gap-3 font-bold text-sm hover:bg-gray-200 transition-colors">
                        <div className="p-2 bg-white rounded-lg shadow-sm"><Folder size={20}/></div>
                        Geral
                        {activeSavePostId && savedPosts.some(s => s.postId === activeSavePostId && s.collection === 'geral') && <Check className="ml-auto text-green-600" size={20}/>}
                    </button>
                </div>
                {collections.filter(c => !c.isSystem).map(c => (
                    <div key={c.id} className="flex items-center gap-2">
                        <button onClick={(e) => { e.stopPropagation(); if(activeSavePostId) addToCollection(activeSavePostId, c.id); }} className="flex-1 p-4 bg-gray-50 rounded-xl flex items-center gap-3 font-bold text-sm hover:bg-gray-100 transition-colors">
                            <div className="p-2 bg-white rounded-lg shadow-sm"><Folder size={20}/></div>
                            {c.name}
                            {activeSavePostId && savedPosts.some(s => s.postId === activeSavePostId && s.collection === c.id) && <Check className="ml-auto text-green-600" size={20}/>}
                        </button>
                        <button onClick={(e)=>{ e.stopPropagation(); handleRenameCollection(c.id, c.name); }} className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:text-gray-600 transition-colors"><Edit2 size={16}/></button>
                        <button onClick={(e)=>{ e.stopPropagation(); handleDeleteCollection(c.id); }} className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                    </div>
                ))}
            </div>
        </div>
      </SwipeableModal>
      
      
      <SwipeableModal isOpen={isComposeOpen} onClose={() => { setIsComposeOpen(false); setNewPostImages([]); setNewPostText(''); setFoodTags([]); }}>
          <div className="p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold font-brand">Novo Post</h2>
                  <div className="flex bg-gray-100 p-1 rounded-lg">
                      <button onClick={()=>setPostType('post')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${postType==='post'?'bg-white shadow text-black':'text-gray-400'}`}>Post</button>
                      <button onClick={()=>{setPostType('instant'); setIsComposeOpen(false); setIsCameraOpen(true);}} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${postType==='instant'?'bg-white shadow text-black':'text-gray-400'}`}>Instant</button>
                      <button onClick={()=>setPostType('food')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${postType==='food'?'bg-white shadow text-black':'text-gray-400'}`}>Food</button>
                  </div>
              </div>

              {postType === 'instant' ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                          <Camera size={40} />
                      </div>
                      <h3 className="font-bold text-gray-800 mb-2">Câmera Direta</h3>
                      <p className="text-sm text-gray-500 mb-6">Tire uma foto e poste instantaneamente. Você terá alguns segundos para desfazer.</p>
                      <button onClick={() => {
                          setIsComposeOpen(false);
                          setIsCameraOpen(true);
                      }} className="w-full py-4 rounded-2xl font-bold font-brand text-white bg-black hover:bg-gray-800 shadow-xl">
                          Abrir Câmera
                      </button>
                  </div>
              ) : postType === 'food' ? (
                  <div className="flex-1 flex flex-col">
                      <div className="flex bg-gray-100 p-1 rounded-xl mb-4 flex-shrink-0">
                          <button onClick={()=>setNewPostCategory('fit')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all ${newPostCategory==='fit'?'bg-white shadow text-green-600':'text-gray-400'}`}>FIT</button>
                          <button onClick={()=>setNewPostCategory('fun')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all ${newPostCategory==='fun'?'bg-white shadow text-orange-500':'text-gray-400'}`}>FUN</button>
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                          {foodTags.map((tag, i) => (
                              <div key={i} className="px-3 py-1.5 bg-gray-900 text-white text-sm font-medium rounded-full flex items-center gap-2">
                                  {tag}
                                  <button onClick={()=>setFoodTags(p=>p.filter((_,x)=>x!==i))}><X size={14}/></button>
                              </div>
                          ))}
                      </div>
                      
                      <div className="flex gap-2 mb-6">
                          <input type="text" placeholder="O que você comeu? (ex: Arroz, Feijão)" value={newFoodTag} onChange={e=>setNewFoodTag(e.target.value)} onKeyDown={e=>{if(e.key==='Enter' && newFoodTag.trim()){ setFoodTags([...foodTags, newFoodTag.trim()]); setNewFoodTag('');}}} className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-black outline-none" />
                          <button onClick={()=>{if(newFoodTag.trim()){ setFoodTags([...foodTags, newFoodTag.trim()]); setNewFoodTag('');}}} className="bg-black text-white px-4 rounded-xl font-bold">Add</button>
                      </div>

                      <div className="flex gap-3 overflow-x-auto pb-2 mb-4 no-scrollbar flex-shrink-0">
                          {newPostImages.map((src, i) => (<div key={i} className="relative w-28 h-36 flex-shrink-0"><img src={src} className="w-full h-full object-cover rounded-2xl border border-gray-100"/><button onClick={()=>setNewPostImages(p=>p.filter((_,x)=>x!==i))} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1.5 backdrop-blur-sm"><X size={12}/></button></div>))}
                          <button onClick={()=>{ if(fileInputRef.current) fileInputRef.current.click() }} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><ImageIcon size={24}/><span className="text-xs mt-1 font-bold font-brand">GALERIA</span></button>
                      </div>

                      <div className="flex gap-3 mt-auto">
                          <button onClick={()=>setIsComposeOpen(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold font-brand text-gray-500 hover:bg-gray-200">Cancelar</button>
                          <button onClick={handleNewPost} disabled={foodTags.length === 0} className={`flex-[2] py-4 rounded-2xl font-bold font-brand text-white shadow-xl transition-all ${newPostCategory==='fit'?'bg-green-600 shadow-green-200':'bg-orange-500 shadow-orange-200'} disabled:opacity-50 disabled:shadow-none`}>Publicar</button>
                      </div>
                  </div>
              ) : (
                  <>
                    <div className="flex bg-gray-100 p-1 rounded-xl mb-4 flex-shrink-0"><button onClick={()=>setNewPostCategory('fit')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all ${newPostCategory==='fit'?'bg-white shadow text-green-600':'text-gray-400'}`}>FIT</button><button onClick={()=>setNewPostCategory('fun')} className={`flex-1 py-2.5 text-xs font-bold rounded-lg font-brand transition-all ${newPostCategory==='fun'?'bg-white shadow text-orange-500':'text-gray-400'}`}>FUN</button></div>
                    <div className="flex gap-3 overflow-x-auto pb-2 mb-4 no-scrollbar flex-shrink-0">{newPostImages.map((src, i) => (<div key={i} className="relative w-28 h-36 flex-shrink-0"><img src={src} className="w-full h-full object-cover rounded-2xl border border-gray-100"/><button onClick={()=>setNewPostImages(p=>p.filter((_,x)=>x!==i))} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1.5 backdrop-blur-sm"><X size={12}/></button></div>))}<button onClick={()=>setIsCameraOpen(true)} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><Camera size={24}/><span className="text-xs mt-1 font-bold font-brand">FOTO</span></button><button onClick={()=>{ if(fileInputRef.current) fileInputRef.current.click() }} className="w-28 h-36 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50 transition-colors"><ImageIcon size={24}/><span className="text-xs mt-1 font-bold font-brand">GALERIA</span></button></div>
                    <textarea className="w-full p-4 bg-gray-50 rounded-2xl mb-4 text-sm focus:ring-2 focus:ring-gray-200 focus:outline-none resize-none flex-shrink-0" placeholder="Escreva uma legenda deliciosa..." rows={3} value={newPostText} onChange={e=>setNewPostText(e.target.value)}/>
                    <div className="flex flex-wrap gap-2 mb-6 flex-shrink-0">
                        {getTopTags().map(t => (<button key={t.id} onClick={() => setNewPostTags(prev => prev.includes(t.id) ? prev.filter(x=>x!==t.id) : [...prev, t.id])} className={`px-3 py-1.5 text-xs rounded-lg border font-bold font-brand transition-colors ${newPostTags.includes(t.id) ? 'bg-gray-900 text-white border-transparent' : 'bg-white text-gray-500 border-gray-200'}`}>{t.label}</button>))}
                        <button onClick={()=>setShowCustomTagInput(!showCustomTagInput)} className="px-3 py-1.5 rounded-lg border bg-gray-50 text-xs font-bold font-brand flex items-center gap-1"><Plus size={12}/> Tag</button>
                        {showCustomTagInput && <div className="flex items-center gap-2 w-full animate-fade-in"><input type="text" autoFocus className="bg-gray-100 rounded px-2 py-1 text-xs border-none outline-none flex-1" placeholder="Nova tag..." value={customTagInput} onChange={e=>setCustomTagInput(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' && customTagInput) { setNewPostTags([...newPostTags, customTagInput]); setCustomTagInput(''); setShowCustomTagInput(false); } }}/><button onClick={() => { if(customTagInput) { setNewPostTags([...newPostTags, customTagInput]); setCustomTagInput(''); setShowCustomTagInput(false); }}} className="text-xs font-bold text-green-600">Add</button></div>}
                    </div>
                    <input type="file" multiple ref={fileInputRef} className="hidden" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files) Array.from(e.target.files).forEach((f: File) => { const r = new FileReader(); r.onloadend = () => setNewPostImages(p => [...p, r.result as string]); r.readAsDataURL(f); }) }}/>
                    <div className="flex gap-3 mt-auto"><button onClick={()=>setIsComposeOpen(false)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold font-brand text-gray-500 hover:bg-gray-200">Cancelar</button><button onClick={handleNewPost} disabled={!newPostImages.length} className={`flex-[2] py-4 rounded-2xl font-bold font-brand text-white shadow-xl transition-all ${newPostCategory==='fit'?'bg-green-600 shadow-green-200':'bg-orange-500 shadow-orange-200'} disabled:opacity-50 disabled:shadow-none`}>Publicar</button></div>
                  </>
              )}
          </div>
      </SwipeableModal>

      
      <SwipeableModal isOpen={isTagsModalOpen} onClose={() => setIsTagsModalOpen(false)}>
          <div className="flex flex-col h-full p-6">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="font-bold text-lg font-brand">Explorar Tags</h3>
                 <div className="flex bg-gray-100 rounded-lg p-0.5">
                    <button onClick={()=>setTagSortMode('popular')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${tagSortMode==='popular'?'bg-white shadow text-black':'text-gray-400'}`}>Populares</button>
                    <button onClick={()=>setTagSortMode('alpha')} className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${tagSortMode==='alpha'?'bg-white shadow text-black':'text-gray-400'}`}>A-Z</button>
                 </div>
              </div>
              <div className="flex gap-2 mb-6">
                  <input 
                      type="text" 
                      placeholder="Criar nova tag..." 
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-black transition-colors"
                      value={customTagInput}
                      onChange={e => setCustomTagInput(e.target.value)}
                  />
                  <button 
                      onClick={() => {
                          if (customTagInput.trim()) {
                              setCustomTags(prev => [...prev, customTagInput.trim()]);
                              setCustomTagInput('');
                          }
                      }}
                      className="bg-black text-white px-4 rounded-xl font-bold text-xs"
                  >
                      Criar
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                  <div className="flex flex-wrap gap-2">
                      {(tagSortMode === 'popular' 
                          ? getAllTags.sort((a,b) => {
                              const countA = posts.filter(p=>p.tags.includes(a.id)).length;
                              const countB = posts.filter(p=>p.tags.includes(b.id)).length;
                              return countB - countA;
                          }) 
                          : getAllTags.sort((a,b)=>a.label.localeCompare(b.label))
                      ).map(t => (
                          <button 
                            key={t.id} 
                            onClick={()=>{ toggleFeedTag(t.id); }} 
                            onContextMenu={(e) => { e.preventDefault(); if(!DEFAULT_TAGS.find(dt=>dt.id===t.id)) handleDeleteTag(t.id); }}
                            className={`px-3 py-1.5 border rounded-lg text-xs font-bold transition-colors ${activeTags.includes(t.id) ? 'bg-black text-white border-black' : 'bg-white text-gray-600 border-gray-200 active:bg-gray-100'}`}
                          >
                             {t.label}
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      </SwipeableModal>

      {/* EDIT PROFILE MODAL */}
      <SwipeableModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)}>
          <div className="flex flex-col h-full bg-white">
               <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
                   <h3 className="font-bold text-lg font-brand">Editar Perfil</h3>
                   <button onClick={saveProfileChanges} className="text-sm font-bold text-blue-600">Salvar</button>
               </div>
               <div className="flex-1 overflow-y-auto p-6">
                   <div className="mb-8">
                       <label className="block text-xs font-bold text-gray-400 uppercase mb-3">Foto de Capa</label>
                       <div className="h-32 w-full bg-gray-100 rounded-2xl overflow-hidden relative group cursor-pointer" onClick={() => coverInputRef.current?.click()}>
                           <img src={editProfileData.cover} className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity"/>
                           <div className="absolute inset-0 flex items-center justify-center">
                               <div className="bg-black/30 p-2 rounded-full text-white backdrop-blur-sm"><Upload size={20}/></div>
                           </div>
                           <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleProfileImageUpload(e, 'cover')}/>
                       </div>
                   </div>
                   
                   <div className="mb-8 flex justify-center">
                       <div className="relative">
                            <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden cursor-pointer group" onClick={() => avatarInputRef.current?.click()}>
                                 <img src={editProfileData.avatar} className="w-full h-full object-cover group-hover:opacity-60 transition-opacity"/>
                                 <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Upload size={24} className="text-white drop-shadow-md"/>
                                 </div>
                            </div>
                            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleProfileImageUpload(e, 'avatar')}/>
                       </div>
                   </div>

                   <div className="space-y-4">
                       <div>
                           <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Nome</label>
                           <input type="text" value={editProfileData.name} onChange={e => setEditProfileData({...editProfileData, name: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-gray-200"/>
                       </div>
                       <div>
                           <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Bio</label>
                           <textarea rows={3} value={editProfileData.bio} onChange={e => setEditProfileData({...editProfileData, bio: e.target.value})} className="w-full p-3 bg-gray-50 rounded-xl text-sm outline-none focus:ring-2 focus:ring-gray-200 resize-none"/>
                       </div>
                   </div>
               </div>
          </div>
      </SwipeableModal>
      
      <SwipeableModal isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)}>
          <div className="flex flex-col h-full p-4">
              <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg font-brand">Notificações</h3><button onClick={() => setNotifications(notifications.map(n=>({...n, read: true})))} className="text-xs text-blue-500 font-bold">Marcar como lidas</button></div>
              <div className="space-y-2 overflow-y-auto">
                  {notifications.map(n => (
                      <div key={n.id} onClick={() => { if(n.postId) { setActivePostComments(n.postId); setIsNotificationsOpen(false); } }} className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer ${n.read ? 'bg-white' : 'bg-blue-50'}`}>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${n.type==='like'?'bg-red-100 text-red-500':(n.type==='comment'?'bg-green-100 text-green-500':'bg-blue-100 text-blue-500')}`}>{n.type==='like'?<Heart size={18}/>:(n.type==='comment'?<MessageCircle size={18}/>:<User size={18}/>)}</div>
                          <div className="flex-1"><p className="text-sm">{n.text}</p><span className="text-xs text-gray-400">{n.time}</span></div>
                          {!n.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"/>}
                      </div>
                  ))}
              </div>
          </div>
      </SwipeableModal>
      
      {/* Dropdown Menu for Post Options */}
      {!!activePostOptionsId && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setActivePostOptionsId(null)}/>
              <div className="bg-white w-full max-w-sm rounded-t-2xl sm:rounded-2xl relative z-10 m-0 sm:m-4 overflow-hidden animate-scale-in shadow-2xl">
                  <div className="p-4 border-b border-gray-100">
                      <h3 className="font-bold text-center text-gray-900 text-sm">Opções</h3>
                  </div>
                  <div className="p-2 space-y-1">
                      <button className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-red-500"><AlertCircle size={18}/> Reportar</button>
                      <button className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-gray-700"><EyeOff size={18}/> Não tenho interesse</button>
                      <button className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-gray-700"><Copy size={18}/> Copiar Link</button>
                      <button onClick={() => { const p = posts.find(x=>x.id===activePostOptionsId); if(p) handleShare(p); setActivePostOptionsId(null); }} className="w-full p-3 hover:bg-gray-50 rounded-lg font-medium text-sm flex items-center gap-3 text-gray-700"><Share size={18}/> Compartilhar fora</button>
                  </div>
              </div>
          </div>
      )}

      {isCameraOpen && (<div className="fixed inset-0 z-[60] bg-black flex flex-col animate-fade-in"><div className="relative flex-1 overflow-hidden bg-black rounded-b-3xl"><video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"/><canvas ref={canvasRef} className="hidden"/>{isPlateMode && <div className="absolute inset-0 pointer-events-none z-10 backdrop-blur-[8px]" style={{maskImage:'radial-gradient(circle, transparent 35%, black 60%)', WebkitMaskImage:'radial-gradient(circle, transparent 35%, black 60%)'}}></div>}{isPlateMode && <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"><div className="w-[70vw] h-[70vw] border border-white/30 rounded-full shadow-[0_0_0_2000px_rgba(0,0,0,0.5)]"></div><div className="absolute top-8 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-white text-xs font-bold font-brand border border-white/10">Modo Prato</div></div>}
    
    <div className="absolute top-8 left-0 right-0 flex justify-center z-50">
        <div className="bg-black/50 backdrop-blur-md rounded-full px-4 py-2 flex gap-4">
             <button onClick={()=>{ setPostType('instant'); localStorage.setItem('foome_last_post_type', 'instant'); }} className={`text-xs font-bold font-brand ${postType === 'instant' ? 'text-white' : 'text-gray-400'}`}>Instant</button>
             <button onClick={()=>{ setPostType('post'); localStorage.setItem('foome_last_post_type', 'post'); setIsCameraOpen(false); setIsComposeOpen(true); }} className={`text-xs font-bold font-brand ${postType === 'post' ? 'text-white' : 'text-gray-400'}`}>Post</button>
        </div>
    </div>
</div>
<div className="h-44 flex flex-col justify-end pb-8 bg-black"><div className="flex justify-around items-center px-6"><button onClick={()=>setIsCameraOpen(false)} className="p-4 bg-gray-900 rounded-full text-white hover:bg-gray-800 transition-colors"><X size={24}/></button><button onClick={() => {
    if (postType === 'instant' && !hasPromptedInstant) {
        setDialogConfig({
            isOpen: true, type: 'confirm', title: 'Post Instantâneo',
            defaultValue: 'No modo Instant, ao tirar a foto ela será postada automaticamente. Tem certeza?',
            onConfirm: () => { setHasPromptedInstant(true); localStorage.setItem('foome_prompted_instant', 'true'); takePhoto(); },
            onCancel: () => {}
        });
    } else {
        takePhoto();
    }
}} className="w-20 h-20 bg-white rounded-full border-4 border-gray-400 p-1 active:scale-95 transition-transform"><div className="w-full h-full bg-white rounded-full border-2 border-gray-200"></div></button><button onClick={() => setIsPlateMode(!isPlateMode)} className={`p-4 rounded-full transition-colors flex flex-col items-center gap-1 ${isPlateMode ? 'bg-yellow-400 text-black' : 'bg-gray-900 text-gray-400'}`}><Aperture size={24}/></button></div></div></div>)}
    </div>
  );
};

export default App;