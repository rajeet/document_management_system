import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTemplate } from '../services/api';
import './ViewDocument.css';

const ViewDocument = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDocument = async () => {
      try {
        setLoading(true);
        const data = await getTemplate(id);
        setDocument(data);
      } catch (error) {
        console.error('Error loading template:', error);
        setError('Failed to load template data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadDocument();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading template details...</div>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="view-document-page">
        <div className="error-message">{error || 'Template not found'}</div>
      </div>
    );
  }

  return (
    <div className="view-document-page">
      <div className="page-header">
        <div>
          <h1>Template Details</h1>
          <p>View complete template information</p>
        </div>
        <div className="header-actions">
          {document.file_url && (
            <a
              href={document.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              ⬇️ Download
            </a>
          )}
        </div>
      </div>

      <div className="document-details">
        <div className="detail-section">
          <h2>Basic Information</h2>
          <div className="detail-grid">
            <div className="detail-item full-width">
              <label>Title</label>
              <div className="detail-value">{document.title || 'N/A'}</div>
            </div>
            <div className="detail-item full-width">
              <label>Description</label>
              <div className="detail-value">
                {document.description || 'No description provided'}
              </div>
            </div>
            <div className="detail-item">
              <label>Category</label>
              <div className="detail-value">
                <span className="category-badge">
                  {document.category_name || 'Uncategorized'}
                </span>
              </div>
            </div>
            <div className="detail-item">
              <label>Version</label>
              <div className="detail-value">v{document.version || 1}</div>
            </div>
          </div>
        </div>

        {document.content && (
          <div className="detail-section">
            <h2>Content</h2>
            <div 
              className="content-display"
              dangerouslySetInnerHTML={{ __html: document.content }}
            />
          </div>
        )}

        <div className="detail-section">
          <h2>File Information</h2>
          <div className="detail-grid">
            {document.file_url && (
              <div className="detail-item full-width">
                <label>File</label>
                <div className="detail-value">
                  <a
                    href={document.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="file-link"
                  >
                    📄 {document.file_url.split('/').pop() || 'View File'}
                  </a>
                </div>
              </div>
            )}
            <div className="detail-item">
              <label>File Size</label>
              <div className="detail-value">
                {document.file_size_display || 'Unknown'}
              </div>
            </div>
            <div className="detail-item">
              <label>File Type</label>
              <div className="detail-value">
                <span className="file-type-badge">
                  {document.file_type || 'Unknown'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {document.tags_list && document.tags_list.length > 0 && (
          <div className="detail-section">
            <h2>Tags</h2>
            <div className="tags-list">
              {document.tags_list.map((tag, index) => (
                <span key={index} className="tag-badge">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="detail-section">
          <h2>Metadata</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Uploaded By</label>
              <div className="detail-value">
                {document.uploaded_by_username || 'N/A'}
              </div>
            </div>
            <div className="detail-item">
              <label>Uploaded At</label>
              <div className="detail-value">
                {document.uploaded_at
                  ? new Date(document.uploaded_at).toLocaleString()
                  : 'N/A'}
              </div>
            </div>
            <div className="detail-item">
              <label>Last Updated</label>
              <div className="detail-value">
                {document.updated_at
                  ? new Date(document.updated_at).toLocaleString()
                  : 'N/A'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewDocument;

