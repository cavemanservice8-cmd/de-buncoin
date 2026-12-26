export type SymbolId =
  | 'seven'
  | 'dog'
  | 'bell'
  | 'bar'
  | 'watermelon'
  | 'cherry'
  | 'voerbak';

export interface SymbolDefinition {
  id: SymbolId;
  name: string;
  weight: number;
  payouts: {
    3: number;
    4: number;
    5: number;
  };
  accentColor: string;
}

export interface PaylineDefinition {
  id: number;
  rows: [number, number, number, number, number];
  color: string;
}

export interface WinningLine {
  lineId: number;
  symbol: SymbolId;
  count: number;
  payout: number;
  positions: Array<{ reel: number; row: number }>;
  color: string;
}

export const INITIAL_BALANCE = 100;
export const TOPUP_AMOUNT = 100;
export const LOW_BALANCE_THRESHOLD = 15;
export const INITIAL_JACKPOT = 10000;

export const BET_STEPS = [1, 2, 5, 10, 20] as const;

export const DEFAULT_BET = 2;

export const SYMBOLS: Record<SymbolId, SymbolDefinition> = {
  seven: {
    id: 'seven',
    name: 'Rode Zeven',
    weight: 4,
    payouts: { 3: 5, 4: 20, 5: 100 },
    accentColor: '#ff4d4d',
  },
  dog: {
    id: 'dog',
    name: 'Hondje',
    weight: 5,
    payouts: { 3: 4, 4: 15, 5: 60 },
    accentColor: '#fbbf24',
  },
  bell: {
    id: 'bell',
    name: 'Gouden Bel',
    weight: 7,
    payouts: { 3: 3, 4: 10, 5: 35 },
    accentColor: '#f59e0b',
  },
  bar: {
    id: 'bar',
    name: 'Drievoudige BAR',
    weight: 8,
    payouts: { 3: 2, 4: 8, 5: 25 },
    accentColor: '#eab308',
  },
  watermelon: {
    id: 'watermelon',
    name: 'Watermeloen',
    weight: 10,
    payouts: { 3: 2, 4: 6, 5: 18 },
    accentColor: '#4ade80',
  },
  cherry: {
    id: 'cherry',
    name: 'Kersen',
    weight: 12,
    payouts: { 3: 1, 4: 4, 5: 12 },
    accentColor: '#fb7185',
  },
  voerbak: {
    id: 'voerbak',
    name: 'Voerbak',
    weight: 13,
    payouts: { 3: 1, 4: 3, 5: 8 },
    accentColor: '#d97706',
  },
};

export const SYMBOL_ORDER: SymbolId[] = [
  'seven',
  'dog',
  'bell',
  'bar',
  'watermelon',
  'cherry',
  'voerbak',
];

// 18 classic paylines across the 5x3 grid (row 0 = top, 1 = middle, 2 = bottom)
export const PAYLINES: PaylineDefinition[] = [
  { id: 1, rows: [1, 1, 1, 1, 1], color: '#ff3b3b' },
  { id: 2, rows: [0, 0, 0, 0, 0], color: '#fbbf24' },
  { id: 3, rows: [2, 2, 2, 2, 2], color: '#38bdf8' },
  { id: 4, rows: [0, 1, 2, 1, 0], color: '#4ade80' },
  { id: 5, rows: [2, 1, 0, 1, 2], color: '#f472b6' },
  { id: 6, rows: [0, 0, 1, 2, 2], color: '#fb923c' },
  { id: 7, rows: [2, 2, 1, 0, 0], color: '#a78bfa' },
  { id: 8, rows: [1, 0, 0, 0, 1], color: '#2dd4bf' },
  { id: 9, rows: [1, 2, 2, 2, 1], color: '#facc15' },
  { id: 10, rows: [0, 1, 1, 1, 0], color: '#f87171' },
  { id: 11, rows: [2, 1, 1, 1, 2], color: '#60a5fa' },
  { id: 12, rows: [0, 1, 0, 1, 0], color: '#34d399' },
  { id: 13, rows: [2, 1, 2, 1, 2], color: '#e879f9' },
  { id: 14, rows: [1, 0, 1, 2, 1], color: '#fbbf24' },
  { id: 15, rows: [1, 2, 1, 0, 1], color: '#22d3ee' },
  { id: 16, rows: [0, 2, 0, 2, 0], color: '#fb7185' },
  { id: 17, rows: [2, 0, 2, 0, 2], color: '#a3e635' },
  { id: 18, rows: [1, 1, 0, 1, 1], color: '#c084fc' },
];

export const LEFT_INDICATORS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const RIGHT_INDICATORS = [10, 11, 12, 13, 14, 15, 16, 17, 18];

// Balanced initial grid mirroring the uploaded layout with the dog symbol
export const INITIAL_GRID: SymbolId[][] = [
  ['bell', 'dog', 'bar'],
  ['seven', 'watermelon', 'voerbak'],
  ['cherry', 'bell', 'dog'],
  ['voerbak', 'seven', 'cherry'],
  ['watermelon', 'dog', 'bar'],
];

export type SpinPhase = 'idle' | 'spinning' | 'celebrating';
