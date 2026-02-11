// Inventory Types
export interface WhiskeyItem {
  id: string;
  name: string;
  origin: string;
  distillery: string;
  barrelNumber: string;
  age: number;
  quantity: number;
  location: string;
  status: 'in-stock' | 'low' | 'out';
  dateAdded: string;
  notes?: string;
}

export interface InventoryStats {
  totalValue: number;
  totalBottles: number;
  territories: number;
  activeShipments: number;
}

// Map Types
export interface TerritoryLocation {
  id: string;
  name: string;
  type: 'warehouse' | 'distillery' | 'safehouse' | 'pub';
  coordinates: [number, number];
  influenceLevel: 'high' | 'medium' | 'low';
  inventoryValue: number;
  description: string;
}

// Supplier Types
export interface Supplier {
  id: string;
  name: string;
  role: string;
  description: string;
  trustLevel: number;
  image: string;
  location: string;
}

// Report Types
export interface InventoryReport {
  date: string;
  totalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  territoryBreakdown: Record<string, number>;
}

// Navigation Types
export type NavSection = 'home' | 'ledger' | 'inventory' | 'map' | 'suppliers' | 'reports';

// Character Types
export type Character = 'thomas' | 'luca';

export interface CharacterTheme {
  name: string;
  fullName: string;
  title: string;
  accent: string;
  accentLight: string;
  accentRgb: string;
  bg: string;
  surface: string;
  splashQuote: string;
  splashAuthor: string;
  particleColor: string;
}

// App State Types
export interface AppState {
  introSeen: boolean;
  cinematicMode: boolean;
  currentSection: NavSection;
  character: Character;
}
