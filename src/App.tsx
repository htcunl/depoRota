import { useState, useMemo, useEffect } from 'react';
import { Product, WarehouseMap, RouteResult, RouteComparison } from './types';
import { WarehouseMapComponent } from './components/WarehouseMap';
import { ProductList } from './components/ProductList';
import { RouteInfo } from './components/RouteInfo';
import { WarehouseSelector } from './components/WarehouseSelector';
import { calculateAllRoutes } from './utils/routeStrategies';
import { warehouseMaps } from './data/warehouseMaps';
import './App.css';

function App() {
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(
    warehouseMaps[1]?.id || null // Varsayılan olarak ikinci haritayı seç
  );
  const [warehouse, setWarehouse] = useState<WarehouseMap | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [routeComparison, setRouteComparison] = useState<RouteComparison | null>(null);
  const [selectedStrategy, setSelectedStrategy] = useState<string>('optimal');

  // Harita seçildiğinde yükle
  useEffect(() => {
    if (selectedWarehouseId) {
      const selectedWarehouse = warehouseMaps.find(w => w.id === selectedWarehouseId);
      if (selectedWarehouse) {
        setWarehouse(selectedWarehouse.warehouse);
        setProducts(selectedWarehouse.products.map(p => ({ ...p, selected: false })));
        setRoute(null); // Rota temizle
      }
    }
  }, [selectedWarehouseId]);

  // İlk yüklemede varsayılan haritayı yükle
  useEffect(() => {
    if (!warehouse && warehouseMaps.length > 0) {
      const defaultWarehouse = warehouseMaps[1] || warehouseMaps[0];
      setSelectedWarehouseId(defaultWarehouse.id);
    }
  }, [warehouse]);

  const selectedProducts = useMemo(() => {
    return products.filter(p => p.selected);
  }, [products]);

  const handleToggleProduct = (productId: string) => {
    setProducts(prev => 
      prev.map(p => 
        p.id === productId ? { ...p, selected: !p.selected } : p
      )
    );
    // Rota değiştiğinde temizle
    setRoute(null);
  };

  const handleCalculateRoute = () => {
    if (!warehouse) {
      alert('Lütfen bir depo haritası seçin!');
      return;
    }

    if (selectedProducts.length === 0) {
      alert('Lütfen en az bir ürün seçin!');
      return;
    }

    // Tüm rotaları hesapla
    const comparison = calculateAllRoutes(warehouse, selectedProducts);
    setRouteComparison(comparison);
    
    // Seçili stratejiye göre rotayı ayarla
    const calculatedRoute = comparison[selectedStrategy as keyof RouteComparison];
    if (calculatedRoute) {
      setRoute(calculatedRoute);
    } else {
      alert('Rota hesaplanamadı. Lütfen ürün konumlarını kontrol edin.');
    }
  };

  const handleSelectWarehouse = (warehouseId: string) => {
    setSelectedWarehouseId(warehouseId);
  };

  const handleProductClick = (productId: string) => {
    handleToggleProduct(productId);
  };

  // Rota adımlarını RouteStep formatına dönüştür
  const routeSteps = route ? route.steps : undefined;

  return (
    <div className="app">
      <header className="app-header">
        <h1>Depo Rota Optimizasyonu</h1>
        <p>A* ve TSP algoritmaları ile en kısa rota hesaplama</p>
      </header>

      <div className="app-container">
        <div className="app-sidebar">
          <WarehouseSelector
            warehouses={warehouseMaps}
            selectedWarehouseId={selectedWarehouseId}
            onSelectWarehouse={handleSelectWarehouse}
          />

          <ProductList
            products={products}
            onToggleProduct={handleToggleProduct}
          />

          <div style={{ marginTop: '16px' }}>
            <button
              onClick={handleCalculateRoute}
              disabled={selectedProducts.length === 0}
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '15px',
                fontWeight: '600',
                color: '#ffffff',
                background: selectedProducts.length === 0 
                  ? 'linear-gradient(135deg, #cccccc 0%, #999999 100%)'
                  : 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
                border: 'none',
                borderRadius: '10px',
                cursor: selectedProducts.length === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s',
                boxShadow: selectedProducts.length === 0 
                  ? '0 2px 4px rgba(0,0,0,0.1)'
                  : '0 4px 12px rgba(26, 35, 126, 0.3)',
                letterSpacing: '0.5px'
              }}
              onMouseEnter={(e) => {
                if (selectedProducts.length > 0) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(26, 35, 126, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedProducts.length > 0) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(26, 35, 126, 0.3)';
                }
              }}
            >
              Tüm Rotaları Hesapla ve Karşılaştır
            </button>
          </div>

          {/* Rota Stratejisi Seçimi */}
          {routeComparison && (
            <div style={{ marginTop: '16px', padding: '14px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e0e0e0' }}>
              <h4 style={{ marginBottom: '12px', fontSize: '14px', color: '#1a237e', fontWeight: '600' }}>Rota Stratejisi Seç:</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(['random1', 'random2', 'random3', 'optimal'] as (keyof typeof routeComparison)[]).map((strategy) => {
                  const routeData = routeComparison[strategy];
                  const isSelected = selectedStrategy === strategy;
                  const strategyNames = {
                    'random1': 'Random Senaryo 1',
                    'random2': 'Random Senaryo 2',
                    'random3': 'Random Senaryo 3',
                    'optimal': 'Optimal Rota'
                  };
                  
                  return (
                    <button
                      key={strategy}
                      onClick={() => {
                        setSelectedStrategy(strategy);
                        if (routeData) setRoute(routeData);
                      }}
                      disabled={!routeData}
                      style={{
                        padding: '10px 12px',
                        fontSize: '13px',
                        fontWeight: '500',
                        color: isSelected ? '#ffffff' : '#333',
                        background: isSelected
                          ? 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)'
                          : routeData ? '#f5f5f5' : '#e0e0e0',
                        border: isSelected ? '2px solid #2E7D32' : '1px solid #ddd',
                        borderRadius: '8px',
                        cursor: routeData ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s',
                        textAlign: 'left',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <span>{strategyNames[strategy]}</span>
                      {routeData && (
                        <span style={{ fontSize: '11px', opacity: 0.8 }}>
                          {routeData.totalDistance.toFixed(1)} birim
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Rota Karşılaştırması */}
          {routeComparison && (
            <div style={{ marginTop: '16px', padding: '14px', backgroundColor: '#e8f5e9', borderRadius: '12px', border: '1px solid #a5d6a7' }}>
              <h4 style={{ marginBottom: '12px', fontSize: '14px', color: '#2e7d32', fontWeight: '600' }}>Karşılaştırma:</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
                {(['random1', 'random2', 'random3', 'optimal'] as (keyof typeof routeComparison)[]).map((strategy) => {
                  const routeData = routeComparison[strategy];
                  if (!routeData) return null;
                  
                  const strategyNames = {
                    'random1': 'Gelişigüzel 1',
                    'random2': 'Gelişigüzel 2',
                    'random3': 'Gelişigüzel 3',
                    'optimal': 'Optimal'
                  };
                  
                  const optimal = routeComparison.optimal;
                  const improvement = optimal ? ((routeData.totalDistance - optimal.totalDistance) / optimal.totalDistance * 100) : 0;
                  const isBest = strategy === 'optimal' || (optimal && routeData.totalDistance === optimal.totalDistance);
                  
                  return (
                    <div
                      key={strategy}
                      style={{
                        padding: '10px',
                        backgroundColor: '#ffffff',
                        borderRadius: '6px',
                        border: isBest ? '2px solid #4CAF50' : '1px solid #c8e6c9'
                      }}
                    >
                      <div style={{ fontWeight: '600', color: '#2e7d32', marginBottom: '4px' }}>
                        {strategyNames[strategy]} {isBest && '(En İyi)'}
                      </div>
                      <div style={{ color: '#666', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                        <div>Mesafe: <strong>{routeData.totalDistance.toFixed(2)}</strong> birim</div>
                        <div>Süre: <strong>{Math.round(routeData.estimatedTime)}</strong> sn</div>
                      </div>
                      {!isBest && optimal && (
                        <div style={{ marginTop: '4px', fontSize: '11px', color: '#e65100' }}>
                          %{improvement.toFixed(1)} daha uzun
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ marginTop: '16px' }}>
            <RouteInfo route={route} />
          </div>
        </div>

        <div className="app-main">
          <div style={{ 
            padding: '20px', 
            backgroundColor: '#ffffff', 
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            border: '1px solid #e0e0e0',
            marginBottom: '20px'
          }}>
            <div style={{ marginBottom: '16px' }}>
              <h2 style={{ 
                margin: '0 0 12px 0', 
                color: '#1a237e',
                fontSize: '20px',
                fontWeight: '600',
                borderBottom: '2px solid #e3f2fd',
                paddingBottom: '10px'
              }}>Depo Haritası</h2>
              <div style={{ 
                display: 'flex', 
                gap: '12px', 
                fontSize: '11px',
                flexWrap: 'wrap',
                padding: '8px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: '1px solid #e0e0e0'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  padding: '4px 8px',
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    backgroundColor: '#1a237e',
                    boxShadow: '0 1px 3px rgba(26, 35, 126, 0.3)'
                  }}></div>
                  <span style={{ color: '#424242', fontWeight: '500' }}>Başlangıç</span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  padding: '4px 8px',
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    backgroundColor: '#FF9800',
                    boxShadow: '0 1px 3px rgba(255, 152, 0, 0.3)'
                  }}></div>
                  <span style={{ color: '#424242', fontWeight: '500' }}>Seçili Ürün</span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  padding: '4px 8px',
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ 
                    width: '10px', 
                    height: '10px', 
                    borderRadius: '50%', 
                    backgroundColor: '#9E9E9E'
                  }}></div>
                  <span style={{ color: '#424242', fontWeight: '500' }}>Ürün</span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  padding: '4px 8px',
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ 
                    width: '18px', 
                    height: '3px', 
                    backgroundColor: '#4CAF50',
                    borderRadius: '2px',
                    boxShadow: '0 1px 2px rgba(76, 175, 80, 0.3)'
                  }}></div>
                  <span style={{ color: '#424242', fontWeight: '500' }}>Rota</span>
                </div>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '6px',
                  padding: '4px 8px',
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ 
                    width: '10px', 
                    height: '10px', 
                    backgroundColor: '#6c757d',
                    boxShadow: '0 1px 2px rgba(108, 117, 125, 0.3)'
                  }}></div>
                  <span style={{ color: '#424242', fontWeight: '500' }}>Engel</span>
                </div>
              </div>
            </div>
            <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
              Haritaya tıklayarak ürünleri seçebilir veya seçimlerinizi kaldırabilirsiniz.
            </p>
            {warehouse ? (
              <WarehouseMapComponent
                warehouse={warehouse}
                products={products}
                route={routeSteps}
                routeStrategy={route?.strategy || selectedStrategy}
                onProductClick={handleProductClick}
              />
            ) : (
              <div style={{ 
                padding: '40px', 
                textAlign: 'center', 
                color: '#999',
                border: '2px dashed #ddd',
                borderRadius: '8px',
                backgroundColor: '#f8f9fa'
              }}>
                Lütfen bir depo haritası seçin
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

