import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { BudgetBundle } from '../../types/budget';
import type { DetailedJumpTarget, Language, SectorTopicId } from '../../types/ui';
import { buildNationalReconciliation } from '../../utils/budgetMath';
import { formatPhpExact } from '../../utils/format';
import {
  formatChangePhrase,
  formatPhpSpoken,
  getPlainAgencyLabel,
  type LocalizedText,
  PLAIN_GLOSSARY,
  t,
} from '../../utils/i18n';

interface SimpleBudgetViewProps {
  bundle: BudgetBundle;
  language: Language;
  onOpenDetailed: (target?: DetailedJumpTarget) => void;
  onOpenImpact: () => void;
  onOpenDistricts: () => void;
  onOpenSector: (sector: SectorTopicId) => void;
}

interface ThousandSlice {
  id: string;
  label: LocalizedText;
  code: string;
  explain: LocalizedText;
  php: number;
  pesosPerThousand: number;
  colorClass: string;
}

export function SimpleBudgetView({
  bundle,
  language,
  onOpenDetailed,
  onOpenImpact,
  onOpenDistricts,
  onOpenSector,
}: SimpleBudgetViewProps) {
  const [selectedSliceId, setSelectedSliceId] = useState<string | null>(null);
  const [hoveredSliceId, setHoveredSliceId] = useState<string | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const recon = useMemo(() => buildNationalReconciliation(bundle), [bundle]);

  const dpwhProgram = useMemo(
    () => recon.programs.find((p) => p.key === 'dpwh'),
    [recon.programs]
  );

  const dpwhCutVsNep = dpwhProgram
    ? dpwhProgram.senate_php - dpwhProgram.nep_php
    : -52_000_000_000;

  const netTotalCut = bundle.overview.totals['TOTAL NEW APPROPRIATIONS'].net;
  const centavosOutOf1000 = Math.max(
    1,
    Math.round((Math.abs(netTotalCut) / recon.obligationTotal) * 1000 * 100)
  );

  // Build exact live ₱1,000 breakdown summing cleanly to ₱1,000
  const thousandSlices = useMemo<ThousandSlice[]>(() => {
    const deptById = new Map(bundle.departments.departments.map((d) => [d.id, d]));
    const total = recon.obligationTotal;

    const specs: Array<{
      id: string;
      label: LocalizedText;
      code: string;
      explain: LocalizedText;
      php: number;
      colorClass: string;
    }> = [
      {
        id: 'department-of-education',
        label: {
          fil: 'Eskwelahan',
          pag: 'Eskuelaan',
          ceb: 'Mga eskwelahan',
          ilo: 'Pagadalan',
          en: 'Public schools',
        },
        code: 'DepEd',
        explain: {
          fil: 'Sahod ng mga guro, silid-aralan, at gamit sa pampublikong paaralan.',
          pag: 'Sueldo na saray bumabangat, kuarto ed eskuelaan, tan kagawaan ed pampublikon eskuelaan.',
          ceb: 'Sweldo sa mga magtutudlo, klasehanan, ug gamit sa pampublikong eskwelahan.',
          ilo: 'Sueldo dagiti mannursuro, kuarto a pagadalan, ken libro iti pampubliko a pagadalan.',
          en: 'Teacher salaries, classrooms, and books for public schools.',
        },
        php: deptById.get('department-of-education')?.senate ?? 0,
        colorClass: 'bg-blue-600',
      },
      {
        id: 'department-of-public-works-and-highways',
        label: {
          fil: 'Kalsada at tulay',
          pag: 'Dalan tan taytay',
          ceb: 'Mga dalan ug taytayan',
          ilo: 'Kalsada ken rangtay',
          en: 'Roads & bridges',
        },
        code: 'DPWH',
        explain: {
          fil: 'Pagpapagawa ng mga kalsada, tulay, at flood control sa buong bansa.',
          pag: 'Panagpagawa na saray dalan, taytay, tan flood control ed intiron bansa.',
          ceb: 'Pagpahimo og mga dalan, taytayan, ug flood control sa tibuok nasud.',
          ilo: 'Panagaramid kadagiti kalsada, rangtay, ken flood control iti intero a pagilian.',
          en: 'National roads, bridges, and flood control infrastructure.',
        },
        php: deptById.get('department-of-public-works-and-highways')?.senate ?? 0,
        colorClass: 'bg-orange-600',
      },
      {
        id: 'department-of-the-interior-and-local-government',
        label: {
          fil: 'Lokal na gobyerno at pulis',
          pag: 'Lokal ya gobyerno tan pulis',
          ceb: 'Lokal nga gobyerno ug pulis',
          ilo: 'Lokal a gobierno ken pulis',
          en: 'Local gov & police',
        },
        code: 'DILG',
        explain: {
          fil: 'Pulis (PNP), bumbero (BFP), kulungan, at suporta sa barangay at munisipyo.',
          pag: 'Pulis (PNP), bombero (BFP), prisohan, tan suporta ed barangay tan baley.',
          ceb: 'Pulis (PNP), bombero (BFP), prisohan, ug suporta sa barangay ug lungsod.',
          ilo: 'Pulis (PNP), bombero (BFP), pagbaludan, ken suporta iti barangay ken ili.',
          en: 'Police, firefighters, jails, and local government support.',
        },
        php: deptById.get('department-of-the-interior-and-local-government')?.senate ?? 0,
        colorClass: 'bg-teal-600',
      },
      {
        id: 'department-of-national-defense',
        label: {
          fil: 'Sundalo at seguridad',
          pag: 'Sundalo tan seguridad',
          ceb: 'Sundalo ug seguridad',
          ilo: 'Soldado ken seguridad',
          en: 'Military & defense',
        },
        code: 'DND',
        explain: {
          fil: 'Sandatahang Lakas (AFP) at pagbabantay sa seguridad ng bansa.',
          pag: 'Sandatahang Lakas (AFP) tan panagbantay ed seguridad na bansa.',
          ceb: 'Sandatahang Lakas (AFP) ug pagbantay sa seguridad sa nasud.',
          ilo: 'Sandatahang Lakas (AFP) ken panagsalaknib iti seguridad ti pagilian.',
          en: 'Armed Forces and national defense operations.',
        },
        php: deptById.get('department-of-national-defense')?.senate ?? 0,
        colorClass: 'bg-emerald-700',
      },
      {
        id: 'department-of-transportation',
        label: {
          fil: 'Transportasyon',
          pag: 'Transportasyon',
          ceb: 'Transportasyon',
          ilo: 'Transportasion',
          en: 'Public transport',
        },
        code: 'DOTr',
        explain: {
          fil: 'Mga tren, paliparan, pantalan, at programa sa pampublikong sakayan.',
          pag: 'Saray tren, eropuerto, pantalan, tan programa ed pampublikon luganan.',
          ceb: 'Mga tren, tugpahanan, pantalan, ug pampublikong transportasyon.',
          ilo: 'Dagiti tren, eropuerto, sangladan, ken pampubliko a lugan.',
          en: 'Railways, airports, seaports, and public transit systems.',
        },
        php: deptById.get('department-of-transportation')?.senate ?? 0,
        colorClass: 'bg-violet-600',
      },
      {
        id: 'department-of-health',
        label: {
          fil: 'Ospital at kalusugan',
          pag: 'Ospital tan abig na laman',
          ceb: 'Ospital ug panglawas',
          ilo: 'Ospital ken salun-at',
          en: 'Hospitals & health',
        },
        code: 'DOH',
        explain: {
          fil: 'Pampublikong ospital, health center, bakuna, at libreng gamot.',
          pag: 'Pampublikon ospital, health center, bakuna, tan libren tambal.',
          ceb: 'Pampublikong ospital, health center, bakuna, ug libreng tambal.',
          ilo: 'Pampubliko nga ospital, health center, bakuna, ken libre nga agas.',
          en: 'Public hospitals, community health centers, vaccines, and medicines.',
        },
        php: deptById.get('department-of-health')?.senate ?? 0,
        colorClass: 'bg-rose-600',
      },
      {
        id: 'department-of-social-welfare-and-development',
        label: {
          fil: 'Ayuda at tulong',
          pag: 'Ayuda tan tulong',
          ceb: 'Ayuda ug tabang',
          ilo: 'Ayuda ken tulong',
          en: 'Social aid & welfare',
        },
        code: 'DSWD',
        explain: {
          fil: '4Ps, tulong sa senior citizen, at ayuda tuwing may sakuna o krisis.',
          pag: '4Ps, tulong ed senior citizen, tan ayuda no walay kalamidad o krisis.',
          ceb: '4Ps, tabang sa senior citizen, ug ayuda kung naay katalagman o krisis.',
          ilo: '4Ps, tulong kadagiti senior citizen, ken ayuda no adda didigra wenno krisis.',
          en: '4Ps cash grants, senior pensions, and disaster relief assistance.',
        },
        php: deptById.get('department-of-social-welfare-and-development')?.senate ?? 0,
        colorClass: 'bg-amber-600',
      },
      {
        id: 'budgetary-support-to-government-corporations',
        label: {
          fil: 'Pera para sa mga kumpanya ng gobyerno (PhilHealth, NIA, atbp.)',
          pag: 'Kuarta parad saray kompanya na gobyerno (PhilHealth, NIA, tan arum)',
          ceb: 'Kwarta para sa mga kompanya sa gobyerno (PhilHealth, NIA, ug uban pa)',
          ilo: 'Pondo para kadagiti kompania ti gobierno (PhilHealth, NIA, kdp.)',
          en: 'Money for gov corporations (PhilHealth, NIA, etc.)',
        },
        code: 'BSGC',
        explain: {
          fil: 'Suporta sa mga kumpanya ng gobyerno gaya ng PhilHealth, NIA (patubig), NHA (pabahay), at mga specialty hospital.',
          pag: 'Suporta ed saray kompanya na gobyerno singa PhilHealth, NIA (panagparanum), NHA (panag-ayaman), tan saray specialty hospital.',
          ceb: 'Suporta sa mga kompanya sa gobyerno sama sa PhilHealth, NIA (patubig), NHA (pabalay), ug mga specialty hospital.',
          ilo: 'Suporta kadagiti kompania ti gobierno kas iti PhilHealth, NIA (padanum), NHA (pabalay), ken specialty hospitals.',
          en: 'Funding for state corporations such as PhilHealth, NIA (irrigation), NHA (housing), and specialty hospitals.',
        },
        php: deptById.get('budgetary-support-to-government-corporations')?.senate ?? 0,
        colorClass: 'bg-fuchsia-700',
      },
      {
        id: 'department-of-agriculture',
        label: {
          fil: 'Magsasaka at pagkain',
          pag: 'Dumaralos tan tagano',
          ceb: 'Mag-uuma ug pagkaon',
          ilo: 'Mannalon ken taraon',
          en: 'Farmers & food',
        },
        code: 'DA',
        explain: {
          fil: 'Tulong sa magsasaka at mangingisda, binhi, abono, at farm-to-market roads.',
          pag: 'Tulong ed dumaralos tan managkalap, bin-i, abono, tan farm-to-market roads.',
          ceb: 'Tabang sa mag-uuma ug mangingisda, binhi, abono, ug farm-to-market roads.',
          ilo: 'Tulong kadagiti mannalon ken mangngalap, bin-i, abono, ken farm-to-market roads.',
          en: 'Support for farmers and fisherfolk, seeds, fertilizer, and farm roads.',
        },
        php: deptById.get('department-of-agriculture')?.senate ?? 0,
        colorClass: 'bg-lime-700',
      },
      {
        id: 'state-universities-and-colleges',
        label: {
          fil: 'State universities',
          pag: 'Saray state university',
          ceb: 'Mga state university',
          ilo: 'State universities',
          en: 'State universities',
        },
        code: 'SUCs',
        explain: {
          fil: 'Libreng kolehiyo at operasyon ng UP at mga pampublikong unibersidad.',
          pag: 'Libren kolehio tan panagandar na UP tan saray pampublikon unibersidad.',
          ceb: 'Libreng kolehiyo ug operasyon sa UP ug mga pampublikong unibersidad.',
          ilo: 'Libre a kolehio ken panagpataray ti UP ken dagiti pampubliko nga unibersidad.',
          en: 'Free public college tuition and operations of state universities.',
        },
        php: deptById.get('state-universities-and-colleges')?.senate ?? 0,
        colorClass: 'bg-cyan-700',
      },
      {
        id: 'automatic-appropriations',
        label: {
          fil: 'Awtomatikong gastos (utang at hati ng LGU)',
          pag: 'Awtomatikon gastos (utang tan parte na LGU)',
          ceb: 'Awtomatikong gasto (utang ug bahin sa LGU)',
          ilo: 'Awtomatiko a gastos (utang ken bingay ti LGU)',
          en: 'Automatic spending (debt & LGU shares)',
        },
        code: 'AUTO',
        explain: {
          fil: 'Bayad-utang ng bansa at awtomatikong hati ng mga lungsod, bayan, at barangay.',
          pag: 'Bayar ed utang na bansa tan awtomatikon parte na saray syudad, baley, tan barangay.',
          ceb: 'Bayad sa utang sa nasud ug awtomatikong bahin sa mga siyudad, lungsod, ug barangay.',
          ilo: 'Bayad ti utang ti pagilian ken awtomatiko a bingay dagiti siudad, ili, ken barangay.',
          en: 'National debt interest payments and mandatory tax shares for local governments.',
        },
        php: recon.automaticTotal,
        colorClass: 'bg-slate-500',
      },
    ];

    const computed = specs.map((s) => ({
      ...s,
      pesosPerThousand: Math.round((s.php / total) * 1000),
    }));

    const usedPesos = computed.reduce((acc, s) => acc + s.pesosPerThousand, 0);
    const usedPhp = computed.reduce((acc, s) => acc + s.php, 0);
    const otherPesos = Math.max(0, 1000 - usedPesos);
    const otherPhp = Math.max(0, total - usedPhp);

    computed.push({
      id: 'other-agencies',
      label: {
        fil: 'Iba pang ahensya at korte',
        pag: 'Arum ya ahensya tan korte',
        ceb: 'Ubang mga ahensya ug korte',
        ilo: 'Sabali nga ahensia ken korte',
        en: 'All other agencies & courts',
      },
      code: '',
      explain: {
        fil: 'Mga korte, Comelec, DFA, DOST, pensyon ng retirado, at iba pang opisina.',
        pag: 'Saray korte, Comelec, DFA, DOST, pensyon na retirado, tan arum ya opisina.',
        ceb: 'Mga korte, Comelec, DFA, DOST, pensyon sa retirado, ug ubang opisina.',
        ilo: 'Dagiti korte, Comelec, DFA, DOST, pension dagiti retirado, ken sabali nga opisina.',
        en: 'Courts, elections, foreign affairs, science, retiree pensions, and smaller offices.',
      },
      php: otherPhp,
      pesosPerThousand: otherPesos,
      colorClass: 'bg-slate-300',
    });

    return computed;
  }, [bundle.departments.departments, recon.automaticTotal, recon.obligationTotal]);

  const activeSliceId = hoveredSliceId ?? selectedSliceId;
  const activeSlice = useMemo(
    () => thousandSlices.find((s) => s.id === activeSliceId) ?? null,
    [thousandSlices, activeSliceId]
  );

  // Top 5 Senate additions & Top 3 Senate cuts (live from departments.json)
  const { topAdditions, topCuts } = useMemo(() => {
    const depts = bundle.departments.departments.filter(
      (d) => d.id !== 'unprogrammed-appropriations'
    );
    const adds = [...depts]
      .filter((d) => d.net > 0)
      .sort((a, b) => b.net - a.net)
      .slice(0, 5);
    const cuts = [...depts]
      .filter((d) => d.net < 0)
      .sort((a, b) => a.net - b.net)
      .slice(0, 3);
    return { topAdditions: adds, topCuts: cuts };
  }, [bundle.departments.departments]);

  // 4 Tracked Programs as 3-Step Story Cards (replacing bar charts)
  const programCards = useMemo(() => {
    const metaByKey: Record<
      string,
      {
        title: LocalizedText;
        acronym: string;
        actionLabel: LocalizedText;
        onAction: () => void;
      }
    > = {
      dpwh: {
        title: {
          fil: 'Kalsada, tulay at flood control',
          pag: 'Dalan, taytay tan flood control',
          ceb: 'Mga dalan, taytayan ug flood control',
          ilo: 'Kalsada, rangtay ken flood control',
          en: 'Roads, bridges & flood control',
        },
        acronym: '(DPWH projects)',
        actionLabel: {
          fil: 'Hanapin ang lugar mo',
          pag: 'Anapen so lugar mo',
          ceb: 'Pangitaa ang imong lugar',
          ilo: 'Biroken ti lugarmo',
          en: 'Find your district',
        },
        onAction: onOpenDistricts,
      },
      fmr: {
        title: {
          fil: 'Daan mula bukid hanggang palengke',
          pag: 'Dalan manlapud uma anggad tindaan',
          ceb: 'Dalan gikan sa uma paingon sa merkado',
          ilo: 'Kalsada manipud talon agingga tiendaan',
          en: 'Farm-to-market roads',
        },
        acronym: '(DA · FMR)',
        actionLabel: {
          fil: 'Tingnan ang pahina ng Agrikultura',
          pag: 'Nengnengen so pahina na Agrikultura',
          ceb: 'Tan-awa ang pahina sa Agrikultura',
          ilo: 'Kitaen ti panid ti Agrikultura',
          en: 'Open Agriculture details',
        },
        onAction: () => onOpenSector('agriculture'),
      },
      hfep: {
        title: {
          fil: 'Health center at ospital',
          pag: 'Health center tan ospital',
          ceb: 'Health center ug ospital',
          ilo: 'Health center ken ospital',
          en: 'Health centers & hospitals',
        },
        acronym: '(DOH · HFEP)',
        actionLabel: {
          fil: 'Tingnan ang pahina ng DOH',
          pag: 'Nengnengen so pahina na DOH',
          ceb: 'Tan-awa ang pahina sa DOH',
          ilo: 'Kitaen ti panid ti DOH',
          en: 'Open DOH details',
        },
        onAction: () => onOpenSector('doh'),
      },
      nia: {
        title: {
          fil: 'Patubig sa bukid',
          pag: 'Panagparanum ed uma',
          ceb: 'Patubig sa uma',
          ilo: 'Padanum iti talon',
          en: 'Farm irrigation',
        },
        acronym: '(NIA)',
        actionLabel: {
          fil: 'Tingnan ang pahina ng Patubig',
          pag: 'Nengnengen so pahina na Panagparanum',
          ceb: 'Tan-awa ang pahina sa Patubig',
          ilo: 'Kitaen ti panid ti Padanum',
          en: 'Open Irrigation (NIA) details',
        },
        onAction: () => onOpenSector('irrigation'),
      },
    };

    return recon.programs.map((p) => {
      const m = metaByKey[p.key] ?? metaByKey.dpwh;
      const houseDiff = p.house_php - p.nep_php;
      const senateDiff = p.senate_php - p.house_php;
      const netVsNep = p.senate_php - p.nep_php;

      let resultText = '';
      if (p.key === 'dpwh') {
        const pctCut = Math.max(1, Math.round((Math.abs(netVsNep) / p.nep_php) * 10));
        resultText = t(language, {
          fil: `Sa bawat ₱10 na plano ng Pangulo, halos ₱${pctCut} ang tinanggal.`,
          pag: `Ed balang ₱10 ya plano na Presidente, dandani ₱${pctCut} so inikkat.`,
          ceb: `Sa matag ₱10 nga plano sa Presidente, halos ₱${pctCut} ang gikuha.`,
          ilo: `Iti tunggal ₱10 a plano ti Presidente, dandani ₱${pctCut} ti naikkat.`,
          en: `For every ₱10 the President planned, roughly ₱${pctCut} was cut.`,
        });
      } else if (Math.abs(netVsNep) < 1_000_000) {
        resultText = t(language, {
          fil: 'Pareho lang sa plano ng Pangulo. Walang dagdag, walang bawas.',
          pag: 'Pareho labat ed plano na Presidente. Anggapoy arum, anggapoy bawas.',
          ceb: 'Pareho ra sa plano sa Presidente. Walay dugang, walay kuha.',
          ilo: 'Agpada laeng iti plano ti Presidente. Awan ti nainayon, awan ti nakissay.',
          en: "Exactly the same as the President's plan — no net addition or cut.",
        });
      } else if (netVsNep > 0 && Math.abs(netVsNep) >= 500_000_000) {
        const amt = formatPhpSpoken(netVsNep, language, { decimals: 0 });
        resultText = t(language, {
          fil: `${amt} na mas malaki kaysa sa plano ng Pangulo.`,
          pag: `${amt} ya mas baleg nen say plano na Presidente.`,
          ceb: `${amt} nga mas dako kaysa plano sa Presidente.`,
          ilo: `${amt} a dakdakkel ngem iti plano ti Presidente.`,
          en: `${amt} higher than the President's original plan.`,
        });
      } else if (netVsNep > 0) {
        const amt = formatPhpSpoken(netVsNep, language, { decimals: 0 });
        resultText = t(language, {
          fil: `Halos walang nagbago. ${amt} lang ang dagdag.`,
          pag: `Dandani anggapoy nauman. ${amt} labat so inyarum.`,
          ceb: `Halos walay nausab. ${amt} ra ang dugang.`,
          ilo: `Dandani awan ti nagbaliw. ${amt} laeng ti nainayon.`,
          en: `Barely changed — only ${amt} higher than the original plan.`,
        });
      } else {
        const amt = formatPhpSpoken(Math.abs(netVsNep), language);
        resultText = t(language, {
          fil: `${amt} na mas mababa kaysa sa plano ng Pangulo.`,
          pag: `${amt} ya mas melag nen say plano na Presidente.`,
          ceb: `${amt} nga mas ubos kaysa plano sa Presidente.`,
          ilo: `${amt} a nababbaba ngem iti plano ti Presidente.`,
          en: `${amt} lower than the President's original plan.`,
        });
      }

      const senateRestored = Math.abs(netVsNep) < 1_000_000 && senateDiff !== 0;

      return {
        program: p,
        meta: m,
        houseDiff,
        senateDiff,
        senateRestored,
        resultText,
      };
    });
  }, [language, onOpenDistricts, onOpenSector, recon.programs]);

  const steps = useMemo(
    () => [
      {
        num: t(language, {
          fil: '1. Pangulo',
          pag: '1. Presidente',
          ceb: '1. Presidente',
          ilo: '1. Presidente',
          en: '1. President',
        }),
        desc: t(language, {
          fil: 'Gumawa ng unang plano (NEP)',
          pag: 'Nanggawa na unonan plano (NEP)',
          ceb: 'Naghimo sa unang plano (NEP)',
          ilo: 'Nagaramid ti umuna a plano (NEP)',
          en: 'Wrote the first plan (NEP)',
        }),
        status: 'done' as const,
      },
      {
        num: t(language, {
          fil: '2. Kongreso',
          pag: '2. Kongreso',
          ceb: '2. Kongreso',
          ilo: '2. Kongreso',
          en: '2. House',
        }),
        desc: t(language, {
          fil: 'Binago (HB 10858)',
          pag: 'Inuman (HB 10858)',
          ceb: 'Giusab (HB 10858)',
          ilo: 'Binaliwan (HB 10858)',
          en: 'Changed it (HB 10858)',
        }),
        status: 'done' as const,
      },
      {
        num: t(language, {
          fil: '3. Senado',
          pag: '3. Senado',
          ceb: '3. Senado',
          ilo: '3. Senado',
          en: '3. Senate',
        }),
        desc: t(language, {
          fil: 'Binago ulit (Committee Report)',
          pag: 'Inuman lamet (Committee Report)',
          ceb: 'Giusab pag-usab (Committee Report)',
          ilo: 'Binaliwan manen (Committee Report)',
          en: 'Changed it again (Committee Report)',
        }),
        status: 'done' as const,
      },
      {
        num: '4. Bicam',
        desc: t(language, {
          fil: 'Magkakasundo ang Kongreso at Senado',
          pag: 'Pantunosan na Kongreso tan Senado',
          ceb: 'Magkasabot ang Kongreso ug Senado',
          ilo: 'Agtutunos ti Kongreso ken Senado',
          en: 'House & Senate agree on one version',
        }),
        tag: t(language, {
          fil: 'SUSUNOD',
          pag: 'ONTUMBOK',
          ceb: 'SUNOD',
          ilo: 'SUMARUNO',
          en: 'NEXT',
        }),
        status: 'next' as const,
      },
      {
        num: t(language, {
          fil: '5. Pirma',
          pag: '5. Pirma',
          ceb: '5. Pirma',
          ilo: '5. Pirma',
          en: '5. Signing',
        }),
        desc: t(language, {
          fil: 'Pipirmahan ng Pangulo para maging batas',
          pag: 'Pirmaan na Presidente pian magmaliw a ganggan',
          ceb: 'Pirmahan sa Presidente aron mahimong balaod',
          ilo: 'Pirmaan ti Presidente tapno agbalin a linteg',
          en: 'President signs into law',
        }),
        tag: t(language, {
          fil: 'HULI',
          pag: 'SAMPUT',
          ceb: 'ULAHI',
          ilo: 'MAUDI',
          en: 'FINAL',
        }),
        status: 'later' as const,
      },
    ],
    [language]
  );

  const renderDirectionBadge = (
    diff: number,
    options?: { restored?: boolean; decimals?: number }
  ) => {
    if (options?.restored) {
      return (
        <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
          <ArrowDown className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>
            {t(language, {
              fil: 'Ibinalik sa dati',
              pag: 'Impasubli ed dati',
              ceb: 'Gibalik sa dati',
              ilo: 'Insubli iti dati',
              en: 'Restored',
            })}
          </span>
        </span>
      );
    }

    if (diff > 0) {
      return (
        <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
          <ArrowUp className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{formatChangePhrase(diff, language, { decimals: options?.decimals ?? 1 })}</span>
        </span>
      );
    }

    if (diff < 0) {
      return (
        <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-800">
          <ArrowDown className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{formatChangePhrase(diff, language, { decimals: options?.decimals ?? 1 })}</span>
        </span>
      );
    }

    return (
      <span className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
        <Minus className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>
          {t(language, {
            fil: 'Pareho',
            pag: 'Pareho',
            ceb: 'Pareho',
            ilo: 'Agpada',
            en: 'Unchanged',
          })}
        </span>
      </span>
    );
  };

  return (
    <div className="space-y-12">
      {/* 1. Institutional Deep-Navy Civic Hero */}
      <section className="relative w-full overflow-hidden rounded-2xl bg-[#01407f] px-4 pt-6 pb-11 text-white shadow-[0_12px_28px_rgba(1,64,127,0.16)] sm:px-8 sm:pt-9 sm:pb-14 lg:px-10">
        <div className="relative z-10">
          <p className="font-display text-xs font-bold tracking-wide text-[#fbc711]">
            {t(language, {
              fil: 'Ang badyet ng bansa para sa 2027',
              pag: 'Say badyet na bansa parad 2027',
              ceb: 'Ang badyet sa nasud para sa 2027',
              ilo: 'Ti badyet ti pagilian para iti 2027',
              en: 'The 2027 Philippine national budget',
            })}
          </p>

          <h1 className="mt-2.5 w-full font-display text-[26px] font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
            {language === 'fil' && (
              <>
                Halos walang nagbago sa kabuuan. Pero{' '}
                <span className="text-[#fbc711]">
                  binawasan ng {formatPhpSpoken(Math.abs(dpwhCutVsNep), 'fil', { decimals: 0 })}
                </span>{' '}
                ang mga proyekto ng DPWH kumpara sa unang plano ng Pangulo.
              </>
            )}
            {language === 'pag' && (
              <>
                Dandani anggapoy nauman ed pakabuklan. Balet{' '}
                <span className="text-[#fbc711]">
                  inbawasan na {formatPhpSpoken(Math.abs(dpwhCutVsNep), 'pag', { decimals: 0 })}
                </span>{' '}
                iray proyekto na DPWH no ikompara ed unonan plano na Presidente.
              </>
            )}
            {language === 'ceb' && (
              <>
                Halos walay nausab sa kinatibuk-ang badyet. Pero{' '}
                <span className="text-[#fbc711]">
                  gikunhoran og {formatPhpSpoken(Math.abs(dpwhCutVsNep), 'ceb', { decimals: 0 })}
                </span>{' '}
                ang mga proyekto sa DPWH kumpara sa unang plano sa Presidente.
              </>
            )}
            {language === 'ilo' && (
              <>
                Dandani awan ti nagbaliw iti dagup a badyet. Ngem{' '}
                <span className="text-[#fbc711]">
                  nakissayan ti {formatPhpSpoken(Math.abs(dpwhCutVsNep), 'ilo', { decimals: 0 })}
                </span>{' '}
                dagiti proyekto ti DPWH no idilig iti umuna a plano ti Presidente.
              </>
            )}
            {language === 'en' && (
              <>
                The total budget barely changed. But DPWH projects were{' '}
                <span className="text-[#fbc711]">
                  cut by {formatPhpSpoken(Math.abs(dpwhCutVsNep), 'en', { decimals: 0 })}
                </span>{' '}
                compared to the President’s original plan.
              </>
            )}
          </h1>

          <p className="mt-4 w-full text-base leading-relaxed text-[#e3ecf8] sm:text-lg">
            {t(language, {
              fil: 'Tatlo ang humawak sa badyet: ang Pangulo ang gumawa ng plano, binago ito ng Kongreso, at binago ulit ng Senado. Ito ang mga pinakamalaking pagbabago.',
              pag: 'Talora so nambengben ed badyet: say Presidente so nanggaway plano, sinalatan na Kongreso, tan sinalatan lamet na Senado. Saraya iray sankabalgan ya panag-uman.',
              ceb: 'Tulo ang nagkupot sa badyet: ang Presidente ang naghimo sa plano, giusab kini sa Kongreso, ug giusab pag-usab sa Senado. Mao kini ang pinakadakong kausaban.',
              ilo: 'Tallo ti nagtaming iti badyet: ti Presidente ti nagaramid iti plano, binaliwan ti Kongreso, ket binaliwan manen ti Senado. Dagitoy dagiti kadakkelan a panagbaliw.',
              en: 'Three groups shaped this budget: the President wrote the first plan, the House changed it, and the Senate changed it again. Here are the biggest shifts.',
            })}
          </p>

          {/* Not-yet-final notice on deep navy */}
          <div className="mt-5 flex w-full items-start gap-3 rounded-xl border border-[#fbc711]/35 bg-white/10 px-4 py-3 text-sm leading-relaxed text-[#fdf1cd]">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#fbc711]"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold text-white">
                {t(language, {
                  fil: 'Hindi pa ito final.',
                  pag: 'Agni iya final.',
                  ceb: 'Dili pa kini pinal.',
                  ilo: 'Saan pay a pinal daytoy.',
                  en: 'Not final yet.',
                })}
              </strong>{' '}
              {t(language, {
                fil: 'Pag-uusapan pa ito ng Kongreso at Senado (bicam) bago pirmahan ng Pangulo.',
                pag: 'Pantongtongan ni ya na Kongreso tan Senado (bicam) antis ya pirmaan na Presidente.',
                ceb: 'Hisgutan pa kini sa Kongreso ug Senado (bicam) sa dili pa pirmahan sa Presidente.',
                ilo: 'Pagsaritaan pay daytoy ti Kongreso ken Senado (bicam) sakbay a pirmaan ti Presidente.',
                en: 'The House and Senate still have to agree on one final version (bicam) before the President signs it.',
              })}
            </p>
          </div>
        </div>

        {/* Signature organic wave bottom accent */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-6 w-full text-[#f3f6fa] sm:h-8"
        >
          <path
            fill="currentColor"
            d="M0,32 C240,60 480,4 720,28 C960,52 1200,12 1440,30 L1440,56 L0,56 Z"
          />
        </svg>
      </section>

      {/* 2. The ₱1,000 Analogy */}
      <section aria-labelledby="thousand-peso-heading" className="space-y-4">
        <div>
          <h2
            id="thousand-peso-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950"
          >
            {t(language, {
              fil: 'Isipin na ₱1,000 lang ang buong badyet',
              pag: 'Isipen ya ₱1,000 labat so intiron badyet',
              ceb: 'Hunahunaa nga ₱1,000 ra ang tibuok badyet',
              ilo: 'Panunotem a ₱1,000 laeng ti intero a badyet',
              en: 'Imagine the whole budget is just ₱1,000',
            })}
          </h2>
          <p className="mt-1.5 text-base text-slate-600">
            {t(language, {
              fil: `Ang totoong badyet ay ${formatPhpSpoken(recon.obligationTotal, 'fil')}. Kung gagawin nating ₱1,000, ganito ang hati (pindutin ang bawat bahagi para makita kung saan ito napupunta):`,
              pag: `Say tuan badyet et ${formatPhpSpoken(recon.obligationTotal, 'pag')}. No gawaen tayon ₱1,000, onia so bingay (pinduten so balang parte pian nanengneng no iner so laen to):`,
              ceb: `Ang tinuod nga badyet kay ${formatPhpSpoken(recon.obligationTotal, 'ceb')}. Kung himoon nato og ₱1,000, ingon ani ang bahin (pindota ang matag bahin aron makita asa kini moadto):`,
              ilo: `Ti pudno a badyet ket ${formatPhpSpoken(recon.obligationTotal, 'ilo')}. No aramidentayo a ₱1,000, kastoy ti bingay (pindutem ti tunggal paset tapno makitam no sadino a mapan):`,
              en: `The real budget is ${formatPhpSpoken(recon.obligationTotal, 'en')}. If we shrink it down to ₱1,000, here is how it is split (tap any slice to see what it pays for):`,
            })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          {/* Proportional stacked visual */}
          <div
            role="group"
            aria-label={t(language, {
              fil: 'Hati ng ₱1,000 badyet',
              pag: 'Bingay na ₱1,000 badyet',
              ceb: 'Bahin sa ₱1,000 badyet',
              ilo: 'Bingay ti ₱1,000 a badyet',
              en: 'Breakdown of ₱1,000 budget',
            })}
            className="flex h-11 w-full overflow-hidden rounded-lg bg-slate-100"
          >
            {thousandSlices.map((slice) => {
              const widthPct = (slice.pesosPerThousand / 1000) * 100;
              const isSelected = activeSliceId === slice.id;
              const isDimmed = activeSliceId !== null && !isSelected;
              const label = t(language, slice.label);
              return (
                <button
                  key={slice.id}
                  type="button"
                  onClick={() => {
                    setHoveredSliceId(null);
                    setSelectedSliceId((curr) => (curr === slice.id ? null : slice.id));
                  }}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') setHoveredSliceId(slice.id);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') setHoveredSliceId(null);
                  }}
                  title={`${label}: ₱${slice.pesosPerThousand} (${formatPhpExact(slice.php)})`}
                  aria-label={`${label}: ₱${slice.pesosPerThousand} / ₱1,000`}
                  aria-pressed={selectedSliceId === slice.id}
                  className={`h-full transition-opacity focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-950 ${slice.colorClass} ${
                    isDimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              );
            })}
          </div>

          {/* Interactive plain explanation when a slice is hovered or tapped */}
          {activeSlice && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-950">
                    {t(language, activeSlice.label)}
                  </div>
                  {activeSlice.code && (
                    <div className="text-xs text-slate-500">({activeSlice.code})</div>
                  )}
                </div>
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {t(language, {
                    fil: `mga ₱${activeSlice.pesosPerThousand}`,
                    pag: `ngalngali ₱${activeSlice.pesosPerThousand}`,
                    ceb: `mga ₱${activeSlice.pesosPerThousand}`,
                    ilo: `agarup ₱${activeSlice.pesosPerThousand}`,
                    en: `about ₱${activeSlice.pesosPerThousand}`,
                  })}{' '}
                  / ₱1,000{' '}
                  <span className="font-normal text-slate-500">
                    ({formatPhpSpoken(activeSlice.php, language)})
                  </span>
                </span>
              </div>
              <p className="mt-1.5 text-slate-700">{t(language, activeSlice.explain)}</p>
            </div>
          )}

          {/* Stacked plain name + acronym underneath legend */}
          <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {thousandSlices.map((slice) => {
              const isSelected = activeSliceId === slice.id;
              return (
                <button
                  key={slice.id}
                  type="button"
                  onClick={() => {
                    setHoveredSliceId(null);
                    setSelectedSliceId((curr) => (curr === slice.id ? null : slice.id));
                  }}
                  aria-pressed={selectedSliceId === slice.id}
                  className={`flex items-start justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-start gap-2.5 min-w-0">
                    <span
                      className={`mt-1.5 h-3 w-3 shrink-0 rounded-xs ${slice.colorClass}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-snug text-slate-900">
                        {t(language, slice.label)}
                      </span>
                      {slice.code && (
                        <span className="block text-xs text-slate-500">({slice.code})</span>
                      )}
                    </span>
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums whitespace-nowrap text-slate-950">
                    ₱{slice.pesosPerThousand}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 11-centavo insight callout */}
          <div className="mt-6 flex flex-row items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:items-center sm:gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white font-mono text-sm font-bold tabular-nums text-slate-900 sm:h-14 sm:w-14 sm:text-base">
              {centavosOutOf1000}¢
            </div>
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
              {t(language, {
                fil: `Sa ₱1,000 na ito, ang kabuuang binawas ng Senado ay mga ${centavosOutOf1000} sentimo lang (${formatPhpSpoken(Math.abs(netTotalCut), 'fil')} sa totoong pera, galing sa standby funds). Kaya halos pareho pa rin ang laki ng badyet — ang nagbago ay kung saan napupunta.`,
                pag: `Ed sayan ₱1,000, say pakabuklan ya inbawas na Senado et ngalngali ${centavosOutOf1000} sentimo labat (${formatPhpSpoken(Math.abs(netTotalCut), 'pag')} ed tuan kuarta, manlapud standby funds). Kanyan dandani pareho nin siansia so kabaleg na badyet — say nauman et no iner so laen to.`,
                ceb: `Sa ₱1,000 niini, ang kinatibuk-ang gikunhod sa Senado kay mga ${centavosOutOf1000} sentimo ra (${formatPhpSpoken(Math.abs(netTotalCut), 'ceb')} sa tinuod nga kwarta, gikan sa standby funds). Busa halos pareho ra ang gidak-on sa badyet — ang nausab mao kung asa kini moadto.`,
                ilo: `Iti daytoy a ₱1,000, ti dagup a kinissay ti Senado ket agarup ${centavosOutOf1000} sentimo laeng (${formatPhpSpoken(Math.abs(netTotalCut), 'ilo')} iti pudno a kuarta, manipud iti standby funds). Isu a dandani agpada latta ti kadakkel ti badyet — ti nagbaliw ket no sadino a mapan.`,
                en: `Out of this ₱1,000, the total net reduction by the Senate is only about ${centavosOutOf1000} centavos (${formatPhpSpoken(Math.abs(netTotalCut), 'en')} in real money, from standby funds). So the overall budget stayed almost the same size — what changed is where the money goes.`,
              })}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Four Programs as 3-Step Story Cards (Arrows + Icons + Words instead of bar charts) */}
      <section aria-labelledby="four-programs-heading" className="space-y-4">
        <div>
          <h2
            id="four-programs-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950"
          >
            {t(language, {
              fil: 'Apat na programang binabantayan namin',
              pag: 'Apatiran programan babantayan mi',
              ceb: 'Upat ka programa nga among gibantayan',
              ilo: 'Uppat a programa a banbantayantayo',
              en: 'Four programs that directly affect daily life',
            })}
          </h2>
          <p className="mt-1 text-base text-slate-600">
            {t(language, {
              fil: 'Sundan ang tatlong hakbang mula sa Pangulo, Kongreso, hanggang Senado — gamit ang malinaw na salita at palaso.',
              pag: 'Tumboken iray taloran takbang manlapud Presidente, Kongreso, anggad Senado — usaren iray malinew a salita tan pana.',
              ceb: 'Sunda ang tulo ka lakang gikan sa Presidente, Kongreso, hangtod sa Senado — gamit ang klaro nga pulong ug pana.',
              ilo: 'Surotem dagiti tallo a tukad manipud iti Presidente, Kongreso, agingga iti Senado — babaen ti nalawag a sao ken pana.',
              en: 'Follow the 3-step path from the President, to the House, to the Senate with plain words and arrows.',
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {programCards.map((item) => {
            const { program, meta } = item;

            return (
              <article
                key={program.key}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div>
                  {/* Plain name large, acronym underneath */}
                  <div>
                    <h3 className="font-display text-lg font-bold leading-snug text-slate-950">
                      {t(language, meta.title)}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {meta.acronym}
                    </p>
                  </div>

                  {/* 3-Step Story Flow (Pangulo -> Kongreso -> Senado) */}
                  <ol className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {/* Step 1: President */}
                    <li className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                      <div className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                        1.{' '}
                        {t(language, {
                          fil: 'Pangulo',
                          pag: 'Presidente',
                          ceb: 'Presidente',
                          ilo: 'Presidente',
                          en: 'President',
                        })}
                      </div>
                      <div
                        title={formatPhpExact(program.nep_php)}
                        className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900"
                      >
                        {formatPhpSpoken(program.nep_php, language)}
                      </div>
                      <span className="mt-1.5 inline-flex items-center rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                        {t(language, {
                          fil: 'Unang plano',
                          pag: 'Unonan plano',
                          ceb: 'Unang plano',
                          ilo: 'Umuna a plano',
                          en: 'Original plan',
                        })}
                      </span>
                    </li>

                    {/* Step 2: House */}
                    <li className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                      <div className="flex items-center gap-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                        <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        <span>
                          2.{' '}
                          {t(language, {
                            fil: 'Kongreso',
                            pag: 'Kongreso',
                            ceb: 'Kongreso',
                            ilo: 'Kongreso',
                            en: 'House',
                          })}
                        </span>
                      </div>
                      <div
                        title={formatPhpExact(program.house_php)}
                        className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900"
                      >
                        {formatPhpSpoken(program.house_php, language)}
                      </div>
                      {renderDirectionBadge(item.houseDiff, { decimals: 1 })}
                    </li>

                    {/* Step 3: Senate */}
                    <li className="rounded-xl border border-slate-900 bg-white p-3 shadow-2xs">
                      <div className="flex items-center gap-1 text-[11px] font-semibold tracking-wide text-slate-900 uppercase">
                        <ArrowRight className="h-3 w-3 text-slate-500" aria-hidden="true" />
                        <span>
                          3.{' '}
                          {t(language, {
                            fil: 'Senado',
                            pag: 'Senado',
                            ceb: 'Senado',
                            ilo: 'Senado',
                            en: 'Senate',
                          })}
                        </span>
                      </div>
                      <div
                        title={formatPhpExact(program.senate_php)}
                        className="mt-1 font-mono text-base font-bold tabular-nums text-slate-950"
                      >
                        {formatPhpSpoken(program.senate_php, language)}
                      </div>
                      {renderDirectionBadge(item.senateDiff, {
                        restored: item.senateRestored,
                        decimals: 1,
                      })}
                    </li>
                  </ol>
                </div>

                {/* Plain Result takeaway + Dedicated Page Link */}
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900">
                    <span className="font-semibold">
                      {t(language, {
                        fil: 'Resulta: ',
                        pag: 'Resulta: ',
                        ceb: 'Resulta: ',
                        ilo: 'Resulta: ',
                        en: 'Bottom line: ',
                      })}
                    </span>
                    {item.resultText}
                  </div>
                  <button
                    type="button"
                    onClick={meta.onAction}
                    className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                  >
                    <span>{t(language, meta.actionLabel)}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Where did the Senate add or cut? (Words + Icons, Stacked Plain Name + Acronym Underneath) */}
      <section aria-labelledby="senate-movers-heading" className="space-y-4">
        <div>
          <h2
            id="senate-movers-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950"
          >
            {t(language, {
              fil: 'Saan dinagdagan, saan binawasan ng Senado?',
              pag: 'Iner so inaruman, iner so inbawasan na Senado?',
              ceb: 'Asa gidugangan, asa gikunhoran sa Senado?',
              ilo: 'Sadino ti nainayonan, sadino ti nakissayan ti Senado?',
              en: 'Where did the Senate add money, and where did it cut?',
            })}
          </h2>
          <p className="mt-1 text-base text-slate-600">
            {t(language, {
              fil: 'Kumpara sa bersyon ng Kongreso. Ito ang walong ahensyang may pinakamalaking pagbabago.',
              pag: 'No ikompara ed bersion na Kongreso. Saraya iray walon ahensyang walaan na sankabalgan ya panag-uman.',
              ceb: 'Kumpara sa bersyon sa Kongreso. Mao kini ang walo ka ahensya nga adunay pinakadakong kausaban.',
              ilo: 'No idilig iti bersion ti Kongreso. Dagitoy dagiti walo nga ahensia nga addaan iti kadakkelan a panagbaliw.',
              en: 'Compared with the House version. These eight agencies saw the biggest changes.',
            })}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Additions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-blue-700">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
              <h3 className="font-display text-base font-bold">
                {t(language, {
                  fil: 'Dinagdagan ng Senado',
                  pag: 'Inaruman na Senado',
                  ceb: 'Gidugangan sa Senado',
                  ilo: 'Nainayonan ti Senado',
                  en: 'Added by the Senate',
                })}
              </h3>
            </div>

            <ul className="mt-3 divide-y divide-slate-100">
              {topAdditions.map((dept) => {
                const plain = getPlainAgencyLabel(dept.id, dept.name, language);
                return (
                  <li
                    key={dept.id}
                    className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                  >
                    <div className="min-w-0 text-base leading-snug">
                      <span className="font-semibold text-slate-950">{plain.title}</span>
                      {plain.code && (
                        <span className="ml-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
                          ({plain.code})
                        </span>
                      )}
                    </div>
                    <span
                      title={formatPhpExact(dept.net, { signed: true })}
                      className="inline-flex w-fit shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-blue-800"
                    >
                      <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{formatChangePhrase(dept.net, language, { decimals: 1 })}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Cuts */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-orange-700">
                <TrendingDown className="h-4 w-4" aria-hidden="true" />
                <h3 className="font-display text-base font-bold">
                  {t(language, {
                    fil: 'Binawasan ng Senado',
                    pag: 'Inbawasan na Senado',
                    ceb: 'Gikunhoran sa Senado',
                    ilo: 'Nakissayan ti Senado',
                    en: 'Cut by the Senate',
                  })}
                </h3>
              </div>

              <ul className="mt-3 divide-y divide-slate-100">
                {topCuts.map((dept) => {
                  const plain = getPlainAgencyLabel(dept.id, dept.name, language);
                  return (
                    <li
                      key={dept.id}
                      className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                    >
                      <div className="min-w-0 text-base leading-snug">
                        <span className="font-semibold text-slate-950">{plain.title}</span>
                        {plain.code && (
                          <span className="ml-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
                            ({plain.code})
                          </span>
                        )}
                      </div>
                      <span
                        title={formatPhpExact(dept.net, { signed: true })}
                        className="inline-flex w-fit shrink-0 items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-orange-800"
                      >
                        <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{formatChangePhrase(dept.net, language, { decimals: 1 })}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
              {t(language, {
                fil: 'Paliwanag: Ang BSGC ay pera para sa mga kumpanyang pag-aari ng gobyerno, tulad ng PhilHealth, NIA (patubig), NHA (pabahay), at mga specialty hospital.',
                pag: 'Paliwawa: Say BSGC et kuarta parad saray kompanyan kien na gobyerno, singa PhilHealth, NIA (panagparanum), NHA (panag-ayaman), tan saray specialty hospital.',
                ceb: 'Pasabot: Ang BSGC kay kwarta para sa mga kompanya nga gipanag-iya sa gobyerno, sama sa PhilHealth, NIA (patubig), NHA (pabalay), ug mga specialty hospital.',
                ilo: 'Palawag: Ti BSGC ket pondo para kadagiti kompania a kukua ti gobierno, kas iti PhilHealth, NIA (padanum), NHA (pabalay), ken specialty hospitals.',
                en: 'Note: BSGC stands for funding given to government-owned corporations such as PhilHealth, NIA (irrigation), NHA (housing), and specialty hospitals.',
              })}
            </p>
          </div>
        </div>
      </section>

      {/* 5. Dedicated "Epekto ng Budget" Gateway */}
      <section aria-labelledby="impact-gateway-heading">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#b7cff0] bg-[#e9eff7] p-6 shadow-[0_8px_24px_rgba(1,64,127,0.06)] sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="font-display text-xs font-bold tracking-wide text-[#01407f]">
              {t(language, {
                fil: 'Bagong pahina · Epekto ng Badyet',
                pag: 'Balon pahina · Epekto na Badyet',
                ceb: 'Bag-ong pahina · Epekto sa Badyet',
                ilo: 'Baro a panid · Epekto ti Badyet',
                en: 'Dedicated guide · Budget Impact',
              })}
            </p>
            <h2
              id="impact-gateway-heading"
              className="mt-1 font-display text-xl font-extrabold tracking-tight text-[#01407f] sm:text-2xl"
            >
              {t(language, {
                fil: 'Paano ito nakakaapekto sa pang-araw-araw mo?',
                pag: 'Panon iyan makaapekto ed inagew-agew mo?',
                ceb: 'Giunsa kini makaapekto sa imong adlaw-adlaw?',
                ilo: 'Kasano a makaapekto daytoy iti inaldawmo?',
                en: 'How does this affect your daily life?',
              })}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#334556] sm:text-base">
              {t(language, {
                fil: 'Basahin ang epekto para sa mga nagko-commute, magulang, estudyante ng SUC, tumatanggap ng ayuda, miyembro ng PhilHealth, magsasaka, at bawat nagbabayad ng VAT.',
                pag: 'Basaen so epekto parad saray manbiabiahe, ateng, estudyante na SUC, umaawat na ayuda, miyembro na PhilHealth, dumaralos, tan balang manbabayar na VAT.',
                ceb: 'Basaha ang epekto para sa mga tig-commute, ginikanan, estudyante sa SUC, nakadawat og ayuda, miyembro sa PhilHealth, mag-uuma, ug tanang nagbayad og VAT.',
                ilo: 'Basaem ti epekto para kadagiti agbiahe, nagannak, estudiante ti SUC, umaw-awat iti ayuda, kameng ti PhilHealth, mannalon, ken amin nga agbaybayad iti VAT.',
                en: 'See how the Senate changes affect commuters, parents, state university students, ayuda recipients, PhilHealth members, farmers, and every VAT taxpayer.',
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenImpact}
            className="bp-btn-gold inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-center px-6 py-2.5 text-sm whitespace-nowrap sm:self-auto"
          >
            <span>
              {t(language, {
                fil: 'Buksan ang Epekto ng Badyet',
                pag: 'Lukatan so Epekto na Badyet',
                ceb: 'Ablihi ang Epekto sa Badyet',
                ilo: 'Lukatan ti Epekto ti Badyet',
                en: 'Open Budget Impact',
              })}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 6. 5-Step Process Stepper ("Nasaan na tayo?") */}
      <section aria-labelledby="where-we-are-heading" className="space-y-4">
        <h2
          id="where-we-are-heading"
          className="font-display text-2xl font-bold tracking-tight text-slate-950"
        >
          {t(language, {
            fil: 'Nasaan na tayo?',
            pag: 'Iner tayo la?',
            ceb: 'Asa na ta dapit?',
            ilo: 'Sadinon ti ayan ti proseso?',
            en: 'Where are we in the process?',
          })}
        </h2>

        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step) => {
            const isNext = step.status === 'next';
            const isDone = step.status === 'done';
            return (
              <li
                key={step.num}
                className={`rounded-2xl border p-4 ${
                  isNext
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t(language, {
                        fil: 'Tapos na',
                        pag: 'Asumpal la',
                        ceb: 'Nahuman na',
                        ilo: 'Nalpasen',
                        en: 'Done',
                      })}
                    </span>
                  ) : (
                    <span className={isNext ? 'text-blue-100' : 'text-slate-500'}>
                      {step.tag}
                    </span>
                  )}
                </div>
                <div className="mt-2 font-display text-base font-bold">{step.num}</div>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isNext ? 'text-blue-100' : 'text-slate-600'
                  }`}
                >
                  {step.desc}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 6b. Plain-Word Collapsible Glossary */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setGlossaryOpen((open) => !open)}
          aria-expanded={glossaryOpen}
          className="flex w-full items-center justify-between gap-4 p-5 text-left sm:px-6"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 shrink-0 text-slate-600" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-950">
                {t(language, {
                  fil: 'Ano ang ibig sabihin ng mga salitang ito? (Gabay sa madaling salita)',
                  pag: 'Anto so labay ya ibaga na sarayan salita? (Giya ed mainomay a salita)',
                  ceb: 'Unsa ang pasabot niining mga pulonga? (Giya sa sayon nga pinulongan)',
                  ilo: 'Ania ti kayat a sawen dagitoy a sao? (Nalaka a pagbasaan)',
                  en: 'What do these government words mean? (Plain-word guide)',
                })}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {t(language, {
                  fil: 'Pindutin para makita ang simpleng paliwanag ng Badyet, NEP, Bicam, DPWH, at Impeachment.',
                  pag: 'Pinduten pian nanengneng so simplen paliwawa na Badyet, NEP, Bicam, DPWH, tan Impeachment.',
                  ceb: 'Pindota aron makita ang simpleng pasabot sa Badyet, NEP, Bicam, DPWH, ug Impeachment.',
                  ilo: 'Pindutem tapno makita ti simple a palawag ti Badyet, NEP, Bicam, DPWH, ken Impeachment.',
                  en: 'Tap to read 1-sentence explanations of Budget, NEP, Bicam, DPWH, and Impeachment.',
                })}
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${
              glossaryOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {glossaryOpen && (
          <dl className="grid grid-cols-1 gap-4 border-t border-slate-100 p-5 sm:grid-cols-2 sm:px-6">
            {PLAIN_GLOSSARY.map((item) => (
              <div key={item.term.en} className="rounded-xl bg-slate-50 p-4">
                <dt className="font-display text-sm font-bold text-slate-950">
                  {t(language, item.term)}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-700">
                  {t(language, item.meaning)}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* 7. Bottom Civic CTA Banner */}
      <section className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#01407f] p-6 text-white shadow-[0_12px_28px_rgba(1,64,127,0.14)] sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight">
            {t(language, {
              fil: "Pera natin 'yan, galing sa buwis natin.",
              pag: 'Kuarta tayo ya, manlapud buis tayo.',
              ceb: 'Kwarta nato ni, gikan sa atong buhis.',
              ilo: 'Kuartatayo dayta, aggapu iti buistayo.',
              en: 'This is our money — paid by our taxes.',
            })}
          </h2>
          <p className="mt-1.5 text-sm text-[#e3ecf8] sm:text-base">
            {t(language, {
              fil: 'Gusto mo ng buong numero para sa lahat ng 44 na ahensya? Buksan ang detalyadong view.',
              pag: 'Labay moy kompletun numero parad amin ya 44 ahensya? Lukatan so detalyadon view.',
              ceb: 'Gusto ka makakita sa tibuok numero sa tanang 44 ka ahensya? Ablihi ang detalyadong view.',
              ilo: 'Kayatmo kadi a makita ti sibubukel a numero para iti amin nga 44 nga ahensia? Lukatam ti detalyado a view.',
              en: 'Want the exact peso tables for all 44 government departments? Switch to the detailed view.',
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetailed()}
          className="bp-btn-gold inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm whitespace-nowrap shrink-0"
        >
          <span>
            {t(language, {
              fil: 'Detalyadong view',
              pag: 'Detalyadon view',
              ceb: 'Detalyadong view',
              ilo: 'Detalyado a view',
              en: 'Detailed view',
            })}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
