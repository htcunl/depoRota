import { Point, Product, WarehouseMap, RouteResult, RouteStep, RouteStrategy } from '../types';
import { AStar } from '../algorithms/astar';
import { TSP } from '../algorithms/tsp';

const BASE_SPEED = 20; // saniye/birim (1 birim = 20 saniye, √2 birim = 28.28 saniye)
const PRODUCT_PICKUP_TIME = 30; // saniye (ürün toplama süresi)

/**
 * Path'i RouteStep'lere dönüştür
 */
function pathToSteps(
  path: Point[],
  astar: AStar,
  warehouse: WarehouseMap
): RouteStep[] {
  const steps: RouteStep[] = [];
  
  for (let i = 1; i < path.length; i++) {
    const from = path[i - 1];
    const to = path[i];
    const baseDistance = astar.calculateDistance(from, to);
    
    // Ağırlık hesapla
    const fromKey = `${Math.floor(from.x)},${Math.floor(from.y)}`;
    const toKey = `${Math.floor(to.x)},${Math.floor(to.y)}`;
    const fromWeight = warehouse.weights?.get(fromKey) || 1.0;
    const toWeight = warehouse.weights?.get(toKey) || 1.0;
    const avgWeight = (fromWeight + toWeight) / 2;

    // Süre hesapla (saniye cinsinden)
    // 1 birim = 20 saniye, √2 birim = 20√2 ≈ 28.28 saniye
    const stepTime = (baseDistance * BASE_SPEED) * avgWeight;

    steps.push({
      from,
      to,
      distance: baseDistance,
      weight: avgWeight,
      time: stepTime
    });
  }
  
  return steps;
}

/**
 * Gelişigüzel (Random) Rota: Ürünleri rastgele sırayla toplar
 */
export function calculateRandomRoute(
  warehouse: WarehouseMap,
  selectedProducts: Product[],
  seed?: number // Senaryo farklılığı için seed
): RouteResult | null {
  if (selectedProducts.length === 0) return null;

  const astar = new AStar(
    warehouse.width,
    warehouse.height,
    warehouse.obstacles,
    warehouse.weights
  );

  // Farklı senaryolar için farklı sıralama yöntemleri
  let shuffled: Product[];
  if (seed === 1) {
    // Senaryo 1: Tamamen rastgele
    shuffled = [...selectedProducts].sort(() => Math.random() - 0.5);
  } else if (seed === 2) {
    // Senaryo 2: X koordinatına göre sırala (sonra karıştır)
    shuffled = [...selectedProducts].sort((a, b) => a.position.x - b.position.x);
    // Sonra her iki ürünü değiştir
    for (let i = 0; i < shuffled.length - 1; i += 2) {
      [shuffled[i], shuffled[i + 1]] = [shuffled[i + 1], shuffled[i]];
    }
  } else {
    // Senaryo 3: Y koordinatına göre sırala (sonra karıştır)
    shuffled = [...selectedProducts].sort((a, b) => a.position.y - b.position.y);
    // Sonra her iki ürünü değiştir
    for (let i = 0; i < shuffled.length - 1; i += 2) {
      [shuffled[i], shuffled[i + 1]] = [shuffled[i + 1], shuffled[i]];
    }
    // Ekstra karıştırma
    shuffled = shuffled.sort(() => Math.random() - 0.3);
  }
  const points: Point[] = [warehouse.startPoint, ...shuffled.map(p => p.position)];

  const steps: RouteStep[] = [];
  const productOrder: string[] = [];
  let totalTime = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i];
    const to = points[i + 1];
    const path = astar.findPath(from, to);
    
    if (path.length === 0) continue;

    const stepSteps = pathToSteps(path, astar, warehouse);
    steps.push(...stepSteps);
    totalTime += stepSteps.reduce((sum, s) => sum + (s.time || 0), 0);
    
    productOrder.push(shuffled[i].id);
    totalTime += PRODUCT_PICKUP_TIME;
  }

  // Başlangıca dön
  const returnPath = astar.findPath(
    points[points.length - 1],
    warehouse.startPoint
  );
  if (returnPath.length > 0) {
    const returnSteps = pathToSteps(returnPath, astar, warehouse);
    steps.push(...returnSteps);
    totalTime += returnSteps.reduce((sum, s) => sum + (s.time || 0), 0);
  }

  const totalDistance = steps.reduce((sum, step) => sum + step.distance, 0);

  return {
    steps,
    totalDistance,
    estimatedTime: totalTime,
    productOrder,
    strategy: 'random'
  };
}

