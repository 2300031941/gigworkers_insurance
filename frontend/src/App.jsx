import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import Earnings from './pages/Earnings';
import Claims from './pages/Claims';
import InsurancePlans from './pages/InsurancePlans';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminUserDetail from './pages/AdminUserDetail';
import AdminClaims from './pages/AdminClaims';
import Sidebar from './components/Sidebar';

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  if (!isAuthenticated) return <Navigate to="/login" />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" />;

  return children;
}

function AppLayout({ children }) {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">{children}</div>
    </div>
  );
}

function AppRoutes() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to={isAdmin ? '/admin' : '/dashboard'} /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />} />

      <Route path="/dashboard" element={
        <ProtectedRoute><AppLayout><UserDashboard /></AppLayout></ProtectedRoute>
      } />
      <Route path="/earnings" element={
        <ProtectedRoute><AppLayout><Earnings /></AppLayout></ProtectedRoute>
      } />
      <Route path="/insurance" element={
        <ProtectedRoute><AppLayout><InsurancePlans /></AppLayout></ProtectedRoute>
      } />
      <Route path="/claims" element={
        <ProtectedRoute><AppLayout><Claims /></AppLayout></ProtectedRoute>
      } />

      <Route path="/admin" element={
        <ProtectedRoute adminOnly><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute adminOnly><AppLayout><AdminUsers /></AppLayout></ProtectedRoute>
      } />
      <Route path="/admin/users/:id" element={
        <ProtectedRoute adminOnly><AppLayout><AdminUserDetail /></AppLayout></ProtectedRoute>
      } />
      <Route path="/admin/claims" element={
        <ProtectedRoute adminOnly><AppLayout><AdminClaims /></AppLayout></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to={isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/login'} />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
