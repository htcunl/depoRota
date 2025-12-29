import React from 'react';
import { Product } from '../types';

interface ProductListProps {
  products: Product[];
  onToggleProduct: (productId: string) => void;
}

export const ProductList: React.FC<ProductListProps> = ({
  products,
  onToggleProduct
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
      }}>Ürünler</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {products.map(product => (
          <label
            key={product.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px',
              cursor: 'pointer',
              borderRadius: '4px',
              backgroundColor: product.selected ? '#e8eaf6' : 'transparent',
              transition: 'all 0.2s',
              border: product.selected ? '1px solid #1a237e' : '1px solid transparent',
              boxShadow: product.selected ? '0 1px 4px rgba(26, 35, 126, 0.1)' : 'none'
            }}
          >
            <input
              type="checkbox"
              checked={product.selected || false}
              onChange={() => onToggleProduct(product.id)}
              style={{ marginRight: '8px', cursor: 'pointer' }}
            />
            <span style={{ flex: 1 }}>
              {product.name} 
              <span style={{ color: '#666', fontSize: '12px', marginLeft: '8px' }}>
                ({Math.round(product.position.x)}, {Math.round(product.position.y)})
              </span>
            </span>
          </label>
        ))}
      </div>
      <div style={{ marginTop: '12px', padding: '8px', backgroundColor: '#F5F5F5', borderRadius: '4px' }}>
        <small style={{ color: '#666' }}>
          Seçili: {products.filter(p => p.selected).length} / {products.length}
        </small>
      </div>
    </div>
  );
};

