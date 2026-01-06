import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTemplate, updateTemplate, getCategories, createCategory } from '../services/api';
import './AddDocument.css';

const EditDocument = () => {
  const navigate = useNavigate();
  const { id } = useParams();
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
  const [existingFile, setExistingFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docData, catsData] = await Promise.all([
        getTemplate(id),
        getCategories(),
      ]);
      const allCategories = catsData.results || catsData;
      setCategories(allCategories);
      
      // Set category input if category exists
      const currentCategory = allCategories.find(cat => cat.id === docData.category);
      setCategoryInput(currentCategory ? currentCategory.name : '');
      
      setFormData({
        title: docData.title || '',
        description: docData.description || '',
        file: null,
        category: docData.category || '',
        version: docData.version || 1,
      });
      if (docData.file_url) {
        setExistingFile({
          name: docData.title + '.docx',
          url: docData.file_url,
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load document data');
    } finally {
      setLoading(false);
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
      
      // Reload categories to get the updated list
      const updatedCategories = await getCategories();
      const allCategories = updatedCategories.results || updatedCategories;
      setCategories(allCategories);
      
      // Find the newly created category
      let createdCategory = null;
      
      if (response && response.id) {
        createdCategory = response;
      } else {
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
    if (file) {
      setExistingFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.title.trim()) {
      setError('Please enter a title');
      return;
    }

    // If editing and no file is selected, require file or existing file
    if (!formData.file && !existingFile) {
      setError('Please upload a .docx file');
      return;
    }

    if (formData.file && !formData.file.name.toLowerCase().endsWith('.docx')) {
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

    setSaving(true);

    try {
      // Always use FormData for consistency, even if no file is being updated
      const uploadData = new FormData();
      uploadData.append('title', formData.title);
      uploadData.append('description', formData.description);
      uploadData.append('version', formData.version.toString());
      uploadData.append('category', categoryId);
      
      // Only append file if a new one is selected
      if (formData.file) {
        uploadData.append('file', formData.file);
      }

      await updateTemplate(id, uploadData);
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/documents');
      }, 1500);
    } catch (error) {
      // Handle validation errors from API
      const errorData = error.response?.data;
      let errorMessage = 'Failed to update template';
      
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
      console.error('Error updating template:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/manage');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading document data...</div>
      </div>
    );
  }

  return (
    <div className="add-document-page">
      <div className="page-header">
        <div>
          <h1>Edit Template</h1>
          <p>Update template information</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && (
        <div className="success-message">
          Template updated successfully! Redirecting...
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
              DOCX File {!existingFile && <span className="required">*</span>}
            </label>
            <input
              type="file"
              id="file-input"
              name="file"
              onChange={handleFileChange}
              accept=".docx"
              className="file-input"
              required={!existingFile}
            />
            {formData.file && (
              <div className="file-info">
                Selected: {formData.file.name} (
                {(formData.file.size / 1024 / 1024).toFixed(2)} MB)
              </div>
            )}
            {existingFile && !formData.file && (
              <div className="file-info">
                Current file: <a href={existingFile.url} target="_blank" rel="noopener noreferrer">{existingFile.name}</a>
              </div>
            )}
            <p className="help-text">
              {existingFile ? 'Upload a new .docx file to replace the current one, or leave empty to keep the existing file' : 'Upload a .docx file for this template'}
            </p>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="btn-secondary"
            disabled={saving}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Updating...' : 'Update Template'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditDocument;

