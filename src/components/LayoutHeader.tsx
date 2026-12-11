import { useEffect, useState } from 'react';
import { Check, Globe, Menu, X } from 'lucide-react';
import type { ComplexityMode, Language, SectorTopicId } from '../types/ui';
import { LANGUAGE_OPTIONS, t } from '../utils/i18n';

export type ActiveView = 'budget' | 'impact' | 'impeachment';

interface LayoutHeaderProps {
  activeView: ActiveView;
  activeSector: SectorTopicId | null;
  onSelectView: (view: ActiveView) => void;
  onSelectSector: (sector: SectorTopicId) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  mode: ComplexityMode;
  onChangeMode: (mode: ComplexityMode) => void;
}

export function LayoutHeader({
  activeView,
  activeSector,
  onSelectView,
  onSelectSector,
  language,
  onChangeLanguage,
  mode,
  onChangeMode,
}: LayoutHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const simple = mode === 'simple';

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const brandTitle = t(language, {
    fil: 'Badyet 2027 PH',
    ceb: 'Badyet 2027 PH',
    ilo: 'Badyet 2027 PH',
    en: 'PH Budget Tracker',
  });

  const primaryNav = [
    {
      key: 'budget',
      label: simple
        ? t(language, {
            fil: 'Badyet 2027',
            ceb: 'Badyet 2027',
            ilo: 'Badyet 2027',
            en: 'Budget 2027',
          })
        : t(language, {
            fil: 'FY2027 Badyet',
            ceb: 'FY2027 Badyet',
            ilo: 'FY2027 Badyet',
            en: 'FY2027 Budget',
          }),
      desc: t(language, {
        fil: 'Buod ng pambansang badyet',
        ceb: 'Sumada sa nasudnong badyet',
        ilo: 'Pakabuklan ti nasional a badyet',
        en: 'National budget overview',
      }),
      active: activeView === 'budget' && activeSector === null,
      onClick: () => {
        setMenuOpen(false);
        onSelectView('budget');
      },
    },
    {
      key: 'impact',
      label: t(language, {
        fil: 'Epekto ng Badyet',
        ceb: 'Epekto sa Badyet',
        ilo: 'Epekto ti Badyet',
        en: 'Budget Impact',
      }),
      desc: t(language, {
        fil: 'Paano ito nakakaapekto sa pang-araw-araw',
        ceb: 'Giunsa kini makaapekto sa adlaw-adlaw',
        ilo: 'Kasano a makaapekto iti inaldaw',
        en: 'How changes affect daily life',
      }),
      active: activeView === 'impact',
      onClick: () => {
        setMenuOpen(false);
        onSelectView('impact');
      },
    },
    {
      key: 'districts',
      label: simple
        ? t(language, {
            fil: 'Ang Lugar Mo',
            ceb: 'Imong Lugar',
            ilo: 'Ti Lugarmo',
            en: 'Your Area',
          })
        : 'District Records',
      desc: t(language, {
        fil: 'Distrito, pondo ng DPWH, at boto',
        ceb: 'Distrito, pondo sa DPWH, ug boto',
        ilo: 'Distrito, pondo ti DPWH, ken butos',
        en: 'District DPWH allocations & votes',
      }),
      active: activeView === 'impeachment',
      onClick: () => {
        setMenuOpen(false);
        onSelectView('impeachment');
      },
    },
  ];

  const sectorNav = [
    {
      key: 'doh',
      label: t(language, {
        fil: 'DOH (Kalusugan)',
        ceb: 'DOH (Panglawas)',
        ilo: 'DOH (Salun-at)',
        en: 'DOH (Health)',
      }),
      desc: t(language, {
        fil: 'Ospital at health center',
        ceb: 'Ospital ug health center',
        ilo: 'Ospital ken health center',
        en: 'Hospitals & health centers',
      }),
      active: activeView === 'budget' && activeSector === 'doh',
      onClick: () => {
        setMenuOpen(false);
        onSelectSector('doh');
      },
    },
    {
      key: 'agriculture',
      label: t(language, {
        fil: 'Agrikultura (DA)',
        ceb: 'Agrikultura (DA)',
        ilo: 'Agrikultura (DA)',
        en: 'Agriculture (DA)',
      }),
      desc: t(language, {
        fil: 'Magsasaka at farm-to-market roads',
        ceb: 'Mag-uuma ug farm-to-market roads',
        ilo: 'Mannalon ken farm-to-market roads',
        en: 'Farmers & farm-to-market roads',
      }),
      active: activeView === 'budget' && activeSector === 'agriculture',
      onClick: () => {
        setMenuOpen(false);
        onSelectSector('agriculture');
      },
    },
    {
      key: 'irrigation',
      label: t(language, {
        fil: 'Patubig (NIA)',
        ceb: 'Patubig (NIA)',
        ilo: 'Padanum (NIA)',
        en: 'Irrigation (NIA)',
      }),
      desc: t(language, {
        fil: 'Mga proyektong patubig sa bukid',
        ceb: 'Mga proyektong patubig sa uma',
        ilo: 'Dagiti proyekto ti padanum iti talon',
        en: 'National irrigation projects',
      }),
      active: activeView === 'budget' && activeSector === 'irrigation',
      onClick: () => {
        setMenuOpen(false);
        onSelectSector('irrigation');
      },
    },
  ];

  const allDesktopNav = [...primaryNav, ...sectorNav];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="flex h-14 items-center justify-between gap-3 xl:gap-5">
            {/* Left: Brand */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onSelectView('budget');
              }}
              className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              <picture className="shrink-0">
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                  src="/logo.png"
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 object-contain"
                />
              </picture>
              <span>{brandTitle}</span>
            </button>

            {/* Center: Desktop Nav (xl+) */}
            <nav
              aria-label="Primary views"
              className="hidden items-center gap-5 xl:flex"
            >
              {allDesktopNav.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  aria-current={item.active ? 'page' : undefined}
                  className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                    item.active
                      ? 'text-slate-950'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {item.label}
                  {item.active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-slate-950"
                    />
                  )}
                </button>
              ))}
            </nav>

            {/* Right: Desktop/Tablet Switchers (sm+) + Hamburger Button (<xl) */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden items-center gap-2 sm:flex">
                <label className="relative inline-flex items-center">
                  <Globe
                    className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500"
                    aria-hidden="true"
                  />
                  <select
                    value={language}
                    onChange={(e) => onChangeLanguage(e.target.value as Language)}
                    aria-label={t(language, {
                      fil: 'Wika',
                      ceb: 'Pinulongan',
                      ilo: 'Pagsasao',
                      en: 'Language',
                    })}
                    className="h-9 rounded-lg border border-slate-200 bg-slate-100 pr-7 pl-8 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-200/70 focus:border-blue-600 focus:bg-white focus:outline-none"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div
                  role="group"
                  aria-label={t(language, {
                    fil: 'Antas ng detalye',
                    ceb: 'Antas sa detalye',
                    ilo: 'Tukad ti detalye',
                    en: 'Detail level',
                  })}
                  className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onChangeMode('simple')}
                    aria-pressed={simple}
                    className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      simple
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    Simple
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('detailed')}
                    aria-pressed={!simple}
                    className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      !simple
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {t(language, {
                      fil: 'Detalyado',
                      ceb: 'Detalyado',
                      ilo: 'Detalyado',
                      en: 'Detailed',
                    })}
                  </button>
                </div>
              </div>

              {/* Hamburger Button (<xl) */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-menu"
                aria-label={t(language, {
                  fil: 'Buksan ang menu',
                  ceb: 'Ablihi ang menu',
                  ilo: 'Lukatan ti menu',
                  en: 'Open menu',
                })}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 xl:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile & Tablet Navigation Overlay (<xl) */}
      {menuOpen && (
        <div
          id="mobile-nav-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t(language, {
            fil: 'Menu ng nabigasyon',
            ceb: 'Menu sa nabigasyon',
            ilo: 'Menu ti nabigasion',
            en: 'Navigation menu',
          })}
          className="fixed inset-0 z-50 flex flex-col bg-white xl:hidden"
        >
          {/* Overlay Top Bar */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-100 px-4 sm:px-6">
            <div className="inline-flex items-center gap-2.5">
              <picture className="shrink-0">
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                  src="/logo.png"
                  alt=""
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
              </picture>
              <span className="font-display text-base font-bold tracking-tight text-slate-950">
                {brandTitle}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t(language, {
                fil: 'Isara ang menu',
                ceb: 'Isira ang menu',
                ilo: 'Iserra ti menu',
                en: 'Close menu',
              })}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Editorial Navigation List */}
          <nav
            aria-label="Mobile navigation"
            className="flex-1 overflow-y-auto px-5 py-6 sm:px-8"
          >
            {/* Section 1: Main Pages */}
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {t(language, {
                  fil: 'Pangunahin',
                  ceb: 'Panguna',
                  ilo: 'Kangrunaan',
                  en: 'Overview',
                })}
              </p>
              <div className="mt-2 divide-y divide-slate-100">
                {primaryNav.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={item.onClick}
                    aria-current={item.active ? 'page' : undefined}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors"
                  >
                    <div>
                      <div
                        className={`font-display text-lg font-semibold ${
                          item.active ? 'text-blue-600' : 'text-slate-900'
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {item.desc}
                      </div>
                    </div>
                    {item.active && (
                      <Check
                        className="h-5 w-5 shrink-0 text-blue-600"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Section 2: Dedicated Sector Pages */}
            <div className="mt-7">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {t(language, {
                  fil: 'Mga Sektor',
                  ceb: 'Mga Sektor',
                  ilo: 'Dagiti Sektor',
                  en: 'Sectors',
                })}
              </p>
              <div className="mt-2 divide-y divide-slate-100">
                {sectorNav.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={item.onClick}
                    aria-current={item.active ? 'page' : undefined}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors"
                  >
                    <div>
                      <div
                        className={`font-display text-lg font-semibold ${
                          item.active ? 'text-blue-600' : 'text-slate-900'
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {item.desc}
                      </div>
                    </div>
                    {item.active && (
                      <Check
                        className="h-5 w-5 shrink-0 text-blue-600"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </nav>

          {/* Calm Bottom Preferences Bar (4 Languages + Simple/Detalyado) */}
          <div className="shrink-0 space-y-4 border-t border-slate-100 bg-slate-50/80 px-5 py-5 sm:px-8">
            <div>
              <span className="block text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {t(language, {
                  fil: 'Wika',
                  ceb: 'Pinulongan',
                  ilo: 'Pagsasao',
                  en: 'Language',
                })}
              </span>
              <div
                role="group"
                aria-label="Language"
                className="mt-2 grid grid-cols-4 gap-1 rounded-lg bg-slate-200/70 p-0.5"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => onChangeLanguage(opt.code)}
                      aria-pressed={active}
                      className={`min-h-9 rounded-md px-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {t(language, {
                  fil: 'Detalye',
                  ceb: 'Detalye',
                  ilo: 'Detalye',
                  en: 'View',
                })}
              </span>
              <div
                role="group"
                aria-label="Detail level"
                className="mt-2 grid grid-cols-2 rounded-lg bg-slate-200/70 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeMode('simple')}
                  aria-pressed={simple}
                  className={`min-h-9 rounded-md text-xs font-semibold transition-all ${
                    simple
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode('detailed')}
                  aria-pressed={!simple}
                  className={`min-h-9 rounded-md text-xs font-semibold transition-all ${
                    !simple
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t(language, {
                    fil: 'Detalyado',
                    ceb: 'Detalyado',
                    ilo: 'Detalyado',
                    en: 'Detailed',
                  })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
