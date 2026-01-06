import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomers, getDocumentTemplates, generateDocument } from '../services/api';
import './GenerateDocument.css';

const GenerateDocument = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [customersData, templatesData] = await Promise.all([
        getCustomers({ is_active: true }),
        getDocumentTemplates(),
      ]);
      setCustomers(customersData.results || customersData);
      setTemplates(templatesData.results || templatesData);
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

    if (!selectedTemplate) {
      setError('Please select a template');
      return;
    }

    setGenerating(true);

    try {
      const response = await generateDocument(selectedTemplate, selectedCustomer);
      setSuccess(true);
      
      // Download the generated DOCX file if available
      if (response.file_url) {
        const link = document.createElement('a');
        link.href = response.file_url;
        link.download = response.title.replace(/\s+/g, '_') + '.docx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
      setTimeout(() => {
        navigate('/documents');
      }, 2000);
    } catch (error) {
      setError(
        error.response?.data?.error ||
        error.message ||
        'Failed to generate document'
      );
      console.error('Error generating document:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleCancel = () => {
    navigate('/documents');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const selectedCustomerData = customers.find((c) => c.id === parseInt(selectedCustomer));
  const selectedTemplateData = templates.find((t) => t.id === parseInt(selectedTemplate));

  return (
    <div className="generate-document-page">
      <div className="page-header">
        <div>
          <h1>Generate Document</h1>
          <p>Select a customer and template to generate a new document</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && (
        <div className="success-message">
          Document generated successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleGenerate} className="generate-form">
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

        <div className="form-section">
          <h3>Select Template</h3>
          <div className="form-group">
            <label htmlFor="template">
              Template <span className="required">*</span>
            </label>
            <select
              id="template"
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              required
              className="select-input"
            >
              <option value="">Choose a template...</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title} {template.category_name ? `(${template.category_name})` : ''} {template.customer_name ? `[${template.customer_name}]` : ''}
                </option>
              ))}
            </select>
            {selectedTemplateData && (
              <div className="template-preview">
                <h4>Template Details</h4>
                <div className="preview-grid">
                  <div className="preview-item">
                    <label>Title:</label>
                    <span>{selectedTemplateData.title}</span>
                  </div>
                  {selectedTemplateData.description && (
                    <div className="preview-item full-width">
                      <label>Description:</label>
                      <span>{selectedTemplateData.description}</span>
                    </div>
                  )}
                  {selectedTemplateData.category_name && (
                    <div className="preview-item">
                      <label>Category:</label>
                      <span>{selectedTemplateData.category_name}</span>
                    </div>
                  )}
                  {selectedTemplateData.version && (
                    <div className="preview-item">
                      <label>Version:</label>
                      <span>v{selectedTemplateData.version}</span>
                    </div>
                  )}
                  {selectedTemplateData.customer_name && (
                    <div className="preview-item">
                      <label>Current Customer:</label>
                      <span>{selectedTemplateData.customer_name}</span>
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
            {generating ? 'Generating...' : 'Generate Document'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default GenerateDocument;

