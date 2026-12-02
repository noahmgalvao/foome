import React, { useState, useEffect, useRef } from 'react';
import {
  ChefHat, Clock, Users, Flame, Leaf, Plus, Trash2, Camera, Image as ImageIcon,
  Check, Sparkles, ChevronUp, ChevronDown, Utensils, ClipboardPaste,
  ArrowRight, ArrowLeft, X, ArrowLeftRight, Repeat, ExternalLink
} from 'lucide-react';
import { RecipeData, RecipeIngredient, RecipeStep, ReferencedRecipe } from './worldLocations';

export const UNIT_OPTIONS = [
  'unid',
  'g',
  'kg',
  'ml',
  'L',
  'xícara',
  'colher (sopa)',
  'colher (chá)',
  'fatia',
  'pitada',
  'a gosto',
];

const UTENSIL_OPTIONS = [
  'Frigideira',
  'Forno',
  'Airfryer',
  'Liquidificador',
  'Panela',
  'Batedeira',
  'Micro-ondas',
  'Faca & Tábua',
];

// --- UNIT CONVERSION SYSTEM ---
type UnitGroup = 'mass' | 'volume';

const UNIT_CONVERSION_FACTORS: Record<string, { group: UnitGroup; toBase: number; canonical: string }> = {
  // Mass (base: g)
  'g': { group: 'mass', toBase: 1, canonical: 'g' },
  'grama': { group: 'mass', toBase: 1, canonical: 'g' },
  'gramas': { group: 'mass', toBase: 1, canonical: 'g' },
  'kg': { group: 'mass', toBase: 1000, canonical: 'kg' },
  'quilo': { group: 'mass', toBase: 1000, canonical: 'kg' },
  'quilos': { group: 'mass', toBase: 1000, canonical: 'kg' },

  // Volume (base: ml)
  'ml': { group: 'volume', toBase: 1, canonical: 'ml' },
  'l': { group: 'volume', toBase: 1000, canonical: 'L' },
  'litro': { group: 'volume', toBase: 1000, canonical: 'L' },
  'litros': { group: 'volume', toBase: 1000, canonical: 'L' },
  'xícara': { group: 'volume', toBase: 240, canonical: 'xícara' },
  'xícaras': { group: 'volume', toBase: 240, canonical: 'xícara' },
  'xicara': { group: 'volume', toBase: 240, canonical: 'xícara' },
  'xíc': { group: 'volume', toBase: 240, canonical: 'xícara' },
  'xic': { group: 'volume', toBase: 240, canonical: 'xícara' },
  'colher (sopa)': { group: 'volume', toBase: 15, canonical: 'colher (sopa)' },
  'col. sopa': { group: 'volume', toBase: 15, canonical: 'colher (sopa)' },
  'colher de sopa': { group: 'volume', toBase: 15, canonical: 'colher (sopa)' },
  'colheres (sopa)': { group: 'volume', toBase: 15, canonical: 'colher (sopa)' },
  'colher (chá)': { group: 'volume', toBase: 5, canonical: 'colher (chá)' },
  'col. chá': { group: 'volume', toBase: 5, canonical: 'colher (chá)' },
  'col. cha': { group: 'volume', toBase: 5, canonical: 'colher (chá)' },
  'colher de chá': { group: 'volume', toBase: 5, canonical: 'colher (chá)' },
  'colheres (chá)': { group: 'volume', toBase: 5, canonical: 'colher (chá)' },
};

const GROUP_OPTIONS: Record<UnitGroup, string[]> = {
  mass: ['g', 'kg'],
  volume: ['ml', 'L', 'xícara', 'colher (sopa)', 'colher (chá)'],
};

export function normalizeUnit(unit: string): string {
  const key = (unit || '').trim().toLowerCase();
  if (UNIT_CONVERSION_FACTORS[key]) return UNIT_CONVERSION_FACTORS[key].canonical;
  if (key === 'un' || key === 'unidade' || key === 'unidades') return 'unid';
  return unit;
}

export function getConvertibleUnits(unit: string): string[] {
  const key = (unit || '').trim().toLowerCase();
  const info = UNIT_CONVERSION_FACTORS[key];
  if (!info) return [];
  return GROUP_OPTIONS[info.group];
}

export function formatConvertedNumber(val: number): string {
  if (val >= 100) return Math.round(val).toString();
  if (val >= 10) {
    const rounded = Math.round(val * 10) / 10;
    return Number.isInteger(rounded) ? rounded.toString() : rounded.toString().replace('.', ',');
  }
  const rounded = Math.round(val * 100) / 100;
  return Number.isInteger(rounded) ? rounded.toString() : rounded.toString().replace('.', ',');
}

