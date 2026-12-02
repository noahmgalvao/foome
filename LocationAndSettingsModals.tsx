import React, { useState, useMemo } from 'react';
import {
  Globe, MapIcon, MapPin, Search, Clock, Check, X, Compass,
  User, Bell, Shield, Sliders, Trash2, ChevronRight, Sparkles, Leaf, Flame, RotateCcw
} from 'lucide-react';
import {
  WorldLocationItem,
  BASIC_LOCATIONS,
  CONTINENTS,
  COUNTRIES,
  CITIES,
  resolveLocationItem
} from './worldLocations';

interface LocationFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeLocation: string;
  onSelectLocation: (locId: string, customItem?: WorldLocationItem) => void;
  recentLocationIds: string[];
  customLocations: WorldLocationItem[];
  onClearRecentLocations: () => void;
  userCity: string;
  userCountry: string;
  activeTab: 'fit' | 'fun' | 'mixed';
}

export const LocationFilterModal: React.FC<LocationFilterModalProps> = ({
  isOpen,
  onClose,
  activeLocation,
  onSelectLocation,
  recentLocationIds,
  customLocations,
  onClearRecentLocations,
  userCity,
  userCountry,
  activeTab
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'continent' | 'country' | 'city'>('all');
  const [customContinentForNew, setCustomContinentForNew] = useState('América do Sul');
  const [customCountryForNew, setCustomCountryForNew] = useState(userCountry || 'Brasil');

  const accentBg = activeTab === 'mixed'
    ? 'bg-gradient-to-r from-green-600 to-orange-500 text-white'
    : activeTab === 'fun'
    ? 'bg-orange-500 text-white'
    : 'bg-green-600 text-white';
  const accentText = activeTab === 'mixed'
    ? 'text-orange-500'
    : activeTab === 'fun'
    ? 'text-orange-500'
    : 'text-green-600';
  const accentLight = activeTab === 'mixed'
    ? 'bg-amber-50 text-gray-900 border-orange-200'
    : activeTab === 'fun'
    ? 'bg-orange-50 text-orange-700 border-orange-200'
    : 'bg-green-50 text-green-700 border-green-200';

  const recentItems = useMemo(() => {
    return recentLocationIds
      .map(id => resolveLocationItem(id, customLocations))
      .filter(Boolean);
  }, [recentLocationIds, customLocations]);

  const allSelectableLocations = useMemo(() => {
    const customContinents = customLocations.filter(l => l.type === 'continent');
    const customCountries = customLocations.filter(l => l.type === 'country');
    const customCities = customLocations.filter(l => l.type === 'city');
    return {
      continents: [...CONTINENTS, ...customContinents],
      countries: [...COUNTRIES, ...customCountries],
      cities: [...CITIES, ...customCities],
    };
  }, [customLocations]);

  const filteredResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list: WorldLocationItem[] = [];
    if (filterTab === 'all') {
      list = [
        ...allSelectableLocations.continents,
        ...allSelectableLocations.countries,
        ...allSelectableLocations.cities,
      ];
    } else if (filterTab === 'continent') {
      list = allSelectableLocations.continents;
    } else if (filterTab === 'country') {
      list = allSelectableLocations.countries;
    } else if (filterTab === 'city') {
      list = allSelectableLocations.cities;
    }

    if (!q) return list;
    return list.filter(
      item =>
        item.label.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        (item.country && item.country.toLowerCase().includes(q)) ||
        (item.continent && item.continent.toLowerCase().includes(q))
    );
  }, [searchQuery, filterTab, allSelectableLocations]);

  if (!isOpen) return null;

  const getIconForType = (type: WorldLocationItem['type'], id?: string) => {
    if (id === 'mundo') return <Globe className="w-4 h-4" />;
    if (id === 'pais') return <MapIcon className="w-4 h-4" />;
    if (id === 'cidade') return <MapPin className="w-4 h-4" />;
    if (type === 'continent') return <Compass className="w-4 h-4" />;
    if (type === 'country') return <MapIcon className="w-4 h-4" />;
    return <MapPin className="w-4 h-4" />;
  };

  const getTypeBadge = (type: WorldLocationItem['type']) => {
    if (type === 'continent') return 'Continente';
    if (type === 'country') return 'País';
    if (type === 'city') return 'Cidade';
    return 'Básico';
  };

  const handleCreateAndSelectCustom = (type: 'continent' | 'country' | 'city') => {
    const cleanName = searchQuery.trim();
    if (!cleanName) return;
    const id = `${type}:${cleanName}`;
    const newItem: WorldLocationItem = {
      id,
      label: cleanName,
      type,
      continent: type === 'continent' ? cleanName : customContinentForNew,
      country: type === 'country' ? cleanName : type === 'city' ? customCountryForNew : undefined,
      city: type === 'city' ? cleanName : undefined,
      subtitle:
        type === 'continent'
          ? 'Continente'
          : type === 'country'
          ? customContinentForNew
          : `${customCountryForNew} • ${customContinentForNew}`,
    };
    onSelectLocation(id, newItem);
    setSearchQuery('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-3xl h-[85vh] flex flex-col relative z-10 shadow-2xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="px-6 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-lg font-brand text-gray-900">Filtrar Localização</h3>
            <p className="text-xs text-gray-400">Explore posts por continente, país ou cidade</p>
          </div>
          <div className="flex items-center gap-2">
            {activeLocation !== 'mundo' && (
              <button
                type="button"
                onClick={() => {
                  onSelectLocation('mundo');
                  onClose();
                }}
                className="px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-bold font-brand flex items-center gap-1 hover:bg-red-100 transition-colors"
              >
                <RotateCcw size={12} /> Limpar filtro
              </button>
            )}
            <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="px-5 pt-3 pb-2 shrink-0">
          <div className="bg-gray-100 rounded-2xl px-4 py-2.5 flex items-center gap-2.5 border border-transparent focus-within:border-gray-300 focus-within:bg-white transition-all">
            <Search size={18} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Buscar continente, país ou cidade do mundo..."
              className="bg-transparent border-none outline-none w-full text-sm font-medium text-gray-800 placeholder:text-gray-400"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-8 space-y-5 no-scrollbar">
          {/* 1. RECÉM USADOS (Recently Used First) */}
          {!searchQuery && recentItems.length > 0 && (
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5 font-brand">
                  <Clock size={12} /> Recém Usados
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClearRecentLocations?.();
                  }}
                  className="text-[11px] font-semibold text-red-500 hover:text-red-700 px-2 py-0.5 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Limpar recentes
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {recentItems.map(item => {
                  const isSelected = activeLocation === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectLocation(item.id);
                        onClose();
                      }}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold font-brand shrink-0 border transition-all ${
                        isSelected
                          ? `${accentBg} border-transparent shadow-sm`
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {getIconForType(item.type, item.id)}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. FILTROS BÁSICOS (Kept intact) */}
          {!searchQuery && (
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2.5 font-brand">
                Filtros Básicos
              </span>
              <div className="grid grid-cols-3 gap-2">
                {BASIC_LOCATIONS.map(b => {
                  const isSelected = activeLocation === b.id;
                  const sub = b.id === 'pais' ? userCountry : b.id === 'cidade' ? userCity : 'Global';
                  return (
                    <button
                      key={b.id}
                      onClick={() => {
                        onSelectLocation(b.id);
                        onClose();
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                        isSelected
                          ? `${accentLight} ring-2 ring-offset-1 ${activeTab === 'fun' ? 'ring-orange-400' : 'ring-green-500'}`
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-1.5 rounded-xl ${isSelected ? accentBg : 'bg-gray-100 text-gray-600'}`}>
                          {getIconForType('basic', b.id)}
                        </div>
                        {isSelected && <Check size={14} className={accentText} />}
                      </div>
                      <div>
                        <div className="font-bold text-xs font-brand leading-tight">{b.label}</div>
                        <div className="text-[10px] text-gray-400 truncate mt-0.5">{sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. EXPLORAR CONTINENTES, PAÍSES E CIDADES */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-brand">
                Localizações do Mundo
              </span>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-xl mb-3">
              {[
                { id: 'all', label: 'Todos' },
                { id: 'continent', label: 'Continentes' },
                { id: 'country', label: 'Países' },
                { id: 'city', label: 'Cidades' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setFilterTab(t.id as any)}
                  className={`flex-1 py-1.5 text-xs font-bold font-brand rounded-lg transition-all ${
                    filterTab === t.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* List of matching locations */}
            <div className="space-y-1.5">
              {filteredResults.map(item => {
                const isSelected = activeLocation === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectLocation(item.id);
                      onClose();
                    }}
                    className={`w-full px-4 py-3 rounded-2xl flex items-center gap-3 text-left transition-all border ${
                      isSelected
                        ? `${accentLight} font-bold`
                        : 'bg-white border-gray-100 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? accentBg : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {getIconForType(item.type, item.id)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold font-brand text-gray-900 truncate">{item.label}</div>
                      <div className="text-[11px] text-gray-400 truncate">{item.subtitle || getTypeBadge(item.type)}</div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 text-gray-500">
                      {getTypeBadge(item.type)}
                    </span>
                    {isSelected && <Check size={16} className={accentText} />}
                  </button>
                );
              })}

              {/* Allow selecting ANY city, country, or continent in the world when searching */}
              {searchQuery.trim().length > 1 && (
                <div className="mt-4 p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                  <div className="text-xs font-bold text-gray-700 font-brand">
                    Usar "{searchQuery.trim()}" no filtro global:
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">Continente</label>
                      <select
                        value={customContinentForNew}
                        onChange={e => setCustomContinentForNew(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-medium outline-none"
                      >
                        {CONTINENTS.map(c => (
                          <option key={c.id} value={c.label}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-bold uppercase mb-1">País (se cidade)</label>
                      <input
                        type="text"
                        value={customCountryForNew}
                        onChange={e => setCustomCountryForNew(e.target.value)}
                        placeholder="Ex: Brasil"
                        className="w-full bg-white border border-gray-200 rounded-xl px-2.5 py-2 text-xs font-medium outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => handleCreateAndSelectCustom('city')}
                      className="flex-1 py-2 px-3 bg-gray-900 text-white rounded-xl text-xs font-bold font-brand flex items-center justify-center gap-1.5"
                    >
                      <MapPin size={13} /> Filtrar Cidade
                    </button>
                    <button
                      onClick={() => handleCreateAndSelectCustom('country')}
                      className="flex-1 py-2 px-3 bg-gray-200 text-gray-800 rounded-xl text-xs font-bold font-brand flex items-center justify-center gap-1.5"
                    >
                      <MapIcon size={13} /> Filtrar País
                    </button>
                    <button
                      onClick={() => handleCreateAndSelectCustom('continent')}
                      className="py-2 px-3 bg-gray-200 text-gray-800 rounded-xl text-xs font-bold font-brand flex items-center justify-center gap-1.5"
                    >
                      <Compass size={13} /> Continente
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export interface AppSettings {
  privateAccount: boolean;
  showActivityStatus: boolean;
  notifyLikes: boolean;
  notifyComments: boolean;
  notifyFollowers: boolean;
  notifyRecipes: boolean;
  userCountry: string;
  userCity: string;
  userContinent: string;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  mixedModeEnabled: boolean;
  onToggleMixedMode: (val: boolean) => void;
  showMixedInSeparated: boolean;
  onToggleShowMixedInSeparated: (val: boolean) => void;
  defaultPostCat: 'fit' | 'fun';
  onChangeDefaultPostCat: (cat: 'fit' | 'fun') => void;
  onOpenEditProfile: () => void;
  onClearRecentSearches: () => void;
  onClearRecentLocations: () => void;
  onResetInstantWarning: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  mixedModeEnabled,
  onToggleMixedMode,
  showMixedInSeparated,
  onToggleShowMixedInSeparated,
  defaultPostCat,
  onChangeDefaultPostCat,
  onOpenEditProfile,
  onClearRecentSearches,
  onClearRecentLocations,
  onResetInstantWarning,
}) => {
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(null), 2500);
  };

  const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
        checked ? 'bg-green-600 justify-end' : 'bg-gray-200 justify-start'
      }`}
    >
      <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-3xl h-[88vh] flex flex-col relative z-10 shadow-2xl overflow-hidden animate-slide-up">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-lg font-brand text-gray-900">Configurações</h3>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200">
            <X size={18} />
          </button>
        </div>

        {feedbackBanner && (
          <div className="mx-6 mt-3 px-4 py-2.5 bg-gray-900 text-white text-xs font-bold rounded-xl flex items-center justify-between animate-fade-in">
            <span>{feedbackBanner}</span>
            <Check size={14} className="text-green-400" />
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
          {/* CONTA E PERFIL */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5 font-brand">
              <User size={13} /> Conta e Perfil
            </h4>
            <div className="bg-gray-50 rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
              <button
                onClick={() => {
                  onClose();
                  onOpenEditProfile();
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-100 transition-colors"
              >
                <div>
                  <div className="text-sm font-bold text-gray-800">Editar Perfil</div>
                  <div className="text-xs text-gray-400">Nome, foto, capa e biografia</div>
                </div>
                <ChevronRight size={18} className="text-gray-400" />
              </button>

              <div className="px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-gray-800">Conta Privada</div>
                  <div className="text-xs text-gray-400">Apenas seguidores aprovados veem seus posts</div>
                </div>
                <ToggleSwitch
                  checked={settings.privateAccount}
                  onChange={v => onUpdateSettings({ ...settings, privateAccount: v })}
                />
              </div>

              <div className="px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-gray-800">Status de Atividade</div>
                  <div className="text-xs text-gray-400">Mostrar quando você esteve ativo</div>
                </div>
                <ToggleSwitch
                  checked={settings.showActivityStatus}
                  onChange={v => onUpdateSettings({ ...settings, showActivityStatus: v })}
                />
              </div>
            </div>
          </div>

          {/* SUA LOCALIZAÇÃO BASE */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5 font-brand">
              <MapPin size={13} /> Sua Localização (Meu País / Minha Cidade)
            </h4>
            <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Continente</label>
                <select
                  value={settings.userContinent}
                  onChange={e => onUpdateSettings({ ...settings, userContinent: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 outline-none"
                >
                  {CONTINENTS.map(c => (
                    <option key={c.id} value={c.label}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Meu País</label>
                  <input
                    type="text"
                    value={settings.userCountry}
                    onChange={e => onUpdateSettings({ ...settings, userCountry: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 outline-none"
                    placeholder="Ex: Brasil"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Minha Cidade</label>
                  <input
                    type="text"
                    value={settings.userCity}
                    onChange={e => onUpdateSettings({ ...settings, userCity: e.target.value })}
                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-800 outline-none"
                    placeholder="Ex: São Paulo"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* PREFERÊNCIAS DO FEED */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5 font-brand">
              <Sliders size={13} /> Preferências de Feed
            </h4>
            <div className="bg-gray-50 rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
              <div className="px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-gray-800">Feed FIT + FUN Mesclado</div>
                  <div className="text-xs text-gray-400">Unir os dois feeds em uma única aba</div>
                </div>
                <ToggleSwitch checked={mixedModeEnabled} onChange={onToggleMixedMode} />
              </div>

              <div className="px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-gray-800">Posts Mistos nos Separados</div>
                  <div className="text-xs text-gray-400">Exibir posts FIT+FUN nas abas individuais</div>
                </div>
                <ToggleSwitch checked={showMixedInSeparated} onChange={onToggleShowMixedInSeparated} />
              </div>

              <div className="px-4 py-3.5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-gray-800">Categoria Padrão ao Postar</div>
                  <div className="text-xs text-gray-400">Modo selecionado ao abrir novo post</div>
                </div>
                <div className="flex bg-gray-200 p-0.5 rounded-xl">
                  <button
                    onClick={() => onChangeDefaultPostCat('fit')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold font-brand transition-all flex items-center gap-1 ${
                      defaultPostCat === 'fit' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500'
                    }`}
                  >
                    <Leaf size={12} /> FIT
                  </button>
                  <button
                    onClick={() => onChangeDefaultPostCat('fun')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold font-brand transition-all flex items-center gap-1 ${
                      defaultPostCat === 'fun' ? 'bg-white text-orange-500 shadow-sm' : 'text-gray-500'
                    }`}
                  >
                    <Flame size={12} /> FUN
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* NOTIFICAÇÕES */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5 font-brand">
              <Bell size={13} /> Notificações
            </h4>
            <div className="bg-gray-50 rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
              <div className="px-4 py-3.5 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-800">Curtidas nos seus posts</span>
                <ToggleSwitch
                  checked={settings.notifyLikes}
                  onChange={v => onUpdateSettings({ ...settings, notifyLikes: v })}
                />
              </div>
              <div className="px-4 py-3.5 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-800">Comentários e respostas</span>
                <ToggleSwitch
                  checked={settings.notifyComments}
                  onChange={v => onUpdateSettings({ ...settings, notifyComments: v })}
                />
              </div>
              <div className="px-4 py-3.5 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-800">Novos seguidores</span>
                <ToggleSwitch
                  checked={settings.notifyFollowers}
                  onChange={v => onUpdateSettings({ ...settings, notifyFollowers: v })}
                />
              </div>
              <div className="px-4 py-3.5 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-800">Receitas em alta</span>
                <ToggleSwitch
                  checked={settings.notifyRecipes}
                  onChange={v => onUpdateSettings({ ...settings, notifyRecipes: v })}
                />
              </div>
            </div>
          </div>

          {/* PRIVACIDADE E DADOS */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5 font-brand">
              <Shield size={13} /> Privacidade e Histórico
            </h4>
            <div className="bg-gray-50 rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
              <button
                onClick={() => {
                  onClearRecentSearches();
                  showToast('Histórico de buscas limpo!');
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-100 transition-colors"
              >
                <span className="text-sm font-bold text-gray-800">Limpar histórico de buscas</span>
                <Trash2 size={16} className="text-gray-400" />
              </button>
              <button
                onClick={() => {
                  onClearRecentLocations();
                  showToast('Localizações recentes limpas!');
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-100 transition-colors"
              >
                <span className="text-sm font-bold text-gray-800">Limpar localizações recém-usadas</span>
                <Trash2 size={16} className="text-gray-400" />
              </button>
              <button
                onClick={() => {
                  onResetInstantWarning();
                  showToast('Aviso da câmera Instant reativado!');
                }}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-100 transition-colors"
              >
                <span className="text-sm font-bold text-gray-800">Reativar aviso do modo Instant</span>
                <Sparkles size={16} className="text-gray-400" />
              </button>
            </div>
          </div>

          {/* SOBRE */}
          <div className="pt-2 pb-4 text-center space-y-2">
            <p className="text-xs font-bold text-gray-400 font-brand">foome • Food Social Network</p>
            <p className="text-[11px] text-gray-300">Termos de Uso • Política de Privacidade</p>
          </div>
        </div>
      </div>
    </div>
  );
};
