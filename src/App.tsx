import { useState, useCallback, useEffect, useRef } from 'react';
import { Switch, Route, Router as WouterRouter } from 'wouter';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';
import PortfolioModal from '@/components/PortfolioModal';
import Marketplace from '@/pages/Marketplace';
import Dashboard from '@/pages/Dashboard';
import Wallet from '@/pages/Wallet';
import ProjectDetail from '@/pages/ProjectDetail';
import { auth as authApi, projects as projectsApi, investments as investmentsApi, AuthUser, ApiProject, ApiInvestment } from '@/api';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

type AuthModalMode = 'signup' | 'signin' | null;

function App() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [investments, setInvestments] = useState<ApiInvestment[]>([]);
  const [authModal, setAuthModal] = useState<AuthModalMode>(null);
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const pendingInvestCb = useRef<(() => void) | null>(null);

  useEffect(() => {
    authApi.me().then(setAuthUser).catch(() => null).finally(() => setAuthLoaded(true));
    loadProjects();
  }, []);

  useEffect(() => {
    if (authUser) loadInvestments();
    else setInvestments([]);
  }, [authUser]);

  const loadProjects = useCallback(async () => {
    try { setProjects(await projectsApi.list()); } catch {}
  }, []);

  const loadInvestments = useCallback(async () => {
    try { setInvestments(await investmentsApi.me()); } catch {}
  }, []);

  function handleAuth(user: AuthUser) {
    setAuthUser(user);
    setAuthModal(null);
    loadProjects();
    loadInvestments();
  }

  async function handleSignOut() {
    try { await authApi.logout(); } catch {}
    setAuthUser(null);
    setInvestments([]);
  }

  // Called by pages when the user tries to invest.
  // If no portfolio yet, shows the portfolio gate first, then calls the callback.
  function requirePortfolio(onReady: () => void) {
    if (!authUser) {
      setAuthModal('signup');
      return;
    }
    if (!authUser.portfolioSubmitted) {
      pendingInvestCb.current = onReady;
      setShowPortfolioModal(true);
      return;
    }
    onReady();
  }

  function handlePortfolioSubmitted(user: AuthUser) {
    setAuthUser(user);
    setShowPortfolioModal(false);
    const cb = pendingInvestCb.current;
    pendingInvestCb.current = null;
    if (cb) cb();
  }

  if (!authLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#C8DCF0' }}>
        <div className="w-8 h-8 rounded-full border-2 border-[#1a3654]/20 border-t-[#1a3654]/60 animate-spin" />
      </div>
    );
  }

  return (
    <WouterRouter base={base}>
      <div className="flex flex-col min-h-screen">
        <Nav
          base={base}
          auth={authUser}
          onSignUp={() => setAuthModal('signup')}
          onSignIn={() => setAuthModal('signin')}
          onSignOut={handleSignOut}
        />
        <main className="flex-1">
          <Switch>
            <Route path="/">
              <Marketplace
                projects={projects}
                onProjectsChange={loadProjects}
                onSignUp={() => setAuthModal('signup')}
                auth={authUser}
                requirePortfolio={requirePortfolio}
              />
            </Route>
            <Route path="/projects/:id">
              {(params) => (
                <ProjectDetail
                  id={params.id}
                  auth={authUser}
                  onSignUp={() => setAuthModal('signup')}
                  requirePortfolio={requirePortfolio}
                  onInvestmentMade={() => { loadProjects(); loadInvestments(); }}
                />
              )}
            </Route>
            <Route path="/dashboard">
              <Dashboard onProjectAdded={loadProjects} auth={authUser} onSignUp={() => setAuthModal('signup')} />
            </Route>
            <Route path="/wallet">
              <Wallet investments={investments} auth={authUser} onSignUp={() => setAuthModal('signup')} />
            </Route>
            <Route>
              <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#C8DCF0' }}>
                <div className="text-center">
                  <p className="font-serif text-4xl text-[#1a3654]/20 mb-3">Page not found</p>
                  <a href={`${base}/`} className="font-syne text-xs text-[#4A8EC2] underline underline-offset-2">Back to Marketplace</a>
                </div>
              </div>
            </Route>
          </Switch>
        </main>
        <Footer />
      </div>

      {authModal && (
        <AuthModal mode={authModal} onClose={() => setAuthModal(null)} onAuth={handleAuth} />
      )}
      {showPortfolioModal && (
        <PortfolioModal
          onClose={() => { setShowPortfolioModal(false); pendingInvestCb.current = null; }}
          onSubmitted={handlePortfolioSubmitted}
        />
      )}
    </WouterRouter>
  );
}

export default App;
