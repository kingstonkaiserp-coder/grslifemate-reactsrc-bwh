import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Browser detection helper
const getBrowserName = () => {
  const ua = navigator.userAgent;
  if (ua.includes("Edg")) return "Edge";
  if (ua.includes("Chrome") && !ua.includes("Chromium")) return "Chrome";
  if (ua.includes("Safari") && !ua.includes("Chrome")) return "Safari";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Opera") || ua.includes("OPR")) return "Opera";
  return "Chrome";
};

// OS detection helper
const getOSName = () => {
  const ua = navigator.userAgent;
  if (ua.includes("Windows NT 10.0")) return "Windows 11";
  if (ua.includes("Windows NT 6.1")) return "Windows 7";
  if (ua.includes("Mac OS X")) return "macOS";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iPhone") || ua.includes("iPad") || ua.includes("iPod")) return "iOS";
  if (ua.includes("Linux")) return "Linux";
  return "Windows 11";
};

// Device detection helper
const getDeviceType = () => {
  const ua = navigator.userAgent;
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return "Mobile";
  if (/Tablet|iPad/i.test(ua)) return "Tablet";
  return "Desktop";
};

function App() {
  // --- Routing & Auth State ---
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('isLoggedIn'));
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('currentUser') || 'null'));
  const [currentLogId, setCurrentLogId] = useState(localStorage.getItem('currentLogId') || null);

  // --- Login Form State ---
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // --- Branch Dashboard State ---
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '+91',
    email: '',
    gst_no: ''
  });
  const [errors, setErrors] = useState({});
  const [branches, setBranches] = useState([]);
  const [history, setHistory] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false); // branch form submit loading
  const [fetching, setFetching] = useState(true); // branch list fetching

  // --- Login Logs State ---
  const [loginLogs, setLoginLogs] = useState([]);
  const [fetchingLogs, setFetchingLogs] = useState(false);
  const [logsSearchQuery, setLogsSearchQuery] = useState('');
  const [logsFilter, setLogsFilter] = useState('all'); // 'all', 'success', 'failed'
  const [showLoginsModal, setShowLoginsModal] = useState(false);

  const [notification, setNotification] = useState(null);

  // --- Path Navigation ---
  const navigate = (path) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
  };

  // Listen to popstate event (back/forward buttons)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync auth and routing
  useEffect(() => {
    if (!isLoggedIn && currentPath !== '/login') {
      navigate('/login');
    }
    if (isLoggedIn && currentPath === '/login') {
      navigate('/');
    }
  }, [isLoggedIn, currentPath]);

  // Load dashboard data if logged in
  useEffect(() => {
    if (isLoggedIn) {
      fetchBranches();
      fetchHistory();
    }
  }, [isLoggedIn]);

  // --- API Handlers ---

  const fetchBranches = async () => {
    try {
      setFetching(true);
      const response = await fetch(`${API_BASE_URL}/branches`);
      if (response.ok) {
        const data = await response.json();
        setBranches(data);
      } else {
        console.error('Failed to fetch branches');
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    } finally {
      setFetching(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/history`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      } else {
        console.error('Failed to fetch history logs');
      }
    } catch (error) {
      console.error('Error fetching history logs:', error);
    }
  };

  const fetchLoginLogs = async () => {
    try {
      setFetchingLogs(true);
      const response = await fetch(`${API_BASE_URL}/login-logs`);
      if (response.ok) {
        const data = await response.json();
        setLoginLogs(data);
      } else {
        console.error('Failed to fetch login logs');
      }
    } catch (error) {
      console.error('Error fetching login logs:', error);
    } finally {
      setFetchingLogs(false);
    }
  };


  // --- Auth Handlers ---

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (!loginUsername.trim() || !loginPassword.trim()) {
      setLoginError('Both username/email and password are required.');
      return;
    }

    try {
      setLoginLoading(true);
      const browser = getBrowserName();
      const os = getOSName();
      const device = getDeviceType();

      // Retrieve public IP dynamically or fallback
      let clientIp = '127.0.0.1';
      try {
        const ipRes = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(1500) });
        if (ipRes.ok) {
          const ipData = await ipRes.json();
          clientIp = ipData.ip;
        }
      } catch (e) {
        console.log('Unable to detect external IP, using local host IP');
      }

      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
          ip_address: clientIp,
          browser,
          os,
          device
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        localStorage.setItem('currentLogId', result.log_id.toString());

        setIsLoggedIn(true);
        setCurrentUser(result.user);
        setCurrentLogId(result.log_id.toString());

        showNotification('success', `Welcome, ${result.user.name}!`);
        setLoginUsername('');
        setLoginPassword('');
        navigate('/');
      } else {
        setLoginError(result.message || 'Invalid username or password.');
      }
    } catch (error) {
      console.error('Login request failed:', error);
      setLoginError('Could not connect to API server. Ensure Laravel is running.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (currentLogId) {
        await fetch(`${API_BASE_URL}/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ log_id: parseInt(currentLogId) })
        });
      }
    } catch (error) {
      console.error('Logout logging error:', error);
    } finally {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('currentLogId');

      setIsLoggedIn(false);
      setCurrentUser(null);
      setCurrentLogId(null);

      showNotification('success', 'Logged out successfully.');
      navigate('/login');
    }
  };

  // --- Branch Forms Handlers ---

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let val = value;

    if (name === 'gst_no') {
      val = value.toUpperCase();
    }

    if (name === 'phone') {
      if (!value.startsWith('+91')) {
        const numbersOnly = value.replace(/[^\d]/g, '');
        if (numbersOnly.startsWith('91')) {
          val = '+' + numbersOnly;
        } else {
          val = '+91' + numbersOnly;
        }
      }
    }

    setFormData({
      ...formData,
      [name]: val
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Branch name is required';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Name must be at least 3 characters long';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Branch address is required';
    } else if (formData.address.trim().length < 10) {
      newErrors.address = 'Address must be at least 10 characters long';
    }

    const phoneRegex = /^\+91[0-9\s-]{10,12}$/;
    if (!formData.phone.trim() || formData.phone.trim() === '+91') {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(formData.phone.trim().replace(/\s+/g, ''))) {
      newErrors.phone = 'Invalid Indian phone number format (needs +91 followed by 10 digits)';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!formData.gst_no.trim()) {
      newErrors.gst_no = 'GST number is required';
    } else if (formData.gst_no.trim().length !== 15) {
      newErrors.gst_no = 'GST number must be exactly 15 characters';
    } else if (!gstRegex.test(formData.gst_no.trim())) {
      newErrors.gst_no = 'Invalid GST format (e.g. 29AAAAA1111A1Z1)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showNotification('error', 'Please correct the validation errors in the form.');
      return;
    }

    try {
      setLoading(true);
      const url = editingId
        ? `${API_BASE_URL}/branches/${editingId}`
        : `${API_BASE_URL}/branches`;
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.status === 200 || response.status === 201) {
        showNotification('success', editingId ? 'Branch updated successfully!' : 'Branch registered successfully!');
        resetForm();
        fetchBranches();
        fetchHistory();
      } else if (response.status === 422) {
        const backendErrors = {};
        if (result.errors) {
          Object.keys(result.errors).forEach((key) => {
            backendErrors[key] = result.errors[key][0];
          });
        }
        setErrors(backendErrors);
        showNotification('error', result.message || 'Validation failed on the server.');
      } else {
        showNotification('error', result.message || 'An error occurred. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      showNotification('error', 'Failed to connect to the Laravel API server.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (branch) => {
    setEditingId(branch.id);
    setFormData({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
      email: branch.email,
      gst_no: branch.gst_no
    });
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleStatus = async (branch) => {
    const newStatus = branch.status === 'active' ? 'inactive' : 'active';
    try {
      const response = await fetch(`${API_BASE_URL}/branches/${branch.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        showNotification('success', `Branch status changed to ${newStatus}!`);
        fetchBranches();
        fetchHistory();
      } else {
        showNotification('error', 'Failed to update branch status.');
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      showNotification('error', 'Network error. Failed to update status.');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      name: '',
      address: '',
      phone: '+91',
      email: '',
      gst_no: ''
    });
    setErrors({});
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const pad = (n) => n.toString().padStart(2, '0');
    const y = date.getFullYear();
    const m = pad(date.getMonth() + 1);
    const d = pad(date.getDate());
    const h = pad(date.getHours());
    const min = pad(date.getMinutes());
    const s = pad(date.getSeconds());
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
  };


  // --- Rendering Paths ---

  if (currentPath === '/login') {
    return (
      <div className="login-page-wrapper">
        <div className="login-card">
          <div className="login-header-group">
            <div className="login-branding-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <h2 className="login-title-text">Branch</h2>
            <p className="login-subtitle-text">Sign in to manage branches & track sessions</p>
          </div>

          {loginError && (
            <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{loginError}</span>
            </div>
          )}

          {notification && (
            <div className={`alert alert-${notification.type === 'success' ? 'success' : 'danger'}`} style={{ marginBottom: '1.5rem' }}>
              <span>{notification.message}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="loginUsername">Username or Email</label>
              <input
                type="text"
                id="loginUsername"
                className="form-input"
                placeholder="e.g., admin"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ position: 'relative' }}>
              <label className="form-label" htmlFor="loginPassword">Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="loginPassword"
                className="form-input"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                style={{ paddingRight: '3.5rem' }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide Password' : 'Show Password'}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loginLoading}
              style={{ marginTop: '1.5rem', width: '100%' }}
            >
              {loginLoading ? (
                <>
                  <span className="spinner"></span>
                  Logging in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- Authenticated Layout ---
  return (
    <div className="app-container">
      {/* Pulse Keyframe Style Block */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 0.4; }
          50% { opacity: 1; }
          100% { opacity: 0.4; }
        }
      `}</style>

      <header className="app-header">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <h1 style={{ margin: 0, fontSize: '2.5rem' }}>BRANCH</h1>
        </div>

        <div className="header-actions-panel">
          <button
            className="history-toggle-btn"
            onClick={() => {
              fetchHistory();
              setShowHistoryModal(true);
            }}
            title="Show Change History Logs"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" style={{ marginRight: '0.25rem' }}>
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.8 2.8a1 1 0 101.414-1.414L11 9.586V6z" clipRule="evenodd" />
            </svg>
            History
          </button>

          <button
            className="history-toggle-btn"
            onClick={() => {
              fetchLoginLogs();
              setShowLoginsModal(true);
            }}
            title="Show User Logins Logs"
            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.15rem' }}>
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            User Logs
          </button>

          {currentUser && (
            <div className="user-profile-badge">
              <span className="user-profile-avatar">
                {currentUser.name.charAt(0)}
              </span>
              <span>{currentUser.name}</span>
            </div>
          )}

          <button
            className="logout-action-btn"
            onClick={handleLogout}
            title="Logout of session"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            Logout
          </button>
        </div>
      </header>

      {notification && (
        <div className={`alert alert-${notification.type === 'success' ? 'success' : 'danger'}`}>
          {notification.type === 'success' ? (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          )}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="dashboard-grid">
        {/* Branch Submission Form */}
        <div className="glass-card">
          <h2 className="card-title">
            {editingId ? 'Edit Branch details' : 'ADD BRANCH'}
          </h2>
          <form onSubmit={handleSubmit} noValidate>
            {/* Branch Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="name">Branch Name</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="e.g., Downtown Executive Office"
                  className={`form-input ${errors.name ? 'is-invalid' : ''}`}
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              {errors.name && (
                <div className="error-message">
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.name}
                </div>
              )}
            </div>

            {/* Address */}
            <div className="form-group">
              <label className="form-label" htmlFor="address">Branch Address</label>
              <div className="input-wrapper">
                <textarea
                  id="address"
                  name="address"
                  placeholder="e.g., 404 Nebula Suites, Outer Ring Road, Bangalore, KA - 560103"
                  className={`form-input textarea ${errors.address ? 'is-invalid' : ''}`}
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                />
              </div>
              {errors.address && (
                <div className="error-message">
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.address}
                </div>
              )}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="phone">Phone Number</label>
              <div className="input-wrapper">
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  placeholder="+91 98765 43210"
                  className={`form-input ${errors.phone ? 'is-invalid' : ''}`}
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
              {errors.phone && (
                <div className="error-message">
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.phone}
                </div>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="e.g., contact.blr@company.com"
                  className={`form-input ${errors.email ? 'is-invalid' : ''}`}
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              {errors.email && (
                <div className="error-message">
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.email}
                </div>
              )}
            </div>

            {/* GST Number */}
            <div className="form-group">
              <label className="form-label" htmlFor="gst_no">GST Identification Number (GSTIN)</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="gst_no"
                  name="gst_no"
                  placeholder="e.g., 29AAAAA1111A1Z1"
                  maxLength={15}
                  className={`form-input ${errors.gst_no ? 'is-invalid' : ''}`}
                  value={formData.gst_no}
                  onChange={handleInputChange}
                  required
                />
              </div>
              {errors.gst_no && (
                <div className="error-message">
                  <svg width="12" height="12" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.gst_no}
                </div>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ flex: 1 }}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Processing...
                  </>
                ) : editingId ? (
                  'Update Branch'
                ) : (
                  'Save Branch Details'
                )}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn"
                  onClick={resetForm}
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--panel-border)',
                    color: 'var(--text-secondary)'
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Branch List Directory */}
        <div className="glass-card">
          <h2 className="card-title">ALL BRANCHES ({branches.length})</h2>

          {fetching ? (
            <div style={{ textAlign: 'center', padding: '3rem 0' }}>
              <span className="spinner" style={{ width: '40px', height: '40px', borderLeftColor: 'var(--accent-primary)' }}></span>
              <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading directory data...</p>
            </div>
          ) : branches.length === 0 ? (
            <div className="empty-state">
              <h3>No Registered Branches</h3>
              <p>Add the first corporate branch using the registry form on the left.</p>
            </div>
          ) : (
            <div className="branches-list-container">
              {branches.map((branch) => (
                <div
                  className={`branch-card ${branch.status === 'inactive' ? 'inactive-branch' : ''}`}
                  key={branch.id}
                >
                  <div className="branch-info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ margin: 0 }}>{branch.name}</h3>
                      <span className={`badge ${branch.status === 'active' ? 'badge-active' : 'badge-inactive'}`}>
                        {branch.status}
                      </span>
                    </div>

                    <div className="branch-details">
                      {/* Address */}
                      <div className="detail-item">
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" style={{ flexShrink: 0, marginTop: '2px' }}>
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        <span>{branch.address}</span>
                      </div>

                      {/* Phone */}
                      <div className="detail-item">
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                        </svg>
                        <span><strong>Phone:</strong> {branch.phone}</span>
                      </div>

                      {/* Email */}
                      <div className="detail-item">
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                        </svg>
                        <span><strong>Email:</strong> {branch.email}</span>
                      </div>

                      {/* Timestamps */}
                      <div className="detail-item timestamps-row">
                        <span><strong>Created:</strong> {formatDateTime(branch.created_at)}</span>
                        {branch.created_at !== branch.updated_at && (
                          <span style={{ marginLeft: '1rem' }}>
                            <strong>Updated:</strong> {formatDateTime(branch.updated_at)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <span className="badge badge-gst">GSTIN: {branch.gst_no}</span>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => handleEditClick(branch)}
                        className="action-btn edit-btn"
                        title="Edit Branch Details"
                      >
                        <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                        Edit
                      </button>

                      <button
                        onClick={() => handleToggleStatus(branch)}
                        className={`action-btn status-btn ${branch.status === 'active' ? 'deactivate' : 'activate'}`}
                        title={branch.status === 'active' ? 'Deactivate Branch' : 'Activate Branch'}
                      >
                        {branch.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>



      {/* History Modal Overlay */}
      {showHistoryModal && (
        <div className="modal-overlay" onClick={() => setShowHistoryModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setShowHistoryModal(false)}
              title="Close History Logs"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            <h2 className="modal-title">Branch Log History</h2>

            {/* Search Input field */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                placeholder="Search by Branch ID or Branch Name..."
                value={historySearchQuery}
                onChange={(e) => setHistorySearchQuery(e.target.value)}
                className="form-input"
                style={{ maxWidth: '400px' }}
              />
              {historySearchQuery && (
                <button
                  onClick={() => setHistorySearchQuery('')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            <div className="table-responsive" style={{ maxHeight: '60vh', overflowY: 'auto', marginTop: '0.5rem' }}>
              {history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-secondary)' }}>
                  No audit logs captured in the database yet.
                </div>
              ) : (
                (() => {
                  const filtered = history.filter((log) => {
                    const q = historySearchQuery.toLowerCase().trim();
                    if (!q) return true;
                    const idMatch = log.branch_id && log.branch_id.toString().includes(q);
                    const nameMatch = log.branch_name && log.branch_name.toLowerCase().includes(q);
                    return idMatch || nameMatch;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-secondary)' }}>
                        No history matches found for "{historySearchQuery}"
                      </div>
                    );
                  }

                  return (
                    <table className="history-table">
                      <thead>
                        <tr>
                          <th>Branch ID</th>
                          <th>Who Updated</th>
                          <th>Update Details</th>
                          <th>Update Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((log) => (
                          <tr key={log.id}>
                            <td className="time-col" style={{ color: 'var(--accent-secondary)' }}>
                              {log.branch_id || 'N/A'}
                            </td>
                            <td className="branch-col">{log.updated_by || 'Admin'}</td>
                            <td className="details-col">
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                <strong style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>
                                  {log.branch_name}
                                </strong>
                                <span className={`badge-action badge-action-${log.action.toLowerCase()}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.35rem' }}>
                                  {log.action}
                                </span>
                              </div>
                              <div>{log.details}</div>
                            </td>
                            <td className="time-col">{formatDateTime(log.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}

      {/* Logins Modal Overlay */}
      {showLoginsModal && (
        <div className="modal-overlay" onClick={() => setShowLoginsModal(false)}>
          <div className="modal-card" style={{ maxWidth: '90%' }} onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close-btn"
              onClick={() => setShowLoginsModal(false)}
              title="Close User Logins Logs"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            <h2 className="modal-title">Security User Logins History</h2>

            {/* Filter controls inside logins modal header */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              {/* Search Bar */}
              <div className="logins-search-bar" style={{ flex: 1, minWidth: '200px' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  type="text"
                  placeholder="Search username, browser, OS..."
                  value={logsSearchQuery}
                  onChange={(e) => setLogsSearchQuery(e.target.value)}
                  className="logins-search-input"
                />
                {logsSearchQuery && (
                  <button
                    onClick={() => setLogsSearchQuery('')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Status filter buttons */}
              <div className="filter-badge-group">
                <button
                  className={`filter-badge-btn ${logsFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setLogsFilter('all')}
                >
                  All
                </button>
                <button
                  className={`filter-badge-btn ${logsFilter === 'success' ? 'active' : ''}`}
                  onClick={() => setLogsFilter('success')}
                >
                  Success
                </button>
                <button
                  className={`filter-badge-btn ${logsFilter === 'failed' ? 'active' : ''}`}
                  onClick={() => setLogsFilter('failed')}
                >
                  Failed
                </button>
              </div>
            </div>

            <div className="table-responsive" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {fetchingLogs ? (
                <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                  <span className="spinner" style={{ width: '40px', height: '40px', borderLeftColor: 'var(--accent-primary)' }}></span>
                  <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading user logins history...</p>
                </div>
              ) : (
                (() => {
                  const filtered = loginLogs.filter((log) => {
                    if (logsFilter === 'success' && log.status.toLowerCase() !== 'success') return false;
                    if (logsFilter === 'failed' && log.status.toLowerCase() !== 'failed') return false;

                    const q = logsSearchQuery.toLowerCase().trim();
                    if (!q) return true;
                    return (
                      (log.username && log.username.toLowerCase().includes(q)) ||
                      (log.status && log.status.toLowerCase().includes(q)) ||
                      (log.ip_address && log.ip_address.toLowerCase().includes(q)) ||
                      (log.browser && log.browser.toLowerCase().includes(q)) ||
                      (log.os && log.os.toLowerCase().includes(q))
                    );
                  });

                  if (filtered.length === 0) {
                    return (
                      <div style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-secondary)' }}>
                        No user login logs found matching search terms.
                      </div>
                    );
                  }

                  return (
                    <table className="logins-table">
                      <thead>
                        <tr>
                          <th>Username</th>
                          <th>IP Address</th>
                          <th>Browser</th>
                          <th>OS</th>
                          <th>Device</th>
                          <th>Status</th>
                          <th>Login Time</th>
                          <th>Logout Time</th>
                          <th>Created At</th>
                          <th>Updated At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((log) => (
                          <tr key={log.id}>
                            <td style={{ fontWeight: '600', color: 'var(--accent-secondary)' }}>
                              {log.username}
                            </td>
                            <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                              {log.ip_address}
                            </td>
                            <td>
                              <div className="table-icon-cell">
                                {log.browser === 'Chrome' && (
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#f59e0b' }}>
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <circle cx="12" cy="12" r="4"></circle>
                                    <line x1="12" y1="8" x2="12" y2="8"></line>
                                  </svg>
                                )}
                                {log.browser === 'Edge' && (
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#0ea5e9' }}>
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path>
                                  </svg>
                                )}
                                {log.browser !== 'Chrome' && log.browser !== 'Edge' && (
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-secondary)' }}>
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="2" y1="12" x2="22" y2="12"></line>
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                                  </svg>
                                )}
                                <span>{log.browser}</span>
                              </div>
                            </td>
                            <td>{log.os}</td>
                            <td>
                              <span className="device-badge">
                                {log.device === 'Mobile' ? (
                                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                                    <line x1="12" y1="18" x2="12" y2="18"></line>
                                  </svg>
                                ) : log.device === 'Tablet' ? (
                                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
                                    <line x1="12" y1="18" x2="12" y2="18"></line>
                                  </svg>
                                ) : (
                                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                                    <line x1="8" y1="21" x2="16" y2="21"></line>
                                    <line x1="12" y1="17" x2="12" y2="21"></line>
                                  </svg>
                                )}
                                {log.device}
                              </span>
                            </td>
                            <td>
                              <span className={`badge-status badge-status-${log.status.toLowerCase()}`}>
                                {log.status === 'Success' ? (
                                  <>
                                    <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    Success
                                  </>
                                ) : (
                                  <>
                                    <svg width="11" height="11" viewBox="0 0 20 20" fill="currentColor">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    Failed
                                  </>
                                )}
                              </span>
                            </td>
                            <td style={{ fontSize: '0.9rem', fontFamily: 'monospace' }}>{formatDateTime(log.login_time)}</td>
                            <td style={{ fontSize: '0.9rem', fontFamily: 'monospace' }}>
                              {log.logout_time ? (
                                formatDateTime(log.logout_time)
                              ) : log.status === 'Success' ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--success)', fontWeight: '600', fontSize: '0.85rem' }}>
                                  <span style={{
                                    display: 'inline-block',
                                    width: '8px',
                                    height: '8px',
                                    borderRadius: '50%',
                                    background: 'var(--success)',
                                    boxShadow: '0 0 8px var(--success)',
                                    animation: 'pulse 1.5s infinite'
                                  }}></span>
                                  Active Session
                                </span>
                              ) : (
                                <span style={{ color: 'var(--text-secondary)' }}>N/A</span>
                              )}
                            </td>
                            <td style={{ fontSize: '0.9rem', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                              {formatDateTime(log.created_at)}
                            </td>
                            <td style={{ fontSize: '0.9rem', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                              {formatDateTime(log.updated_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
