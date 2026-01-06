import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './DocumentList.css';
import { deleteTemplate, copyTemplate, generateDocument, getCustomers } from '../services/api';

const DocumentList = ({ documents, categories, onRefresh }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filterVersion, setFilterVersion] = useState('');
  const [sortBy, setSortBy] = useState('uploaded_at');
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState('');
  const [generateSuccess, setGenerateSuccess] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });
  const buttonRefs = useRef({});

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await deleteTemplate(id);
        onRefresh();
      } catch (error) {
        console.error('Error deleting document:', error);
        alert('Failed to delete document');
      }
    }
  };

  const handleCopy = async (doc, e) => {
    e.stopPropagation();
    if (window.confirm(`Create a copy of "${doc.title}" with a new version?`)) {
      try {
        await copyTemplate(doc.id);
        onRefresh();
      } catch (error) {
        console.error('Error copying document:', error);
        alert('Failed to copy document');
      }
    }
  };

  const handleEdit = (id, e) => {
    e.stopPropagation();
    navigate(`/documents/edit/${id}`);
  };

  const handleGenerateClick = async (doc, e) => {
    e.stopPropagation();
    setSelectedTemplate(doc);
    setShowGenerateModal(true);
    setGenerateError('');
    setGenerateSuccess(false);
    setSelectedCustomer('');
    
    // Load customers when opening modal
    try {
      const customersData = await getCustomers({ is_active: true });
      setCustomers(customersData.results || customersData);
    } catch (error) {
      console.error('Error loading customers:', error);
      setGenerateError('Failed to load customers');
    }
  };

  const handleGenerateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) {
      setGenerateError('Please select a customer');
      return;
    }

    setGenerating(true);
    setGenerateError('');
    setGenerateSuccess(false);

    try {
      const response = await generateDocument(selectedTemplate.id, selectedCustomer);
      setGenerateSuccess(true);
      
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
        setShowGenerateModal(false);
        setGenerateSuccess(false);
        setSelectedTemplate(null);
        setSelectedCustomer('');
      }, 2000);
    } catch (error) {
      setGenerateError(
        error.response?.data?.error ||
        error.message ||
        'Failed to generate document'
      );
      console.error('Error generating document:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleCloseModal = () => {
    setShowGenerateModal(false);
    setSelectedTemplate(null);
    setSelectedCustomer('');
    setGenerateError('');
    setGenerateSuccess(false);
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

  const filteredDocuments = documents
    .filter((doc) => {
      const matchesSearch =
        !searchTerm ||
        doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        !selectedCategory || doc.category === parseInt(selectedCategory);
      const matchesVersion =
        !filterVersion || doc.version?.toString() === filterVersion;
      return matchesSearch && matchesCategory && matchesVersion;
    })
    .sort((a, b) => {
      if (sortBy === 'uploaded_at') {
        return new Date(b.uploaded_at) - new Date(a.uploaded_at);
      } else if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      } else if (sortBy === 'file_size') {
        return (b.file_size || 0) - (a.file_size || 0);
      }
      return 0;
    });

  return (
    <div className="document-list">
      <div className="document-list-filters">
        <input
          type="text"
          placeholder="Search templates..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="category-filter"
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
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="sort-select"
        >
          <option value="uploaded_at">Newest First</option>
          <option value="title">Title A-Z</option>
          <option value="file_size">Largest First</option>
        </select>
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

      <div className="documents-table-container">
        <table className="documents-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Version</th>
              <th>Size</th>
              {/* <th>Type</th> */}
              <th>Uploaded</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocuments.length === 0 ? (
              <tr>
                        <td colSpan="7" className="no-data">
                          No templates found
                        </td>
              </tr>
            ) : (
              filteredDocuments.map((doc) => (
                <tr
                  key={doc.id}
                  className="document-row"
                  onClick={() => navigate(`/documents/view/${doc.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div className="doc-title">
                      <strong>{doc.title || 'Untitled'}</strong>
                      {doc.description && (
                        <span className="doc-description">{doc.description}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="category-badge">
                      {doc.category_name || 'Uncategorized'}
                    </span>
                  </td>
                  <td>
                    <span className="version-badge">v{doc.version || 1}</span>
                  </td>
                  <td>{doc.file_size_display || 'Unknown'}</td>
                  {/* <td>
                    <span className="file-type">{doc.file_type || 'Unknown'}</span>
                  </td> */}
                  <td>
                    {doc.uploaded_at
                      ? new Date(doc.uploaded_at).toLocaleDateString()
                      : 'Unknown'}
                  </td>
                  <td>
                    <div className="action-dropdown-wrapper" onClick={(e) => e.stopPropagation()}>
                      <button
                        ref={(el) => (buttonRefs.current[doc.id] = el)}
                        className="action-dropdown-toggle"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openDropdown === doc.id) {
                            setOpenDropdown(null);
                          } else {
                            const button = buttonRefs.current[doc.id];
                            if (button) {
                              const rect = button.getBoundingClientRect();
                              setDropdownPosition({
                                top: rect.bottom + 4,
                                right: window.innerWidth - rect.right,
                              });
                            }
                            setOpenDropdown(doc.id);
                          }
                        }}
                        title="Actions"
                      >
                        ⋮
                      </button>
                      {openDropdown === doc.id && (
                        <div 
                          className="action-dropdown-menu"
                          style={{
                            top: `${dropdownPosition.top}px`,
                            right: `${dropdownPosition.right}px`,
                          }}
                        >
                          <button
                            className="dropdown-item"
                            onClick={() => {
                              navigate(`/documents/view/${doc.id}`);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">👁️</span>
                            View Details
                          </button>
                          <button
                            className="dropdown-item"
                            onClick={(e) => {
                              handleEdit(doc.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">✏️</span>
                            Edit
                          </button>
                          <button
                            className="dropdown-item"
                            onClick={(e) => {
                              handleGenerateClick(doc, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">⚡</span>
                            Generate Document
                          </button>
                          <button
                            className="dropdown-item"
                            onClick={(e) => {
                              handleCopy(doc, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">📋</span>
                            Create Copy
                          </button>
                          {doc.file_url && (
                            <a
                              href={doc.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="dropdown-item"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenDropdown(null);
                              }}
                            >
                              <span className="dropdown-icon">⬇️</span>
                              Download
                            </a>
                          )}
                          <button
                            className="dropdown-item delete-item"
                            onClick={(e) => {
                              handleDelete(doc.id, e);
                              setOpenDropdown(null);
                            }}
                          >
                            <span className="dropdown-icon">🗑️</span>
                            Delete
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

      {/* Generate Document Modal */}
      {showGenerateModal && selectedTemplate && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Generate Document</h2>
              <button className="modal-close" onClick={handleCloseModal}>
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="template-info">
                <h3>{selectedTemplate.title}</h3>
                {selectedTemplate.category_name && (
                  <p>Category: {selectedTemplate.category_name}</p>
                )}
                {selectedTemplate.version && (
                  <p>Version: v{selectedTemplate.version}</p>
                )}
              </div>

              {generateError && (
                <div className="error-message">{generateError}</div>
              )}
              
              {generateSuccess && (
                <div className="success-message">
                  Document generated successfully! Download started...
                </div>
              )}

              <form onSubmit={handleGenerateSubmit}>
                <div className="form-group">
                  <label htmlFor="generate-customer">
                    Select Customer <span className="required">*</span>
                  </label>
                  <select
                    id="generate-customer"
                    value={selectedCustomer}
                    onChange={(e) => setSelectedCustomer(e.target.value)}
                    required
                    className="select-input"
                    disabled={generating}
                  >
                    <option value="">Choose a customer...</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.company_name} {customer.email ? `(${customer.email})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn-secondary"
                    disabled={generating}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={generating}
                  >
                    {generating ? 'Generating...' : 'Generate Document'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentList;