export function convertIngredientAmount(
  amountStr: string,
  fromUnit: string,
  toUnit: string,
  servingsRatio: number
): string {
  if (!amountStr) return '';
  const trimmed = amountStr.trim();

  // Handle simple fractions like "1/2"
  let num = NaN;
  if (/^\d+\/\d+$/.test(trimmed)) {
    const [a, b] = trimmed.split('/').map(Number);
    if (b) num = a / b;
  } else {
    num = parseFloat(trimmed.replace(',', '.'));
  }

  if (isNaN(num)) return trimmed;

  const scaled = num * servingsRatio;
  const fromInfo = UNIT_CONVERSION_FACTORS[(fromUnit || '').trim().toLowerCase()];
  const toInfo = UNIT_CONVERSION_FACTORS[(toUnit || '').trim().toLowerCase()];

  if (fromInfo && toInfo && fromInfo.group === toInfo.group) {
    const inBase = scaled * fromInfo.toBase;
    const converted = inBase / toInfo.toBase;
    return formatConvertedNumber(converted);
  }

  return formatConvertedNumber(scaled);
}

// --- RECIPE BUILDER ---
interface RecipeBuilderProps {
  category: 'fit' | 'fun';
  setCategory: (cat: 'fit' | 'fun') => void;
  images: string[];
  setImages: React.Dispatch<React.SetStateAction<string[]>>;
  onOpenCamera: () => void;
  onOpenGallery: () => void;
  recipeData: RecipeData;
  setRecipeData: React.Dispatch<React.SetStateAction<RecipeData>>;
  description: string;
  setDescription: (val: string) => void;
  referencedRecipe?: ReferencedRecipe | null;
  onClearReference?: () => void;
  onCancel: () => void;
  onPublish: () => void;
  compressImage: (dataUrl: string, maxWidth: number, quality: number) => Promise<string>;
}

