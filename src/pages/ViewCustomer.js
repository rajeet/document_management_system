import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCustomer } from '../services/api';
import './ViewCustomer.css';

const ViewCustomer = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        setLoading(true);
        const data = await getCustomer(id);
        setCustomer(data);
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

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading customer details...</div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="view-customer-page">
        <div className="error-message">{error || 'Customer not found'}</div>
        <button onClick={() => navigate('/customers')} className="btn-secondary">
          Back to Customers
        </button>
      </div>
    );
  }

  return (
    <div className="view-customer-page">
      <div className="page-header">
        <div>
          <h1>Customer Details</h1>
          <p>View complete customer information</p>
        </div>
        <div className="header-actions">
          <button
            onClick={() => navigate(`/customers/edit/${id}`)}
            className="btn-primary"
          >
            ✏️ Edit Customer
          </button>
          <button
            onClick={() => navigate('/customers')}
            className="btn-secondary"
          >
            ← Back to List
          </button>
        </div>
      </div>

      <div className="customer-details">
        <div className="detail-section">
          <h2>Company Information</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Company Name</label>
              <div className="detail-value">{customer.company_name || 'N/A'}</div>
            </div>
            <div className="detail-item">
              <label>ABN Number</label>
              <div className="detail-value">{customer.abn_number || 'N/A'}</div>
            </div>
            <div className="detail-item">
              <label>Email</label>
              <div className="detail-value">
                {customer.email ? (
                  <a href={`mailto:${customer.email}`}>{customer.email}</a>
                ) : (
                  'N/A'
                )}
              </div>
            </div>
            <div className="detail-item">
              <label>Phone</label>
              <div className="detail-value">
                {customer.phone ? (
                  <a href={`tel:${customer.phone}`}>{customer.phone}</a>
                ) : (
                  'N/A'
                )}
              </div>
            </div>
            <div className="detail-item full-width">
              <label>Address</label>
              <div className="detail-value">
                {customer.address || 'N/A'}
              </div>
            </div>
            <div className="detail-item">
              <label>Status</label>
              <div className="detail-value">
                <span
                  className={`status-badge ${
                    customer.is_active ? 'active' : 'inactive'
                  }`}
                >
                  {customer.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h2>Directors ({customer.directors?.length || 0})</h2>
          {customer.directors && customer.directors.length > 0 ? (
            <div className="directors-table-container">
              <table className="directors-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {customer.directors.map((director, index) => (
                    <tr key={director.id || index}>
                      <td className="director-number">{index + 1}</td>
                      <td className="director-name">
                        <strong>{director.full_name || 'N/A'}</strong>
                      </td>
                      <td>
                        {director.email ? (
                          <a href={`mailto:${director.email}`} className="director-link">
                            {director.email}
                          </a>
                        ) : (
                          <span className="director-empty">N/A</span>
                        )}
                      </td>
                      <td>
                        {director.phone ? (
                          <a href={`tel:${director.phone}`} className="director-link">
                            {director.phone}
                          </a>
                        ) : (
                          <span className="director-empty">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-directors">
              <div className="no-directors-icon">👤</div>
              <p>No directors added for this customer.</p>
            </div>
          )}
        </div>

        <div className="detail-section">
          <h2>Metadata</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Created By</label>
              <div className="detail-value">
                {customer.created_by_username || 'N/A'}
              </div>
            </div>
            <div className="detail-item">
              <label>Created At</label>
              <div className="detail-value">
                {customer.created_at
                  ? new Date(customer.created_at).toLocaleString()
                  : 'N/A'}
              </div>
            </div>
            <div className="detail-item">
              <label>Last Updated</label>
              <div className="detail-value">
                {customer.updated_at
                  ? new Date(customer.updated_at).toLocaleString()
                  : 'N/A'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewCustomer;

