import { Point, Node } from '../types';

/**
 * A* algoritması ile iki nokta arasındaki en kısa yolu bulur
 * Yol ağırlıkları (weights) ile farklı zorluk seviyelerini destekler
 */
export class AStar {
  private grid: boolean[][];
  private weights: Map<string, number>;
  private width: number;
  private height: number;

  constructor(width: number, height: number, obstacles: Point[], weights?: Map<string, number>) {
    this.width = width;
    this.height = height;
    this.grid = this.createGrid(obstacles);
    this.weights = weights || new Map();
  }

  private createGrid(obstacles: Point[]): boolean[][] {
    const grid: boolean[][] = [];
    for (let y = 0; y < this.height; y++) {
      grid[y] = [];
      for (let x = 0; x < this.width; x++) {
        grid[y][x] = true; // true = geçilebilir
      }
    }

    // Engelleri işaretle
    obstacles.forEach(obs => {
      const x = Math.floor(obs.x);
      const y = Math.floor(obs.y);
      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        grid[y][x] = false; // false = engel
      }
    });

    return grid;
  }

  /**
   * Heuristic fonksiyonu (Manhattan distance)
   */
  private heuristic(a: Point, b: Point): number {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  /**
   * İki nokta arasındaki mesafeyi hesapla
   */
  private distance(a: Point, b: Point): number {
    return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
  }

  /**
   * Bir noktanın ağırlığını al (varsayılan: 1.0 = normal yol)
   */
  private getWeight(point: Point): number {
    const key = `${Math.floor(point.x)},${Math.floor(point.y)}`;
    return this.weights.get(key) || 1.0;
  }

  /**
   * İki nokta arasındaki ağırlıklı mesafeyi hesapla
   */
  private weightedDistance(from: Point, to: Point): number {
    const baseDistance = this.distance(from, to);
    const fromWeight = this.getWeight(from);
    const toWeight = this.getWeight(to);
    const avgWeight = (fromWeight + toWeight) / 2;
    return baseDistance * avgWeight;
  }

  /**
   * Komşu noktaları bul (8 yönlü hareket)
   * Çapraz hareketlerde engellerin yanından geçer (engel üzerinden geçmez)
   */
  private getNeighbors(node: Node): Point[] {
    const neighbors: Point[] = [];
    const directions = [
      { x: 0, y: -1, diagonal: false }, // yukarı
      { x: 1, y: -1, diagonal: true },  // sağ-yukarı
      { x: 1, y: 0, diagonal: false },  // sağ
      { x: 1, y: 1, diagonal: true },   // sağ-aşağı
      { x: 0, y: 1, diagonal: false },  // aşağı
      { x: -1, y: 1, diagonal: true },   // sol-aşağı
      { x: -1, y: 0, diagonal: false }, // sol
      { x: -1, y: -1, diagonal: true }   // sol-yukarı
    ];

    for (const dir of directions) {
      const x = node.x + dir.x;
      const y = node.y + dir.y;

      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        // Düz hareket: sadece hedef nokta geçilebilir olmalı
        if (!dir.diagonal) {
          if (this.grid[y][x]) {
            neighbors.push({ x, y });
          }
        } else {
          // Çapraz hareket: hem hedef nokta hem de iki yan komşu geçilebilir olmalı
          // (engelin köşesinden geçmemek için)
          const side1X = node.x + dir.x;
          const side1Y = node.y;
          const side2X = node.x;
          const side2Y = node.y + dir.y;
          
          if (this.grid[y][x] && 
              this.grid[side1Y][side1X] && 
              this.grid[side2Y][side2X]) {
            neighbors.push({ x, y });
          }
        }
      }
    }

    return neighbors;
  }

  /**
   * A* algoritması ile yol bulma
   */
  findPath(start: Point, end: Point): Point[] {
    const startNode: Node = {
      x: Math.floor(start.x),
      y: Math.floor(start.y),
      g: 0,
      h: this.heuristic(start, end),
      f: this.heuristic(start, end),
      parent: null
    };

    const endNode: Point = {
      x: Math.floor(end.x),
      y: Math.floor(end.y)
    };

    const openSet: Node[] = [startNode];
    const closedSet: Set<string> = new Set();

    while (openSet.length > 0) {
      // En düşük f değerine sahip node'u bul
      let currentIndex = 0;
      for (let i = 1; i < openSet.length; i++) {
        if (openSet[i].f < openSet[currentIndex].f) {
          currentIndex = i;
        }
      }

      const current = openSet.splice(currentIndex, 1)[0];
      const currentKey = `${current.x},${current.y}`;
      closedSet.add(currentKey);

      // Hedefe ulaşıldı mı?
      if (current.x === endNode.x && current.y === endNode.y) {
        // Yolu geriye doğru takip et
        const path: Point[] = [];
        let node: Node | null = current;
        while (node) {
          path.unshift({ x: node.x, y: node.y });
          node = node.parent;
        }
        return path;
      }

      // Komşuları kontrol et
      const neighbors = this.getNeighbors(current);
      for (const neighbor of neighbors) {
        const neighborKey = `${neighbor.x},${neighbor.y}`;
        if (closedSet.has(neighborKey)) {
          continue;
        }

        const g = current.g + this.weightedDistance(
          { x: current.x, y: current.y },
          neighbor
        );
        const h = this.heuristic(neighbor, endNode);
        const f = g + h;

        // Open set'te var mı kontrol et
        const existingNode = openSet.find(
          n => n.x === neighbor.x && n.y === neighbor.y
        );

        if (!existingNode) {
          openSet.push({
            x: neighbor.x,
            y: neighbor.y,
            g,
            h,
            f,
            parent: current
          });
        } else if (g < existingNode.g) {
          existingNode.g = g;
          existingNode.f = f;
          existingNode.parent = current;
        }
      }
    }

    // Yol bulunamadı
    return [];
  }

  /**
   * İki nokta arasındaki mesafeyi hesapla (yol varsa)
   */
  calculateDistance(start: Point, end: Point): number {
    const path = this.findPath(start, end);
    if (path.length === 0) {
      return Infinity;
    }

    let distance = 0;
    for (let i = 1; i < path.length; i++) {
      distance += this.distance(path[i - 1], path[i]);
    }
    return distance;
  }

  /**
   * İki nokta arasındaki ağırlıklı mesafeyi hesapla (yol varsa)
   */
  calculateWeightedDistance(start: Point, end: Point): number {
    const path = this.findPath(start, end);
    if (path.length === 0) {
      return Infinity;
    }

    let distance = 0;
    for (let i = 1; i < path.length; i++) {
      distance += this.weightedDistance(path[i - 1], path[i]);
    }
    return distance;
  }

  /**
   * Bir yolun ağırlıklarını hesapla
   */
  getPathWeights(path: Point[]): Map<number, number> {
    const weights = new Map<number, number>();
    for (let i = 0; i < path.length; i++) {
      weights.set(i, this.getWeight(path[i]));
    }
    return weights;
  }
}

