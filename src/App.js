import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './components/Login';
import Home from './pages/Home';
import Customers from './pages/Customers';
import AddCustomer from './pages/AddCustomer';
import EditCustomer from './pages/EditCustomer';
import ViewCustomer from './pages/ViewCustomer';
import ViewDocument from './pages/ViewDocument';
import AddDocument from './pages/AddDocument';
import EditDocument from './pages/EditDocument';
import PlaceholderMapping from './pages/PlaceholderMapping';
import Upload from './pages/Upload';
import Manage from './pages/Manage';
import Stats from './pages/Stats';
import Packages from './pages/Packages';
import AddPackage from './pages/AddPackage';
import GeneratePackage from './pages/GeneratePackage';
import GenerationHistory from './pages/GenerationHistory';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Navigate to="/documents" replace />
                </PrivateRoute>
              }
            />
            <Route
              path="/documents"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />
            <Route
              path="/documents/view/:id"
              element={
                <PrivateRoute>
                  <ViewDocument />
                </PrivateRoute>
              }
            />
            <Route
              path="/documents/add"
              element={
                <PrivateRoute>
                  <AddDocument />
                </PrivateRoute>
              }
            />
            <Route
              path="/documents/edit/:id"
              element={
                <PrivateRoute>
                  <EditDocument />
                </PrivateRoute>
              }
            />
            <Route
              path="/placeholders"
              element={
                <PrivateRoute>
                  <PlaceholderMapping />
                </PrivateRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <PrivateRoute>
                  <Customers />
                </PrivateRoute>
              }
            />
            <Route
              path="/customers/add"
              element={
                <PrivateRoute>
                  <AddCustomer />
                </PrivateRoute>
              }
            />
            <Route
              path="/customers/view/:id"
              element={
                <PrivateRoute>
                  <ViewCustomer />
                </PrivateRoute>
              }
            />
            <Route
              path="/customers/edit/:id"
              element={
                <PrivateRoute>
                  <EditCustomer />
                </PrivateRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <PrivateRoute>
                  <Upload />
                </PrivateRoute>
              }
            />
            <Route
              path="/manage"
              element={
                <PrivateRoute>
                  <Manage />
                </PrivateRoute>
              }
            />
            <Route
              path="/stats"
              element={
                <PrivateRoute>
                  <Stats />
                </PrivateRoute>
              }
            />
            <Route
              path="/packages"
              element={
                <PrivateRoute>
                  <Packages />
                </PrivateRoute>
              }
            />
            <Route
              path="/packages/add"
              element={
                <PrivateRoute>
                  <AddPackage />
                </PrivateRoute>
              }
            />
            <Route
              path="/packages/edit/:id"
              element={
                <PrivateRoute>
                  <AddPackage />
                </PrivateRoute>
              }
            />
            <Route
              path="/packages/generate/:id"
              element={
                <PrivateRoute>
                  <GeneratePackage />
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute>
                  <GenerationHistory />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/documents" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

