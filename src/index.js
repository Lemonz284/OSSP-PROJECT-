import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import ProcessSyncSimulator from './ProcessSyncSimulator';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ProcessSyncSimulator />
  </React.StrictMode>
);