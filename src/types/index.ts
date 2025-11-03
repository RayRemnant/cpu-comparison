export interface Passmark {
  cpuScore: number;
  threadScore: number;
}

export interface Geekbench {
  singleScore: number;
  multiScore: number;
}

export type Tld = "it" | "com" | "co.uk" | "de" | "fr" | "es" | "au" | "jp";

export type Asins = {
    [key in Tld]: string[];
  }

export interface PriceData {
  tld: Tld;
  source: string;
  asin: string;
  price: number;
  currency: string;
  lastUpdated: string;
  available: boolean;
}

export interface CPU {
  _id: string;
  name: string;
  codename?: string;
  brand: 'AMD' | 'Intel' | 'Apple' | 'Other';
  family?: string;
  series?: string;
  model?: string;
  segment?: string | null;
  cores: number;
  threads: number;
  clock: {
    min: number;
    max: number;
  };
  tdp: number;
  socket: string;
  process?: number;
  l3?: number;
  release?: string;
  matchTokens?: string[];
  passmark: Passmark;
  geekbench: Geekbench;
  priceData?: PriceData[];
  // Legacy fields for backward compatibility
  baseClock?: number;
  boostClock?: number;
  price?: number;
  releaseDate?: string;
  architecture?: string;
  cache?: {
    l1: string;
    l2: string;
    l3: string;
  };
  benchmarks?: {
    singleCore: number;
    multiCore: number;
    gaming: number;
  };
  shop?: {
    amazon: { price: number };
    ebay: { price: number };
    newegg: { price: number };
  };
  features?: string[];
  imageUrl?: string;
  asins?: Asins;
}

export type SortOption = 'price' | 'cores' | 'clock.min' | 'clock.max' | 'singleCore' | 'multiCore' | 'tdp' | 'release' | 'baseClock' | 'boostClock' | 'releaseDate';

export interface FilterOptions {
  brands: string[];
  minCores: number;
  maxCores: number;
  minPrice: number;
  maxPrice: number;
  socket: string;
  minBenchmark: number;
}