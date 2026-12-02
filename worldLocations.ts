import React from 'react';

export interface RecipeIngredient {
  id: string;
  amount: string;
  unit: string;
  name: string;
  group?: string;
}

export interface RecipeStep {
  id: string;
  instruction: string;
  image?: string;
  timerMinutes?: number;
  tip?: string;
}

export interface RecipeData {
  title: string;
  prepTimeMinutes: number;
  cookTimeMinutes?: number;
  servings: number;
  difficulty: 'Fácil' | 'Médio' | 'Chef';
  calories?: number;
  chefTip?: string;
  utensils?: string[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
}

export interface ReferencedRecipe {
  postId: number;
  user: string;
  avatar: string;
  title: string;
  image?: string;
}

export interface MealCourse {
  id: string;
  stage: string; // e.g., 'Entrada', 'Prato Principal', 'Sobremesa', 'Café da Manhã', etc.
  title: string;
  image?: string;
  category?: 'fit' | 'fun';
}

export interface StorySlide {
  id: string;
  postId: number;
  slotLabel: string; // e.g., 'Café da Manhã', 'Almoço', 'Janta', 'Entrada', 'Prato Principal', 'Sobremesa'
  image: string;
  caption?: string;
}

export interface UserStory {
  id: string;
  user: string;
  avatar: string;
  title: string;
  templateType: 'daily' | 'menu' | 'custom';
  category: 'fit' | 'fun' | 'mixed';
  slides: StorySlide[];
  createdAt: number;
  expiresAt: number | null; // null if permanent or 24h timestamp
  isHighlight: boolean; // saved to profile highlights
}

export interface WorldLocationItem {
  id: string;
  label: string;
  type: 'basic' | 'continent' | 'country' | 'city';
  continent?: string;
  country?: string;
  city?: string;
  subtitle?: string;
}

export const CONTINENTS: WorldLocationItem[] = [
  { id: 'continent:América do Sul', label: 'América do Sul', type: 'continent', continent: 'América do Sul', subtitle: 'Continente' },
  { id: 'continent:América do Norte', label: 'América do Norte', type: 'continent', continent: 'América do Norte', subtitle: 'Continente' },
  { id: 'continent:América Central', label: 'América Central', type: 'continent', continent: 'América Central', subtitle: 'Continente' },
  { id: 'continent:Europa', label: 'Europa', type: 'continent', continent: 'Europa', subtitle: 'Continente' },
  { id: 'continent:Ásia', label: 'Ásia', type: 'continent', continent: 'Ásia', subtitle: 'Continente' },
  { id: 'continent:África', label: 'África', type: 'continent', continent: 'África', subtitle: 'Continente' },
  { id: 'continent:Oceania', label: 'Oceania', type: 'continent', continent: 'Oceania', subtitle: 'Continente' },
];

export const COUNTRIES: WorldLocationItem[] = [
  // América do Sul
  { id: 'country:Brasil', label: 'Brasil', type: 'country', continent: 'América do Sul', country: 'Brasil', subtitle: 'América do Sul' },
  { id: 'country:Argentina', label: 'Argentina', type: 'country', continent: 'América do Sul', country: 'Argentina', subtitle: 'América do Sul' },
  { id: 'country:Peru', label: 'Peru', type: 'country', continent: 'América do Sul', country: 'Peru', subtitle: 'América do Sul' },
  { id: 'country:Chile', label: 'Chile', type: 'country', continent: 'América do Sul', country: 'Chile', subtitle: 'América do Sul' },
  { id: 'country:Colômbia', label: 'Colômbia', type: 'country', continent: 'América do Sul', country: 'Colômbia', subtitle: 'América do Sul' },
  { id: 'country:Uruguai', label: 'Uruguai', type: 'country', continent: 'América do Sul', country: 'Uruguai', subtitle: 'América do Sul' },
  // América do Norte & Central
  { id: 'country:Estados Unidos', label: 'Estados Unidos', type: 'country', continent: 'América do Norte', country: 'Estados Unidos', subtitle: 'América do Norte' },
  { id: 'country:México', label: 'México', type: 'country', continent: 'América do Norte', country: 'México', subtitle: 'América do Norte' },
  { id: 'country:Canadá', label: 'Canadá', type: 'country', continent: 'América do Norte', country: 'Canadá', subtitle: 'América do Norte' },
  { id: 'country:Costa Rica', label: 'Costa Rica', type: 'country', continent: 'América Central', country: 'Costa Rica', subtitle: 'América Central' },
  // Europa
  { id: 'country:Portugal', label: 'Portugal', type: 'country', continent: 'Europa', country: 'Portugal', subtitle: 'Europa' },
  { id: 'country:Itália', label: 'Itália', type: 'country', continent: 'Europa', country: 'Itália', subtitle: 'Europa' },
  { id: 'country:França', label: 'França', type: 'country', continent: 'Europa', country: 'França', subtitle: 'Europa' },
  { id: 'country:Espanha', label: 'Espanha', type: 'country', continent: 'Europa', country: 'Espanha', subtitle: 'Europa' },
  { id: 'country:Reino Unido', label: 'Reino Unido', type: 'country', continent: 'Europa', country: 'Reino Unido', subtitle: 'Europa' },
  { id: 'country:Alemanha', label: 'Alemanha', type: 'country', continent: 'Europa', country: 'Alemanha', subtitle: 'Europa' },
  { id: 'country:Suíça', label: 'Suíça', type: 'country', continent: 'Europa', country: 'Suíça', subtitle: 'Europa' },
  { id: 'country:Grécia', label: 'Grécia', type: 'country', continent: 'Europa', country: 'Grécia', subtitle: 'Europa' },
  { id: 'country:Holanda', label: 'Holanda', type: 'country', continent: 'Europa', country: 'Holanda', subtitle: 'Europa' },
  // Ásia
  { id: 'country:Japão', label: 'Japão', type: 'country', continent: 'Ásia', country: 'Japão', subtitle: 'Ásia' },
  { id: 'country:Coreia do Sul', label: 'Coreia do Sul', type: 'country', continent: 'Ásia', country: 'Coreia do Sul', subtitle: 'Ásia' },
  { id: 'country:China', label: 'China', type: 'country', continent: 'Ásia', country: 'China', subtitle: 'Ásia' },
  { id: 'country:Tailândia', label: 'Tailândia', type: 'country', continent: 'Ásia', country: 'Tailândia', subtitle: 'Ásia' },
  { id: 'country:Índia', label: 'Índia', type: 'country', continent: 'Ásia', country: 'Índia', subtitle: 'Ásia' },
  { id: 'country:Turquia', label: 'Turquia', type: 'country', continent: 'Ásia', country: 'Turquia', subtitle: 'Ásia / Europa' },
  { id: 'country:Emirados Árabes', label: 'Emirados Árabes', type: 'country', continent: 'Ásia', country: 'Emirados Árabes', subtitle: 'Ásia' },
  // África & Oceania
  { id: 'country:Marrocos', label: 'Marrocos', type: 'country', continent: 'África', country: 'Marrocos', subtitle: 'África' },
  { id: 'country:África do Sul', label: 'África do Sul', type: 'country', continent: 'África', country: 'África do Sul', subtitle: 'África' },
  { id: 'country:Egito', label: 'Egito', type: 'country', continent: 'África', country: 'Egito', subtitle: 'África' },
  { id: 'country:Austrália', label: 'Austrália', type: 'country', continent: 'Oceania', country: 'Austrália', subtitle: 'Oceania' },
  { id: 'country:Nova Zelândia', label: 'Nova Zelândia', type: 'country', continent: 'Oceania', country: 'Nova Zelândia', subtitle: 'Oceania' },
];

export const CITIES: WorldLocationItem[] = [
  // Brasil
  { id: 'city:São Paulo', label: 'São Paulo', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'São Paulo', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Rio de Janeiro', label: 'Rio de Janeiro', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Rio de Janeiro', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Belo Horizonte', label: 'Belo Horizonte', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Belo Horizonte', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Curitiba', label: 'Curitiba', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Curitiba', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Porto Alegre', label: 'Porto Alegre', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Porto Alegre', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Brasília', label: 'Brasília', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Brasília', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Salvador', label: 'Salvador', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Salvador', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Recife', label: 'Recife', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Recife', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Florianópolis', label: 'Florianópolis', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Florianópolis', subtitle: 'Brasil • América do Sul' },
  { id: 'city:Fortaleza', label: 'Fortaleza', type: 'city', continent: 'América do Sul', country: 'Brasil', city: 'Fortaleza', subtitle: 'Brasil • América do Sul' },
  // Mundo
  { id: 'city:Lisboa', label: 'Lisboa', type: 'city', continent: 'Europa', country: 'Portugal', city: 'Lisboa', subtitle: 'Portugal • Europa' },
  { id: 'city:Porto', label: 'Porto', type: 'city', continent: 'Europa', country: 'Portugal', city: 'Porto', subtitle: 'Portugal • Europa' },
  { id: 'city:Roma', label: 'Roma', type: 'city', continent: 'Europa', country: 'Itália', city: 'Roma', subtitle: 'Itália • Europa' },
  { id: 'city:Milão', label: 'Milão', type: 'city', continent: 'Europa', country: 'Itália', city: 'Milão', subtitle: 'Itália • Europa' },
  { id: 'city:Nápoles', label: 'Nápoles', type: 'city', continent: 'Europa', country: 'Itália', city: 'Nápoles', subtitle: 'Itália • Europa' },
  { id: 'city:Paris', label: 'Paris', type: 'city', continent: 'Europa', country: 'França', city: 'Paris', subtitle: 'França • Europa' },
  { id: 'city:Lyon', label: 'Lyon', type: 'city', continent: 'Europa', country: 'França', city: 'Lyon', subtitle: 'França • Europa' },
  { id: 'city:Madri', label: 'Madri', type: 'city', continent: 'Europa', country: 'Espanha', city: 'Madri', subtitle: 'Espanha • Europa' },
  { id: 'city:Barcelona', label: 'Barcelona', type: 'city', continent: 'Europa', country: 'Espanha', city: 'Barcelona', subtitle: 'Espanha • Europa' },
  { id: 'city:Londres', label: 'Londres', type: 'city', continent: 'Europa', country: 'Reino Unido', city: 'Londres', subtitle: 'Reino Unido • Europa' },
  { id: 'city:Berlim', label: 'Berlim', type: 'city', continent: 'Europa', country: 'Alemanha', city: 'Berlim', subtitle: 'Alemanha • Europa' },
  { id: 'city:Amsterdã', label: 'Amsterdã', type: 'city', continent: 'Europa', country: 'Holanda', city: 'Amsterdã', subtitle: 'Holanda • Europa' },
  { id: 'city:Zurique', label: 'Zurique', type: 'city', continent: 'Europa', country: 'Suíça', city: 'Zurique', subtitle: 'Suíça • Europa' },
  { id: 'city:Atenas', label: 'Atenas', type: 'city', continent: 'Europa', country: 'Grécia', city: 'Atenas', subtitle: 'Grécia • Europa' },
  { id: 'city:Nova York', label: 'Nova York', type: 'city', continent: 'América do Norte', country: 'Estados Unidos', city: 'Nova York', subtitle: 'Estados Unidos • América do Norte' },
  { id: 'city:Los Angeles', label: 'Los Angeles', type: 'city', continent: 'América do Norte', country: 'Estados Unidos', city: 'Los Angeles', subtitle: 'Estados Unidos • América do Norte' },
  { id: 'city:Miami', label: 'Miami', type: 'city', continent: 'América do Norte', country: 'Estados Unidos', city: 'Miami', subtitle: 'Estados Unidos • América do Norte' },
  { id: 'city:Chicago', label: 'Chicago', type: 'city', continent: 'América do Norte', country: 'Estados Unidos', city: 'Chicago', subtitle: 'Estados Unidos • América do Norte' },
  { id: 'city:Cidade do México', label: 'Cidade do México', type: 'city', continent: 'América do Norte', country: 'México', city: 'Cidade do México', subtitle: 'México • América do Norte' },
  { id: 'city:Toronto', label: 'Toronto', type: 'city', continent: 'América do Norte', country: 'Canadá', city: 'Toronto', subtitle: 'Canadá • América do Norte' },
  { id: 'city:Buenos Aires', label: 'Buenos Aires', type: 'city', continent: 'América do Sul', country: 'Argentina', city: 'Buenos Aires', subtitle: 'Argentina • América do Sul' },
  { id: 'city:Lima', label: 'Lima', type: 'city', continent: 'América do Sul', country: 'Peru', city: 'Lima', subtitle: 'Peru • América do Sul' },
  { id: 'city:Santiago', label: 'Santiago', type: 'city', continent: 'América do Sul', country: 'Chile', city: 'Santiago', subtitle: 'Chile • América do Sul' },
  { id: 'city:Bogotá', label: 'Bogotá', type: 'city', continent: 'América do Sul', country: 'Colômbia', city: 'Bogotá', subtitle: 'Colômbia • América do Sul' },
  { id: 'city:Tóquio', label: 'Tóquio', type: 'city', continent: 'Ásia', country: 'Japão', city: 'Tóquio', subtitle: 'Japão • Ásia' },
  { id: 'city:Osaka', label: 'Osaka', type: 'city', continent: 'Ásia', country: 'Japão', city: 'Osaka', subtitle: 'Japão • Ásia' },
  { id: 'city:Quioto', label: 'Quioto', type: 'city', continent: 'Ásia', country: 'Japão', city: 'Quioto', subtitle: 'Japão • Ásia' },
  { id: 'city:Seul', label: 'Seul', type: 'city', continent: 'Ásia', country: 'Coreia do Sul', city: 'Seul', subtitle: 'Coreia do Sul • Ásia' },
  { id: 'city:Bangkok', label: 'Bangkok', type: 'city', continent: 'Ásia', country: 'Tailândia', city: 'Bangkok', subtitle: 'Tailândia • Ásia' },
  { id: 'city:Dubai', label: 'Dubai', type: 'city', continent: 'Ásia', country: 'Emirados Árabes', city: 'Dubai', subtitle: 'Emirados Árabes • Ásia' },
  { id: 'city:Istambul', label: 'Istambul', type: 'city', continent: 'Ásia', country: 'Turquia', city: 'Istambul', subtitle: 'Turquia • Ásia / Europa' },
  { id: 'city:Sydney', label: 'Sydney', type: 'city', continent: 'Oceania', country: 'Austrália', city: 'Sydney', subtitle: 'Austrália • Oceania' },
  { id: 'city:Melbourne', label: 'Melbourne', type: 'city', continent: 'Oceania', country: 'Austrália', city: 'Melbourne', subtitle: 'Austrália • Oceania' },
  { id: 'city:Cidade do Cabo', label: 'Cidade do Cabo', type: 'city', continent: 'África', country: 'África do Sul', city: 'Cidade do Cabo', subtitle: 'África do Sul • África' },
  { id: 'city:Marrakech', label: 'Marrakech', type: 'city', continent: 'África', country: 'Marrocos', city: 'Marrakech', subtitle: 'Marrocos • África' },
  { id: 'city:Cairo', label: 'Cairo', type: 'city', continent: 'África', country: 'Egito', city: 'Cairo', subtitle: 'Egito • África' },
];

export const BASIC_LOCATIONS: WorldLocationItem[] = [
  { id: 'mundo', label: 'Mundo', type: 'basic', subtitle: 'Todos os posts globais' },
  { id: 'pais', label: 'Meu País', type: 'basic', continent: 'América do Sul', country: 'Brasil', subtitle: 'Brasil' },
  { id: 'cidade', label: 'Minha Cidade', type: 'basic', continent: 'América do Sul', country: 'Brasil', city: 'São Paulo', subtitle: 'São Paulo, Brasil' },
];

export const ALL_WORLD_LOCATIONS: WorldLocationItem[] = [
  ...BASIC_LOCATIONS,
  ...CONTINENTS,
  ...COUNTRIES,
  ...CITIES,
];

export function resolveLocationItem(locationId: string, customLocations: WorldLocationItem[] = []): WorldLocationItem {
  const found = [...ALL_WORLD_LOCATIONS, ...customLocations].find(l => l.id === locationId);
  if (found) return found;
  if (locationId.startsWith('continent:')) {
    const label = locationId.replace('continent:', '');
    return { id: locationId, label, type: 'continent', continent: label, subtitle: 'Continente' };
  }
  if (locationId.startsWith('country:')) {
    const label = locationId.replace('country:', '');
    return { id: locationId, label, type: 'country', country: label, subtitle: 'País' };
  }
  if (locationId.startsWith('city:')) {
    const label = locationId.replace('city:', '');
    return { id: locationId, label, type: 'city', city: label, subtitle: 'Cidade' };
  }
  return { id: locationId, label: locationId, type: 'city', city: locationId, subtitle: 'Localização' };
}

export function getPostGeography(post: any, userCity = 'São Paulo', userCountry = 'Brasil', userContinent = 'América do Sul') {
  const loc = post.location || 'mundo';
  let city = post.city || '';
  let country = post.country || '';
  let continent = post.continent || '';

  if (!city && !country && !continent) {
    if (loc === 'cidade') {
      city = userCity;
      country = userCountry;
      continent = userContinent;
    } else if (loc === 'pais') {
      country = userCountry;
      continent = userContinent;
    } else if (loc.startsWith('city:') || loc.startsWith('country:') || loc.startsWith('continent:')) {
      const item = resolveLocationItem(loc);
      city = item.city || '';
      country = item.country || '';
      continent = item.continent || '';
    }
  }

  // Enrich from known cities/countries if partial
  if (city && (!country || !continent)) {
    const knownCity = CITIES.find(c => c.city?.toLowerCase() === city.toLowerCase());
    if (knownCity) {
      if (!country) country = knownCity.country || '';
      if (!continent) continent = knownCity.continent || '';
    }
  }
  if (country && !continent) {
    const knownCountry = COUNTRIES.find(c => c.country?.toLowerCase() === country.toLowerCase());
    if (knownCountry) {
      continent = knownCountry.continent || '';
    }
  }

  return { loc, city, country, continent };
}

export function doesPostMatchLocation(
  post: any,
  activeLocationId: string,
  customLocations: WorldLocationItem[] = [],
  userCity = 'São Paulo',
  userCountry = 'Brasil',
  userContinent = 'América do Sul'
): boolean {
  if (!activeLocationId || activeLocationId === 'mundo') return true;

  const geo = getPostGeography(post, userCity, userCountry, userContinent);

  if (activeLocationId === 'pais') {
    return (
      geo.loc === 'pais' ||
      geo.loc === 'cidade' ||
      geo.country.toLowerCase() === userCountry.toLowerCase()
    );
  }

  if (activeLocationId === 'cidade') {
    return (
      geo.loc === 'cidade' ||
      geo.city.toLowerCase() === userCity.toLowerCase()
    );
  }

  const filterItem = resolveLocationItem(activeLocationId, customLocations);

  if (filterItem.type === 'continent') {
    const targetContinent = (filterItem.continent || filterItem.label).toLowerCase();
    return (
      geo.loc.toLowerCase() === activeLocationId.toLowerCase() ||
      geo.continent.toLowerCase() === targetContinent
    );
  }

  if (filterItem.type === 'country') {
    const targetCountry = (filterItem.country || filterItem.label).toLowerCase();
    return (
      geo.loc.toLowerCase() === activeLocationId.toLowerCase() ||
      geo.country.toLowerCase() === targetCountry
    );
  }

  if (filterItem.type === 'city') {
    const targetCity = (filterItem.city || filterItem.label).toLowerCase();
    return (
      geo.loc.toLowerCase() === activeLocationId.toLowerCase() ||
      geo.city.toLowerCase() === targetCity
    );
  }

  return geo.loc === activeLocationId;
}
