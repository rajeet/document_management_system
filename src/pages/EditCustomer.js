import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCustomer, updateCustomer } from '../services/api';
import './AddCustomer.css';

const EditCustomer = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    company_name: '',
    abn_number: '',
    address: '',
    email: '',
    phone: '',
    logo: null,
    is_active: true,
    directors: [],
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [existingLogo, setExistingLogo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        setLoading(true);
        const customer = await getCustomer(id);
        setFormData({
          company_name: customer.company_name || '',
          abn_number: customer.abn_number || '',
          address: customer.address || '',
          email: customer.email || '',
          phone: customer.phone || '',
          logo: null,
          is_active: customer.is_active !== undefined ? customer.is_active : true,
          directors: customer.directors
            ? customer.directors.map((dir) => ({
                full_name: dir.full_name || '',
                email: dir.email || '',
                phone: dir.phone || '',
              }))
            : [],
        });
        
        // Set existing logo if available
        if (customer.logo_url) {
          setExistingLogo(customer.logo_url);
        }
      } catch (error) {
        console.error('Error loading customer:', error);
        setError('Failed to load customer data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadCustomer();
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else if (type === 'file') {
      const file = files && files[0] ? files[0] : null;
      setFormData((prev) => ({
        ...prev,
        [name]: file,
      }));
      
      // Create preview for logo
      if (name === 'logo' && file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setLogoPreview(reader.result);
        };
        reader.readAsDataURL(file);
        setExistingLogo(null); // Clear existing logo when new one is selected
      } else if (name === 'logo' && !file) {
        setLogoPreview(null);
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!formData.company_name.trim()) {
      setError('Company name is required');
      return;
    }

    setSaving(true);

    try {
      // Create FormData to handle file upload
      const customerFormData = new FormData();
      customerFormData.append('company_name', formData.company_name);
      customerFormData.append('abn_number', formData.abn_number);
      customerFormData.append('address', formData.address);
      customerFormData.append('email', formData.email);
      customerFormData.append('phone', formData.phone);
      customerFormData.append('is_active', formData.is_active);
      
      // Add logo if provided
      if (formData.logo) {
        customerFormData.append('logo', formData.logo);
      }
      
      // Add directors as JSON string (FormData doesn't handle nested objects well)
      const directors = formData.directors.filter(
        (dir) => dir.full_name && dir.full_name.trim()
      );
      if (directors.length > 0) {
        // Send directors as JSON string - backend will parse it
        customerFormData.append('directors', JSON.stringify(directors));
      }

      await updateCustomer(id, customerFormData);
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/customers');
      }, 1500);
    } catch (error) {
      // Handle validation errors from API
      const errorData = error.response?.data;
      let errorMessage = 'Failed to update customer';
      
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
      console.error('Error updating customer:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/customers');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading customer data...</div>
      </div>
    );
  }

  return (
    <div className="add-customer-page">
      <div className="page-header">
        <div>
          <h1>Edit Customer</h1>
          <p>Update customer information</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && (
        <div className="success-message">
          Customer updated successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} className="customer-form">
        <div className="form-section">
          <h3>Company Information</h3>
          <div className="form-group">
            <label htmlFor="company_name">
              Company Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="company_name"
              name="company_name"
              value={formData.company_name}
              onChange={handleInputChange}
              required
              placeholder="Enter company name"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="abn_number">ABN Number</label>
              <input
                type="text"
                id="abn_number"
                name="abn_number"
                value={formData.abn_number}
                onChange={handleInputChange}
                placeholder="Enter ABN number"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Enter phone number"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter email address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows="3"
              placeholder="Enter company address"
            />
          </div>

          <div className="form-group">
            <label htmlFor="logo">Company Logo</label>
            <input
              type="file"
              id="logo"
              name="logo"
              accept="image/*"
              onChange={handleInputChange}
              className="logo-input"
            />
            {logoPreview && (
              <div className="logo-preview-container">
                <div className="logo-preview">
                  <img src={logoPreview} alt="Logo preview" />
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({ ...prev, logo: null }));
                      setLogoPreview(null);
                      document.getElementById('logo').value = '';
                    }}
                    className="remove-logo-btn"
                  >
                    Remove Logo
                  </button>
                </div>
              </div>
            )}
            {existingLogo && !logoPreview && (
              <div className="logo-preview-container">
                <div className="logo-preview">
                  <img src={existingLogo} alt="Current logo" />
                  <p className="help-text" style={{ marginTop: '0.5rem' }}>
                    Current logo. Upload a new file to replace it.
                  </p>
                </div>
              </div>
            )}
            <p className="help-text">
              Upload a company logo (optional). Supported formats: JPG, PNG, GIF, etc.
            </p>
          </div>
        </div>

        <div className="form-section">
          <h3>Directors</h3>
          <DirectorsInput
            directors={formData.directors}
            onChange={(directors) =>
              setFormData((prev) => ({ ...prev, directors }))
            }
          />
        </div>

        <div className="form-section">
          <h3>Status</h3>
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleInputChange}
              />
              <span>Active Customer</span>
            </label>
            <p className="help-text">
              Active customers will be visible in the system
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
            {saving ? 'Updating...' : 'Update Customer'}
          </button>
        </div>
      </form>
    </div>
  );
};

const DirectorsInput = ({ directors, onChange }) => {
  const addDirector = () => {
    onChange([...directors, { full_name: '', email: '', phone: '' }]);
  };

  const removeDirector = (index) => {
    onChange(directors.filter((_, i) => i !== index));
  };

  const updateDirector = (index, field, value) => {
    const updated = [...directors];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  return (
    <div className="directors-input">
      {directors.map((director, index) => (
        <div key={index} className="director-item">
          <div className="director-header">
            <h4>Director {index + 1}</h4>
            <button
              type="button"
              onClick={() => removeDirector(index)}
              className="remove-director-btn"
            >
              Remove
            </button>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={director.full_name || ''}
                onChange={(e) =>
                  updateDirector(index, 'full_name', e.target.value)
                }
                placeholder="Director's full name"
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={director.email || ''}
                onChange={(e) =>
                  updateDirector(index, 'email', e.target.value)
                }
                placeholder="Director's email"
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={director.phone || ''}
                onChange={(e) =>
                  updateDirector(index, 'phone', e.target.value)
                }
                placeholder="Director's phone"
              />
            </div>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={addDirector}
        className="add-director-btn"
      >
        ➕ Add Director
      </button>
    </div>
  );
};

export default EditCustomer;

