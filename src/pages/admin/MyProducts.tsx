import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { productService } from '../../services/productService';
import { Product, ProductListItem, UpdateProductRequest } from '../../types/product.types';
import './MyProducts.css';

interface EditFormData {
  title: string;
  description: string;
  price: string;
  stock_count: string;
  category: string;
  image_url: string;
  tags: string;
  version: number;
}

const MyProducts = () => {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const ITEMS_PER_PAGE = 10;

  const fetchProducts = async (page: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await productService.listProducts(page, ITEMS_PER_PAGE);
      setProducts(response.data);
      setTotalPages(response.meta.total_pages);
      setCurrentPage(response.meta.current_page);
    } catch (err: any) {
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const handleEdit = async (id: number) => {
    try {
      const product = await productService.getProduct(id);
      setEditingProduct(product);
      setEditFormData({
        title: product.title,
        description: product.description,
        price: product.price.toString(),
        stock_count: product.stock_count.toString(),
        category: product.category,
        image_url: product.image_url,
        tags: product.tags.join(', '),
        version: product.version,
      });
    } catch (err: any) {
      setError('Failed to load product details');
      console.error(err);
    }
  };

  const handleEditInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setEditFormData((prev) => prev ? { ...prev, [name]: value } : null);
  };

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setError('Image size must be less than 3MB');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const response = await productService.uploadImage(file);
      setEditFormData((prev) => prev ? { ...prev, image_url: response.image_url } : null);
    } catch (err: any) {
      setError('Failed to upload image. Please try again.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editFormData) return;

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const tags = editFormData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      const parsedPrice = parseFloat(editFormData.price);
      const parsedStock = parseInt(editFormData.stock_count, 10);

      if (isNaN(parsedPrice) || parsedPrice <= 0) {
        setError('Please enter a valid price');
        setSubmitting(false);
        return;
      }

      if (isNaN(parsedStock) || parsedStock < 0) {
        setError('Please enter a valid stock count');
        setSubmitting(false);
        return;
      }

      const updateData: UpdateProductRequest = {
        title: editFormData.title,
        description: editFormData.description,
        price: parsedPrice,
        stock_count: parsedStock,
        category: editFormData.category,
        image_url: editFormData.image_url,
        tags,
        version: editFormData.version,
      };

      await productService.updateProduct(editingProduct.id, updateData);
      setSuccess('Product updated successfully!');
      setEditingProduct(null);
      setEditFormData(null);
      fetchProducts(currentPage);
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError('Product has been modified by another user. Please refresh and try again.');
      } else {
        setError(err.response?.data?.message || 'Failed to update product');
      }
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setEditFormData(null);
    setError('');
  };

  const handleDeleteClick = (id: number) => {
    setDeleteConfirmId(id);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmId) return;

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await productService.deleteProduct(deleteConfirmId);
      setSuccess('Product deleted successfully!');
      setDeleteConfirmId(null);
      fetchProducts(currentPage);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete product');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmId(null);
  };

  const handlePageChange = (page: number) => {
    fetchProducts(page);
  };

  if (loading && products.length === 0) {
    return (
      <div className="my-products">
        <h2>My Products</h2>
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="my-products">
      <h2>My Products</h2>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {/* Edit Modal */}
      {editingProduct && editFormData && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Edit Product</h3>
            <form onSubmit={handleEditSubmit} className="edit-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit-title">Title *</label>
                  <input
                    type="text"
                    id="edit-title"
                    name="title"
                    value={editFormData.title}
                    onChange={handleEditInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-category">Category *</label>
                  <input
                    type="text"
                    id="edit-category"
                    name="category"
                    value={editFormData.category}
                    onChange={handleEditInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="edit-description">Description</label>
                <textarea
                  id="edit-description"
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditInputChange}
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit-price">Price *</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    id="edit-price"
                    name="price"
                    value={editFormData.price}
                    onChange={handleEditInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-stock_count">Stock Count *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    id="edit-stock_count"
                    name="stock_count"
                    value={editFormData.stock_count}
                    onChange={handleEditInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="edit-tags">Tags (comma-separated)</label>
                <input
                  type="text"
                  id="edit-tags"
                  name="tags"
                  value={editFormData.tags}
                  onChange={handleEditInputChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-image">Product Image</label>
                <input
                  type="file"
                  id="edit-image"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={uploading}
                />
                {uploading && <p className="upload-status">Uploading image...</p>}
                {editFormData.image_url && (
                  <div className="image-preview">
                    <img src={editFormData.image_url} alt="Preview" />
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCancelEdit}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="save-button"
                  disabled={submitting || uploading}
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="modal-overlay">
          <div className="modal delete-modal">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={handleDeleteCancel}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-button"
                onClick={handleDeleteConfirm}
                disabled={submitting}
              >
                {submitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products Table */}
      {products.length === 0 ? (
        <div className="no-products">
          <p>No products found. Create your first product!</p>
        </div>
      ) : (
        <>
          <div className="products-table-container">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.title}
                          className="product-thumbnail"
                        />
                      ) : (
                        <div className="no-image">No Image</div>
                      )}
                    </td>
                    <td><span className="product-title">{product.title}</span></td>
                    <td>{product.category}</td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>
                      <span
                        className={`stock-badge ${
                          product.stock_count > 10
                            ? 'in-stock'
                            : product.stock_count > 0
                            ? 'low-stock'
                            : 'out-of-stock'
                        }`}
                      >
                        {product.stock_count}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(product.id)}
                        title="Edit product"
                      >
                        Edit
                      </button>
                      <button
                        className="delete-button"
                        onClick={() => handleDeleteClick(product.id)}
                        title="Delete product"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="pagination-button"
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="pagination-button"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyProducts;
