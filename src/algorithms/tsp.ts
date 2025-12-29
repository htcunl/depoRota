import { Point } from '../types';
import { AStar } from './astar';

/**
 * TSP (Travelling Salesman Problem) çözümü
 * Nearest Neighbor + 2-opt improvement kullanıyor
 */
export class TSP {
  private astar: AStar;
  private points: Point[];
  private distances: number[][];

  constructor(astar: AStar, points: Point[]) {
    this.astar = astar;
    this.points = points;
    this.distances = this.calculateDistanceMatrix();
  }

  /**
   * Tüm noktalar arasındaki mesafeleri hesapla
   */
  private calculateDistanceMatrix(): number[][] {
    const matrix: number[][] = [];
    for (let i = 0; i < this.points.length; i++) {
      matrix[i] = [];
      for (let j = 0; j < this.points.length; j++) {
        if (i === j) {
          matrix[i][j] = 0;
        } else {
          matrix[i][j] = this.astar.calculateDistance(
            this.points[i],
            this.points[j]
          );
        }
      }
    }
    return matrix;
  }

  /**
   * Nearest Neighbor algoritması ile başlangıç çözümü
   */
  private nearestNeighbor(startIndex: number): number[] {
    const visited = new Set<number>([startIndex]);
    const tour = [startIndex];
    let current = startIndex;

    while (visited.size < this.points.length) {
      let nearest = -1;
      let minDistance = Infinity;

      for (let i = 0; i < this.points.length; i++) {
        if (!visited.has(i)) {
          const dist = this.distances[current][i];
          if (dist < minDistance) {
            minDistance = dist;
            nearest = i;
          }
        }
      }

      if (nearest !== -1) {
        tour.push(nearest);
        visited.add(nearest);
        current = nearest;
      }
    }

    return tour;
  }

  /**
   * Turun toplam mesafesini hesapla
   */
  private tourDistance(tour: number[]): number {
    let total = 0;
    for (let i = 0; i < tour.length; i++) {
      const from = tour[i];
      const to = tour[(i + 1) % tour.length];
      total += this.distances[from][to];
    }
    return total;
  }

  /**
   * 2-opt improvement algoritması
   */
  private twoOpt(tour: number[]): number[] {
    let improved = true;
    let bestTour = [...tour];
    let bestDistance = this.tourDistance(tour);

    while (improved) {
      improved = false;
      for (let i = 0; i < bestTour.length - 1; i++) {
        for (let j = i + 2; j < bestTour.length; j++) {
          // 2-opt swap
          const newTour = [
            ...bestTour.slice(0, i + 1),
            ...bestTour.slice(i + 1, j + 1).reverse(),
            ...bestTour.slice(j + 1)
          ];

          const newDistance = this.tourDistance(newTour);
          if (newDistance < bestDistance) {
            bestTour = newTour;
            bestDistance = newDistance;
            improved = true;
          }
        }
      }
    }

    return bestTour;
  }

  /**
   * En iyi rotayı bul
   */
  solve(startIndex: number = 0): number[] {
    // Nearest Neighbor ile başlangıç çözümü
    let tour = this.nearestNeighbor(startIndex);

    // 2-opt ile iyileştir
    tour = this.twoOpt(tour);

    return tour;
  }

  /**
   * Tüm başlangıç noktalarını dene ve en iyisini döndür
   */
  solveOptimal(): number[] {
    let bestTour: number[] = [];
    let bestDistance = Infinity;

    for (let start = 0; start < this.points.length; start++) {
      const tour = this.solve(start);
      const distance = this.tourDistance(tour);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestTour = tour;
      }
    }

    return bestTour;
  }
}

