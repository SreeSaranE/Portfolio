import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import NavigationBar from './components/navigation/NavigationBar';
import Footer from './components/footer/Footer';
import HomePage from './components/home-page/HomePage';
import IntroSplash from './components/onboarding/IntroSplash';

const ProjectPage = lazy(() => import('./components/project-page/ProjectPage'));
const ShelfPage = lazy(() => import('./components/shelf-page/ShelfPage'));

const INTRO_STORAGE_KEY = 'portfolio-intro-seen';

function shouldShowIntro(): boolean {
  try {
    return sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  const [showIntro, setShowIntro] = useState<boolean>(shouldShowIntro);
  const [siteRevealed, setSiteRevealed] = useState<boolean>(() => !shouldShowIntro());

  const handleReveal = useCallback(() => {
    setSiteRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setSiteRevealed(true);
    setShowIntro(false);
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      {showIntro && (
        <IntroSplash onReveal={handleReveal} onComplete={handleIntroComplete} />
      )}
      <div
        className={`site-frame ${siteRevealed ? 'is-revealed' : 'is-hidden'}`}
        aria-hidden={!siteRevealed}
      >
        <NavigationBar />
        <main className="site-main">
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/works" element={<ProjectPage />} />
              <Route path="/work" element={<Navigate to="/works" replace />} />
              <Route path="/shelf" element={<ShelfPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
