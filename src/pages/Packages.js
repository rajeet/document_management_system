import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getPackages,
  deletePackage,
} from '../services/api';
import './Packages.css';

const Packages = () => {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState('');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
  const buttonRefs = useRef({});

  const loadPackages = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterActive !== '') {
        params.is_active = filterActive === 'true';
      }
      const data = await getPackages(params);
      setPackages(data.results || data);
    } catch (error) {
      console.error('Error loading packages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterActive]);

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this package?')) {
      try {
        await deletePackage(id);
        loadPackages();
      } catch (error) {
        console.error('Error deleting package:', error);
        alert('Failed to delete package');
      }
    }
  };

  const handleEdit = (id, e) => {
    if (e) e.stopPropagation();
    navigate(`/packages/edit/${id}`);
  };

  const handleGenerate = (id, e) => {
    if (e) e.stopPropagation();
    navigate(`/packages/generate/${id}`);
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

  const filteredPackages = packages.filter((pkg) => {
    const matchesSearch =
      pkg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (loading) {
    return <div className="loading">Loading packages...</div>;
  }

  return (
    <div className="packages-page">
      <div className="page-header">
        <div>
          <h1>Packages</h1>
          <p>Manage your document packages</p>
        </div>
        <button
          className="add-package-btn"
          onClick={() => navigate('/packages/add')}
        >
          ➕ Add Package
        </button>
      </div>

      <div className="packages-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search packages..."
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

      <div className="packages-table-container">
        <table className="packages-table">
          <thead>
            <tr>
              <th>Package Name</th>
              <th>Description</th>
              <th>Templates</th>
              <th>Created By</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPackages.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">
                  No packages found
                </td>
              </tr>
            ) : (
              filteredPackages.map((pkg) => (
                <tr
                  key={pkg.id}
                  className="package-row"
                  onClick={() => navigate(`/packages/edit/${pkg.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div className="package-name">
                      <strong>{pkg.name || 'N/A'}</strong>
                    </div>
                  </td>
                  <td>
                    <span className="description-text">
                      {pkg.description || 'No description'}
                    </span>
                  </td>
                  <td>
                    <span className="templates-count">
                      {pkg.templates_count || 0} template(s)
                    </span>
                  </td>
                  <td>{pkg.created_by_username || 'N/A'}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        pkg.is_active ? 'active' : 'inactive'
                      }`}
                    >
                      {pkg.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-dropdown-wrapper" onClick={(e) => e.stopPropagation()}>
                      <button
                        ref={(el) => (buttonRefs.current[pkg.id] = el)}
                        className="action-dropdown-toggle"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openDropdown === pkg.id) {
                            setOpenDropdown(null);
                          } else {
                            const button = buttonRefs.current[pkg.id];
                            if (button) {
                              const rect = button.getBoundingClientRect();
                              setDropdownPosition({
                                top: rect.bottom + 4,
                                right: window.innerWidth - rect.right,
                              });
                            }
                            setOpenDropdown(pkg.id);
                          }
                        }}
                        title="Actions"
                      >
                        ⋮
                      </button>
                      {openDropdown === pkg.id && (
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
                              handleEdit(pkg.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">✏️</span>
                            Edit Package
                          </button>
                          <button
                            className="dropdown-item"
                            onClick={(e) => {
                              handleGenerate(pkg.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">📦</span>
                            Generate Package
                          </button>
                          <button
                            className="dropdown-item delete-item"
                            onClick={(e) => {
                              handleDelete(pkg.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">🗑️</span>
                            Delete Package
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

export default Packages;

