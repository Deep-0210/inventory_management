import React from 'react';
import ReactDOM from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Provider } from 'react-redux';
import App from './App';
import store from './Store/Index';
import './index.css';

const container = document.getElementById('root');
if (!container) throw new Error('The application root is missing');

ReactDOM.createRoot(container).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
      {process.env.NODE_ENV === 'production' && <Analytics />}
      {process.env.NODE_ENV === 'production' && <SpeedInsights />}
    </Provider>
  </React.StrictMode>
);
