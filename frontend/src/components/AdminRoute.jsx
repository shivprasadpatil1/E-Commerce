import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  return user && user.role === 'admin' ? children : <Navigate to="/" />;
};

export default AdminRoute;