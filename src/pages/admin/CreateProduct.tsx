import { useState, FormEvent, ChangeEvent } from 'react';
import { productService } from '../../services/productService';
import './CreateProduct.css';

const CreateProduct = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock_count: '',
    category: '',
    image_url: '',
    tags: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setError('Image size must be less than 3MB');
      return;
    }

    setImageFile(file);
    setUploading(true);
    setError('');

    try {
      const response = await productService.uploadImage(file);
      setFormData((prev) => ({ ...prev, image_url: response.image_url }));
    } catch (err: any) {
      setError('Failed to upload image. Please try again.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setSubmitting(true);

    try {
      const tags = formData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      const parsedPrice = parseFloat(formData.price);
      const parsedStock = parseInt(formData.stock_count, 10);
      
      // Validation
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

      await productService.createProduct({
        title: formData.title,
        description: formData.description,
        price: parsedPrice,
        stock_count: parsedStock,
        category: formData.category,
        image_url: formData.image_url,
        tags,
      });

      setSuccess(true);
      setFormData({
        title: '',
        description: '',
        price: '',
        stock_count: '',
        category: '',
        image_url: '',
        tags: '',
      });
      setImageFile(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create product');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-product">
      <h2>Create New Product</h2>
      {error && <div className="error-message">{error}</div>}
      {success && (
        <div className="success-message">Product created successfully!</div>
      )}
      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              placeholder="Product title"
            />
          </div>
          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <input
              type="text"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
              placeholder="Product category"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={4}
            placeholder="Product description"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Price *</label>
            <input
              type="text"
              inputMode="decimal"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              autoComplete="off"
              required
              placeholder="0.00"
            />
          </div>
          <div className="form-group">
            <label htmlFor="stock_count">Stock Count *</label>
            <input
              type="text"
              inputMode="numeric"
              id="stock_count"
              name="stock_count"
              value={formData.stock_count}
              onChange={handleInputChange}
              autoComplete="off"
              required
              placeholder="0"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="tags">Tags (comma-separated)</label>
          <input
            type="text"
            id="tags"
            name="tags"
            value={formData.tags}
            onChange={handleInputChange}
            placeholder="tag1, tag2, tag3"
          />
        </div>

        <div className="form-group">
          <label htmlFor="image">Product Image</label>
          <input
            type="file"
            id="image"
            accept="image/*"
            onChange={handleImageChange}
            disabled={uploading}
          />
          {uploading && <p className="upload-status">Uploading image...</p>}
          {formData.image_url && (
            <div className="image-preview">
              <img src={formData.image_url} alt="Preview" />
              <p className="image-url">Image URL: {formData.image_url}</p>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="submit-button"
          disabled={submitting || uploading}
        >
          {submitting ? 'Creating...' : 'Create Product'}
        </button>
      </form>
    </div>
  );
};

export default CreateProduct;
