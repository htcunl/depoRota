import React from 'react';
import { WarehouseMapData } from '../data/warehouseMaps';

interface WarehouseSelectorProps {
  warehouses: WarehouseMapData[];
  selectedWarehouseId: string | null;
  onSelectWarehouse: (warehouseId: string) => void;
}

export const WarehouseSelector: React.FC<WarehouseSelectorProps> = ({
  warehouses,
  selectedWarehouseId,
  onSelectWarehouse
}) => {
  return (
    <div style={{ 
      padding: '18px', 
      backgroundColor: '#ffffff', 
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      border: '1px solid #e0e0e0'
    }}>
      <h3 style={{ 
        marginBottom: '14px', 
        color: '#1a237e',
        fontSize: '16px',
        fontWeight: '600',
        borderBottom: '2px solid #e3f2fd',
        paddingBottom: '8px'
      }}>Depo Haritası Seç</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {warehouses.map(warehouse => (
          <button
            key={warehouse.id}
            onClick={() => onSelectWarehouse(warehouse.id)}
            style={{
              padding: '12px',
              textAlign: 'left',
              border: selectedWarehouseId === warehouse.id 
                ? '2px solid #1a237e' 
                : '1px solid #e0e0e0',
              borderRadius: '10px',
              backgroundColor: selectedWarehouseId === warehouse.id 
                ? '#e8eaf6' 
                : '#ffffff',
              boxShadow: selectedWarehouseId === warehouse.id 
                ? '0 2px 8px rgba(26, 35, 126, 0.15)' 
                : '0 1px 3px rgba(0,0,0,0.05)',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
            onMouseEnter={(e) => {
              if (selectedWarehouseId !== warehouse.id) {
                e.currentTarget.style.backgroundColor = '#f5f5f5';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.1)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedWarehouseId !== warehouse.id) {
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                e.currentTarget.style.transform = 'translateY(0)';
              }
            }}
          >
            <div style={{ 
              fontWeight: 'bold', 
              color: '#333',
              fontSize: '14px'
            }}>
              {warehouse.name}
            </div>
            <div style={{ 
              fontSize: '12px', 
              color: '#666' 
            }}>
              {warehouse.description}
            </div>
            <div style={{ 
              fontSize: '11px', 
              color: '#999',
              marginTop: '4px'
            }}>
              {warehouse.products.length} ürün • {warehouse.warehouse.width}x{warehouse.warehouse.height} birim
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

