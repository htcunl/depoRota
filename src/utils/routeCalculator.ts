import { Point, Product, WarehouseMap, RouteResult, RouteStep, RouteStrategy } from '../types';
import { calculateOptimalRoute } from './routeStrategies';

/**
 * Rota hesaplama fonksiyonu (varsayılan: optimal)
 * Ağırlıklara göre süre hesaplar
 */
export function calculateRoute(
  warehouse: WarehouseMap,
  selectedProducts: Product[],
  strategy: RouteStrategy = 'optimal'
): RouteResult | null {
  return calculateOptimalRoute(warehouse, selectedProducts);
  if (selectedProducts.length === 0) {
    return null;
  }

  const astar = new AStar(
    warehouse.width, 
    warehouse.height, 
    warehouse.obstacles,
    warehouse.weights
  );

  // Hesaplama parametreleri
  const BASE_SPEED = 0.5; // birim/dakika (normal yol için)
  const PRODUCT_PICKUP_TIME = 0.5; // dakika (ürün toplama süresi)

  // Tek ürün durumu
  if (selectedProducts.length === 1) {
    const product = selectedProducts[0];
    const path = astar.findPath(warehouse.startPoint, product.position);
    
    if (path.length === 0) {
      return null;
    }

    const steps: RouteStep[] = [];
    let totalTime = 0;

    for (let i = 1; i < path.length; i++) {
      const from = path[i - 1];
      const to = path[i];
      const baseDistance = astar.calculateDistance(from, to);
      
      // Ağırlık hesapla (ortalama)
      const fromKey = `${Math.floor(from.x)},${Math.floor(from.y)}`;
      const toKey = `${Math.floor(to.x)},${Math.floor(to.y)}`;
      const fromWeight = warehouse.weights?.get(fromKey) || 1.0;
      const toWeight = warehouse.weights?.get(toKey) || 1.0;
      const avgWeight = (fromWeight + toWeight) / 2;

      // Süre hesapla: mesafe / hız * ağırlık
      const stepTime = (baseDistance / BASE_SPEED) * avgWeight;

      totalTime += stepTime;

      steps.push({
        from,
        to,
        distance: baseDistance,
        weight: avgWeight,
        time: stepTime
      });
    }

    // Ürün toplama süresi ekle
    totalTime += PRODUCT_PICKUP_TIME;

    const totalDistance = steps.reduce((sum, step) => sum + step.distance, 0);

    return {
      steps,
      totalDistance,
      estimatedTime: totalTime,
      productOrder: [product.id]
    };
  }

  // Birden fazla ürün durumu - TSP kullan
  const points: Point[] = [
    warehouse.startPoint,
    ...selectedProducts.map(p => p.position)
  ];

  const tsp = new TSP(astar, points);
  const tour = tsp.solveOptimal();

  // Turu RouteStep'lere dönüştür
  const steps: RouteStep[] = [];
  const productOrder: string[] = [];
  let totalTime = 0;

  for (let i = 0; i < tour.length; i++) {
    const fromIndex = tour[i];
    const toIndex = tour[(i + 1) % tour.length];
    
    const from = points[fromIndex];
    const to = points[toIndex];

    const path = astar.findPath(from, to);
    
    if (path.length === 0) {
      continue;
    }

    // Path'i adımlara böl
    for (let j = 1; j < path.length; j++) {
      const stepFrom = path[j - 1];
      const stepTo = path[j];
      const baseDistance = astar.calculateDistance(stepFrom, stepTo);
      
      // Ağırlık hesapla (ortalama)
      const fromKey = `${Math.floor(stepFrom.x)},${Math.floor(stepFrom.y)}`;
      const toKey = `${Math.floor(stepTo.x)},${Math.floor(stepTo.y)}`;
      const fromWeight = warehouse.weights?.get(fromKey) || 1.0;
      const toWeight = warehouse.weights?.get(toKey) || 1.0;
      const avgWeight = (fromWeight + toWeight) / 2;

      // Süre hesapla: mesafe / hız * ağırlık
      const stepTime = (baseDistance / BASE_SPEED) * avgWeight;

      totalTime += stepTime;

      steps.push({
        from: stepFrom,
        to: stepTo,
        distance: baseDistance,
        weight: avgWeight,
        time: stepTime
      });
    }

    // Ürün ID'sini ekle (başlangıç noktası değilse)
    if (toIndex > 0) {
      const product = selectedProducts[toIndex - 1];
      if (product && !productOrder.includes(product.id)) {
        productOrder.push(product.id);
        // Ürün toplama süresi ekle
        totalTime += PRODUCT_PICKUP_TIME;
      }
    }
  }

  const totalDistance = steps.reduce((sum, step) => sum + step.distance, 0);

  return {
    steps,
    totalDistance,
    estimatedTime: totalTime,
    productOrder
  };
}

