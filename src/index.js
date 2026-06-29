import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { HashRouter } from 'react-router-dom';

// Suppress ResizeObserver loop errors in development mode overlay
const resizeObserverErr = 'ResizeObserver loop';
window.addEventListener('error', (e) => {
  if (e.message && (e.message.includes(resizeObserverErr) || e.message.includes('ResizeObserver loop completed with undelivered notifications') || e.message.includes('ResizeObserver loop limit exceeded'))) {
    e.stopImmediatePropagation();
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <HashRouter>
      <App />
    </HashRouter>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