/**
 * Optimal (En Kısa Yol) Rota: TSP algoritması ile
 */
export function calculateOptimalRoute(
  warehouse: WarehouseMap,
  selectedProducts: Product[]
): RouteResult | null {
  if (selectedProducts.length === 0) return null;

  const astar = new AStar(
    warehouse.width,
    warehouse.height,
    warehouse.obstacles,
    warehouse.weights
  );

  if (selectedProducts.length === 1) {
    const product = selectedProducts[0];
    const path = astar.findPath(warehouse.startPoint, product.position);
    
    if (path.length === 0) return null;

    const steps = pathToSteps(path, astar, warehouse);
    const totalTime = steps.reduce((sum, s) => sum + (s.time || 0), 0) + PRODUCT_PICKUP_TIME;
    const totalDistance = steps.reduce((sum, step) => sum + step.distance, 0);

    return {
      steps,
      totalDistance,
      estimatedTime: totalTime,
      productOrder: [product.id],
      strategy: 'optimal'
    };
  }

  const points: Point[] = [
    warehouse.startPoint,
    ...selectedProducts.map(p => p.position)
  ];

  const tsp = new TSP(astar, points);
  let tour = tsp.solveOptimal();

  // Turu başlangıç noktasından (index 0) başlayacak şekilde yeniden düzenle
  const startIndex = tour.indexOf(0);
  if (startIndex > 0) {
    tour = [...tour.slice(startIndex), ...tour.slice(0, startIndex), 0];
  } else if (tour[0] !== 0) {
    // Eğer tur başlangıç noktasıyla bitiyorsa, başa al
    tour = [0, ...tour.slice(0, -1)];
  }

  const steps: RouteStep[] = [];
  const productOrder: string[] = [];
  let totalTime = 0;

  // Başlangıç noktasından başla, tüm ürünleri topla, başlangıca geri dön
  for (let i = 0; i < tour.length; i++) {
    const fromIndex = tour[i];
    const toIndex = tour[(i + 1) % tour.length];
    
    const from = points[fromIndex];
    const to = points[toIndex];
    const path = astar.findPath(from, to);
    
    if (path.length === 0) continue;

    const stepSteps = pathToSteps(path, astar, warehouse);
    steps.push(...stepSteps);
    totalTime += stepSteps.reduce((sum, s) => sum + (s.time || 0), 0);

    // Ürün ID'sini ekle (başlangıç noktası değilse)
    if (toIndex > 0) {
      const product = selectedProducts[toIndex - 1];
      if (product && !productOrder.includes(product.id)) {
        productOrder.push(product.id);
        totalTime += PRODUCT_PICKUP_TIME;
      }
    }
  }

  const totalDistance = steps.reduce((sum, step) => sum + step.distance, 0);

  return {
    steps,
    totalDistance,
    estimatedTime: totalTime,
    productOrder,
    strategy: 'optimal'
  };
}

/**
 * Tüm rota stratejilerini hesapla ve karşılaştır
 */
export function calculateAllRoutes(
  warehouse: WarehouseMap,
  selectedProducts: Product[]
) {
  return {
    random1: calculateRandomRoute(warehouse, selectedProducts, 1),
    random2: calculateRandomRoute(warehouse, selectedProducts, 2),
    random3: calculateRandomRoute(warehouse, selectedProducts, 3),
    optimal: calculateOptimalRoute(warehouse, selectedProducts)
  };
}

