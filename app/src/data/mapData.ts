import type { TerritoryLocation, Supplier } from '@/types';

export const territoryLocations: TerritoryLocation[] = [
  {
    id: '1',
    name: 'Warehouse A',
    type: 'warehouse',
    coordinates: [-1.8904, 52.4862],
    influenceLevel: 'high',
    inventoryValue: 15800,
    description: 'Primary storage facility for premium stock'
  },
  {
    id: '2',
    name: 'The Garrison',
    type: 'pub',
    coordinates: [-1.8950, 52.4890],
    influenceLevel: 'high',
    inventoryValue: 4200,
    description: 'Main distribution hub and meeting place'
  },
  {
    id: '3',
    name: 'Small Heath Distillery',
    type: 'distillery',
    coordinates: [-1.8800, 52.4800],
    influenceLevel: 'high',
    inventoryValue: 25000,
    description: 'Our primary production facility'
  },
  {
    id: '4',
    name: 'Warehouse B',
    type: 'warehouse',
    coordinates: [-1.9000, 52.4780],
    influenceLevel: 'medium',
    inventoryValue: 8900,
    description: 'Secondary storage for aging stock'
  },
  {
    id: '5',
    name: 'Safe House',
    type: 'safehouse',
    coordinates: [-1.8850, 52.4920],
    influenceLevel: 'medium',
    inventoryValue: 3200,
    description: 'Secure location for high-value inventory'
  },
  {
    id: '6',
    name: 'Camden Spirits',
    type: 'distillery',
    coordinates: [-0.1400, 51.5400],
    influenceLevel: 'medium',
    inventoryValue: 12000,
    description: 'London partner distillery'
  },
  {
    id: '7',
    name: 'Solomon Imports',
    type: 'warehouse',
    coordinates: [-0.0800, 51.5100],
    influenceLevel: 'low',
    inventoryValue: 7800,
    description: 'Overseas import hub'
  }
];

export const suppliers: Supplier[] = [
  {
    id: '1',
    name: 'Camden Distillery',
    role: 'Primary Source',
    description: 'The source of the finest grain spirits in London. Our longest-standing partnership, dating back to 1915.',
    trustLevel: 95,
    image: '/supplier_distillery.jpg',
    location: 'London'
  },
  {
    id: '2',
    name: 'The Garrison Pub',
    role: 'Distribution Hub',
    description: 'Our primary distribution center for the south of Birmingham. The heart of our local operations.',
    trustLevel: 100,
    image: '/supplier_pub.jpg',
    location: 'Small Heath, Birmingham'
  },
  {
    id: '3',
    name: "Solomon's Imports",
    role: 'Overseas Partner',
    description: 'Overseas connections for rare and exotic spirits. Handles all international shipments.',
    trustLevel: 75,
    image: '/supplier_imports.jpg',
    location: 'London Docks'
  }
];

export const mapStyle = {
  version: 8,
  sources: {
    'simple-tiles': {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        'https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'
      ],
      tileSize: 256
    }
  },
  layers: [
    {
      id: 'simple-tiles',
      type: 'raster',
      source: 'simple-tiles',
      minzoom: 0,
      maxzoom: 22
    }
  ]
};
