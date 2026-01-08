import { ProductCard } from './ProductCard';
import { ProductListItem } from '../../types/product.types';
import './ProductList.css';

interface ProductListProps {
  products: ProductListItem[];
  loading?: boolean;
}

export const ProductList: React.FC<ProductListProps> = ({ products, loading }) => {
  if (loading) {
    return (
      <div className="product-list-loading">
        <p>Loading products...</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="product-list-empty">
        <p>No products found</p>
      </div>
    );
  }

  return (
    <div className="product-list">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
