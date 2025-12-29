export interface Point {
  x: number;
  y: number;
}

export interface Product {
  id: string;
  name: string;
  position: Point;
  selected?: boolean;
}

export interface WarehouseMap {
  width: number;
  height: number;
  obstacles: Point[];
  startPoint: Point;
  weights?: Map<string, number>; // Yol ağırlıkları (key: "x,y", value: ağırlık)
}

export interface RouteStep {
  from: Point;
  to: Point;
  distance: number;
  weight?: number; // Yol ağırlığı (zorluk seviyesi: 1.0 = normal, >1.0 = zor)
  time?: number; // Bu adım için geçen süre (saniye)
}

export type RouteStrategy = 'random' | 'optimal';

export interface RouteResult {
  steps: RouteStep[];
  totalDistance: number;
  estimatedTime: number; // saniye
  productOrder: string[];
  strategy?: RouteStrategy;
}

export interface RouteComparison {
  random1: RouteResult | null;
  random2: RouteResult | null;
  random3: RouteResult | null;
  optimal: RouteResult | null;
}

export interface Node {
  x: number;
  y: number;
  g: number; // gerçek maliyet
  h: number; // tahmini maliyet (heuristic)
  f: number; // toplam maliyet (g + h)
  parent: Node | null;
}

