import React, { useState, useEffect, useRef } from 'react';
import {
  Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, ArrowLeft, X,
  Leaf, Flame, ChefHat, ChevronLeft, ChevronRight, Globe, MapPin, Plus,
  Sparkles, Repeat, ExternalLink, Clock, UserPlus, UserCheck, Grid, Utensils,
  Check, Sun, Sunset, Moon, Coffee, Calendar, Search, Users
} from 'lucide-react';
import {
  RecipeData,
  ReferencedRecipe,
  MealCourse,
  UserStory,
  WorldLocationItem,
  resolveLocationItem
} from './worldLocations';
import { RecipePostCard, RemakeSummary } from './RecipeComponents';

export interface SharedPostShape {
  id: number;
  docId?: string;
  user: string;
  avatar: string;
  images: string[];
  description: string;
  likes: number;
  category: 'fit' | 'fun' | 'mixed';
  tags: string[];
  location: string;
  continent?: string;
  country?: string;
  city?: string;
  time: string;
  isLiked: boolean;
  showComments: boolean;
  commentsList: any[];
  type?: 'post' | 'instant' | 'food' | 'recipe';
  foodTags?: string[];
  recipeData?: RecipeData;
  referencedRecipe?: ReferencedRecipe;
  meals?: MealCourse[];
}

export const MixIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <span className={`inline-flex items-center justify-center relative ${className}`}>
    <Leaf size={size} className="text-green-500 -mr-1" />
    <Flame size={size} className="text-orange-500 -ml-0.5" />
  </span>
);

// --- SCROLL APP MODE (TIKTOK-STYLE FULLSCREEN VIEWER) ---
interface ScrollAppViewerProps {
  isOpen: boolean;
  title?: string;
  posts: SharedPostShape[];
  allPosts: SharedPostShape[];
  initialPostId: number | null;
  activeTab: 'fit' | 'fun' | 'mixed';
  allowModeSwitch?: boolean;
  mixedModeEnabled?: boolean;
  onChangeMode?: (tab: 'fit' | 'fun' | 'mixed') => void;
  onToggleMixedMode?: (enabled: boolean) => void;
  onClose: () => void;
  onLike: (id: number) => void;
  onDoubleTap: (id: number) => void;
  openComments: (id: number) => void;
  openSave: (id: number) => void;
  openOptions: (id: number, e: React.MouseEvent) => void;
  openShare: (post: SharedPostShape) => void;
  likeAnimationsMap: Record<number, number[]>;
  savedPosts: { postId: number; collection: string }[];
  customLocations?: WorldLocationItem[];
  onOpenUserProfile: (username: string) => void;
  followingUsers: string[];
  onToggleFollow: (username: string) => void;
  currentUserName: string;
  onCreateRemake: (post: SharedPostShape) => void;
  onOpenSpecificPost: (postId: number) => void;
}