export const RecipeBuilder: React.FC<RecipeBuilderProps> = ({
  category = 'fit',
  setCategory,
  images = [],
  setImages,
  onOpenCamera,
  onOpenGallery,
  recipeData,
  setRecipeData,
  description = '',
  setDescription,
  referencedRecipe,
  onClearReference,
  onCancel,
  onPublish,
  compressImage,
}) => {
  const [builderStep, setBuilderStep] = useState<'visao_geral' | 'ingredientes' | 'preparo'>('visao_geral');

  // Ingredient draft state
  const [ingAmount, setIngAmount] = useState('');
  const [ingUnit, setIngUnit] = useState('g');
  const [ingName, setIngName] = useState('');
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [bulkPasteText, setBulkPasteText] = useState('');

  const stepPhotoInputRef = useRef<HTMLInputElement>(null);
  const [activeStepIdForPhoto, setActiveStepIdForPhoto] = useState<string | null>(null);

  const safeImages = Array.isArray(images) ? images : [];
  const safeIngredients = Array.isArray(recipeData?.ingredients) ? recipeData.ingredients : [];
  const safeSteps = Array.isArray(recipeData?.steps) && recipeData.steps.length > 0
    ? recipeData.steps
    : [{ id: 'step-fallback-1', instruction: '' }];

  const isFit = category === 'fit';
  const accentBg = isFit ? 'bg-green-600 text-white' : 'bg-orange-500 text-white';
  const accentBorder = isFit
    ? 'border-green-500 text-green-700 bg-green-50'
    : 'border-orange-500 text-orange-700 bg-orange-50';

  const addIngredient = () => {
    if (!ingName.trim()) return;
    const newIng: RecipeIngredient = {
      id: 'ing_' + Date.now() + Math.random().toString(36).slice(2, 6),
      amount: ingUnit === 'a gosto' ? '' : ingAmount.trim() || '1',
      unit: ingUnit,
      name: ingName.trim(),
    };
    setRecipeData(prev => ({
      ...prev,
      ingredients: [...(prev.ingredients || []), newIng],
    }));
    setIngAmount('');
    setIngName('');
  };

  const handleBulkPaste = () => {
    const lines = bulkPasteText
      .split('\n')
      .map(l => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: RecipeIngredient[] = lines.map((line, idx) => {
      const match = line.match(/^(\d+(?:[.,/]\d+)?)\s*([a-zA-Zçãõáéíóú]+)?\s+(?:de\s+)?(.+)$/i);
      if (match) {
        return {
          id: `ing_bulk_${Date.now()}_${idx}`,
          amount: match[1],
          unit: normalizeUnit(match[2] || 'unid'),
          name: match[3],
        };
      }
      return {
        id: `ing_bulk_${Date.now()}_${idx}`,
        amount: '',
        unit: 'a gosto',
        name: line,
      };
    });

    setRecipeData(prev => ({
      ...prev,
      ingredients: [...(prev.ingredients || []), ...parsed],
    }));
    setBulkPasteText('');
    setShowBulkPaste(false);
  };

  const removeIngredient = (id: string) => {
    setRecipeData(prev => ({
      ...prev,
      ingredients: (prev.ingredients || []).filter(i => i.id !== id),
    }));
  };

  const addStep = () => {
    const newStep: RecipeStep = {
      id: 'step_' + Date.now() + Math.random().toString(36).slice(2, 6),
      instruction: '',
    };
    setRecipeData(prev => ({
      ...prev,
      steps: [...(prev.steps || []), newStep],
    }));
  };

  const updateStep = (id: string, patch: Partial<RecipeStep>) => {
    setRecipeData(prev => ({
      ...prev,
      steps: (prev.steps || []).map(s => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const removeStep = (id: string) => {
    if (safeSteps.length <= 1) return;
    setRecipeData(prev => ({
      ...prev,
      steps: (prev.steps || []).filter(s => s.id !== id),
    }));
  };

  const moveStep = (idx: number, direction: -1 | 1) => {
    const newSteps = [...safeSteps];
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= newSteps.length) return;
    const temp = newSteps[idx];
    newSteps[idx] = newSteps[targetIdx];
    newSteps[targetIdx] = temp;
    setRecipeData(prev => ({ ...prev, steps: newSteps }));
  };

  const handleStepPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !activeStepIdForPhoto) return;
    const file = e.target.files[0];
    const stepId = activeStepIdForPhoto;
    const reader = new FileReader();
    reader.onload = async ev => {
      if (ev.target?.result) {
        const compressed = await compressImage(ev.target.result as string, 700, 0.75);
        updateStep(stepId, { image: compressed });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const toggleUtensil = (u: string) => {
    const current = recipeData.utensils || [];
    const updated = current.includes(u) ? current.filter(x => x !== u) : [...current, u];
    setRecipeData(prev => ({ ...prev, utensils: updated }));
  };

  const isReadyToPublish =
    (recipeData?.title || '').trim().length > 0 &&
    safeIngredients.length > 0 &&
    safeSteps.some(s => s.instruction.trim().length > 0) &&
    safeImages.length > 0;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <input
        type="file"
        ref={stepPhotoInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleStepPhotoChange}
      />

      {/* Referenced Recipe Credit Banner when remaking a recipe */}
      {referencedRecipe && (
        <div className="mb-3 p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 shrink-0">
          <img
            src={referencedRecipe.avatar}
            alt={referencedRecipe.user}
            className="w-9 h-9 rounded-full object-cover border border-amber-300 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 font-brand flex items-center gap-1">
              <Repeat size={11} /> Referenciando receita original
            </div>
            <div className="text-xs font-bold text-gray-900 truncate">
              {referencedRecipe.title} · por {referencedRecipe.user}
            </div>
          </div>
          {onClearReference && (
            <button
              type="button"
              onClick={onClearReference}
              className="p-1.5 rounded-full bg-white text-gray-500 hover:text-gray-800 border border-amber-200"
              title="Remover referência"
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}

      {/* FIT / FUN Switch with Standardized Leaf & Flame Icons */}
      <div className="flex bg-gray-100 p-1 rounded-xl mb-3 shrink-0">
        <button
          type="button"
          onClick={() => setCategory('fit')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg font-brand transition-all flex items-center justify-center gap-1.5 ${
            category === 'fit' ? 'bg-white shadow text-green-600' : 'text-gray-400'
          }`}
        >
          <Leaf size={14} /> RECEITA FIT
        </button>
        <button
          type="button"
          onClick={() => setCategory('fun')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg font-brand transition-all flex items-center justify-center gap-1.5 ${
            category === 'fun' ? 'bg-white shadow text-orange-500' : 'text-gray-400'
          }`}
        >
          <Flame size={14} /> RECEITA FUN
        </button>
      </div>

      {/* Wizard Step Navigation */}
      <div className="grid grid-cols-3 gap-1.5 mb-4 shrink-0">
        {[
          { id: 'visao_geral', label: '1. Prato & Info', done: !!(recipeData?.title || '').trim() },
          { id: 'ingredientes', label: `2. Ingredientes (${safeIngredients.length})`, done: safeIngredients.length > 0 },
          { id: 'preparo', label: `3. Preparo (${safeSteps.filter(s => s.instruction.trim()).length})`, done: safeSteps.some(s => s.instruction.trim()) },
        ].map(tab => {
          const active = builderStep === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBuilderStep(tab.id as any)}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold font-brand border transition-all flex items-center justify-center gap-1 truncate ${
                active
                  ? accentBorder
                  : tab.done
                  ? 'bg-gray-50 border-gray-200 text-gray-800'
                  : 'bg-white border-gray-100 text-gray-400'
              }`}
            >
              {tab.done && !active && <Check size={12} className={isFit ? 'text-green-600' : 'text-orange-500'} />}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto pr-0.5 space-y-4 no-scrollbar pb-4">
        {builderStep === 'visao_geral' && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 font-brand">
                Nome da Receita *
              </label>
              <input
                type="text"
                value={recipeData?.title || ''}
                onChange={e => setRecipeData(prev => ({ ...prev, title: e.target.value }))}
                placeholder={isFit ? 'Ex: Bowl Proteico de Frango com Quinoa' : 'Ex: Cookie Recheado com Nutella'}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm font-bold text-gray-900 focus:bg-white focus:border-gray-900 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 font-brand">
                Fotos do Seu Resultado / Prato *
              </label>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {safeImages.map((src, i) => (
                  <div key={i} className="relative w-20 h-24 flex-shrink-0">
                    <img src={src} className="w-full h-full object-cover rounded-2xl border border-gray-100" alt="" />
                    <button
                      type="button"
                      onClick={() => setImages(p => p.filter((_, x) => x !== i))}
                      className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={onOpenCamera}
                  className="w-20 h-24 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50"
                >
                  <Camera size={18} />
                  <span className="text-[10px] mt-1 font-bold font-brand">CÂMERA</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenGallery}
                  className="w-20 h-24 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center text-gray-400 flex-shrink-0 hover:bg-gray-50"
                >
                  <ImageIcon size={18} />
                  <span className="text-[10px] mt-1 font-bold font-brand">GALERIA</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                <label className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1 mb-2 font-brand">
                  <Clock size={12} /> Tempo de Preparo
                </label>
                <div className="flex items-center gap-1.5 mb-2">
                  {[15, 30, 45, 60].map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setRecipeData(prev => ({ ...prev, prepTimeMinutes: m }))}
                      className={`flex-1 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        recipeData.prepTimeMinutes === m ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    value={recipeData.prepTimeMinutes}
                    onChange={e => setRecipeData(prev => ({ ...prev, prepTimeMinutes: Math.max(1, parseInt(e.target.value) || 1) }))}
                    className="w-16 bg-white border border-gray-200 rounded-lg px-2 py-1 text-xs font-bold text-center outline-none"
                  />
                  <span className="text-xs text-gray-500 font-medium">minutos</span>
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 flex flex-col justify-between">
                <label className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1 font-brand">
                  <Users size={12} /> Rendimento
                </label>
                <div className="flex items-center justify-between bg-white rounded-xl p-1.5 border border-gray-200 my-auto">
                  <button
                    type="button"
                    onClick={() => setRecipeData(prev => ({ ...prev, servings: Math.max(1, prev.servings - 1) }))}
                    className="w-7 h-7 rounded-lg bg-gray-100 font-bold text-gray-700 flex items-center justify-center hover:bg-gray-200"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold font-brand text-gray-900">
                    {recipeData.servings} {recipeData.servings === 1 ? 'porção' : 'porções'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRecipeData(prev => ({ ...prev, servings: prev.servings + 1 }))}
                    className="w-7 h-7 rounded-lg bg-gray-100 font-bold text-gray-700 flex items-center justify-center hover:bg-gray-200"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                <label className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1 mb-2 font-brand">
                  <ChefHat size={12} /> Dificuldade
                </label>
                <div className="flex bg-white p-1 rounded-xl border border-gray-200">
                  {(['Fácil', 'Médio', 'Chef'] as const).map(diff => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setRecipeData(prev => ({ ...prev, difficulty: diff }))}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold font-brand transition-all ${
                        recipeData.difficulty === diff ? 'bg-gray-900 text-white' : 'text-gray-500'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                <label className="text-[10px] font-bold uppercase text-gray-400 flex items-center gap-1 mb-2 font-brand">
                  <Flame size={12} /> Calorias (Opcional)
                </label>
                <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-1.5">
                  <input
                    type="number"
                    placeholder="Ex: 320"
                    value={recipeData.calories || ''}
                    onChange={e =>
                      setRecipeData(prev => ({
                        ...prev,
                        calories: e.target.value ? parseInt(e.target.value) : undefined,
                      }))
                    }
                    className="w-full text-xs font-bold text-gray-800 outline-none bg-transparent"
                  />
                  <span className="text-[10px] font-bold text-gray-400">kcal</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2 font-brand">
                Utensílios usados (opcional)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {UTENSIL_OPTIONS.map(u => {
                  const selected = (recipeData.utensils || []).includes(u);
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => toggleUtensil(u)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                        selected ? 'bg-gray-900 text-white border-gray-900' : 'bg-gray-50 text-gray-600 border-gray-200'
                      }`}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 font-brand">
                Descrição / Como ficou o prato
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder={referencedRecipe ? 'Conte como foi fazer essa receita e se mudou algum detalhe...' : 'Conte o que torna essa receita especial...'}
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-800 focus:bg-white focus:border-gray-900 outline-none resize-none"
              />
            </div>
          </div>
        )}

        {builderStep === 'ingredientes' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 font-brand">
                  Adicionar Ingrediente
                </span>
                <button
                  type="button"
                  onClick={() => setShowBulkPaste(!showBulkPaste)}
                  className="text-[11px] font-bold text-blue-600 flex items-center gap-1 hover:underline"
                >
                  <ClipboardPaste size={12} /> {showBulkPaste ? 'Modo Individual' : 'Colar Lista Inteira'}
                </button>
              </div>

              {showBulkPaste ? (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={bulkPasteText}
                    onChange={e => setBulkPasteText(e.target.value)}
                    placeholder={"Cole vários ingredientes (1 por linha):\n200g Peito de frango\n2 colheres Azeite de oliva\nSal a gosto"}
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleBulkPaste}
                    className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-xs font-bold font-brand"
                  >
                    Importar Ingredientes
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ingAmount}
                      onChange={e => setIngAmount(e.target.value)}
                      disabled={ingUnit === 'a gosto'}
                      placeholder={ingUnit === 'a gosto' ? '-' : 'Qtd (ex: 200)'}
                      className="w-24 bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-800 outline-none disabled:bg-gray-100"
                    />
                    <select
                      value={ingUnit}
                      onChange={e => setIngUnit(e.target.value)}
                      className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs font-bold text-gray-700 outline-none"
                    >
                      {UNIT_OPTIONS.map(u => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ingName}
                      onChange={e => setIngName(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addIngredient();
                        }
                      }}
                      placeholder="Nome do ingrediente (ex: Farinha de aveia)"
                      className="flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-gray-800 outline-none focus:border-gray-900"
                    />
                    <button
                      type="button"
                      onClick={addIngredient}
                      disabled={!ingName.trim()}
                      className={`px-4 rounded-xl font-bold text-xs font-brand flex items-center gap-1 ${accentBg} disabled:opacity-40`}
                    >
                      <Plus size={15} /> Add
                    </button>
                  </div>
                </>
              )}
            </div>

            {safeIngredients.length === 0 ? (
              <div className="py-10 text-center text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl">
                <Utensils size={28} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs font-bold font-brand">Nenhum ingrediente adicionado</p>
                <p className="text-[11px] mt-0.5">Adicione os itens acima ou cole sua lista pronta.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {safeIngredients.map((ing, i) => (
                  <div
                    key={ing.id}
                    className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-gray-100 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-[11px] font-bold flex items-center justify-center font-brand">
                        {i + 1}
                      </span>
                      <div>
                        <span className="text-xs font-bold text-gray-900">{ing.name}</span>
                        <span className="ml-2 text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                          {ing.unit === 'a gosto' ? 'a gosto' : `${ing.amount} ${ing.unit}`}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeIngredient(ing.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {builderStep === 'preparo' && (
          <div className="space-y-4 animate-fade-in">
            <div className="space-y-3">
              {safeSteps.map((step, index) => (
                <div
                  key={step.id}
                  className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-brand ${accentBg}`}>
                      Passo {index + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveStep(index, -1)}
                        className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30"
                      >
                        <ChevronUp size={15} />
                      </button>
                      <button
                        type="button"
                        disabled={index === safeSteps.length - 1}
                        onClick={() => moveStep(index, 1)}
                        className="p-1.5 text-gray-400 hover:text-gray-700 disabled:opacity-30"
                      >
                        <ChevronDown size={15} />
                      </button>
                      {safeSteps.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeStep(step.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={step.instruction}
                    onChange={e => updateStep(step.id, { instruction: e.target.value })}
                    placeholder={`Descreva o passo ${index + 1} com clareza...`}
                    className="w-full p-3 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:border-gray-900 outline-none resize-none leading-relaxed"
                  />

                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    {step.image ? (
                      <div className="flex items-center gap-2.5 bg-white p-1.5 pr-3 rounded-xl border border-gray-200">
                        <img src={step.image} className="w-12 h-12 rounded-lg object-cover" alt="" />
                        <div className="text-[11px] font-bold text-gray-700">Foto do passo</div>
                        <button
                          type="button"
                          onClick={() => updateStep(step.id, { image: undefined })}
                          className="text-red-500 p-1 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStepIdForPhoto(step.id);
                          stepPhotoInputRef.current?.click();
                        }}
                        className="px-3 py-2 bg-white border border-dashed border-gray-300 rounded-xl text-xs font-bold text-gray-600 flex items-center gap-1.5 hover:bg-gray-100 transition-colors"
                      >
                        <Camera size={14} className="text-gray-500" /> + Foto do Passo (Opcional)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addStep}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-2xl text-xs font-bold font-brand text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus size={16} /> Adicionar Passo {safeSteps.length + 1}
            </button>

            <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/70">
              <label className="text-[11px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 mb-1.5 font-brand">
                <Sparkles size={13} /> Dica do Chef / Substituições (Opcional)
              </label>
              <input
                type="text"
                value={recipeData.chefTip || ''}
                onChange={e => setRecipeData(prev => ({ ...prev, chefTip: e.target.value }))}
                placeholder="Ex: Você pode substituir o açúcar por xilitol na mesma proporção!"
                className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2 text-xs text-gray-800 outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation / Publish */}
      <div className="flex gap-2.5 pt-3 border-t border-gray-100 mt-auto shrink-0">
        {builderStep !== 'visao_geral' ? (
          <button
            type="button"
            onClick={() => setBuilderStep(builderStep === 'preparo' ? 'ingredientes' : 'visao_geral')}
            className="px-4 py-3.5 bg-gray-100 rounded-2xl font-bold font-brand text-xs text-gray-600 hover:bg-gray-200 flex items-center gap-1"
          >
            <ArrowLeft size={15} /> Voltar
          </button>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-3.5 bg-gray-100 rounded-2xl font-bold font-brand text-xs text-gray-500 hover:bg-gray-200"
          >
            Cancelar
          </button>
        )}

        {builderStep !== 'preparo' ? (
          <button
            type="button"
            onClick={() => setBuilderStep(builderStep === 'visao_geral' ? 'ingredientes' : 'preparo')}
            className="flex-1 py-3.5 bg-gray-900 text-white rounded-2xl font-bold font-brand text-xs flex items-center justify-center gap-1.5 shadow-md"
          >
            Próximo: {builderStep === 'visao_geral' ? 'Ingredientes' : 'Modo de Preparo'} <ArrowRight size={15} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onPublish}
            disabled={!isReadyToPublish}
            className={`flex-1 py-3.5 rounded-2xl font-bold font-brand text-xs text-white shadow-xl transition-all ${
              isFit ? 'bg-green-600 shadow-green-200' : 'bg-orange-500 shadow-orange-200'
            } disabled:opacity-50 disabled:shadow-none`}
          >
            {referencedRecipe ? 'Publicar Meu Resultado' : 'Publicar Receita Completa'}
          </button>
        )}
      </div>
    </div>
  );
};

// --- RECIPE VIEW INSIDE FEED POST ---
export interface RemakeSummary {
  id: number;
  user: string;
  avatar: string;
  images: string[];
  recipeData?: RecipeData;
}

interface RecipePostCardProps {
  recipe: RecipeData;
  category: 'fit' | 'fun' | 'mixed';
  postId?: number;
  referencedRecipe?: ReferencedRecipe;
  remakePosts?: RemakeSummary[];
  onCreateRemake?: () => void;
  onOpenPost?: (postId: number) => void;
  onOpenUserProfile?: (username: string) => void;
}

export const RecipePostCard: React.FC<RecipePostCardProps> = ({
  recipe,
  category,
  referencedRecipe,
  remakePosts = [],
  onCreateRemake,
  onOpenPost,
  onOpenUserProfile,
}) => {
  const [activeSection, setActiveSection] = useState<'ingredientes' | 'preparo'>('ingredientes');
  const [customServings, setCustomServings] = useState(recipe?.servings || 2);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});
  // Per-ingredient target unit overrides: ingId -> chosen unit string
  const [ingredientUnitOverrides, setIngredientUnitOverrides] = useState<Record<string, string>>({});

  useEffect(() => {
    setCustomServings(recipe?.servings || 2);
  }, [recipe?.servings]);

  const safeIngredients = Array.isArray(recipe?.ingredients) ? recipe.ingredients : [];
  const safeSteps = Array.isArray(recipe?.steps) ? recipe.steps : [];

  const isFit = category === 'fit';
  const isMixed = category === 'mixed';
  const themeBadge = isMixed
    ? 'bg-gradient-to-r from-green-50 to-orange-50 text-gray-800 border-gray-200'
    : isFit
    ? 'bg-green-50 text-green-700 border-green-200'
    : 'bg-orange-50 text-orange-700 border-orange-200';
  const themeBtn = isMixed
    ? 'bg-gradient-to-r from-green-600 to-orange-500 text-white'
    : isFit
    ? 'bg-green-600 text-white'
    : 'bg-orange-500 text-white';

  const baseServings = recipe?.servings || 1;
  const servingsRatio = customServings / baseServings;

  return (
    <div
      className="mt-3 mb-3 rounded-2xl border border-gray-200 bg-gray-50/80 overflow-hidden no-swipe-zone text-gray-900"
      onClick={e => e.stopPropagation()}
      onTouchStart={e => e.stopPropagation()}
      onTouchMove={e => e.stopPropagation()}
    >
      {/* Original Recipe Credit Banner (when this post is referencing an original recipe) */}
      {referencedRecipe && (
        <div className="px-3.5 py-2.5 bg-amber-50/90 border-b border-amber-200/80 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenUserProfile?.(referencedRecipe.user)}
            className="flex items-center gap-2 min-w-0 text-left hover:opacity-80"
          >
            <img
              src={referencedRecipe.avatar}
              alt={referencedRecipe.user}
              className="w-7 h-7 rounded-full object-cover border border-amber-300 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 font-brand flex items-center gap-1">
                <Repeat size={10} /> Receita original de {referencedRecipe.user}
              </div>
              <div className="text-xs font-bold text-gray-900 truncate">{referencedRecipe.title}</div>
            </div>
          </button>
          {onOpenPost && (
            <button
              type="button"
              onClick={() => onOpenPost(referencedRecipe.postId)}
              className="px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-800 text-[11px] font-bold font-brand flex items-center gap-1 shrink-0 hover:bg-amber-100 transition-colors"
            >
              Ver original <ExternalLink size={11} />
            </button>
          )}
        </div>
      )}

      {/* Top Recipe Banner */}
      <div className="p-3.5 bg-white border-b border-gray-100">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 font-brand">
              <ChefHat size={12} className={isFit ? 'text-green-600' : 'text-orange-500'} /> Receita Completa
            </div>
            <h4 className="font-bold text-base text-gray-900 font-brand leading-snug">{recipe?.title}</h4>
          </div>
          {onCreateRemake && (
            <button
              type="button"
              onClick={onCreateRemake}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold font-brand flex items-center gap-1.5 shrink-0 shadow-sm active:scale-95 transition-transform ${themeBtn}`}
            >
              <Repeat size={13} /> Fiz essa receita!
            </button>
          )}
        </div>

        {/* Metadata Metrics Row */}
        <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-gray-600">
          <span className="flex items-center gap-1 font-semibold">
            <Clock size={13} className="text-gray-400" /> {recipe?.prepTimeMinutes || 20} min
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold">{recipe?.difficulty || 'Médio'}</span>
          {recipe?.calories && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 font-semibold">
                <Flame size={13} className="text-orange-500" /> {recipe.calories} kcal
              </span>
            </>
          )}
        </div>

        {recipe?.utensils && recipe.utensils.length > 0 && (
          <div className="mt-2 text-[11px] text-gray-400">
            Utensílios: <span className="text-gray-600 font-medium">{recipe.utensils.join(' · ')}</span>
          </div>
        )}
      </div>

      {/* Tabs: Ingredientes vs Passo a Passo */}
      <div className="flex border-b border-gray-200 bg-white">
        <button
          type="button"
          onClick={() => setActiveSection('ingredientes')}
          className={`flex-1 py-2.5 text-xs font-bold font-brand border-b-2 transition-all ${
            activeSection === 'ingredientes'
              ? isFit
                ? 'border-green-600 text-green-700'
                : 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-400'
          }`}
        >
          Ingredientes ({safeIngredients.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('preparo')}
          className={`flex-1 py-2.5 text-xs font-bold font-brand border-b-2 transition-all ${
            activeSection === 'preparo'
              ? isFit
                ? 'border-green-600 text-green-700'
                : 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-400'
          }`}
        >
          Passo a Passo ({safeSteps.length})
        </button>
      </div>

      {/* Section Content */}
      <div className="p-3.5">
        {activeSection === 'ingredientes' ? (
          <div className="space-y-3">
            {/* Interactive Portion Calculator */}
            <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-gray-200">
              <span className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
                <Users size={14} className="text-gray-400" /> Ajustar Porções:
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustomServings(Math.max(1, customServings - 1))}
                  className="w-6 h-6 rounded-lg bg-gray-100 font-bold text-xs text-gray-700 flex items-center justify-center"
                >
                  -
                </button>
                <span className="text-xs font-bold font-brand w-16 text-center tabular-nums">
                  {customServings} {customServings === 1 ? 'porção' : 'porções'}
                </span>
                <button
                  type="button"
                  onClick={() => setCustomServings(customServings + 1)}
                  className="w-6 h-6 rounded-lg bg-gray-100 font-bold text-xs text-gray-700 flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            {/* Interactive Checklist with Individual Unit Converter */}
            <div className="space-y-1.5">
              {safeIngredients.map(ing => {
                const isChecked = !!checkedIngredients[ing.id];
                const normalizedOriginalUnit = normalizeUnit(ing.unit);
                const convertibleUnits = getConvertibleUnits(ing.unit);
                const activeUnit = ingredientUnitOverrides[ing.id] || normalizedOriginalUnit;
                const convertedAmount =
                  ing.unit === 'a gosto'
                    ? ''
                    : convertIngredientAmount(ing.amount, ing.unit, activeUnit, servingsRatio);

                return (
                  <div
                    key={ing.id}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-all ${
                      isChecked
                        ? 'bg-gray-100/80 border-gray-200 text-gray-400'
                        : 'bg-white border-gray-100 text-gray-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setCheckedIngredients(prev => ({ ...prev, [ing.id]: !prev[ing.id] }))
                      }
                      className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                    >
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          isChecked
                            ? 'bg-green-600 border-green-600 text-white'
                            : 'border-gray-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check size={11} />}
                      </div>
                      <span className={`text-xs font-semibold truncate ${isChecked ? 'line-through' : ''}`}>
                        {ing.name}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {ing.unit === 'a gosto' ? (
                        <span className="text-xs font-bold text-gray-500">a gosto</span>
                      ) : convertibleUnits.length > 1 ? (
                        <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1 border border-gray-200/80">
                          <span className="text-xs font-bold text-gray-800 tabular-nums">
                            {convertedAmount}
                          </span>
                          <select
                            aria-label={`Converter medida de ${ing.name}`}
                            value={activeUnit}
                            onChange={e =>
                              setIngredientUnitOverrides(prev => ({
                                ...prev,
                                [ing.id]: e.target.value,
                              }))
                            }
                            className="bg-transparent text-[11px] font-bold text-gray-600 outline-none cursor-pointer pr-0.5"
                          >
                            {convertibleUnits.map(u => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                          <ArrowLeftRight size={10} className="text-gray-400 pointer-events-none" />
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-gray-500 tabular-nums">
                          {convertedAmount} {normalizedOriginalUnit}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {safeSteps.map((step, idx) => {
              const isDone = !!completedSteps[step.id];
              return (
                <div
                  key={step.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isDone ? 'bg-gray-100/60 border-gray-200 opacity-75' : 'bg-white border-gray-100 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setCompletedSteps(prev => ({ ...prev, [step.id]: !prev[step.id] }))
                      }
                      className={`w-6 h-6 rounded-full text-xs font-bold font-brand flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isDone ? 'bg-green-600 text-white' : themeBadge + ' border'
                      }`}
                    >
                      {isDone ? <Check size={12} /> : idx + 1}
                    </button>
                    <div className="flex-1 space-y-2">
                      <p className={`text-xs leading-relaxed ${isDone ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                        {step.instruction}
                      </p>

                      {step.image && (
                        <div className="rounded-xl overflow-hidden border border-gray-100 max-h-48">
                          <img src={step.image} alt={`Passo ${idx + 1}`} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {recipe?.chefTip && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2">
                <Sparkles size={15} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold font-brand block mb-0.5">Dica do Chef:</span>
                  {recipe.chefTip}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results / Remakes Gallery on the Recipe Post */}
      {remakePosts.length > 0 && (
        <div className="px-3.5 pb-3.5 pt-2 border-t border-gray-200/80 bg-white/70">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 font-brand flex items-center gap-1.5">
              <Repeat size={12} className={isFit ? 'text-green-600' : 'text-orange-500'} />
              Quem já fez esta receita ({remakePosts.length})
            </span>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
            {remakePosts.map(rm => (
              <button
                key={rm.id}
                type="button"
                onClick={() => onOpenPost?.(rm.id)}
                className="w-28 shrink-0 bg-white rounded-xl border border-gray-200 overflow-hidden text-left hover:border-gray-400 transition-all shadow-sm active:scale-95"
              >
                <div className="h-20 w-full bg-gray-100 relative overflow-hidden">
                  <img
                    src={rm.images?.[0]}
                    alt={rm.user}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2 flex items-center gap-1.5">
                  <img
                    src={rm.avatar}
                    alt={rm.user}
                    className="w-4 h-4 rounded-full object-cover shrink-0"
                  />
                  <span className="text-[11px] font-bold text-gray-800 truncate">{rm.user}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
