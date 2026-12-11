import { useCallback, useEffect, useState } from 'react';
import { DataFooter } from './components/DataFooter';
import { ErrorPanel, LoadingSkeleton } from './components/DataStateView';
import { type ActiveView, LayoutHeader } from './components/LayoutHeader';
import { BudgetProgressionView } from './components/budget/BudgetProgressionView';
import { ImpactView } from './components/budget/ImpactView';
import { SectorDetailView } from './components/budget/SectorDetailView';
import { SimpleBudgetView } from './components/budget/SimpleBudgetView';
import { DistrictProjectsView } from './components/impeachment/DistrictProjectsView';
import { ImpeachmentDistrictsView } from './components/impeachment/ImpeachmentDistrictsView';
import { SimpleImpeachmentView } from './components/impeachment/SimpleImpeachmentView';
import { fetchAllBudgetData } from './services/bettergov';
import type { BudgetBundle } from './types/budget';
import type {
  ComplexityMode,
  DetailedJumpTarget,
  Language,
  SectorTopicId,
} from './types/ui';
import { getHtmlLang } from './utils/i18n';

interface AppRoute {
  view: ActiveView;
  sector: SectorTopicId | null;
  districtId: string | null;
}

function readInitialRoute(): AppRoute {
  if (typeof window === 'undefined') {
    return { view: 'budget', sector: null, districtId: null };
  }
  const rawPath = window.location.pathname;
  const path = rawPath.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const target = `${path} ${hash}`;

  if (
    path === '/epekto' ||
    path.startsWith('/epekto/') ||
    path === '/impact' ||
    path.startsWith('/impact/') ||
    hash.includes('epekto') ||
    hash.includes('impact')
  ) {
    return { view: 'impact', sector: null, districtId: null };
  }
  if (path.startsWith('/districts/')) {
    const rawId = rawPath.slice('/districts/'.length).replace(/\/+$/, '');
    if (rawId) {
      let decodedId = rawId;
      try {
        decodedId = decodeURIComponent(rawId);
      } catch {
        decodedId = rawId;
      }
      return { view: 'impeachment', sector: null, districtId: decodedId };
    }
    return { view: 'impeachment', sector: null, districtId: null };
  }
  if (
    path === '/districts' ||
    target.includes('district-votes') ||
    target.includes('impeachment')
  ) {
    return { view: 'impeachment', sector: null, districtId: null };
  }
  if (path === '/doh' || path.startsWith('/doh/') || hash.includes('doh')) {
    return { view: 'budget', sector: 'doh', districtId: null };
  }
  if (
    path === '/agriculture' ||
    path.startsWith('/agriculture/') ||
    hash.includes('agriculture')
  ) {
    return { view: 'budget', sector: 'agriculture', districtId: null };
  }
  if (
    path === '/irrigation' ||
    path.startsWith('/irrigation/') ||
    hash.includes('irrigation')
  ) {
    return { view: 'budget', sector: 'irrigation', districtId: null };
  }
  return { view: 'budget', sector: null, districtId: null };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(readInitialRoute);
  const [language, setLanguage] = useState<Language>('fil');
  const [mode, setMode] = useState<ComplexityMode>('simple');
  const [jumpTarget, setJumpTarget] = useState<DetailedJumpTarget | null>(null);
  const [bundle, setBundle] = useState<BudgetBundle | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const navigateTo = useCallback((nextRoute: AppRoute, path: string) => {
    setRoute(nextRoute);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    document.documentElement.lang = getHtmlLang(language);
  }, [language]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readInitialRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectView = useCallback(
    (view: ActiveView) => {
      setJumpTarget(null);
      const nextPath =
        view === 'impeachment' ? '/districts' : view === 'impact' ? '/epekto' : '/';
      navigateTo({ view, sector: null, districtId: null }, nextPath);
    },
    [navigateTo]
  );

  const handleOpenSector = useCallback(
    (sector: SectorTopicId) => {
      setJumpTarget(null);
      navigateTo({ view: 'budget', sector, districtId: null }, `/${sector}`);
    },
    [navigateTo]
  );

  const handleOpenDistrict = useCallback(
    (districtId: string) => {
      setJumpTarget(null);
      navigateTo(
        { view: 'impeachment', sector: null, districtId },
        `/districts/${encodeURIComponent(districtId)}`
      );
    },
    [navigateTo]
  );

  const handleChangeMode = useCallback((nextMode: ComplexityMode) => {
    setJumpTarget(null);
    setMode(nextMode);
  }, []);

  const handleOpenDetailedBudget = useCallback(
    (target?: DetailedJumpTarget) => {
      setMode('detailed');
      setJumpTarget(target ? { ...target } : null);
      setRoute({ view: 'budget', sector: null, districtId: null });
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
      }
      if (!target) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const handleOpenDetailedImpeachment = useCallback(() => {
    setMode('detailed');
    navigateTo({ view: 'impeachment', sector: null, districtId: null }, '/districts');
  }, [navigateTo]);

  const handleOpenSimple = useCallback(() => {
    setJumpTarget(null);
    setMode('simple');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchAllBudgetData(controller.signal)
      .then((data) => {
        setBundle(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Network error while fetching BetterGov.ph public budget endpoints.';
        setError(message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadToken]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <LayoutHeader
        activeView={route.view}
        activeSector={route.sector}
        onSelectView={handleSelectView}
        onSelectSector={handleOpenSector}
        language={language}
        onChangeLanguage={setLanguage}
        mode={mode}
        onChangeMode={handleChangeMode}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 pt-8 pb-4 sm:px-6 lg:px-10">
        {loading && !bundle ? (
          <LoadingSkeleton />
        ) : error && !bundle ? (
          <div className="py-16">
            <ErrorPanel
              message={error}
              onRetry={() => setReloadToken((n) => n + 1)}
            />
          </div>
        ) : bundle ? (
          route.view === 'impact' ? (
            <ImpactView
              bundle={bundle}
              language={language}
              onOpenDetailed={handleOpenDetailedBudget}
              onOpenDistricts={() => handleSelectView('impeachment')}
              onOpenSector={handleOpenSector}
              onBackToBudget={() => handleSelectView('budget')}
            />
          ) : route.view === 'budget' ? (
            route.sector ? (
              <SectorDetailView
                bundle={bundle}
                sector={route.sector}
                language={language}
                mode={mode}
                onBackToBudget={() => handleSelectView('budget')}
                onSelectSector={handleOpenSector}
                onOpenFullDetailedBudget={() => handleOpenDetailedBudget()}
              />
            ) : mode === 'simple' ? (
              <SimpleBudgetView
                bundle={bundle}
                language={language}
                onOpenDetailed={handleOpenDetailedBudget}
                onOpenImpact={() => handleSelectView('impact')}
                onOpenDistricts={() => handleSelectView('impeachment')}
                onOpenSector={handleOpenSector}
              />
            ) : (
              <BudgetProgressionView
                bundle={bundle}
                language={language}
                jumpTarget={jumpTarget}
                onOpenSimple={handleOpenSimple}
              />
            )
          ) : route.districtId ? (
            <DistrictProjectsView
              districtId={route.districtId}
              bundle={bundle}
              language={language}
              mode={mode}
              onBack={() => handleSelectView('impeachment')}
              onSelectDistrict={handleOpenDistrict}
            />
          ) : mode === 'simple' ? (
            <SimpleImpeachmentView
              bundle={bundle}
              language={language}
              onOpenDetailed={handleOpenDetailedImpeachment}
              onOpenDistrict={handleOpenDistrict}
            />
          ) : (
            <ImpeachmentDistrictsView
              bundle={bundle}
              language={language}
              onOpenSimple={handleOpenSimple}
              onOpenDistrict={handleOpenDistrict}
            />
          )
        ) : null}
      </main>

      <DataFooter senateBuiltAt={bundle?.overview.built_at} />
    </div>
  );
}
