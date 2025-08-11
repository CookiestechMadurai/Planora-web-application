import React, { Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Negotiate from './components/Negotiate';
import Signup from './components/Signup';
import MyOrders from './components/MyOrders';
import MyRequests from './components/MyRequests';
import 'bootstrap/dist/css/bootstrap.min.css';
import VendorPortal from './components/VendorPortal'; 
import VendorCRM from './components/VendorCRM';

// Lazy load route components
const Home = lazy(() => import('./components/Home'));
const CompanyDetail = lazy(() => import('./components/CompanyDetail'));
const Profile = lazy(() => import('./components/Profile'));
const MessagePage = lazy(() => import('./pages/MessagePage'));
const PostOrder = lazy(() => import('./pages/PostOrder'));
const Orders = lazy(() => import('./pages/Orders'));
const Cart = lazy(() => import('./pages/Cart'));
const CategoryCompanies = lazy(() => import('./pages/CategoryCompanies'));

// PrivateRoute component
function PrivateRoute({ children }) {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/login" replace />;
}

// AppRoutes separated to allow access to AuthContext
function AppRoutes() {
  const { currentUser } = useAuth();

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Redirect to / if already logged in and trying to access /signup */}
        {currentUser && <Route path="/signup" element={<Navigate to="/" replace />} />}

        {/* Protected routes */}
        <Route
          path="/company/:id"
          element={<CompanyDetail />}
        />
        <Route
          path="/profile"
          element={<PrivateRoute><Profile /></PrivateRoute>}
        />
        <Route
          path="/messages"
          element={<PrivateRoute><MessagePage /></PrivateRoute>}
        />
        <Route
          path="/post-order"
          element={<PrivateRoute><PostOrder /></PrivateRoute>}
        />
        <Route
          path="/orders"
          element={<PrivateRoute><Orders /></PrivateRoute>}
        />
        <Route
          path="/cart"
          element={<PrivateRoute><Cart /></PrivateRoute>}
        />
        <Route
          path="/negotiate/:id"
          element={<PrivateRoute><Negotiate /></PrivateRoute>}
        />
        <Route path="/vendor-crm" element={<VendorCRM />} />
        <Route
          path="/category/:categoryName"
          element={<CategoryCompanies />}
          
        />
        <Route path="/my-orders" element={<PrivateRoute><MyOrders /></PrivateRoute>} />
<Route path="/my-requests" element={<PrivateRoute><MyRequests /></PrivateRoute>} />
<Route path="/vendor-portal" element={<VendorPortal />} />


        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