export const ScrollAppViewer: React.FC<ScrollAppViewerProps> = ({
  isOpen,
  title,
  posts,
  allPosts,
  initialPostId,
  activeTab,
  allowModeSwitch = false,
  mixedModeEnabled = false,
  onChangeMode,
  onToggleMixedMode,
  onClose,
  onLike,
  onDoubleTap,
  openComments,
  openSave,
  openOptions,
  openShare,
  likeAnimationsMap,
  savedPosts,
  customLocations = [],
  onOpenUserProfile,
  followingUsers,
  onToggleFollow,
  currentUserName,
  onCreateRemake,
  onOpenSpecificPost,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [slideImageIndices, setSlideImageIndices] = useState<Record<number, number>>({});
  const [recipeModalPost, setRecipeModalPost] = useState<SharedPostShape | null>(null);
  const [carouselDrag, setCarouselDrag] = useState<{ postId: number; offsetX: number } | null>(null);
  const lastTapRef = useRef<{ id: number; time: number }>({ id: 0, time: 0 });
  const gestureRef = useRef<{
    postId: number;
    imgsLength: number;
    curIdx: number;
    startX: number;
    startY: number;
    lastX: number;
    isHorizontal: boolean;
    isVertical: boolean;
    isPointerDown: boolean;
  } | null>(null);
  const justDraggedRef = useRef(false);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !scrollContainerRef.current) return;
    if (initialPostId) {
      const targetEl = document.getElementById(`scroll-app-post-${initialPostId}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'auto' });
      }
    } else {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [isOpen, initialPostId, activeTab]);

  if (!isOpen) return null;

  const isFit = activeTab === 'fit';
  const isMixed = activeTab === 'mixed';

  // Ambient effect glow based on active mode
  const topGlowClass = isMixed
    ? 'from-green-500/25 via-orange-500/20 to-transparent'
    : isFit
    ? 'from-green-500/25 via-emerald-500/10 to-transparent'
    : 'from-orange-500/25 via-amber-500/10 to-transparent';

  const bottomGlowClass = isMixed
    ? 'from-orange-500/20 via-green-500/10 to-transparent'
    : isFit
    ? 'from-green-600/20 to-transparent'
    : 'from-orange-500/20 to-transparent';

  const beginSlideGesture = (postId: number, imgsLength: number, curIdx: number, clientX: number, clientY: number) => {
    gestureRef.current = {
      postId,
      imgsLength,
      curIdx,
      startX: clientX,
      startY: clientY,
      lastX: clientX,
      isHorizontal: false,
      isVertical: false,
      isPointerDown: true,
    };
  };

  const moveSlideGesture = (clientX: number, clientY: number) => {
    const g = gestureRef.current;
    if (!g || !g.isPointerDown || g.isVertical) return;
    const dx = clientX - g.startX;
    const dy = clientY - g.startY;
    g.lastX = clientX;

    if (!g.isHorizontal) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
        g.isVertical = true;
        return;
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        g.isHorizontal = true;
      }
    }

    if (g.isHorizontal && g.imgsLength > 1) {
      const atLeftEdge = g.curIdx === 0 && dx > 0;
      const atRightEdge = g.curIdx === g.imgsLength - 1 && dx < 0;
      const adjusted = atLeftEdge || atRightEdge ? dx * 0.28 : dx;
      setCarouselDrag({ postId: g.postId, offsetX: adjusted });
    }
  };

  const endSlideGesture = (clientX: number) => {
    const g = gestureRef.current;
    if (!g || !g.isPointerDown) return;
    const dx = clientX - g.startX;
    const wasHorizontal = g.isHorizontal;
    const { postId, imgsLength, curIdx } = g;

    gestureRef.current = null;
    setCarouselDrag(null);

    if (!wasHorizontal) return;

    justDraggedRef.current = true;
    setTimeout(() => {
      justDraggedRef.current = false;
    }, 180);

    const carouselThreshold = Math.min((typeof window !== 'undefined' ? window.innerWidth : 375) * 0.16, 60);

    // Priority 1: Carousel slide navigation when multi-image post has next/prev image
    if (imgsLength > 1) {
      if (dx < -carouselThreshold && curIdx < imgsLength - 1) {
        setSlideImageIndices(prev => ({ ...prev, [postId]: curIdx + 1 }));
        return;
      }
      if (dx > carouselThreshold && curIdx > 0) {
        setSlideImageIndices(prev => ({ ...prev, [postId]: curIdx - 1 }));
        return;
      }
    }

    // Priority 2: Switch FIT/FUN mode on edge swipe or single-image post
    if (allowModeSwitch && activeTab !== 'mixed' && onChangeMode && Math.abs(dx) > 65) {
      if (dx < 0 && activeTab === 'fit') onChangeMode('fun');
      else if (dx > 0 && activeTab === 'fun') onChangeMode('fit');
    }
  };

  const handleMediaTap = (post: SharedPostShape, e: React.MouseEvent | React.TouchEvent) => {
    if (justDraggedRef.current) return;
    const now = Date.now();
    if (lastTapRef.current.id === post.id && now - lastTapRef.current.time < 280) {
      onDoubleTap(post.id);
      lastTapRef.current = { id: 0, time: 0 };
      return;
    }
    lastTapRef.current = { id: post.id, time: now };

    // Single tap on left/right 22% of multi-image post navigates photos
    const imgs = post.images || [];
    if (imgs.length > 1 && 'clientX' in e) {
      const width = window.innerWidth;
      const curIdx = slideImageIndices[post.id] || 0;
      if (e.clientX < width * 0.22 && curIdx > 0) {
        setSlideImageIndices(prev => ({ ...prev, [post.id]: curIdx - 1 }));
      } else if (e.clientX > width * 0.78 && curIdx < imgs.length - 1) {
        setSlideImageIndices(prev => ({ ...prev, [post.id]: curIdx + 1 }));
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black text-white flex flex-col overflow-hidden animate-fade-in"
    >
      {/* Subtle Ambient FIT / FUN / MIXED Aura */}
      <div className={`pointer-events-none fixed top-0 left-0 right-0 h-44 bg-gradient-to-b ${topGlowClass} z-10 transition-colors duration-500`} />
      <div className={`pointer-events-none fixed bottom-0 left-0 right-0 h-44 bg-gradient-to-t ${bottomGlowClass} z-10 transition-colors duration-500`} />

      {/* Top Floating Bar */}
      <div className="fixed top-0 left-0 right-0 z-30 px-4 pt-4 pb-3 flex items-center justify-between gap-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/25 active:scale-90 transition-all shrink-0"
        >
          <ArrowLeft size={20} />
        </button>

        {allowModeSwitch && onChangeMode ? (
          <div className="flex-1 max-w-[270px] mx-auto">
            {mixedModeEnabled && activeTab === 'mixed' ? (
              <div className="flex items-center bg-gradient-to-r from-green-600/90 to-orange-500/90 p-1 rounded-2xl shadow-lg backdrop-blur-md">
                <button
                  type="button"
                  onPointerDown={() => {
                    longPressTimerRef.current = setTimeout(() => {
                      onToggleMixedMode?.(false);
                      onChangeMode('fit');
                    }, 500);
                  }}
                  onPointerUp={() => {
                    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                  }}
                  onPointerLeave={() => {
                    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                  }}
                  className="flex-1 py-1.5 rounded-xl text-xs font-bold font-brand flex items-center justify-center gap-2 text-white"
                >
                  <Leaf size={14} /> FIT + FUN <Flame size={14} />
                </button>
              </div>
            ) : (
              <div className="flex bg-white/15 backdrop-blur-md p-1 rounded-2xl border border-white/10">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const side = e.clientX - rect.left > rect.width / 2 ? 'right' : 'left';
                    longPressTimerRef.current = setTimeout(() => {
                      if (side === 'right' && onToggleMixedMode) {
                        onToggleMixedMode(true);
                        onChangeMode('mixed');
                      }
                    }, 500);
                  }}
                  onPointerUp={() => {
                    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                  }}
                  onPointerLeave={() => {
                    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                  }}
                  onClick={() => onChangeMode('fit')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold font-brand flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'fit' ? 'bg-green-600 text-white shadow' : 'text-white/70'
                  }`}
                >
                  <Leaf size={13} /> FIT
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const side = e.clientX - rect.left > rect.width / 2 ? 'right' : 'left';
                    longPressTimerRef.current = setTimeout(() => {
                      if (side === 'left' && onToggleMixedMode) {
                        onToggleMixedMode(true);
                        onChangeMode('mixed');
                      }
                    }, 500);
                  }}
                  onPointerUp={() => {
                    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                  }}
                  onPointerLeave={() => {
                    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                  }}
                  onClick={() => onChangeMode('fun')}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold font-brand flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'fun' ? 'bg-orange-500 text-white shadow' : 'text-white/70'
                  }`}
                >
                  <Flame size={13} /> FUN
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 text-center truncate px-2">
            <span className="text-sm font-bold font-brand text-white/95 truncate">{title || 'Explorar'}</span>
          </div>
        )}

        <div className="w-10 h-10 flex items-center justify-center shrink-0">
          {isMixed ? (
            <div className="p-2 rounded-full bg-white/10 backdrop-blur-md">
              <MixIcon size={16} />
            </div>
          ) : isFit ? (
            <div className="p-2 rounded-full bg-green-500/20 text-green-400">
              <Leaf size={16} />
            </div>
          ) : (
            <div className="p-2 rounded-full bg-orange-500/20 text-orange-400">
              <Flame size={16} />
            </div>
          )}
        </div>
      </div>

      {/* Vertical Snap Scroll Feed */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto snap-y snap-mandatory no-scrollbar"
      >
        {posts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-white/60 px-6 text-center">
            <Utensils size={36} className="mb-3 opacity-50" />
            <p className="font-bold font-brand text-base text-white">Nenhum post neste modo</p>
            <p className="text-xs mt-1 text-white/50">Deslize para o lado ou alterne entre FIT e FUN acima.</p>
          </div>
        ) : (
          posts.map((post) => {
            const imgs = post.images && post.images.length > 0 ? post.images : [''];
            const currentImgIdx = Math.min(slideImageIndices[post.id] || 0, imgs.length - 1);
            const isSaved = savedPosts.some(s => s.postId === post.id);
            const animations = likeAnimationsMap[post.id] || [];
            const resolvedLoc = resolveLocationItem(post.location || 'mundo', customLocations);
            const isFollowing = followingUsers.includes(post.user);
            const isOwnPost = post.user === currentUserName;
            const postIsFit = post.category === 'fit';
            const postIsMixed = post.category === 'mixed';

            const isDraggingThis = carouselDrag?.postId === post.id;
            const dragOffsetX = isDraggingThis ? carouselDrag!.offsetX : 0;

            return (
              <section
                key={post.id}
                id={`scroll-app-post-${post.id}`}
                className={`h-[100dvh] w-full snap-start snap-always relative flex items-center justify-center bg-black overflow-hidden ${imgs.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
                style={{ touchAction: 'pan-y' }}
                onClick={(e) => handleMediaTap(post, e)}
                onTouchStart={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  beginSlideGesture(post.id, imgs.length, currentImgIdx, e.touches[0].clientX, e.touches[0].clientY);
                }}
                onTouchMove={(e) => {
                  moveSlideGesture(e.touches[0].clientX, e.touches[0].clientY);
                }}
                onTouchEnd={(e) => {
                  endSlideGesture(e.changedTouches[0].clientX);
                }}
                onMouseDown={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  beginSlideGesture(post.id, imgs.length, currentImgIdx, e.clientX, e.clientY);
                }}
                onMouseMove={(e) => {
                  if (e.buttons === 1) moveSlideGesture(e.clientX, e.clientY);
                }}
                onMouseUp={(e) => {
                  endSlideGesture(e.clientX);
                }}
                onMouseLeave={(e) => {
                  if (gestureRef.current?.isPointerDown) endSlideGesture(e.clientX);
                }}
              >
                {/* Horizontal Carousel Track (supports touch & mouse drag) */}
                {imgs[0] ? (
                  <div
                    className="flex h-full w-full will-change-transform"
                    style={{
                      transform: `translateX(calc(-${currentImgIdx * 100}% + ${dragOffsetX}px))`,
                      transition: isDraggingThis ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
                    }}
                  >
                    {imgs.map((imgSrc, i) => (
                      <div key={i} className="relative h-full min-w-full w-full flex-shrink-0 flex items-center justify-center overflow-hidden">
                        <img
                          src={imgSrc}
                          alt=""
                          draggable={false}
                          className="absolute inset-0 w-full h-full object-cover opacity-30 blur-2xl scale-110 pointer-events-none select-none"
                        />
                        <img
                          src={imgSrc}
                          alt={post.description}
                          draggable={false}
                          className="relative z-0 max-h-full w-full object-contain pointer-events-none select-none"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center px-8 text-center">
                    <Utensils size={48} className="text-white/30 mb-3" />
                    <p className="text-lg font-bold font-brand text-white/80">{post.foodTags?.join(', ') || post.description}</p>
                  </div>
                )}

                {/* Multi-image Carousel Controls */}
                {imgs.length > 1 && (
                  <>
                    {currentImgIdx > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSlideImageIndices(prev => ({ ...prev, [post.id]: currentImgIdx - 1 }));
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white"
                      >
                        <ChevronLeft size={20} />
                      </button>
                    )}
                    {currentImgIdx < imgs.length - 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSlideImageIndices(prev => ({ ...prev, [post.id]: currentImgIdx + 1 }));
                        }}
                        className="absolute right-16 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white"
                      >
                        <ChevronRight size={20} />
                      </button>
                    )}
                    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full">
                      <span className="text-[10px] font-bold text-white/90 tabular-nums">
                        {currentImgIdx + 1}/{imgs.length}
                      </span>
                      <div className="flex items-center gap-1">
                        {imgs.map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSlideImageIndices(prev => ({ ...prev, [post.id]: i }));
                            }}
                            className={`h-1.5 rounded-full transition-all ${
                              i === currentImgIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/50'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Double-tap Like Heart Animation */}
                {animations.map(ts => (
                  <div key={ts} className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
                    <Heart className="w-28 h-28 text-white fill-white drop-shadow-2xl animate-like" />
                  </div>
                ))}

                {/* Right Vertical Action Rail (TikTok Style) */}
                <div
                  className="absolute right-3 bottom-24 z-30 flex flex-col items-center gap-5"
                  onClick={e => e.stopPropagation()}
                >
                  {/* Author Avatar + Quick Follow */}
                  <div className="relative mb-1">
                    <button
                      type="button"
                      onClick={() => onOpenUserProfile(post.user)}
                      className={`w-12 h-12 rounded-full p-0.5 border-2 block ${
                        postIsMixed
                          ? 'border-amber-400'
                          : postIsFit
                          ? 'border-green-500'
                          : 'border-orange-500'
                      }`}
                    >
                      <img src={post.avatar} alt={post.user} className="w-full h-full rounded-full object-cover" />
                    </button>
                    {!isOwnPost && (
                      <button
                        type="button"
                        onClick={() => onToggleFollow(post.user)}
                        className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center shadow-md text-white ${
                          isFollowing ? 'bg-gray-700' : postIsFit ? 'bg-green-600' : 'bg-orange-500'
                        }`}
                      >
                        {isFollowing ? <Check size={11} /> : <Plus size={12} />}
                      </button>
                    )}
                  </div>

                  {/* Like */}
                  <button
                    type="button"
                    onClick={() => onLike(post.id)}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                      <Heart
                        size={26}
                        className={post.isLiked ? 'text-red-500 fill-red-500' : 'text-white'}
                      />
                    </div>
                    <span className="text-xs font-bold tabular-nums drop-shadow">{post.likes}</span>
                  </button>

                  {/* Comments */}
                  <button
                    type="button"
                    onClick={() => openComments(post.id)}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                      <MessageCircle size={25} className="text-white" />
                    </div>
                    <span className="text-xs font-bold tabular-nums drop-shadow">
                      {(post.commentsList || []).length}
                    </span>
                  </button>

                  {/* Save */}
                  <button
                    type="button"
                    onClick={() => openSave(post.id)}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                      <Bookmark
                        size={24}
                        className={isSaved ? 'text-amber-400 fill-amber-400' : 'text-white'}
                      />
                    </div>
                    <span className="text-[11px] font-bold drop-shadow">Salvar</span>
                  </button>

                  {/* Share */}
                  <button
                    type="button"
                    onClick={() => openShare(post)}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center">
                      <Share2 size={23} className="text-white" />
                    </div>
                    <span className="text-[11px] font-bold drop-shadow">Enviar</span>
                  </button>

                  {/* More */}
                  <button
                    type="button"
                    onClick={(e) => openOptions(post.id, e)}
                    className="w-10 h-10 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white/80"
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                {/* Bottom-Left Metadata & Caption Overlay */}
                <div
                  className="absolute bottom-0 left-0 right-16 z-20 p-5 pb-7 bg-gradient-to-t from-black/90 via-black/55 to-transparent space-y-2.5"
                  onClick={e => e.stopPropagation()}
                >
                  {/* Multi-course meal tabs if applicable */}
                  {post.meals && post.meals.length > 0 && (
                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {post.meals.map((meal, mIdx) => (
                        <button
                          key={meal.id}
                          type="button"
                          onClick={() =>
                            setSlideImageIndices(prev => ({
                              ...prev,
                              [post.id]: Math.min(mIdx, imgs.length - 1),
                            }))
                          }
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold font-brand shrink-0 border transition-all ${
                            currentImgIdx === mIdx
                              ? 'bg-white text-black border-white'
                              : 'bg-black/50 text-white/80 border-white/20'
                          }`}
                        >
                          {meal.stage}: {meal.title}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Recipe Credit if this post references another recipe */}
                  {post.referencedRecipe && (
                    <button
                      type="button"
                      onClick={() => onOpenSpecificPost(post.referencedRecipe!.postId)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold backdrop-blur-md"
                    >
                      <Repeat size={13} />
                      <span>Inspirado em {post.referencedRecipe.user}</span>
                      <ExternalLink size={11} />
                    </button>
                  )}

                  {/* Ver Receita CTA Button */}
                  {post.type === 'recipe' && post.recipeData && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setRecipeModalPost(post)}
                        className={`px-4 py-2 rounded-2xl text-xs font-bold font-brand inline-flex items-center gap-2 shadow-lg active:scale-95 transition-transform ${
                          postIsMixed
                            ? 'bg-gradient-to-r from-green-500 to-orange-500 text-white'
                            : postIsFit
                            ? 'bg-green-600 text-white'
                            : 'bg-orange-500 text-white'
                        }`}
                      >
                        <ChefHat size={15} />
                        Ver Receita · {post.recipeData.title}
                      </button>
                    </div>
                  )}

                  {/* Author + Location */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onOpenUserProfile(post.user)}
                      className="font-bold text-base font-brand text-white hover:underline"
                    >
                      @{post.user}
                    </button>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/75">
                      {postIsMixed ? (
                        <MixIcon size={12} />
                      ) : postIsFit ? (
                        <Leaf size={12} className="text-green-400" />
                      ) : (
                        <Flame size={12} className="text-orange-400" />
                      )}
                      <span>·</span>
                      {post.location === 'mundo' ? <Globe size={11} /> : <MapPin size={11} />}
                      <span>{resolvedLoc.label}</span>
                      <span>·</span>
                      <span>{post.time}</span>
                    </span>
                  </div>

                  {/* Food Tags + Caption */}
                  {(post.foodTags && post.foodTags.length > 0) || post.description ? (
                    <div className="text-sm text-white/95 leading-snug space-y-1">
                      {post.foodTags && post.foodTags.length > 0 && (
                        <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                          <Utensils size={12} /> Comeu: {post.foodTags.join(', ')}
                        </div>
                      )}
                      {post.description && <p className="line-clamp-3">{post.description}</p>}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* Bottom Sheet for Viewing Recipe inside Scroll App Mode */}
      {recipeModalPost && recipeModalPost.recipeData && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setRecipeModalPost(null)}
          />
          <div className="bg-white text-gray-900 w-full max-w-lg rounded-t-[32px] max-h-[85vh] flex flex-col relative z-10 shadow-2xl overflow-hidden animate-slide-up">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <ChefHat
                  size={18}
                  className={recipeModalPost.category === 'fit' ? 'text-green-600' : 'text-orange-500'}
                />
                <span className="font-bold text-sm font-brand truncate">
                  Receita de {recipeModalPost.user}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setRecipeModalPost(null)}
                className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-8 no-scrollbar">
              <RecipePostCard
                recipe={recipeModalPost.recipeData}
                category={recipeModalPost.category}
                postId={recipeModalPost.id}
                referencedRecipe={recipeModalPost.referencedRecipe}
                remakePosts={allPosts.filter(
                  p => p.referencedRecipe?.postId === recipeModalPost.id
                )}
                onCreateRemake={() => {
                  const target = recipeModalPost;
                  setRecipeModalPost(null);
                  onClose();
                  onCreateRemake(target);
                }}
                onOpenPost={(pid) => {
                  setRecipeModalPost(null);
                  onOpenSpecificPost(pid);
                }}
                onOpenUserProfile={(uname) => {
                  setRecipeModalPost(null);
                  onOpenUserProfile(uname);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- STORIES BAR ---
interface StoriesBarProps {
  stories: UserStory[];
  userName: string;
  userAvatar: string;
  activeTab: 'fit' | 'fun' | 'mixed';
  onOpenStory: (story: UserStory) => void;
  onCreateStory: () => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({
  stories,
  userName,
  userAvatar,
  activeTab,
  onOpenStory,
  onCreateStory,
}) => {
  const now = Date.now();
  const activeStories = stories.filter(s => s.expiresAt === null || s.expiresAt > now);
  const myActiveStory = activeStories.find(s => s.user === userName);
  const otherStories = activeStories.filter(s => s.user !== userName);

  const getRingClass = (cat: 'fit' | 'fun' | 'mixed') =>
    cat === 'mixed'
      ? 'bg-gradient-to-tr from-green-500 via-amber-400 to-orange-500'
      : cat === 'fit'
      ? 'bg-gradient-to-tr from-green-500 to-emerald-400'
      : 'bg-gradient-to-tr from-orange-500 to-amber-400';

  return (
    <div
      className="px-4 mb-4 flex items-center gap-3.5 overflow-x-auto no-scrollbar no-swipe-zone"
      onTouchStart={e => e.stopPropagation()}
      onTouchMove={e => e.stopPropagation()}
    >
      {/* My Story / Create Story */}
      <div className="flex flex-col items-center gap-1 shrink-0">
        <div className="relative">
          <button
            type="button"
            onClick={() => (myActiveStory ? onOpenStory(myActiveStory) : onCreateStory())}
            className={`w-16 h-16 rounded-full p-[2.5px] transition-transform active:scale-95 ${
              myActiveStory ? getRingClass(myActiveStory.category) : 'bg-gray-200'
            }`}
          >
            <div className="w-full h-full rounded-full bg-white p-[2px]">
              <img src={userAvatar} alt={userName} className="w-full h-full rounded-full object-cover" />
            </div>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCreateStory();
            }}
            aria-label="Criar História"
            className={`absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full text-white border-2 border-white flex items-center justify-center shadow ${
              activeTab === 'mixed'
                ? 'bg-gradient-to-r from-green-600 to-orange-500'
                : activeTab === 'fit'
                ? 'bg-green-600'
                : 'bg-orange-500'
            }`}
          >
            <Plus size={13} />
          </button>
        </div>
        <span className="text-[11px] font-semibold text-gray-700 font-brand max-w-[68px] truncate">
          {myActiveStory ? 'Sua História' : 'Nova História'}
        </span>
      </div>

      {/* Other Users' Stories */}
      {otherStories.map(story => (
        <button
          key={story.id}
          type="button"
          onClick={() => onOpenStory(story)}
          className="flex flex-col items-center gap-1 shrink-0 active:scale-95 transition-transform"
        >
          <div className={`w-16 h-16 rounded-full p-[2.5px] ${getRingClass(story.category)}`}>
            <div className="w-full h-full rounded-full bg-white p-[2px]">
              <img src={story.avatar} alt={story.user} className="w-full h-full rounded-full object-cover" />
            </div>
          </div>
          <span className="text-[11px] font-semibold text-gray-700 font-brand max-w-[70px] truncate">
            {story.user}
          </span>
        </button>
      ))}
    </div>
  );
};

// --- STORY VIEWER MODAL ---
interface StoryViewerModalProps {
  story: UserStory | null;
  currentUserName: string;
  onClose: () => void;
  onOpenPost: (postId: number) => void;
  onOpenUserProfile: (username: string) => void;
  onToggleHighlight: (storyId: string) => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  story,
  currentUserName,
  onClose,
  onOpenPost,
  onOpenUserProfile,
  onToggleHighlight,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reactionSent, setReactionSent] = useState<string | null>(null);

  useEffect(() => {
    setSlideIndex(0);
    setProgress(0);
    setReactionSent(null);
  }, [story?.id]);

  useEffect(() => {
    if (!story || isPaused || story.slides.length === 0) return;
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          if (slideIndex < story.slides.length - 1) {
            setSlideIndex(s => s + 1);
            return 0;
          } else {
            onClose();
            return 100;
          }
        }
        return prev + 2;
      });
    }, 90);
    return () => clearInterval(interval);
  }, [story, slideIndex, isPaused, onClose]);

  if (!story || story.slides.length === 0) return null;

  const currentSlide = story.slides[Math.min(slideIndex, story.slides.length - 1)];
  const isOwn = story.user === currentUserName;

  return (
    <div className="fixed inset-0 z-[80] bg-black text-white flex flex-col animate-fade-in select-none">
      {/* Progress Bars */}
      <div className="px-3 pt-3 pb-2 flex gap-1.5 z-20">
        {story.slides.map((sl, idx) => (
          <div key={sl.id} className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-100"
              style={{
                width: idx < slideIndex ? '100%' : idx === slideIndex ? `${progress}%` : '0%',
              }}
            />
          </div>
        ))}
      </div>

      {/* Story Header */}
      <div className="px-4 py-2 flex items-center justify-between z-20">
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenUserProfile(story.user);
          }}
          className="flex items-center gap-2.5 text-left"
        >
          <img src={story.avatar} alt={story.user} className="w-9 h-9 rounded-full object-cover border border-white/40" />
          <div>
            <div className="text-xs font-bold font-brand flex items-center gap-1.5">
              <span>{story.user}</span>
              <span className="text-white/60 font-normal">· {story.title}</span>
            </div>
            <div className="text-[11px] text-white/75 flex items-center gap-1">
              <Clock size={10} /> {story.isHighlight ? 'Destaque salvo no perfil' : 'Expira em 24h'}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          {isOwn && (
            <button
              type="button"
              onClick={() => onToggleHighlight(story.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold font-brand flex items-center gap-1 transition-all ${
                story.isHighlight
                  ? 'bg-amber-400 text-black'
                  : 'bg-white/15 text-white border border-white/25'
              }`}
            >
              <Bookmark size={12} className={story.isHighlight ? 'fill-black' : ''} />
              {story.isHighlight ? 'Nos Destaques' : 'Salvar Destaque'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-white"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Slide Content + Tap Navigation */}
      <div
        className="flex-1 relative flex items-center justify-center overflow-hidden"
        onPointerDown={() => setIsPaused(true)}
        onPointerUp={() => setIsPaused(false)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          if (x < rect.width * 0.35) {
            if (slideIndex > 0) {
              setSlideIndex(s => s - 1);
              setProgress(0);
            }
          } else {
            if (slideIndex < story.slides.length - 1) {
              setSlideIndex(s => s + 1);
              setProgress(0);
            } else {
              onClose();
            }
          }
        }}
      >
        <img
          src={currentSlide.image}
          alt={currentSlide.slotLabel}
          className="w-full h-full object-contain"
        />

        {/* Meal / Course Badge Overlay */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-xs font-bold font-brand flex items-center gap-1.5 shadow-lg">
          <Sparkles size={13} className="text-amber-300" />
          <span>{currentSlide.slotLabel}</span>
          <span className="text-white/50">·</span>
          <span className="text-white/80">
            {slideIndex + 1}/{story.slides.length}
          </span>
        </div>

        {/* Bottom Caption + Ver Post Completo */}
        <div
          className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-20 space-y-3"
          onClick={e => e.stopPropagation()}
        >
          {currentSlide.caption && (
            <p className="text-sm text-white/95 font-medium leading-snug text-center">
              {currentSlide.caption}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                const targetPostId = currentSlide.postId;
                onClose();
                onOpenPost(targetPostId);
              }}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-white text-black font-bold text-xs font-brand flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
            >
              <ExternalLink size={14} /> Ver Post Original
            </button>

            {!isOwn && (
              <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-2.5 py-1.5 rounded-2xl">
                {['😋', '🔥', '🥗', '❤️'].map(emoji => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setReactionSent(emoji);
                      setTimeout(() => setReactionSent(null), 1500);
                    }}
                    className="text-lg hover:scale-125 transition-transform px-1"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {reactionSent && (
            <div className="text-center text-xs font-bold text-amber-300 animate-fade-in">
              Reação {reactionSent} enviada para {story.user}!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- STORY CREATOR MODAL ---
interface StoryCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPosts: SharedPostShape[];
  userName: string;
  userAvatar: string;
  onPublishStory: (story: UserStory) => void;
}

const STORY_TEMPLATES: {
  id: 'daily' | 'menu' | 'custom';
  label: string;
  defaultTitle: string;
  slots: string[];
  icon: React.ReactNode;
}[] = [
  {
    id: 'daily',
    label: 'Diário do Dia',
    defaultTitle: 'Meu Dia Gastronômico',
    slots: ['Café da Manhã', 'Almoço', 'Lanche', 'Janta'],
    icon: <Sun size={14} />,
  },
  {
    id: 'menu',
    label: 'Menu Completo',
    defaultTitle: 'Sequência Especial',
    slots: ['Entrada', 'Prato Principal', 'Sobremesa', 'Bebida'],
    icon: <Utensils size={14} />,
  },
  {
    id: 'custom',
    label: 'Personalizado',
    defaultTitle: 'Meus Melhores Momentos',
    slots: ['Momento 1', 'Momento 2', 'Momento 3', 'Momento 4'],
    icon: <Sparkles size={14} />,
  },
];

export const StoryCreatorModal: React.FC<StoryCreatorModalProps> = ({
  isOpen,
  onClose,
  userPosts,
  userName,
  userAvatar,
  onPublishStory,
}) => {
  const [templateType, setTemplateType] = useState<'daily' | 'menu' | 'custom'>('daily');
  const [storyTitle, setStoryTitle] = useState('Meu Dia Gastronômico');
  const [storyCategory, setStoryCategory] = useState<'fit' | 'fun' | 'mixed'>('fit');
  const [saveAsHighlight, setSaveAsHighlight] = useState(true);
  const [selectedSlides, setSelectedSlides] = useState<{ postId: number; slotLabel: string; image: string; caption?: string }[]>([]);

  useEffect(() => {
    if (isOpen) {
      setTemplateType('daily');
      setStoryTitle('Meu Dia Gastronômico');
      setSelectedSlides([]);
      setSaveAsHighlight(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const activeTemplate = STORY_TEMPLATES.find(t => t.id === templateType)!;

  const togglePostSelection = (post: SharedPostShape) => {
    const exists = selectedSlides.some(s => s.postId === post.id);
    if (exists) {
      setSelectedSlides(prev => prev.filter(s => s.postId !== post.id));
    } else {
      const nextSlot = activeTemplate.slots[selectedSlides.length % activeTemplate.slots.length];
      setSelectedSlides(prev => [
        ...prev,
        {
          postId: post.id,
          slotLabel: nextSlot,
          image: post.images?.[0] || '',
          caption: post.description,
        },
      ]);
    }
  };

  const handleAutoFillToday = () => {
    const picks = userPosts.slice(0, 4);
    setSelectedSlides(
      picks.map((p, idx) => ({
        postId: p.id,
        slotLabel: activeTemplate.slots[idx % activeTemplate.slots.length],
        image: p.images?.[0] || '',
        caption: p.description,
      }))
    );
  };

  const handleCreate = () => {
    if (selectedSlides.length === 0) return;
    const newStory: UserStory = {
      id: 'story_' + Date.now(),
      user: userName,
      avatar: userAvatar,
      title: storyTitle.trim() || activeTemplate.defaultTitle,
      templateType,
      category: storyCategory,
      slides: selectedSlides.map((s, idx) => ({
        id: `sl_${Date.now()}_${idx}`,
        postId: s.postId,
        slotLabel: s.slotLabel,
        image: s.image,
        caption: s.caption,
      })),
      createdAt: Date.now(),
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      isHighlight: saveAsHighlight,
    };
    onPublishStory(newStory);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-3xl h-[88vh] flex flex-col relative z-10 shadow-2xl overflow-hidden animate-slide-up">
        <div className="px-6 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-lg font-brand text-gray-900">Criar História</h3>
            <p className="text-xs text-gray-400">Agrupe seus posts em formato de dia ou menu</p>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 no-scrollbar">
          {/* Format Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 font-brand">
              Formato da História
            </label>
            <div className="grid grid-cols-3 gap-2">
              {STORY_TEMPLATES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTemplateType(t.id);
                    setStoryTitle(t.defaultTitle);
                  }}
                  className={`p-2.5 rounded-2xl border text-left transition-all ${
                    templateType === t.id
                      ? 'bg-gray-900 text-white border-gray-900 shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200'
                  }`}
                >
                  <div className="mb-1">{t.icon}</div>
                  <div className="text-[11px] font-bold font-brand leading-tight">{t.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Story Title & Mode */}
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1 font-brand">
                Título da História
              </label>
              <input
                type="text"
                value={storyTitle}
                onChange={e => setStoryTitle(e.target.value)}
                placeholder="Ex: Meu Dia Fit, Jantar Especial..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-bold outline-none focus:border-gray-900"
              />
            </div>

            <div className="flex bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setStoryCategory('fit')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold font-brand flex items-center justify-center gap-1 ${
                  storyCategory === 'fit' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400'
                }`}
              >
                <Leaf size={13} /> FIT
              </button>
              <button
                type="button"
                onClick={() => setStoryCategory('mixed')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold font-brand flex items-center justify-center gap-1 ${
                  storyCategory === 'mixed' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400'
                }`}
              >
                <MixIcon size={13} /> MIX
              </button>
              <button
                type="button"
                onClick={() => setStoryCategory('fun')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold font-brand flex items-center justify-center gap-1 ${
                  storyCategory === 'fun' ? 'bg-white text-orange-500 shadow-sm' : 'text-gray-400'
                }`}
              >
                <Flame size={13} /> FUN
              </button>
            </div>
          </div>

          {/* Selected Slides & Slot Labels */}
          {selectedSlides.length > 0 && (
            <div className="space-y-2">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 font-brand">
                Ordem & Momentos ({selectedSlides.length})
              </span>
              <div className="space-y-2">
                {selectedSlides.map((sl, idx) => (
                  <div key={sl.postId} className="flex items-center gap-2.5 bg-gray-50 p-2 rounded-2xl border border-gray-200">
                    <img src={sl.image} alt="" className="w-11 h-11 rounded-xl object-cover shrink-0" />
                    <select
                      value={sl.slotLabel}
                      onChange={e =>
                        setSelectedSlides(prev =>
                          prev.map((item, i) => (i === idx ? { ...item, slotLabel: e.target.value } : item))
                        )
                      }
                      className="flex-1 bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none"
                    >
                      {Array.from(new Set([...activeTemplate.slots, 'Café da Manhã', 'Almoço', 'Lanche', 'Janta', 'Entrada', 'Prato Principal', 'Sobremesa', 'Bebida'])).map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setSelectedSlides(prev => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 text-gray-400 hover:text-red-500"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pick from your Posts */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-brand">
                Escolha seus posts ({userPosts.length})
              </span>
              {userPosts.length > 0 && (
                <button
                  type="button"
                  onClick={handleAutoFillToday}
                  className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Calendar size={12} /> Auto-agrupar recentes
                </button>
              )}
            </div>

            {userPosts.length === 0 ? (
              <div className="p-6 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-xs text-gray-400">
                Publique pelo menos 1 post primeiro para agrupá-lo em uma História!
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {userPosts.map(p => {
                  const selIdx = selectedSlides.findIndex(s => s.postId === p.id);
                  const isSel = selIdx !== -1;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePostSelection(p)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                        isSel ? 'border-gray-900 scale-[0.97]' : 'border-transparent'
                      }`}
                    >
                      <img src={p.images?.[0]} alt="" className="w-full h-full object-cover" />
                      {isSel && (
                        <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                          <span className="w-7 h-7 rounded-full bg-white text-black font-bold text-xs flex items-center justify-center shadow">
                            {selIdx + 1}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Highlight toggle */}
          <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-gray-900 font-brand">Salvar nos Destaques do Perfil</div>
              <div className="text-[11px] text-gray-500">Fica visível no seu perfil após 24h</div>
            </div>
            <button
              type="button"
              onClick={() => setSaveAsHighlight(!saveAsHighlight)}
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors ${
                saveAsHighlight ? 'bg-green-600 justify-end' : 'bg-gray-300 justify-start'
              }`}
            >
              <div className="w-5 h-5 rounded-full bg-white shadow" />
            </button>
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 flex gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3.5 bg-gray-100 rounded-2xl font-bold text-xs font-brand text-gray-600"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={selectedSlides.length === 0}
            onClick={handleCreate}
            className="flex-[2] py-3.5 bg-gray-900 text-white rounded-2xl font-bold text-xs font-brand shadow-lg disabled:opacity-40"
          >
            Publicar História ({selectedSlides.length})
          </button>
        </div>
      </div>
    </div>
  );
};

// --- SOCIAL GRAPH & USER DIRECTORY ---
export interface UserMeta {
  bio: string;
  avatar: string;
  cover: string;
  followers: string[];
  following: string[];
}

export const KNOWN_USERS_META: Record<string, UserMeta> = {
  Julia_FitLife: {
    bio: 'Nutrição prática, bowls coloridos e receitas proteicas do dia a dia 🥗💪',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800',
    followers: ['Chef_Ana', 'Fit_Guy', 'Ana_S', 'Mari_Nutri', 'Lucas_Chef', 'Tati_Veggie', 'Camila_Fit'],
    following: ['Chef_Ana', 'Fit_Guy', 'Mari_Nutri', 'Tati_Veggie', 'Você'],
  },
  Burger_Fan: {
    bio: 'Caçador dos melhores smash burgers e comfort food pelo mundo 🍔🔥',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800',
    followers: ['Chef_Ana', 'Pedro_Grill', 'Rafa_Ramen', 'Bia_Doces', 'Lucas_Chef', 'Ana_S'],
    following: ['Chef_Ana', 'Pedro_Grill', 'Rafa_Ramen', 'Bia_Doces'],
  },
  Chef_Ana: {
    bio: 'Confeitaria afetiva e cozinha de casa com afeto 🍰✨',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800',
    followers: ['Julia_FitLife', 'Burger_Fan', 'Ana_S', 'Bia_Doces', 'Lucas_Chef', 'Mari_Nutri', 'Pedro_Grill', 'Rafa_Ramen'],
    following: ['Julia_FitLife', 'Burger_Fan', 'Bia_Doces', 'Lucas_Chef', 'Você'],
  },
  Fit_Guy: {
    bio: 'Treino pesado, marmitas limpas e receitas rápidas pós-treino 🥑🔥',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800',
    followers: ['Julia_FitLife', 'Camila_Fit', 'Mari_Nutri', 'Pedro_Grill', 'Ana_S'],
    following: ['Julia_FitLife', 'Camila_Fit', 'Mari_Nutri', 'Você'],
  },
  Ana_S: {
    bio: 'Testando receitas da comunidade e registrando cada refeição ✨🍽️',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=800',
    followers: ['Julia_FitLife', 'Chef_Ana', 'Tati_Veggie', 'Bia_Doces'],
    following: ['Julia_FitLife', 'Chef_Ana', 'Burger_Fan', 'Fit_Guy', 'Você'],
  },
  Mari_Nutri: {
    bio: 'Nutricionista clínica • comida de verdade sem terrorismo 🥦💚',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800',
    followers: ['Julia_FitLife', 'Fit_Guy', 'Camila_Fit', 'Tati_Veggie'],
    following: ['Julia_FitLife', 'Chef_Ana', 'Fit_Guy', 'Você'],
  },
  Pedro_Grill: {
    bio: 'Churrasco artesanal, defumados e carnes na brasa 🔥🥩',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800',
    followers: ['Burger_Fan', 'Rafa_Ramen', 'Lucas_Chef'],
    following: ['Burger_Fan', 'Chef_Ana', 'Fit_Guy', 'Você'],
  },
  Bia_Doces: {
    bio: 'Brigadeiros, brownies e sobremesas de dar água na boca 🍫🍓',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800',
    followers: ['Chef_Ana', 'Burger_Fan', 'Ana_S', 'Tati_Veggie'],
    following: ['Chef_Ana', 'Burger_Fan', 'Ana_S', 'Você'],
  },
  Lucas_Chef: {
    bio: 'Cozinha italiana, massas frescas e receitas descomplicadas 🍝👨‍🍳',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800',
    followers: ['Chef_Ana', 'Julia_FitLife', 'Burger_Fan', 'Pedro_Grill'],
    following: ['Chef_Ana', 'Julia_FitLife', 'Burger_Fan', 'Pedro_Grill', 'Você'],
  },
  Tati_Veggie: {
    bio: 'Plant-based criativo, bowls e receitas 100% vegetais 🌱✨',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800',
    followers: ['Julia_FitLife', 'Mari_Nutri', 'Camila_Fit'],
    following: ['Julia_FitLife', 'Ana_S', 'Mari_Nutri', 'Bia_Doces'],
  },
  Rafa_Ramen: {
    bio: 'Gastronomia asiática, lamens caseiros e comida de rua 🍜🥢',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800',
    followers: ['Burger_Fan', 'Pedro_Grill', 'Chef_Ana'],
    following: ['Burger_Fan', 'Chef_Ana', 'Pedro_Grill'],
  },
  Camila_Fit: {
    bio: 'Rotina saudável, café da manhã proteico e corridas matinais 🏃‍♀️🥣',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200',
    cover: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800',
    followers: ['Fit_Guy', 'Mari_Nutri', 'Tati_Veggie'],
    following: ['Julia_FitLife', 'Fit_Guy', 'Mari_Nutri', 'Tati_Veggie'],
  },
};

export const MY_DEFAULT_FOLLOWERS = [
  'Julia_FitLife',
  'Chef_Ana',
  'Ana_S',
  'Fit_Guy',
  'Mari_Nutri',
  'Pedro_Grill',
  'Bia_Doces',
  'Lucas_Chef',
];

export function getUserMeta(
  username: string,
  allPosts: SharedPostShape[],
  currentUserProfile?: { name: string; bio: string; avatar: string; cover: string }
): UserMeta {
  if (currentUserProfile && (username === currentUserProfile.name || username === 'Você')) {
    return {
      bio: currentUserProfile.bio,
      avatar: currentUserProfile.avatar,
      cover: currentUserProfile.cover,
      followers: MY_DEFAULT_FOLLOWERS,
      following: [],
    };
  }
  if (KNOWN_USERS_META[username]) return KNOWN_USERS_META[username];
  const userPost = allPosts.find(p => p.user === username);
  return {
    bio: 'Compartilhando sabores e experiências gastronômicas no foome 🍽️',
    avatar: userPost?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200',
    cover: userPost?.images?.[0] || 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=800',
    followers: ['Julia_FitLife', 'Chef_Ana', 'Burger_Fan'],
    following: ['Julia_FitLife', 'Chef_Ana'],
  };
}

export function getFollowersForUser(
  username: string,
  currentUserName: string,
  followingUsers: string[]
): string[] {
  const isMe = username === currentUserName || username === 'Você';
  if (isMe) {
    return MY_DEFAULT_FOLLOWERS;
  }
  const base = KNOWN_USERS_META[username]?.followers || ['Julia_FitLife', 'Chef_Ana', 'Burger_Fan'];
  const withoutMe = base.filter(u => u !== currentUserName && u !== 'Você');
  if (followingUsers.includes(username)) {
    return [currentUserName, ...withoutMe];
  }
  return withoutMe;
}

export function getFollowingForUser(
  username: string,
  currentUserName: string,
  followingUsers: string[]
): string[] {
  const isMe = username === currentUserName || username === 'Você';
  if (isMe) {
    return followingUsers;
  }
  const base = KNOWN_USERS_META[username]?.following || ['Julia_FitLife', 'Chef_Ana'];
  return base.map(u => (u === 'Você' ? currentUserName : u));
}

// --- FOLLOWERS / FOLLOWING LIST MODAL ---
interface FollowListModalProps {
  isOpen: boolean;
  targetUsername: string;
  initialTab: 'followers' | 'following';
  currentUserName: string;
  currentUserProfile: { name: string; bio: string; avatar: string; cover: string };
  followingUsers: string[];
  allPosts: SharedPostShape[];
  onToggleFollow: (username: string) => void;
  onSelectUser: (username: string) => void;
  onClose: () => void;
}

export const FollowListModal: React.FC<FollowListModalProps> = ({
  isOpen,
  targetUsername,
  initialTab,
  currentUserName,
  currentUserProfile,
  followingUsers,
  allPosts,
  onToggleFollow,
  onSelectUser,
  onClose,
}) => {
  const [tab, setTab] = useState<'followers' | 'following'>(initialTab);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setQuery('');
    }
  }, [isOpen, initialTab, targetUsername]);

  if (!isOpen) return null;

  const followersList = getFollowersForUser(targetUsername, currentUserName, followingUsers);
  const followingList = getFollowingForUser(targetUsername, currentUserName, followingUsers);
  const activeList = tab === 'followers' ? followersList : followingList;
  const filteredList = query.trim()
    ? activeList.filter(u => u.toLowerCase().includes(query.trim().toLowerCase()))
    : activeList;

  const isViewingOwnList = targetUsername === currentUserName || targetUsername === 'Você';

  return (
    <div className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-3xl h-[78vh] flex flex-col relative z-10 shadow-2xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <h3 className="font-bold text-base font-brand text-gray-900 truncate">
              {isViewingOwnList ? currentUserName : targetUsername}
            </h3>
            <p className="text-[11px] text-gray-400">Conexões no foome</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-500"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 shrink-0 px-4">
          <button
            type="button"
            onClick={() => setTab('followers')}
            className={`flex-1 py-3 text-xs font-bold font-brand border-b-2 transition-colors ${
              tab === 'followers' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-400'
            }`}
          >
            Seguidores ({followersList.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('following')}
            className={`flex-1 py-3 text-xs font-bold font-brand border-b-2 transition-colors ${
              tab === 'following' ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-400'
            }`}
          >
            Seguindo ({followingList.length})
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 shrink-0">
          <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
            <Search size={15} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Buscar pessoa..."
              className="flex-1 bg-transparent text-xs font-medium outline-none text-gray-800"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="text-gray-400">
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-2 no-scrollbar">
          {filteredList.length === 0 ? (
            <div className="py-16 text-center text-gray-400 text-sm flex flex-col items-center gap-2">
              <Users size={28} className="opacity-40" />
              <p className="font-brand text-xs">
                {query
                  ? 'Nenhum usuário encontrado.'
                  : tab === 'followers'
                  ? 'Nenhum seguidor ainda.'
                  : 'Não está seguindo ninguém ainda.'}
              </p>
            </div>
          ) : (
            filteredList.map((uname) => {
              const meta = getUserMeta(uname, allPosts, currentUserProfile);
              const isMeRow = uname === currentUserName || uname === 'Você';
              const isFollowingRow = followingUsers.includes(uname);
              const followsMe = MY_DEFAULT_FOLLOWERS.includes(uname);

              return (
                <div
                  key={uname}
                  className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-gray-50 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectUser(uname);
                    }}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  >
                    <img
                      src={meta.avatar}
                      alt={uname}
                      className="w-11 h-11 rounded-full object-cover border border-gray-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-gray-900 font-brand truncate">{uname}</div>
                      <div className="text-[11px] text-gray-400 truncate">
                        @{uname.toLowerCase().replace(/\s+/g, '')}
                      </div>
                    </div>
                  </button>

                  {isMeRow ? (
                    <span className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-500 text-[11px] font-bold font-brand shrink-0">
                      Você
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleFollow(uname)}
                      className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold font-brand transition-all active:scale-95 shrink-0 ${
                        isFollowingRow
                          ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                          : 'bg-gray-900 text-white hover:bg-black'
                      }`}
                    >
                      {isFollowingRow ? 'Seguindo' : followsMe ? 'Seguir de volta' : 'Seguir'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// --- OTHER USER PROFILE MODAL ---
interface UserProfileModalProps {
  username: string | null;
  currentUserName: string;
  currentUserProfile: { name: string; bio: string; avatar: string; cover: string };
  allPosts: SharedPostShape[];
  stories: UserStory[];
  followingUsers: string[];
  onToggleFollow: (username: string) => void;
  onSelectUser: (username: string) => void;
  onClose: () => void;
  onOpenPostInScroll: (posts: SharedPostShape[], postId: number, title: string) => void;
  onOpenStory: (story: UserStory) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  username,
  currentUserName,
  currentUserProfile,
  allPosts,
  stories,
  followingUsers,
  onToggleFollow,
  onSelectUser,
  onClose,
  onOpenPostInScroll,
  onOpenStory,
}) => {
  const [followModalTab, setFollowModalTab] = useState<'followers' | 'following' | null>(null);

  if (!username) return null;

  const userPosts = allPosts.filter(p => p.user === username);
  const meta = getUserMeta(username, allPosts, currentUserProfile);

  const isFollowing = followingUsers.includes(username);
  const followersList = getFollowersForUser(username, currentUserName, followingUsers);
  const followingList = getFollowingForUser(username, currentUserName, followingUsers);
  const userHighlights = stories.filter(s => s.user === username && (s.isHighlight || s.expiresAt === null || s.expiresAt > Date.now()));

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col animate-fade-in overflow-hidden">
      {/* Top Bar */}
      <div className="bg-white/95 backdrop-blur-md px-4 h-14 flex items-center gap-3 border-b border-gray-100 shrink-0">
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-700">
          <ArrowLeft size={22} />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold font-brand text-base truncate text-gray-900">{username}</h2>
          <p className="text-[11px] text-gray-400">@{username.toLowerCase().replace(/\s+/g, '')}</p>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-16">
        <div className="max-w-xl mx-auto">
          {/* Cover + Avatar */}
          <div className="relative mb-14">
            <div className="h-36 w-full bg-gradient-to-r from-green-100 to-orange-100 overflow-hidden">
              <img src={meta.cover} alt="" className="w-full h-full object-cover opacity-85" />
            </div>
            <div className="absolute -bottom-11 left-1/2 -translate-x-1/2">
              <div className="w-24 h-24 rounded-full bg-white p-1 shadow-lg">
                <img src={meta.avatar} alt={username} className="w-full h-full rounded-full object-cover" />
              </div>
            </div>
          </div>

          {/* Info + Follow CTA */}
          <div className="text-center px-6">
            <h3 className="text-xl font-bold font-brand text-gray-900">{username}</h3>
            <p className="text-xs text-gray-400 font-medium">@{username.toLowerCase().replace(/\s+/g, '')}</p>
            <p className="text-sm text-gray-600 mt-2.5 leading-relaxed">{meta.bio}</p>

            <button
              type="button"
              onClick={() => onToggleFollow(username)}
              className={`mt-4 px-7 py-2.5 rounded-full text-xs font-bold font-brand inline-flex items-center gap-2 transition-all active:scale-95 ${
                isFollowing
                  ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  : 'bg-gray-900 text-white shadow-md hover:bg-black'
              }`}
            >
              {isFollowing ? <UserCheck size={15} /> : <UserPlus size={15} />}
              {isFollowing ? 'Seguindo' : 'Seguir'}
            </button>
          </div>

          {/* Stats (Followers & Following clickable) */}
          <div className="flex justify-center gap-8 mt-6 border-y border-gray-200/70 py-4 mx-4">
            <div className="text-center px-2">
              <div className="font-bold text-lg tabular-nums">{userPosts.length}</div>
              <div className="text-[11px] text-gray-400 font-medium uppercase tracking-wide">Posts</div>
            </div>
            <button
              type="button"
              onClick={() => setFollowModalTab('followers')}
              className="text-center px-3 py-1 rounded-xl hover:bg-gray-100 active:scale-95 transition-all"
            >
              <div className="font-bold text-lg tabular-nums text-gray-900">{followersList.length}</div>
              <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wide">Seguidores</div>
            </button>
            <button
              type="button"
              onClick={() => setFollowModalTab('following')}
              className="text-center px-3 py-1 rounded-xl hover:bg-gray-100 active:scale-95 transition-all"
            >
              <div className="font-bold text-lg tabular-nums text-gray-900">{followingList.length}</div>
              <div className="text-[11px] text-gray-500 font-semibold uppercase tracking-wide">Seguindo</div>
            </button>
          </div>

          {/* User Stories / Highlights */}
          {userHighlights.length > 0 && (
            <div className="mt-5 px-4">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5 font-brand">
                Histórias & Destaques
              </div>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                {userHighlights.map(st => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onOpenStory(st)}
                    className="flex flex-col items-center gap-1.5 shrink-0"
                  >
                    <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-green-500 to-orange-500">
                      <div className="w-full h-full rounded-full bg-white p-0.5">
                        <img
                          src={st.slides[0]?.image || meta.avatar}
                          alt={st.title}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-gray-700 max-w-[70px] truncate">
                      {st.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Posts Grid */}
          <div className="mt-6 px-2">
            <div className="flex items-center gap-2 mb-3 px-2">
              <Grid size={16} className="text-gray-400" />
              <span className="text-xs font-bold text-gray-500 uppercase font-brand">Publicações</span>
            </div>
            {userPosts.length === 0 ? (
              <div className="py-16 text-center text-gray-400 text-sm">
                Nenhuma publicação ainda.
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {userPosts.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onOpenPostInScroll(userPosts, p.id, `Posts de ${username}`)}
                    className="relative aspect-square bg-gray-200 rounded overflow-hidden group"
                  >
                    <img
                      src={p.images?.[0]}
                      alt={p.description}
                      className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                    />
                    {p.type === 'recipe' && (
                      <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center">
                        <ChefHat size={12} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Followers / Following Modal for this User */}
      <FollowListModal
        isOpen={!!followModalTab}
        targetUsername={username}
        initialTab={followModalTab || 'followers'}
        currentUserName={currentUserName}
        currentUserProfile={currentUserProfile}
        followingUsers={followingUsers}
        allPosts={allPosts}
        onToggleFollow={onToggleFollow}
        onSelectUser={(uname) => {
          setFollowModalTab(null);
          onSelectUser(uname);
        }}
        onClose={() => setFollowModalTab(null)}
      />
    </div>
  );
};
