// ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSubscription } from './SubscriptionContext';

const ProtectedRoute = ({ children }) => {
  const { isExpired } = useSubscription();

  return isExpired ? <Navigate to="/Forbidden" /> : children;
};

export default ProtectedRoute;
