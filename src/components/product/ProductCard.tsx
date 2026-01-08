import { Link } from 'react-router-dom';
import { ProductListItem } from '../../types/product.types';
import { formatPrice } from '../../utils/helpers';
import './ProductCard.css';

interface ProductCardProps {
  product: ProductListItem;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-image-container">
        <img
          src={product.image_url || '/placeholder-image.jpg'}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
        {product.stock_count === 0 && (
          <div className="out-of-stock-badge">Out of Stock</div>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-title">{product.title}</h3>
        <p className="product-category">{product.category}</p>
        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.stock_count > 0 && (
            <span className="product-stock">
              {product.stock_count} in stock
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
