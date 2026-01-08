import { useState, useEffect } from 'react';
import { ProductListItem, ProductsResponse } from '../types/product.types';
import { productService } from '../services/productService';
import { SearchBar } from '../components/common/SearchBar';
import { ProductList } from '../components/product/ProductList';
import './Home.css';

const Home = () => {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [category, setCategory] = useState<string>('');
  const [categories, setCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadProducts();
  }, [page, category]);

  useEffect(() => {
    filterProducts();
  }, [searchQuery, products]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response: ProductsResponse = await productService.listProducts(
        page,
        12,
        category || undefined
      );
      setProducts(response.data);
      setFilteredProducts(response.data);
      setTotalPages(response.meta.total_pages);

      // Extract unique categories
      const uniqueCategories = Array.from(
        new Set(response.data.map((p) => p.category))
      );
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    if (!searchQuery.trim()) {
      setFilteredProducts(products);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = products.filter(
      (product) =>
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.tags.some((tag) => tag.toLowerCase().includes(query))
    );
    setFilteredProducts(filtered);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory === category ? '' : newCategory);
    setPage(1);
  };

  return (
    <div className="home">
      <div className="home-header">
        <h1>Our Products</h1>
        <SearchBar onSearch={handleSearch} />
      </div>

      {categories.length > 0 && (
        <div className="category-filters">
          <button
            className={`category-filter ${category === '' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-filter ${category === cat ? 'active' : ''}`}
              onClick={() => handleCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <ProductList products={filteredProducts} loading={loading} />

      {!loading && totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="pagination-button"
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="pagination-button"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
