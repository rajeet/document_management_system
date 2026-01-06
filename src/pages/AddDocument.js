import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTemplate, createCategory, getCategories } from '../services/api';
import './AddDocument.css';

const AddDocument = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    file: null,
    category: '',
    version: 1,
  });
  const [categoryInput, setCategoryInput] = useState('');
  const [showAddButton, setShowAddButton] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data.results || data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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
      
      // Reload categories to get the updated list - this updates the dropdown
      const updatedCategories = await getCategories();
      const allCategories = updatedCategories.results || updatedCategories;
      setCategories(allCategories);
      
      // Find the newly created category (by name match or use response)
      let createdCategory = null;
      
      if (response && response.id) {
        // Use response if it has the full category data
        createdCategory = response;
      } else {
        // Otherwise find it in the updated list
        createdCategory = allCategories.find(
          (cat) => cat.name.toLowerCase() === categoryName.toLowerCase()
        );
      }
      
      if (createdCategory) {
        // Select the newly created category in the dropdown
        setFormData((prev) => ({
          ...prev,
          category: createdCategory.id.toString(),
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

  const handleFileChange = (e) => {
    const file = e.target.files[0] || null;
    if (file && !file.name.toLowerCase().endsWith('.docx')) {
      setError('Please upload a .docx file only');
      e.target.value = '';
      return;
    }
    setFormData((prev) => ({
      ...prev,
      file: file,
    }));
    setError('');
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.file) {
      setError('Please upload a .docx file');
      return;
    }

    if (!formData.title.trim()) {
      setError('Please enter a title');
      return;
    }

    if (!formData.file.name.toLowerCase().endsWith('.docx')) {
      setError('Please upload a .docx file only');
      return;
    }

    // If category input has value but no category ID is set, create the category
    let categoryId = formData.category;
    if (categoryInput.trim() && !categoryId) {
      try {
        const response = await createCategory({ name: categoryInput.trim() });
        // Reload categories to update the dropdown
        const updatedCategories = await getCategories();
        const allCategories = updatedCategories.results || updatedCategories;
        setCategories(allCategories);
        
        if (response && response.id) {
          categoryId = response.id.toString();
        } else {
          const createdCategory = allCategories.find(
            (cat) => cat.name.toLowerCase() === categoryInput.trim().toLowerCase()
          );
          if (createdCategory) {
            categoryId = createdCategory.id.toString();
          }
        }
      } catch (error) {
        setError('Failed to create category. Please try again.');
        console.error('Error creating category:', error);
        return;
      }
    }

    if (!categoryId) {
      setError('Please select or create a category');
      return;
    }

    setUploading(true);

    try {
      const uploadData = new FormData();
      uploadData.append('title', formData.title);
      uploadData.append('description', formData.description);
      uploadData.append('file', formData.file);
      uploadData.append('version', formData.version.toString());
      uploadData.append('category', categoryId);

      await createTemplate(uploadData);
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/documents');
      }, 1500);
    } catch (error) {
      // Handle validation errors from API
      const errorData = error.response?.data;
      let errorMessage = 'Failed to upload template';
      
      if (errorData) {
        // Check for non_field_errors (validation errors)
        if (errorData.non_field_errors && Array.isArray(errorData.non_field_errors)) {
          errorMessage = errorData.non_field_errors[0];
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      }
      
      setError(errorMessage);
      console.error('Error uploading template:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    navigate('/manage');
  };

  return (
    <div className="add-document-page">
      <div className="page-header">
        <div>
          <h1>Add Template</h1>
          <p>Create a new template in the system</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && (
        <div className="success-message">
          Template created successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} className="document-form">
        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="form-group">
            <label htmlFor="title">
              Title <span className="required">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              placeholder="Enter template title"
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
              placeholder="Enter template description (optional)"
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">
              Category <span className="required">*</span>
            </label>
            <div className="category-input-wrapper">
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleCategorySelect}
                className="category-select"
                required
              >
                <option value="">Select a category</option>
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
            <label htmlFor="version">Version</label>
            <input
              type="number"
              id="version"
              name="version"
              value={formData.version}
              onChange={handleInputChange}
              min="1"
              placeholder="Enter version number"
            />
            <p className="help-text">
              Version number for this template (default: 1)
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="file">
              DOCX File <span className="required">*</span>
            </label>
            <input
              type="file"
              id="file-input"
              name="file"
              onChange={handleFileChange}
              accept=".docx"
              className="file-input"
              required
            />
            {formData.file && (
              <div className="file-info">
                Selected: {formData.file.name} (
                {(formData.file.size / 1024 / 1024).toFixed(2)} MB)
              </div>
            )}
            <p className="help-text">
              Upload a .docx file for this template
            </p>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="btn-secondary"
            disabled={uploading}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={uploading}>
            {uploading ? 'Creating...' : 'Create Template'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddDocument;



