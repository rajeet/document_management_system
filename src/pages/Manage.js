import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDocumentTemplates, deleteTemplate, getCategories, copyTemplate } from '../services/api';
import './Manage.css';

const Manage = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('uploaded_at');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docsData, catsData] = await Promise.all([
        getDocumentTemplates(),
        getCategories(),
      ]);
      setDocuments(docsData.results || docsData);
      setCategories(catsData.results || catsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await deleteTemplate(id);
        loadData();
      } catch (error) {
        console.error('Error deleting document:', error);
        alert('Failed to delete document');
      }
    }
  };

  const handleCopy = async (doc) => {
    if (window.confirm(`Create a copy of "${doc.title}" with a new version?`)) {
      try {
        await copyTemplate(doc.id);
        loadData();
      } catch (error) {
        console.error('Error copying document:', error);
        alert('Failed to copy document');
      }
    }
  };


  const filteredDocuments = documents
    .filter((doc) => {
      const matchesSearch =
        doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.tags?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        !selectedCategory || doc.category === parseInt(selectedCategory);
      return matchesSearch && matchesCategory;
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

  if (loading) {
    return <div className="loading">Loading documents...</div>;
  }

  return (
    <div className="manage-page">
      <div className="page-header">
        <h1>Manage Documents</h1>
        <p>View, edit, and delete your documents</p>
      </div>

      <div className="manage-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search documents..."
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

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          <option value="uploaded_at">Newest First</option>
          <option value="title">Title A-Z</option>
          <option value="file_size">Largest First</option>
        </select>
      </div>

      <div className="documents-table-container">
        <table className="documents-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Version</th>
              <th>Size</th>
              <th>Type</th>
              <th>Uploaded</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocuments.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">
                  No documents found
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
                  <td>
                    <span className="file-type">{doc.file_type || 'Unknown'}</span>
                  </td>
                  <td>
                    {doc.uploaded_at
                      ? new Date(doc.uploaded_at).toLocaleDateString()
                      : 'Unknown'}
                  </td>
                  <td>
                    <div className="action-buttons" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="action-btn view-btn"
                        onClick={() => navigate(`/documents/view/${doc.id}`)}
                        title="View Details"
                      >
                        👁️
                      </button>
                      <button
                        className="action-btn edit-btn"
                        onClick={() => navigate(`/documents/edit/${doc.id}`)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-btn copy-btn"
                        onClick={() => handleCopy(doc)}
                        title="Create Copy (New Version)"
                      >
                        📋
                      </button>
                      {doc.file_url && (
                        <a
                          href={doc.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="action-btn download-btn"
                          title="Download"
                          onClick={(e) => e.stopPropagation()}
                        >
                          ⬇️
                        </a>
                      )}
                      <button
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(doc.id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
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

const EditDocument = ({ document, categories, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: document.title || '',
    description: document.description || '',
    content: document.content || '',
    category: document.category || '',
    tags: document.tags || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const { updateTemplate } = await import('../services/api');
      await updateTemplate(document.id, formData);
      onSave(formData);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to update document');
      console.error('Error updating document:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Document</h2>
          <button className="close-btn" onClick={onCancel}>
            ×
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="edit-form">
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              rows="6"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Tags</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleInputChange}
              placeholder="Comma-separated tags"
            />
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Manage;

