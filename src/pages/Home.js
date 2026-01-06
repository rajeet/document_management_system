import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DocumentList from '../components/DocumentList';
import { getDocumentTemplates, getCategories } from '../services/api';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      const [templatesData, catsData] = await Promise.all([
        getDocumentTemplates(), // Use templates API
        getCategories(),
      ]);
      setDocuments(templatesData.results || templatesData);
      setCategories(catsData.results || catsData);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading templates...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="home-page">
      <div className="page-header">
        <div>
          <h1>Templates</h1>
          <p>Browse and manage your templates</p>
        </div>
        <button
          className="add-document-btn"
          onClick={() => navigate('/documents/add')}
        >
          ➕ Add Template
        </button>
      </div>
      <DocumentList
        documents={documents}
        categories={categories}
        onRefresh={loadData}
      />
    </div>
  );
};

export default Home;

