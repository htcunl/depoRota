import React from 'react';
import { RouteResult } from '../types';

interface RouteInfoProps {
  route: RouteResult | null;
}

export const RouteInfo: React.FC<RouteInfoProps> = ({ route }) => {
  if (!route) {
    return (
      <div style={{ 
        padding: '24px', 
        backgroundColor: '#ffffff', 
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        border: '1px solid #e0e0e0',
        textAlign: 'center',
        color: '#999',
        fontSize: '14px'
      }}>
        Rota hesaplanmadı. Ürün seçip "Rota Hesapla" butonuna tıklayın.
      </div>
    );
  }

  // Hesaplama detayları
  const totalSteps = route.steps.length;
  const avgWeight = route.steps.reduce((sum, step) => sum + (step.weight || 1.0), 0) / totalSteps;
  const weightedDistance = route.steps.reduce((sum, step) => {
    return sum + (step.distance * (step.weight || 1.0));
  }, 0);

  return (
    <div style={{ 
      padding: '18px', 
      backgroundColor: '#ffffff', 
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      border: '1px solid #e0e0e0'
    }}>
      <h3 style={{ 
        marginBottom: '16px', 
        color: '#1a237e',
        fontSize: '16px',
        fontWeight: '600',
        borderBottom: '2px solid #e3f2fd',
        paddingBottom: '8px'
      }}>Rota Bilgileri</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
        <div style={{ 
          padding: '14px', 
          backgroundColor: '#e3f2fd', 
          borderRadius: '8px',
          border: '1px solid #90caf9'
        }}>
          <div style={{ fontSize: '12px', color: '#1565c0', marginBottom: '6px', fontWeight: '500' }}>Toplam Mesafe</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#1a237e' }}>
            {route.totalDistance.toFixed(2)} birim
          </div>
          <div style={{ fontSize: '10px', color: '#1565c0', marginTop: '4px', opacity: 0.8 }}>
            Ağırlıklı: {weightedDistance.toFixed(2)} birim
          </div>
        </div>
        
        <div style={{ 
          padding: '14px', 
          backgroundColor: '#e8f5e9', 
          borderRadius: '8px',
          border: '1px solid #a5d6a7'
        }}>
          <div style={{ fontSize: '12px', color: '#2e7d32', marginBottom: '6px', fontWeight: '500' }}>Tahmini Süre</div>
          <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#1b5e20' }}>
            {Math.round(route.estimatedTime)} saniye
          </div>
          <div style={{ fontSize: '10px', color: '#2e7d32', marginTop: '4px', opacity: 0.8 }}>
            {route.estimatedTime >= 60 
              ? `${Math.floor(route.estimatedTime / 60)} dk ${Math.round(route.estimatedTime % 60)} sn`
              : `${route.estimatedTime.toFixed(1)} saniye`}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '16px' }}>
        <h4 style={{ marginBottom: '8px', fontSize: '14px', color: '#333' }}>Toplama Sırası:</h4>
        <ol style={{ paddingLeft: '20px', color: '#666' }}>
          {route.productOrder.map((productId, index) => (
            <li key={productId} style={{ marginBottom: '4px' }}>
              {index + 1}. Ürün {productId}
            </li>
          ))}
        </ol>
      </div>

      <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#E8F5E9', borderRadius: '8px', border: '1px solid #a5d6a7' }}>
        <h4 style={{ marginBottom: '8px', fontSize: '14px', color: '#2E7D32', fontWeight: '600' }}>Rota Detayları:</h4>
        <div style={{ fontSize: '11px', color: '#666', maxHeight: '200px', overflowY: 'auto' }}>
          {route.steps.map((step, index) => (
            <div key={index} style={{ 
              marginBottom: '6px', 
              padding: '8px', 
              backgroundColor: '#ffffff',
              borderRadius: '6px',
              border: '1px solid #c8e6c9'
            }}>
              <div style={{ fontWeight: '600', color: '#2e7d32', marginBottom: '4px' }}>
                Adım {index + 1}:
              </div>
              <div style={{ marginBottom: '2px' }}>
                ({Math.round(step.from.x)}, {Math.round(step.from.y)}) → 
                ({Math.round(step.to.x)}, {Math.round(step.to.y)})
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '4px', fontSize: '10px' }}>
                <span><strong>Mesafe:</strong> {step.distance.toFixed(2)} birim</span>
                {step.weight && <span><strong>Ağırlık:</strong> {step.weight.toFixed(2)}x</span>}
                {step.time && <span><strong>Süre:</strong> {Math.round(step.time)} sn</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

