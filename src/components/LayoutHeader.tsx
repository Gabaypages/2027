import { useEffect, useState } from 'react';
import { Check, Globe, Menu, X } from 'lucide-react';
import type { AppScope, ComplexityMode, Language, SectorTopicId } from '../types/ui';
import { LANGUAGE_OPTIONS, t } from '../utils/i18n';

export type ActiveView = 'pangasinan' | 'budget' | 'impact' | 'impeachment';

interface LayoutHeaderProps {
  scope: AppScope;
  onChangeScope: (scope: AppScope) => void;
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
  scope,
  onChangeScope,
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

  const brandTitle =
    scope === 'pangasinan'
      ? t(language, {
          fil: 'Badyet 2027 · Pangasinan',
          pag: 'Badyet 2027 · Pangasinan',
          ceb: 'Badyet 2027 · Pangasinan',
          ilo: 'Badyet 2027 · Pangasinan',
          en: 'Pangasinan Budget 2027',
        })
      : t(language, {
          fil: 'Badyet 2027 PH',
          pag: 'Badyet 2027 PH',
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
            pag: 'Badyet 2027',
            ceb: 'Badyet 2027',
            ilo: 'Badyet 2027',
            en: 'Budget 2027',
          })
        : t(language, {
            fil: 'FY2027 Badyet',
            pag: 'FY2027 Badyet',
            ceb: 'FY2027 Badyet',
            ilo: 'FY2027 Badyet',
            en: 'FY2027 Budget',
          }),
      desc: t(language, {
        fil: 'Buod ng pambansang badyet (₱6.9T)',
        pag: 'Pakabuklan na nasyonal ya badyet (₱6.9T)',
        ceb: 'Sumada sa nasudnong badyet (₱6.9T)',
        ilo: 'Pakabuklan ti nasional a badyet (₱6.9T)',
        en: 'Overview across ₱6.9T spending',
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
        pag: 'Epekto na Badyet',
        ceb: 'Epekto sa Badyet',
        ilo: 'Epekto ti Badyet',
        en: 'Budget Impact',
      }),
      desc: t(language, {
        fil: 'Paano ito nakakaapekto sa pang-araw-araw',
        pag: 'Panon iyan makaapekto ed inagew-agew',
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
            fil: 'Buong Pilipinas (318)',
            pag: 'Amin ya Distrito (318)',
            ceb: 'Tibuok Pilipinas (318)',
            ilo: 'Intero a Pagilian (318)',
            en: 'All PH Districts (318)',
          })
        : 'All 318 Districts',
      desc: t(language, {
        fil: 'Lahat ng distrito, DPWH DEO, at boto',
        pag: 'Amin a distrito, DPWH DEO, tan botos',
        ceb: 'Tanang distrito, DPWH DEO, ug boto',
        ilo: 'Amin a distrito, DPWH DEO, ken butos',
        en: 'All 318 PH seats, DPWH DEOs & votes',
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
        pag: 'DOH (Abig na Laman)',
        ceb: 'DOH (Panglawas)',
        ilo: 'DOH (Salun-at)',
        en: 'DOH (Health)',
      }),
      desc: t(language, {
        fil: 'Ospital at health center',
        pag: 'Ospital tan health center',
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
        pag: 'Agrikultura (DA)',
        ceb: 'Agrikultura (DA)',
        ilo: 'Agrikultura (DA)',
        en: 'Agriculture (DA)',
      }),
      desc: t(language, {
        fil: 'Magsasaka at farm-to-market roads',
        pag: 'Dumaralos tan farm-to-market roads',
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
        pag: 'Panagparanum (NIA)',
        ceb: 'Patubig (NIA)',
        ilo: 'Padanum (NIA)',
        en: 'Irrigation (NIA)',
      }),
      desc: t(language, {
        fil: 'Mga proyektong patubig sa bukid',
        pag: 'Saray proyekton panagparanum ed uma',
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

  const allNationalNav = [...primaryNav, ...sectorNav];

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-30 border-b-[3px] border-[#01407f] bg-white/95 backdrop-blur-sm shadow-[0_4px_16px_rgba(1,64,127,0.06)]">
        <div className="mx-auto max-w-[1600px] px-3 sm:px-6 lg:px-10">
          <div className="flex h-15 items-center justify-between gap-2 xl:gap-4">
            {/* Left: Brand + Scope Switcher */}
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  if (scope === 'pangasinan') {
                    onSelectView('pangasinan');
                  } else {
                    onSelectView('budget');
                  }
                }}
                className="inline-flex items-center gap-2 font-display text-sm sm:text-base font-extrabold tracking-tight text-[#01407f] whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a6fd1]"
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
                <span className="hidden sm:inline">{brandTitle}</span>
                <span className="hidden min-[430px]:inline sm:hidden">Badyet 2027</span>
              </button>

              {/* Prominent Pangasinan | Nasyonal PH Toggle */}
              <div
                role="group"
                aria-label={t(language, {
                  fil: 'Sakop ng datos',
                  pag: 'Sakop na datos',
                  ceb: 'Sakop sa datos',
                  ilo: 'Sakop ti datos',
                  en: 'Data scope',
                })}
                className="inline-flex items-center gap-0.5 rounded-full border border-[#dbe3ec] bg-[#e8eef4] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onChangeScope('pangasinan');
                  }}
                  aria-pressed={scope === 'pangasinan'}
                  className={`inline-flex min-h-8 items-center rounded-full px-2.5 sm:px-3 py-1 text-xs font-display font-bold whitespace-nowrap shrink-0 transition-colors ${
                    scope === 'pangasinan'
                      ? 'bg-[#01407f] text-white shadow-xs'
                      : 'text-[#4b5b6b] hover:text-[#01407f]'
                  }`}
                >
                  <span>Pangasinan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onChangeScope('national');
                  }}
                  aria-pressed={scope === 'national'}
                  className={`inline-flex min-h-8 items-center rounded-full px-2.5 sm:px-3 py-1 text-xs font-display font-bold whitespace-nowrap shrink-0 transition-colors ${
                    scope === 'national'
                      ? 'bg-[#01407f] text-white shadow-xs'
                      : 'text-[#4b5b6b] hover:text-[#01407f]'
                  }`}
                >
                  {t(language, {
                    fil: 'Nasyonal',
                    pag: 'Nasyonal',
                    ceb: 'Nasudnon',
                    ilo: 'Nasional',
                    en: 'National',
                  })}
                </button>
              </div>
            </div>

            {/* Center: Desktop Nav (xl+, National scope only) */}
            {scope === 'national' && (
              <nav
                aria-label="Primary views"
                className="hidden items-center gap-4 xl:flex"
              >
                {allNationalNav.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={item.onClick}
                    aria-current={item.active ? 'page' : undefined}
                    className={`relative py-4 text-sm font-display font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a6fd1] ${
                      item.active
                        ? 'text-[#01407f]'
                        : 'text-[#4b5b6b] hover:text-[#01407f]'
                    }`}
                  >
                    {item.label}
                    {item.active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[3px] rounded-t bg-[#fbc711]"
                      />
                    )}
                  </button>
                ))}
              </nav>
            )}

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
                      pag: 'Salita',
                      ceb: 'Pinulongan',
                      ilo: 'Pagsasao',
                      en: 'Language',
                    })}
                    className="h-9 rounded-lg border border-[#dbe3ec] bg-[#e8eef4] pr-7 pl-8 text-xs font-semibold text-[#13202c] transition-colors hover:bg-[#e9eff7] focus:border-[#1a6fd1] focus:bg-white focus:outline-none"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                {scope === 'national' && (
                  <div
                    role="group"
                    aria-label={t(language, {
                      fil: 'Antas ng detalye',
                      pag: 'Antas na detalye',
                      ceb: 'Antas sa detalye',
                      ilo: 'Tukad ti detalye',
                      en: 'Detail level',
                    })}
                    className="inline-flex items-center gap-0.5 rounded-lg border border-[#dbe3ec] bg-[#e8eef4] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => onChangeMode('simple')}
                      aria-pressed={simple}
                      className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-display font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        simple
                          ? 'bg-[#01407f] text-white shadow-xs'
                          : 'text-[#4b5b6b] hover:text-[#01407f]'
                      }`}
                    >
                      Simple
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeMode('detailed')}
                      aria-pressed={!simple}
                      className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-display font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        !simple
                          ? 'bg-[#01407f] text-white shadow-xs'
                          : 'text-[#4b5b6b] hover:text-[#01407f]'
                      }`}
                    >
                      {t(language, {
                        fil: 'Detalyado',
                        pag: 'Detalyado',
                        ceb: 'Detalyado',
                        ilo: 'Detalyado',
                        en: 'Detailed',
                      })}
                    </button>
                  </div>
                )}
              </div>

              {/* Hamburger Button (<xl) */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav-menu"
                aria-label={t(language, {
                  fil: 'Buksan ang menu',
                  pag: 'Lukatan so menu',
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
      <div aria-hidden="true" className="h-[63px] shrink-0" />

      {/* Full-Screen Mobile & Tablet Navigation Overlay (<xl) */}
      {menuOpen && (
        <div
          id="mobile-nav-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t(language, {
            fil: 'Menu ng nabigasyon',
            pag: 'Menu na nabigasyon',
            ceb: 'Menu sa nabigasyon',
            ilo: 'Menu ti nabigasion',
            en: 'Navigation menu',
          })}
          className="fixed inset-0 z-50 flex flex-col bg-white xl:hidden"
        >
          {/* Overlay Top Bar */}
          <div className="flex h-15 shrink-0 items-center justify-between border-b-[3px] border-[#01407f] px-4 sm:px-6">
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
              <span className="font-display text-base font-extrabold tracking-tight text-[#01407f]">
                {brandTitle}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={t(language, {
                fil: 'Isara ang menu',
                pag: 'Isara so menu',
                ceb: 'Isira ang menu',
                ilo: 'Iserra ti menu',
                en: 'Close menu',
              })}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4b5b6b] transition-colors hover:bg-[#e8eef4] hover:text-[#01407f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a6fd1]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Editorial Navigation List */}
          <nav
            aria-label="Mobile navigation"
            className="flex-1 overflow-y-auto px-5 py-6 sm:px-8"
          >
            {/* Section 0: Pangasinan */}
            <div className="mb-7">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Pangasinan
              </p>
              <div className="mt-2 divide-y divide-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSelectView('pangasinan');
                  }}
                  aria-current={scope === 'pangasinan' && activeView === 'pangasinan' ? 'page' : undefined}
                  className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors"
                >
                  <div>
                    <div
                      className={`font-display text-lg font-semibold ${
                        scope === 'pangasinan' && activeView === 'pangasinan'
                          ? 'text-[#01407f]'
                          : 'text-slate-900'
                      }`}
                    >
                      {t(language, {
                        fil: 'Pangasinan Hub (6 Distrito at Proyekto)',
                        pag: 'Pangasinan Hub (6 Distrito tan Proyekto)',
                        ceb: 'Pangasinan Hub (6 ka Distrito ug Proyekto)',
                        ilo: 'Pangasinan Hub (6 a Distrito ken Proyekto)',
                        en: 'Pangasinan Hub (6 Districts & Projects)',
                      })}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {t(language, {
                        fil: '4 DPWH DEO, Central Office, at mga proyektong FY2027',
                        pag: '4 DPWH DEO, Central Office, tan saray proyektod FY2027',
                        ceb: '4 DPWH DEO, Central Office, ug mga proyekto sa FY2027',
                        ilo: '4 DPWH DEO, Central Office, ken dagiti proyekto ti FY2027',
                        en: '4 DPWH DEOs, Central Office & local FY2027 projects',
                      })}
                    </div>
                  </div>
                  {scope === 'pangasinan' && activeView === 'pangasinan' && (
                    <Check className="h-5 w-5 shrink-0 text-[#01407f]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Section 1: Overview */}
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {t(language, {
                  fil: 'Pangunahin',
                  pag: 'Pangunaan',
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
                    aria-current={scope === 'national' && item.active ? 'page' : undefined}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors"
                  >
                    <div>
                      <div
                        className={`font-display text-lg font-semibold ${
                          scope === 'national' && item.active ? 'text-[#01407f]' : 'text-slate-900'
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">{item.desc}</div>
                    </div>
                    {scope === 'national' && item.active && (
                      <Check className="h-5 w-5 shrink-0 text-[#01407f]" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Section 2: Dedicated Sector Pages */}
            <div className="mt-7">
              <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {t(language, {
                  fil: 'Mga Sektor (Nasyonal)',
                  pag: 'Saray Sektor (Nasyonal)',
                  ceb: 'Mga Sektor (Nasudnon)',
                  ilo: 'Dagiti Sektor (Nasional)',
                  en: 'National Sectors',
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
                          item.active ? 'text-[#01407f]' : 'text-slate-900'
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">{item.desc}</div>
                    </div>
                    {item.active && (
                      <Check className="h-5 w-5 shrink-0 text-[#01407f]" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </nav>

          {/* Calm Bottom Preferences Bar (Language Dropdown + Simple/Detalyado) */}
          <div className="shrink-0 space-y-3 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="mobile-language-select"
                className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase shrink-0"
              >
                {t(language, {
                  fil: 'Wika',
                  pag: 'Salita',
                  ceb: 'Pinulongan',
                  ilo: 'Pagsasao',
                  en: 'Language',
                })}
              </label>
              <div className="relative min-w-0 flex-1 max-w-[220px]">
                <Globe
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <select
                  id="mobile-language-select"
                  value={language}
                  onChange={(e) => onChangeLanguage(e.target.value as Language)}
                  className="h-10 w-full rounded-lg border border-[#dbe3ec] bg-white pr-8 pl-9 text-xs font-semibold text-[#13202c] transition-colors focus:border-[#1a6fd1] focus:outline-none"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {scope === 'national' && (
              <div>
                <span className="block text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  {t(language, {
                    fil: 'Detalye',
                    pag: 'Detalye',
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
                      pag: 'Detalyado',
                      ceb: 'Detalyado',
                      ilo: 'Detalyado',
                      en: 'Detailed',
                    })}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
