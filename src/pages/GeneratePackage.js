import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCustomers, getPackage, generatePackage } from '../services/api';
import './GeneratePackage.css';

const GeneratePackage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [customers, setCustomers] = useState([]);
  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [customersData, packageData] = await Promise.all([
        getCustomers({ is_active: true }),
        getPackage(id),
      ]);
      setCustomers(customersData.results || customersData);
      setPackageData(packageData);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!selectedCustomer) {
      setError('Please select a customer');
      return;
    }

    setGenerating(true);

    try {
      const response = await generatePackage(id, selectedCustomer);
      
      // Create blob URL for the zip file
      const blob = new Blob([response.data], { type: 'application/zip' });
      const url = window.URL.createObjectURL(blob);
      
      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers['content-disposition'];
      let filename = `package_${Date.now()}.zip`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      // Download the zip file
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up blob URL
      window.URL.revokeObjectURL(url);
      
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/packages');
      }, 2000);
    } catch (error) {
      setError(
        error.response?.data?.error ||
        error.message ||
        'Failed to generate package'
      );
      console.error('Error generating package:', error);
    } finally {
      setGenerating(false);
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

  const selectedCustomerData = customers.find((c) => c.id === parseInt(selectedCustomer));

  return (
    <div className="generate-package-page">
      <div className="page-header">
        <div>
          <h1>Generate Package</h1>
          <p>Select a customer to generate all templates in this package</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && (
        <div className="success-message">
          Package generated successfully! Downloading zip file...
        </div>
      )}

      <form onSubmit={handleGenerate} className="generate-form">
        <div className="form-section">
          <h3>Package Information</h3>
          {packageData && (
            <div className="package-preview">
              <div className="preview-item">
                <label>Package Name:</label>
                <span>{packageData.name}</span>
              </div>
              {packageData.description && (
                <div className="preview-item full-width">
                  <label>Description:</label>
                  <span>{packageData.description}</span>
                </div>
              )}
              <div className="preview-item">
                <label>Templates:</label>
                <span>{packageData.templates_count || 0} template(s)</span>
              </div>
              {packageData.templates && packageData.templates.length > 0 && (
                <div className="preview-item full-width">
                  <label>Template List:</label>
                  <ul className="template-list">
                    {packageData.templates.map((template) => (
                      <li key={template.id}>{template.title}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="form-section">
          <h3>Select Customer</h3>
          <div className="form-group">
            <label htmlFor="customer">
              Customer <span className="required">*</span>
            </label>
            <select
              id="customer"
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              required
              className="select-input"
            >
              <option value="">Choose a customer...</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.company_name} {customer.email ? `(${customer.email})` : ''}
                </option>
              ))}
            </select>
            {selectedCustomerData && (
              <div className="customer-preview">
                <h4>Customer Details</h4>
                <div className="preview-grid">
                  <div className="preview-item">
                    <label>Company:</label>
                    <span>{selectedCustomerData.company_name}</span>
                  </div>
                  {selectedCustomerData.abn_number && (
                    <div className="preview-item">
                      <label>ABN:</label>
                      <span>{selectedCustomerData.abn_number}</span>
                    </div>
                  )}
                  {selectedCustomerData.email && (
                    <div className="preview-item">
                      <label>Email:</label>
                      <span>{selectedCustomerData.email}</span>
                    </div>
                  )}
                  {selectedCustomerData.phone && (
                    <div className="preview-item">
                      <label>Phone:</label>
                      <span>{selectedCustomerData.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={handleCancel}
            className="btn-secondary"
            disabled={generating}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={generating}>
            {generating ? 'Generating Package...' : 'Generate Package & Download ZIP'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default GeneratePackage;

