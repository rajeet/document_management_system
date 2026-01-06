import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCustomers,
  deleteCustomer,
} from '../services/api';
import './Customers.css';

const Customers = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
  const buttonRefs = useRef({});


  const loadCustomers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterActive !== '') {
        params.is_active = filterActive === 'true';
      }
      const data = await getCustomers(params);
      setCustomers(data.results || data);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterActive]);

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await deleteCustomer(id);
        loadCustomers();
      } catch (error) {
        console.error('Error deleting customer:', error);
        alert('Failed to delete customer');
      }
    }
  };

  const handleView = (id, e) => {
    if (e) e.stopPropagation();
    navigate(`/customers/view/${id}`);
  };

  const handleEdit = (id, e) => {
    if (e) e.stopPropagation();
    navigate(`/customers/edit/${id}`);
  };

  // Close dropdown when clicking outside or scrolling, and update position on resize
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openDropdown && !event.target.closest('.action-dropdown-wrapper') && !event.target.closest('.action-dropdown-menu')) {
        setOpenDropdown(null);
      }
    };
    const handleScroll = () => {
      if (openDropdown) {
        setOpenDropdown(null);
      }
    };
    const handleResize = () => {
      if (openDropdown) {
        const button = buttonRefs.current[openDropdown];
        if (button) {
          const rect = button.getBoundingClientRect();
          setDropdownPosition({
            top: rect.bottom + 4,
            right: window.innerWidth - rect.right,
          });
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [openDropdown]);


  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.abn_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (loading) {
    return <div className="loading">Loading customers...</div>;
  }

  return (
    <div className="customers-page">
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p>Manage your customer database</p>
        </div>
        <button
          className="add-customer-btn"
          onClick={() => navigate('/customers/add')}
        >
          ➕ Add Customer
        </button>
      </div>

      <div className="customers-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <select
          value={filterActive}
          onChange={(e) => setFilterActive(e.target.value)}
          className="filter-select"
        >
          <option value="">All Status</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
      </div>

      <div className="customers-table-container">
        <table className="customers-table">
          <thead>
            <tr>
              <th>Company Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">
                  No customers found
                </td>
              </tr>
            ) : (
              filteredCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className="customer-row"
                  onClick={() => navigate(`/customers/view/${customer.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div className="customer-name">
                      <strong>{customer.company_name || 'N/A'}</strong>
                    </div>
                  </td>
                  <td>{customer.email || 'N/A'}</td>
                  <td>{customer.phone || 'N/A'}</td>
                  <td>
                    <span className="address-text">
                      {customer.address || 'N/A'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`status-badge ${
                        customer.is_active ? 'active' : 'inactive'
                      }`}
                    >
                      {customer.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-dropdown-wrapper" onClick={(e) => e.stopPropagation()}>
                      <button
                        ref={(el) => (buttonRefs.current[customer.id] = el)}
                        className="action-dropdown-toggle"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openDropdown === customer.id) {
                            setOpenDropdown(null);
                          } else {
                            const button = buttonRefs.current[customer.id];
                            if (button) {
                              const rect = button.getBoundingClientRect();
                              setDropdownPosition({
                                top: rect.bottom + 4,
                                right: window.innerWidth - rect.right,
                              });
                            }
                            setOpenDropdown(customer.id);
                          }
                        }}
                        title="Actions"
                      >
                        ⋮
                      </button>
                      {openDropdown === customer.id && (
                        <div 
                          className="action-dropdown-menu"
                          style={{
                            top: `${dropdownPosition.top}px`,
                            right: `${dropdownPosition.right}px`,
                          }}
                        >
                          <button
                            className="dropdown-item"
                            onClick={(e) => {
                              handleView(customer.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">👁️</span>
                            View Details
                          </button>
                          <button
                            className="dropdown-item"
                            onClick={(e) => {
                              handleEdit(customer.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">✏️</span>
                            Edit Customer
                          </button>
                          <button
                            className="dropdown-item delete-item"
                            onClick={(e) => {
                              handleDelete(customer.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">🗑️</span>
                            Delete Customer
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Customers;

