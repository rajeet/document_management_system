import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DocumentUpload from '../components/DocumentUpload';
import { getCategories } from '../services/api';
import './Upload.css';

const Upload = () => {
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data.results || data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleUploaded = () => {
    navigate('/');
  };

  return (
    <div className="upload-page">
      <div className="page-header">
        <h1>Upload Document</h1>
        <p>Add a new document to your collection</p>
      </div>
      <DocumentUpload categories={categories} onUploaded={handleUploaded} />
    </div>
  );
};

export default Upload;

