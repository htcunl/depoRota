import React, { useRef, useEffect, useState } from 'react';
import { Point, Product, WarehouseMap, RouteStep, RouteStrategy } from '../types';

interface WarehouseMapProps {
  warehouse: WarehouseMap;
  products: Product[];
  route?: RouteStep[];
  routeStrategy?: RouteStrategy | string;
  onProductClick?: (productId: string) => void;
}

export const WarehouseMapComponent: React.FC<WarehouseMapProps> = ({
  warehouse,
  products,
  route,
  routeStrategy,
  onProductClick
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scale = 12; // Piksel başına birim (daha büyük görünüm için artırıldı)
  const fontFamily = '"Inter", "Segoe UI", "Roboto", Arial, sans-serif';
  const labelFont = `600 11px ${fontFamily}`;
  const smallFont = `500 10px ${fontFamily}`;
  const selectedProductCount = products.filter(p => p.selected).length;
  
  // Animasyon state
  const [animatedStepIndex, setAnimatedStepIndex] = useState<number>(-1);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [animationProgress, setAnimationProgress] = useState<number>(0); // 0-1 arası ilerleme
  const [robotPosition, setRobotPosition] = useState<Point | null>(null);
  const [accumulatedDistance, setAccumulatedDistance] = useState<number>(0);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas boyutunu ayarla
    const width = warehouse.width * scale;
    const height = warehouse.height * scale;
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    // Depo zemin rengi (beton/asfalt görünümü)
    const floorGradient = ctx.createLinearGradient(0, 0, width, height);
    floorGradient.addColorStop(0, '#e0e0e0');
    floorGradient.addColorStop(0.3, '#d5d5d5');
    floorGradient.addColorStop(0.7, '#cacaca');
    floorGradient.addColorStop(1, '#bfbfbf');
    ctx.fillStyle = floorGradient;
    ctx.fillRect(0, 0, width, height);

    // Zemin dokusu (beton görünümü için)
    ctx.save();
    ctx.globalAlpha = 0.15;
    for (let y = 0; y < height; y += 3) {
      for (let x = 0; x < width; x += 3) {
        if (Math.random() > 0.75) {
          ctx.fillStyle = '#999';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    ctx.restore();

    // Raf sistemleri çiz (depo görünümü için)
    ctx.save();
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#a1887f';
    
    // Dikey raflar (her 6 birimde bir - daha sık)
    for (let x = 6; x < warehouse.width; x += 6) {
      const pixelX = x * scale;
      // Raf gövdesi
      ctx.fillRect(pixelX - 2, 0, 4, height);
      // Raf rafları (her 3 birimde bir)
      for (let y = 3; y < warehouse.height; y += 3) {
        const pixelY = y * scale;
        ctx.fillRect(pixelX - 3, pixelY - 1, 6, 2);
      }
    }
    
    // Yatay raflar (her 6 birimde bir - daha sık)
    for (let y = 6; y < warehouse.height; y += 6) {
      const pixelY = y * scale;
      // Raf gövdesi
      ctx.fillRect(0, pixelY - 2, width, 4);
      // Raf rafları (her 3 birimde bir)
      for (let x = 3; x < warehouse.width; x += 3) {
        const pixelX = x * scale;
        ctx.fillRect(pixelX - 1, pixelY - 3, 2, 6);
      }
    }
    ctx.restore();

    // Koridor çizgileri (sarı çizgiler) - daha sık koridorlar
    ctx.save();
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.globalAlpha = 0.6;
    
    // Ana koridorlar (her 5 birimde bir - daha sık)
    for (let x = 5; x < warehouse.width; x += 5) {
      const pixelX = x * scale;
      ctx.beginPath();
      ctx.moveTo(pixelX, 0);
      ctx.lineTo(pixelX, height);
      ctx.stroke();
    }
    
    for (let y = 5; y < warehouse.height; y += 5) {
      const pixelY = y * scale;
      ctx.beginPath();
      ctx.moveTo(0, pixelY);
      ctx.lineTo(width, pixelY);
      ctx.stroke();
    }
    ctx.restore();

    // Radial parlama
    const glow = ctx.createRadialGradient(
      width * 0.25,
      height * 0.15,
      0,
      width * 0.35,
      height * 0.25,
      Math.max(width, height)
    );
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Zemin şeritleri
    ctx.save();
    ctx.globalAlpha = 0.08;
    for (let stripeX = 0; stripeX < width; stripeX += scale * 8) {
      ctx.fillStyle = '#90caf9';
      ctx.fillRect(stripeX, 0, scale * 3, height);
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.05;
    for (let stripeY = 0; stripeY < height; stripeY += scale * 8) {
      ctx.fillStyle = '#b3e5fc';
      ctx.fillRect(0, stripeY, width, scale * 3);
    }
    ctx.restore();

    // Grid çizgileri (her 5 birimde bir)
    ctx.strokeStyle = 'rgba(52, 71, 103, 0.12)';
    ctx.lineWidth = 0.5;
    ctx.setLineDash([]);
    for (let i = 0; i <= warehouse.width; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i * scale, 0);
      ctx.lineTo(i * scale, height);
      ctx.stroke();
    }
    for (let i = 0; i <= warehouse.height; i += 5) {
      ctx.beginPath();
      ctx.moveTo(0, i * scale);
      ctx.lineTo(width, i * scale);
      ctx.stroke();
    }

    // Ağırlıklı bölgeleri görselleştir
    if (warehouse.weights && warehouse.weights.size > 0) {
      warehouse.weights.forEach((weight, key) => {
        const [x, y] = key.split(',').map(Number);
        const pixelX = x * scale;
        const pixelY = y * scale;
        
        // Ağırlığa göre renk (1.0 = normal, >1.0 = daha kırmızı)
        const intensity = Math.min((weight - 1.0) * 0.5, 1.0);
        ctx.fillStyle = `rgba(255, ${Math.floor(152 * (1 - intensity))}, ${Math.floor(0 * (1 - intensity))}, ${0.15 + intensity * 0.25})`;
        ctx.fillRect(pixelX - scale/2, pixelY - scale/2, scale, scale);
        
        // Kenar çizgisi
        ctx.strokeStyle = `rgba(255, ${Math.floor(152 * (1 - intensity))}, 0, ${0.3 + intensity * 0.4})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(pixelX - scale/2, pixelY - scale/2, scale, scale);
      });
    }


    // Engelleri çiz (kutu/palet görünümü)
    warehouse.obstacles.forEach(obs => {
      const x = obs.x * scale;
      const y = obs.y * scale;
      const size = scale * 1.2;

      // Gölge
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(x - size/2 + 3, y - size/2 + 3, size, size);

      // Kutu gövdesi (kahverengi palet)
      const boxGradient = ctx.createLinearGradient(
        x - size/2, y - size/2,
        x + size/2, y + size/2
      );
      boxGradient.addColorStop(0, '#8d6e63');
      boxGradient.addColorStop(0.5, '#6d4c41');
      boxGradient.addColorStop(1, '#5d4037');
      ctx.fillStyle = boxGradient;
      ctx.fillRect(x - size/2, y - size/2, size, size);

      // Kutu kenarları (3D efekt)
      ctx.strokeStyle = '#3e2723';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - size/2, y - size/2, size, size);
      
      // Üst yüzey (daha açık)
      ctx.fillStyle = '#a1887f';
      ctx.fillRect(x - size/2, y - size/2, size, size * 0.3);
      
      // Bant çizgileri
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.strokeRect(x - size/2 + 2, y - size/2 + 2, size - 4, size - 4);
      ctx.setLineDash([]);
    });

    // Rota çizimi (animasyonlu)
    if (route && route.length > 0) {
      // Gri çizgi kaldırıldı - artık animasyon bittikten sonra renkli çizgi çiziliyor

      // Animasyonlu rota çizimi (sadece animasyon sırasında)
      if (robotPosition && isAnimating) {
        // Robotun geçtiği yolu çiz (parlak yeşil)
        const completedSteps = route.slice(0, animatedStepIndex + 1);
        if (completedSteps.length > 0) {
          ctx.save();
          const routeGradient = ctx.createLinearGradient(0, 0, width, height);
          routeGradient.addColorStop(0, '#4CAF50');
          routeGradient.addColorStop(1, '#66BB6A');
          ctx.strokeStyle = routeGradient;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = 'rgba(76, 175, 80, 0.5)';
          ctx.shadowBlur = 10;
          ctx.beginPath();

          completedSteps.forEach((step, index) => {
            const x1 = step.from.x * scale;
            const y1 = step.from.y * scale;
            const x2 = step.to.x * scale;
            const y2 = step.to.y * scale;

            if (index === 0) {
              ctx.moveTo(x1, y1);
            }
            ctx.lineTo(x2, y2);
          });

          // Robotun mevcut konumuna kadar çiz
          if (animatedStepIndex >= 0 && animatedStepIndex < route.length) {
            const x2 = robotPosition.x * scale;
            const y2 = robotPosition.y * scale;
            ctx.lineTo(x2, y2);
          }

          ctx.stroke();
          ctx.restore();
        }
      }
      
      // Rota için animasyon bittikten sonra şekli çiz ve kenar uzunluklarını göster (optimal ve random)
      if ((routeStrategy === 'optimal' || routeStrategy?.startsWith('random')) && !isAnimating && route.length > 0) {
        // Tüm rotayı çiz (animasyon bittikten sonra)
        ctx.save();
        // Optimal için yeşil, random için turuncu
        const isOptimal = routeStrategy === 'optimal';
        const routeGradient = ctx.createLinearGradient(0, 0, width, height);
        if (isOptimal) {
          routeGradient.addColorStop(0, '#4CAF50');
          routeGradient.addColorStop(1, '#66BB6A');
        } else {
          routeGradient.addColorStop(0, '#FF9800');
          routeGradient.addColorStop(1, '#F57C00');
        }
        ctx.strokeStyle = routeGradient;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = isOptimal ? 'rgba(76, 175, 80, 0.5)' : 'rgba(255, 152, 0, 0.5)';
        ctx.shadowBlur = 10;
        ctx.beginPath();

        route.forEach((step, index) => {
          const x1 = step.from.x * scale;
          const y1 = step.from.y * scale;
          const x2 = step.to.x * scale;
          const y2 = step.to.y * scale;

          if (index === 0) {
            ctx.moveTo(x1, y1);
          }
          ctx.lineTo(x2, y2);
        });

        ctx.stroke();
        ctx.restore();

        // Segmentleri bul (ürün konumlarına göre) - daha toleranslı eşleştirme
        const productPositions = new Map<string, Point>();
        products.forEach(p => {
          const key = `${Math.round(p.position.x)},${Math.round(p.position.y)}`;
          productPositions.set(key, p.position);
        });
        const startPoint = warehouse.startPoint;

        // Segmentleri hesapla (her ürün/başlangıç noktası arası)
        const segments: { from: Point; to: Point; distance: number }[] = [];
        let currentSegmentStart = route[0].from;
        let currentSegmentDistance = 0;
        const tolerance = 0.5; // Tolerans (0.5 birim)

        for (let i = 0; i < route.length; i++) {
          const step = route[i];
          currentSegmentDistance += step.distance;

          // Bu adımın hedefi bir ürün veya başlangıç noktası mı?
          const to = step.to;
          
          // Başlangıç noktasına yakın mı?
          const isStart = Math.abs(to.x - startPoint.x) < tolerance && 
                         Math.abs(to.y - startPoint.y) < tolerance;
          
          // Bir ürün konumuna yakın mı?
          let isProduct = false;
          for (const productPos of productPositions.values()) {
            if (Math.abs(to.x - productPos.x) < tolerance && 
                Math.abs(to.y - productPos.y) < tolerance) {
              isProduct = true;
              break;
            }
          }

          if (isStart || isProduct || i === route.length - 1) {
            // Segment tamamlandı
            segments.push({
              from: currentSegmentStart,
              to: step.to,
              distance: currentSegmentDistance
            });

            // Yeni segment başlat
            currentSegmentStart = step.to;
            currentSegmentDistance = 0;
          }
        }

        // Her segmentin uzunluğunu köşelerde (kırılış noktalarında) göster
        ctx.font = `600 11px ${fontFamily}`;
        segments.forEach((segment) => {
          const x1 = segment.from.x * scale;
          const y1 = segment.from.y * scale;
          const x2 = segment.to.x * scale;
          const y2 = segment.to.y * scale;

          // Segmentin bitiş noktası (köşe/kırılış noktası)
          const cornerX = x2;
          const cornerY = y2;

          // Çizgiye dik açı hesapla (segmentin açısı) - sağa kaydır
          const angle = Math.atan2(y2 - y1, x2 - x1);
          const perpAngle = angle + Math.PI / 2;
          const offset = 45; // Çizgiden uzaklık (daha sağa)
          // Sağa doğru ekstra kaydırma (segment yönüne göre)
          const rightOffset = Math.cos(angle) * 25; // Daha fazla sağa
          let textX = cornerX + Math.cos(perpAngle) * offset + rightOffset;
          const textY = cornerY + Math.sin(perpAngle) * offset;
          
          // Canvas'ın sol tarafına çok yakınsa daha sağa kaydır
          if (textX < width * 0.3) {
            textX += 40;
          }

          // Mesafe metni
          const text = `${segment.distance.toFixed(1)} birim`;

          // Arka plan
          ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
          const textWidth = ctx.measureText(text).width + 12;
          ctx.fillRect(textX - textWidth/2, textY - 9, textWidth, 18);
          ctx.strokeStyle = isOptimal ? '#4CAF50' : '#FF9800';
          ctx.lineWidth = 2;
          ctx.strokeRect(textX - textWidth/2, textY - 9, textWidth, 18);

          // Mesafe yazısı
          ctx.fillStyle = isOptimal ? '#2E7D32' : '#E65100';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, textX, textY);
        });
      }
      }

      // Robot çiz (hareket eden - sadece animasyon sırasında)
      if (robotPosition && isAnimating) {
        const robotX = robotPosition.x * scale;
        const robotY = robotPosition.y * scale;
        const robotSize = 10;

        // Robot gölgesi
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(robotX + 2, robotY + 2, robotSize * 0.8, robotSize * 0.4, 0, 0, 2 * Math.PI);
        ctx.fill();

        // Robot gövdesi (mavi)
        const robotGradient = ctx.createRadialGradient(
          robotX - 3, robotY - 3, 0,
          robotX, robotY, robotSize
        );
        robotGradient.addColorStop(0, '#64B5F6');
        robotGradient.addColorStop(1, '#1976D2');
        ctx.fillStyle = robotGradient;
        ctx.beginPath();
        ctx.arc(robotX, robotY, robotSize, 0, 2 * Math.PI);
        ctx.fill();

        // Robot kenarı
        ctx.strokeStyle = '#0d47a1';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Robot gözleri
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(robotX - 3, robotY - 2, 2, 0, 2 * Math.PI);
        ctx.arc(robotX + 3, robotY - 2, 2, 0, 2 * Math.PI);
        ctx.fill();

        // Robot göz bebekleri
        ctx.fillStyle = '#1976D2';
        ctx.beginPath();
        ctx.arc(robotX - 3, robotY - 2, 1, 0, 2 * Math.PI);
        ctx.arc(robotX + 3, robotY - 2, 1, 0, 2 * Math.PI);
        ctx.fill();

        // Parçacık efektleri (robotun arkasında)
        for (let i = 0; i < 5; i++) {
          const angle = Math.random() * Math.PI * 2;
          const distance = Math.random() * 8;
          const particleX = robotX + Math.cos(angle) * distance;
          const particleY = robotY + Math.sin(angle) * distance;
          const alpha = 0.5 - (distance / 16);
          
          ctx.fillStyle = `rgba(76, 175, 80, ${alpha})`;
          ctx.beginPath();
          ctx.arc(particleX, particleY, 2, 0, 2 * Math.PI);
          ctx.fill();
        }
      }

    // Başlangıç noktasını çiz (gölge ve gradyan ile)
    const startX = warehouse.startPoint.x * scale;
    const startY = warehouse.startPoint.y * scale;
    const startRadius = 8;

    // Gölge
    ctx.fillStyle = 'rgba(33, 150, 243, 0.3)';
    ctx.beginPath();
    ctx.arc(startX + 2, startY + 2, startRadius, 0, 2 * Math.PI);
    ctx.fill();

    // Dış halka
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(startX, startY, startRadius, 0, 2 * Math.PI);
    ctx.fill();

    // Gradyan dairesi
    const startGradient = ctx.createRadialGradient(
      startX - 3, startY - 3, 0,
      startX, startY, startRadius
    );
    startGradient.addColorStop(0, '#64B5F6');
    startGradient.addColorStop(1, '#1976D2');
    ctx.fillStyle = startGradient;
    ctx.beginPath();
    ctx.arc(startX, startY, startRadius - 2, 0, 2 * Math.PI);
    ctx.fill();

    // Etiket arka planı
    ctx.fillStyle = 'rgba(33, 150, 243, 0.92)';
    ctx.fillRect(startX - 27, startY - 26, 54, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = labelFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BAŞLA', startX, startY - 17);

    // Ürünleri çiz (kutu görünümü - depo stili)
    products.forEach(product => {
      const x = product.position.x * scale;
      const y = product.position.y * scale;
      const boxSize = product.selected ? scale * 1.2 : scale * 1.0;

      if (product.selected) {
        // Seçili ürün - gölge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(x - boxSize/2 + 3, y - boxSize/2 + 3, boxSize, boxSize);

        // Kutu gövdesi (turuncu - seçili)
        const boxGradient = ctx.createLinearGradient(
          x - boxSize/2, y - boxSize/2,
          x + boxSize/2, y + boxSize/2
        );
        boxGradient.addColorStop(0, '#FFB74D');
        boxGradient.addColorStop(0.5, '#FF9800');
        boxGradient.addColorStop(1, '#F57C00');
        ctx.fillStyle = boxGradient;
        ctx.fillRect(x - boxSize/2, y - boxSize/2, boxSize, boxSize);

        // Üst yüzey (daha açık)
        ctx.fillStyle = '#FFCC80';
        ctx.fillRect(x - boxSize/2, y - boxSize/2, boxSize, boxSize * 0.3);

        // Kenar çizgisi
        ctx.strokeStyle = '#E65100';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - boxSize/2, y - boxSize/2, boxSize, boxSize);

        // Bant çizgisi (sarı)
        ctx.strokeStyle = '#FFD54F';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 2]);
        ctx.strokeRect(x - boxSize/2 + 2, y - boxSize/2 + 2, boxSize - 4, boxSize - 4);
        ctx.setLineDash([]);

        // Etiket arka planı
        ctx.fillStyle = 'rgba(255, 152, 0, 0.95)';
        ctx.font = labelFont;
        const textWidth = ctx.measureText(product.name).width;
        ctx.fillRect(x - textWidth/2 - 6, y - boxSize/2 - 20, textWidth + 12, 16);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - textWidth/2 - 6, y - boxSize/2 - 20, textWidth + 12, 16);
        
        // Ürün adı
        ctx.fillStyle = '#ffffff';
        ctx.font = labelFont;
        ctx.textAlign = 'center';
        ctx.fillText(product.name, x, y - boxSize/2 - 12);
      } else {
        // Seçilmemiş ürün (gri kutu)
        // Gölge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(x - boxSize/2 + 2, y - boxSize/2 + 2, boxSize, boxSize);

        // Kutu gövdesi (gri)
        const boxGradient = ctx.createLinearGradient(
          x - boxSize/2, y - boxSize/2,
          x + boxSize/2, y + boxSize/2
        );
        boxGradient.addColorStop(0, '#bdbdbd');
        boxGradient.addColorStop(0.5, '#9e9e9e');
        boxGradient.addColorStop(1, '#757575');
        ctx.fillStyle = boxGradient;
        ctx.fillRect(x - boxSize/2, y - boxSize/2, boxSize, boxSize);

        // Üst yüzey
        ctx.fillStyle = '#cfcfcf';
        ctx.fillRect(x - boxSize/2, y - boxSize/2, boxSize, boxSize * 0.3);

        // Kenar çizgisi
        ctx.strokeStyle = '#616161';
        ctx.lineWidth = 1;
        ctx.strokeRect(x - boxSize/2, y - boxSize/2, boxSize, boxSize);

        // Ürün adı (daha soluk)
        ctx.fillStyle = '#757575';
        ctx.font = smallFont;
        ctx.textAlign = 'center';
        ctx.fillText(product.name, x, y - boxSize/2 - 8);
      }
    });

    // Canvas'a tıklama olayı
    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / scale;
      const y = (e.clientY - rect.top) / scale;

      // Tıklanan ürünü bul (scale'e göre daha geniş algılama alanı)
      const clickThreshold = scale * 0.15; // Ürün boyutuna göre ayarlanmış
      const clickedProduct = products.find(p => {
        const dx = p.position.x - x;
        const dy = p.position.y - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < clickThreshold;
      });

      if (clickedProduct && onProductClick) {
        onProductClick(clickedProduct.id);
      }
    };

    canvas.addEventListener('click', handleClick);
    return () => canvas.removeEventListener('click', handleClick);
  }, [warehouse, products, route, routeStrategy, onProductClick, scale, animatedStepIndex, robotPosition, isAnimating, animationProgress, accumulatedDistance, fontFamily]);

  // Animasyon efekti - rota değiştiğinde başlat (robot hareketi)
  useEffect(() => {
    if (!route || route.length === 0) {
      setAnimatedStepIndex(-1);
      setIsAnimating(false);
      setRobotPosition(null);
      setAnimationProgress(0);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    // Animasyonu başlat
    setIsAnimating(true);
    setAnimatedStepIndex(0);
    setRobotPosition(route[0].from);
    setAnimationProgress(0);
    setAccumulatedDistance(0);

    // Toplam süreyi hesapla (saniye cinsinden)
    const totalTime = route.reduce((sum, step) => sum + (step.time || 0), 0);
    
    // Animasyon süresini hesapla (hızlı animasyon: max 5 saniye, min 1 saniye)
    const animationDuration = Math.min(Math.max(totalTime * 100, 1000), 5000);
    
    let currentStep = 0;
    let stepProgress = 0; // 0-1 arası, adım içindeki ilerleme
    const startTime = Date.now();
    const stepDurations: number[] = [];
    
    // Her adımın süresini hesapla
    route.forEach(step => {
      const stepTime = step.time || 0;
      stepDurations.push((stepTime / totalTime) * animationDuration);
    });

    const animate = () => {
      const elapsed = Date.now() - startTime;
      let totalElapsed = 0;
      
      // Hangi adımda olduğumuzu bul
      for (let i = 0; i < stepDurations.length; i++) {
        if (elapsed < totalElapsed + stepDurations[i]) {
          currentStep = i;
          stepProgress = (elapsed - totalElapsed) / stepDurations[i];
          break;
        }
        totalElapsed += stepDurations[i];
      }

      // Robot pozisyonunu hesapla
      if (currentStep < route.length) {
        const step = route[currentStep];
        const fromX = step.from.x;
        const fromY = step.from.y;
        const toX = step.to.x;
        const toY = step.to.y;
        
        const currentX = fromX + (toX - fromX) * stepProgress;
        const currentY = fromY + (toY - fromY) * stepProgress;
        
        // Mesafe hesapla (çapraz hareket dahil)
        let totalDist = 0;
        for (let i = 0; i < currentStep; i++) {
          totalDist += route[i].distance;
        }
        // Mevcut adımın kısmi mesafesi
        const currentStepDist = Math.sqrt(
          Math.pow(toX - fromX, 2) + Math.pow(toY - fromY, 2)
        ) * stepProgress;
        totalDist += currentStepDist;
        
        setRobotPosition({ x: currentX, y: currentY });
        setAnimatedStepIndex(currentStep);
        setAnimationProgress(elapsed / animationDuration);
        setAccumulatedDistance(totalDist);
      }

      if (elapsed < animationDuration) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Animasyon tamamlandı
        setRobotPosition(route[route.length - 1].to);
        setAnimatedStepIndex(route.length - 1);
        setAnimationProgress(1);
        const totalDist = route.reduce((sum, step) => sum + step.distance, 0);
        setAccumulatedDistance(totalDist);
        setIsAnimating(false);
        animationRef.current = null;
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [route]);

  return (
    <div style={{ 
      borderRadius: '16px', 
      overflow: 'hidden',
      border: '1px solid rgba(26, 35, 126, 0.08)',
      background: 'linear-gradient(135deg, rgba(255,255,255,0.85) 0%, rgba(225,234,247,0.9) 100%)',
      boxShadow: '0 20px 45px rgba(15, 23, 42, 0.15)',
      padding: '18px'
    }}>
      <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', backgroundColor: '#f5f7fb' }}>
        {route && route.length > 0 && (
          <div style={{
            position: 'absolute',
            top: 16,
            left: 16,
            padding: '12px 16px',
            borderRadius: '14px',
            background: 'rgba(26, 35, 126, 0.85)',
            color: '#ffffff',
            fontFamily: fontFamily,
            boxShadow: '0 10px 25px rgba(26, 35, 126, 0.35)',
            pointerEvents: 'none'
          }}>
            <div style={{ fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.7 }}>
              Rota Özeti
            </div>
            <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>
              {route.length} adım
            </div>
            <div style={{ fontSize: '12px', opacity: 0.85 }}>
              {selectedProductCount} seçili ürün
            </div>
          </div>
        )}

        <div style={{
          position: 'absolute',
          right: 16,
          bottom: 16,
          padding: '10px 14px',
          borderRadius: '12px',
          background: 'rgba(255, 255, 255, 0.85)',
          color: '#1a237e',
          fontFamily: fontFamily,
          fontSize: '11px',
          letterSpacing: '0.03em',
          fontWeight: 600,
          boxShadow: '0 6px 16px rgba(15, 23, 42, 0.18)',
          pointerEvents: 'none'
        }}>
          {warehouse.width} x {warehouse.height} birim
        </div>

        <canvas
          ref={canvasRef}
          style={{ 
            display: 'block', 
            maxWidth: '100%',
            cursor: 'pointer',
            transition: 'transform 0.25s ease',
            filter: 'drop-shadow(0 12px 30px rgba(15, 23, 42, 0.2))'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.01)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        />
      </div>
    </div>
  );
};


