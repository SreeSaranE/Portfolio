import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import NavigationBar from './components/navigation/NavigationBar';
import Footer from './components/footer/Footer';
import HomePage from './components/home-page/HomePage';
import ProjectDetailPage from './components/project-page/ProjectDetailPage';

const ProjectPage = lazy(() => import('./components/project-page/ProjectPage'));
const ShelfPage = lazy(() => import('./components/shelf-page/ShelfPage'));

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={null}>
      <div key={location.pathname} className="page-transition">
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/works" element={<ProjectPage />} />
          <Route path="/works/:slug" element={<ProjectDetailPage />} />
          <Route path="/work" element={<Navigate to="/works" replace />} />
          <Route path="/shelf" element={<ShelfPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Suspense>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="site-frame">
        <NavigationBar />
        <main className="site-main">
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
