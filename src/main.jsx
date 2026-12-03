import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SiteProvider } from './site/SiteContext.jsx';
import Home from './site/Home.jsx';
import BlogIndex from './site/BlogIndex.jsx';
import BlogPost from './site/BlogPost.jsx';
import SiteLayout from './site/SiteLayout.jsx';
import NotFound from './site/NotFound.jsx';
import './styles.css';

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route
          path="/remote/*"
          element={
            <Suspense fallback={<div className="admin-loading">Loading admin…</div>}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route
          element={
            <SiteProvider>
              <SiteLayout />
            </SiteProvider>
          }
        >
          <Route index element={<Home />} />
          <Route path="blog" element={<BlogIndex />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
