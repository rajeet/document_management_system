import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPackage, updatePackage, getPackage, getDocumentTemplates, getCategories } from '../services/api';
import './AddPackage.css';

const AddPackage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    template_ids: [],
    is_active: true,
  });
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filterVersion, setFilterVersion] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadData();
    if (isEdit) {
      loadPackage();
    } else {
      setLoading(false);
    }
  }, [id, isEdit]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [templatesData, categoriesData] = await Promise.all([
        getDocumentTemplates(),
        getCategories(),
      ]);
      setTemplates(templatesData.results || templatesData);
      setCategories(categoriesData.results || categoriesData);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const loadPackage = async () => {
    try {
      setLoading(true);
      const pkg = await getPackage(id);
      setFormData({
        name: pkg.name || '',
        description: pkg.description || '',
        template_ids: pkg.templates ? pkg.templates.map(t => t.id) : [],
        is_active: pkg.is_active !== undefined ? pkg.is_active : true,
      });
    } catch (error) {
      console.error('Error loading package:', error);
      setError('Failed to load package');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleTemplateToggle = (templateId) => {
    setFormData((prev) => {
      const templateIds = prev.template_ids || [];
      const isSelected = templateIds.includes(templateId);
      return {
        ...prev,
        template_ids: isSelected
          ? templateIds.filter(id => id !== templateId)
          : [...templateIds, templateId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.name.trim()) {
      setError('Package name is required');
      return;
    }

    if (!formData.template_ids || formData.template_ids.length === 0) {
      setError('Please select at least one template');
      return;
    }

    setSaving(true);

    try {
      if (isEdit) {
        await updatePackage(id, formData);
      } else {
        await createPackage(formData);
      }
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/packages');
      }, 1500);
    } catch (error) {
      const errorData = error.response?.data;
      let errorMessage = `Failed to ${isEdit ? 'update' : 'create'} package`;
      
      if (errorData) {
        if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.non_field_errors) {
          errorMessage = errorData.non_field_errors.join(', ');
        } else {
          const firstError = Object.values(errorData)[0];
          errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
        }
      }
      
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/packages');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="add-package-page">
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Package' : 'Add Package'}</h1>
          <p>{isEdit ? 'Update package details' : 'Create a new package with templates'}</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && (
        <div className="success-message">
          Package {isEdit ? 'updated' : 'created'} successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} className="package-form">
        <div className="form-section">
          <h3>Basic Information</h3>
          
          <div className="form-group">
            <label htmlFor="name">
              Package Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              className="form-input"
              placeholder="Enter package name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="form-textarea"
              rows="4"
              placeholder="Enter package description (optional)"
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleInputChange}
              />
              <span>Active</span>
            </label>
          </div>
        </div>

        <div className="form-section">
          <h3>Select Templates</h3>
          <p className="section-description">Choose templates to include in this package</p>
          
          {/* Search and Filter Controls */}
          <div className="template-filters">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            
            <input
              type="number"
              placeholder="Filter by version..."
              value={filterVersion}
              onChange={(e) => setFilterVersion(e.target.value)}
              className="version-filter"
              min="1"
            />
            
            {(searchTerm || selectedCategory || filterVersion) && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                  setFilterVersion('');
                }}
                className="clear-filters-btn"
              >
                Clear Filters
              </button>
            )}
          </div>
          
          {/* Filtered Templates List */}
          {(() => {
            const filteredTemplates = templates.filter((template) => {
              const matchesSearch =
                !searchTerm ||
                template.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                template.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (template.tags && template.tags.toLowerCase().includes(searchTerm.toLowerCase()));
              
              const matchesCategory =
                !selectedCategory ||
                template.category === parseInt(selectedCategory) ||
                (template.category && template.category.toString() === selectedCategory);
              
              const matchesVersion =
                !filterVersion ||
                (template.version && template.version.toString() === filterVersion);
              
              return matchesSearch && matchesCategory && matchesVersion;
            });
            
            if (filteredTemplates.length === 0) {
              return (
                <div className="no-templates">
                  {templates.length === 0
                    ? 'No templates available. Please create templates first.'
                    : 'No templates match your filters.'}
                </div>
              );
            }
            
            return (
              <>
                <div className="templates-list">
                  {filteredTemplates.map((template) => {
                    const isSelected = formData.template_ids?.includes(template.id);
                    return (
                      <div
                        key={template.id}
                        className={`template-item ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleTemplateToggle(template.id)}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleTemplateToggle(template.id)}
                          className="template-checkbox"
                        />
                        <div className="template-info">
                          <div className="template-title">
                            {template.title}
                            {template.version && (
                              <span className="template-version"> (v{template.version})</span>
                            )}
                          </div>
                          {template.description && (
                            <div className="template-description">{template.description}</div>
                          )}
                          <div className="template-meta">
                            {template.category_name && (
                              <span className="template-category">Category: {template.category_name}</span>
                            )}
                            {template.version && (
                              <span className="template-version-badge">Version {template.version}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {formData.template_ids && formData.template_ids.length > 0 && (
                  <div className="selected-count">
                    {formData.template_ids.length} template(s) selected
                    {filteredTemplates.length !== templates.length && (
                      <span className="filter-note"> (showing {filteredTemplates.length} of {templates.length} templates)</span>
                    )}
                  </div>
                )}
              </>
            );
          })()}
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
            {saving ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Package' : 'Create Package')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPackage;

