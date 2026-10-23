import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import NavigationBar from './components/navigation/NavigationBar';
import Footer from './components/footer/Footer';
import HomePage from './components/home-page/HomePage';
import ProjectPage from './components/project-page/ProjectPage';
import ShelfPage from './components/shelf-page/ShelfPage';
import { ThemeProvider } from './context/ThemeContext';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ScrollToTop />
        <div className="site-frame">
          <NavigationBar />
          <main className="site-main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/works" element={<ProjectPage />} />
              <Route path="/work" element={<Navigate to="/works" replace />} />
              <Route path="/shelf" element={<ShelfPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;