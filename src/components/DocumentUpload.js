import React, { useState, useEffect } from 'react';
import './DocumentUpload.css';
import { createTemplate, createCategory, getCategories } from '../services/api';

const DocumentUpload = ({ categories: initialCategories, onUploaded }) => {
  const [categories, setCategories] = useState(initialCategories || []);

  useEffect(() => {
    if (initialCategories) {
      setCategories(initialCategories);
    }
  }, [initialCategories]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content: '',
    file: null,
    category: '',
    tags: '',
  });
  const [categoryInput, setCategoryInput] = useState('');
  const [showAddButton, setShowAddButton] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      file: e.target.files[0],
    }));
  };

  const handleCategoryInputChange = (e) => {
    const value = e.target.value;
    setCategoryInput(value);
    
    // Clear dropdown selection when user starts typing
    if (value.trim()) {
      setFormData((prev) => ({
        ...prev,
        category: '',
      }));
    }
    
    // Check if the input matches any existing category
    const matchingCategory = categories.find(
      (cat) => cat.name.toLowerCase() === value.toLowerCase()
    );
    
    if (matchingCategory) {
      setFormData((prev) => ({
        ...prev,
        category: matchingCategory.id.toString(),
      }));
      setShowAddButton(false);
    } else if (value.trim()) {
      // Show add button if there's a value and it doesn't match
      setShowAddButton(true);
    } else {
      setShowAddButton(false);
    }
  };

  const handleCategorySelect = (e) => {
    const selectedId = e.target.value;
    if (selectedId) {
      const selectedCategory = categories.find((cat) => cat.id.toString() === selectedId);
      if (selectedCategory) {
        // Clear the input field when selecting from dropdown
        setCategoryInput('');
        setFormData((prev) => ({
          ...prev,
          category: selectedId,
        }));
        setShowAddButton(false);
      }
    } else {
      setCategoryInput('');
      setFormData((prev) => ({
        ...prev,
        category: '',
      }));
      setShowAddButton(false);
    }
  };

  const handleAddNewCategory = async () => {
    if (!categoryInput.trim()) return;

    const categoryName = categoryInput.trim();
    
    try {
      const response = await createCategory({ name: categoryName });
      
      // Reload categories to get the updated list
      const updatedCategories = await getCategories();
      const allCategories = updatedCategories.results || updatedCategories;
      setCategories(allCategories);
      
      // Find the newly created category (by name match)
      const createdCategory = allCategories.find(
        (cat) => cat.name.toLowerCase() === categoryName.toLowerCase()
      );
      
      if (createdCategory) {
        // Select the newly created category in the dropdown
        setFormData((prev) => ({
          ...prev,
          category: createdCategory.id.toString(),
        }));
        // Clear the input field since category is now selected in dropdown
        setCategoryInput('');
        setShowAddButton(false);
      } else if (response && response.id) {
        // Fallback: use response if available
        setFormData((prev) => ({
          ...prev,
          category: response.id.toString(),
        }));
        // Clear the input field since category is now selected in dropdown
        setCategoryInput('');
        setShowAddButton(false);
      }
    } catch (error) {
      setError('Failed to create category');
      console.error('Error creating category:', error);
    }
  };

  const handleCategoryInputBlur = () => {
    // When input loses focus, check if the value matches an existing category
    if (categoryInput.trim()) {
      const matchingCategory = categories.find(
        (cat) => cat.name.toLowerCase() === categoryInput.trim().toLowerCase()
      );
      if (matchingCategory) {
        setFormData((prev) => ({
          ...prev,
          category: matchingCategory.id.toString(),
        }));
        setShowAddButton(false);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.file && !formData.content) {
      setError('Please select a file or enter content');
      return;
    }

    if (!formData.title.trim()) {
      setError('Please enter a title');
      return;
    }

    setUploading(true);

    try {
      const uploadData = new FormData();
      uploadData.append('title', formData.title);
      uploadData.append('description', formData.description);
      if (formData.content) {
        uploadData.append('content', formData.content);
      }
      if (formData.file) {
        uploadData.append('file', formData.file);
      }
      if (formData.category) {
        uploadData.append('category', formData.category);
      }
      if (formData.tags) {
        uploadData.append('tags', formData.tags);
      }

      await createTemplate(uploadData);
      setSuccess(true);
      setFormData({
        title: '',
        description: '',
        content: '',
        file: null,
        category: '',
        tags: '',
      });
      setCategoryInput('');
      setShowAddButton(false);
      // Reset file input
      const fileInput = document.getElementById('file-input');
      if (fileInput) fileInput.value = '';

      setTimeout(() => {
        setSuccess(false);
        onUploaded();
      }, 2000);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          error.response?.data?.message ||
          'Failed to upload document'
      );
      console.error('Error uploading document:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="document-upload">
      <div className="upload-form-container">
        <h2>Upload Document</h2>

        {error && <div className="error-message">{error}</div>}
        {success && (
          <div className="success-message">Document uploaded successfully!</div>
        )}

        <form onSubmit={handleSubmit} className="upload-form">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              placeholder="Enter document title"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="4"
              placeholder="Enter document description (optional)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              rows="6"
              placeholder="Enter document content (optional, if no file)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="file">File</label>
            <input
              type="file"
              id="file-input"
              name="file"
              onChange={handleFileChange}
              className="file-input"
            />
            {formData.file && (
              <div className="file-info">
                Selected: {formData.file.name} (
                {(formData.file.size / 1024 / 1024).toFixed(2)} MB)
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <div className="category-input-wrapper">
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleCategorySelect}
                className="category-select"
              >
                <option value="">Select a category (optional)</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="category-add-section">
                <input
                  type="text"
                  id="category-input"
                  value={categoryInput}
                  onChange={handleCategoryInputChange}
                  onBlur={handleCategoryInputBlur}
                  placeholder="Or type a new category name"
                  className="category-input-field"
                />
                {showAddButton && (
                  <button
                    type="button"
                    onClick={handleAddNewCategory}
                    className="add-category-inline-btn"
                    title={`Add "${categoryInput}" as new category`}
                  >
                    +
                  </button>
                )}
              </div>
            </div>
            <p className="help-text">
              Select from dropdown above or type a new category name below and click + to add it
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags</label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleInputChange}
              placeholder="Comma-separated tags (optional)"
            />
          </div>

          <button type="submit" className="submit-btn" disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DocumentUpload;

