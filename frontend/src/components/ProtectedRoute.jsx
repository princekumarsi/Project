import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import axios from 'axios';

const ProtectedRoute = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [user, setUser] = useState(null);

   useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log('🔐 Checking authentication...');
        
        // ✅ Get token from localStorage (not cookies)
        const token = localStorage.getItem('token');
        console.log('🔑 Token from localStorage:', token ? 'Found' : 'Not found');
        
        if (!token) {
          console.log('❌ No token in localStorage');
          setIsAuthenticated(false);
          return;
        }

        console.log('🔄 Validating token with backend...');
        
        // ✅ Send token in Authorization header
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URL || 'http://localhost:5006'}/api/validate`, 
          {}, // Empty body
          {
            headers: {
              'Authorization': `Bearer ${token}`, // ✅ This is crucial!
              'Content-Type': 'application/json'
            }
          }
        );
        
        console.log('✅ Validation response:', response.data);
        
        if (response.data.valid) {
          console.log('🎉 User is authenticated!');
          setIsAuthenticated(true);
          setUser(response.data.user);
        } else {
          console.log('❌ Token validation failed');
          localStorage.removeItem('token'); // Clear invalid token
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error('💥 Auth validation failed:', err);
        console.error('Error details:', err.response?.data);
        localStorage.removeItem('token'); // Clear invalid token
        setIsAuthenticated(false);
      }
    };
    
    checkAuth();
  }, []);


  if (isAuthenticated === null) {
    return (
      <div style={styles.container}>
        <div style={styles.loader}>
          <h2>Checking Authentication...</h2>
          <p>Please wait while we verify your session.</p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? <Outlet context={{ user }} /> : <Navigate to="/login" />;
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  loader: {
    textAlign: 'center',
    color: 'white',
    padding: '40px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '15px',
    backdropFilter: 'blur(10px)'
  }
};

export default ProtectedRoute;