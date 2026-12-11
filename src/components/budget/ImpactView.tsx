import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Droplets,
  GraduationCap,
  HandHeart,
  HeartPulse,
  MapPin,
  Minus,
  Receipt,
  Shield,
  ShieldCheck,
  Sprout,
  TrainFront,
} from 'lucide-react';
import type { BudgetBundle } from '../../types/budget';
import type { DetailedJumpTarget, Language, SectorTopicId } from '../../types/ui';
import { buildNationalReconciliation } from '../../utils/budgetMath';
import { formatPhpExact } from '../../utils/format';
import { formatChangePhrase, formatPhpSpoken, t } from '../../utils/i18n';

interface ImpactViewProps {
  bundle: BudgetBundle;
  language: Language;
  onOpenDetailed: (target?: DetailedJumpTarget) => void;
  onOpenDistricts: () => void;
  onOpenSector: (sector: SectorTopicId) => void;
  onBackToBudget: () => void;
}

interface ImpactCardModel {
  id: string;
  audience: string;
  acronym: string;
  icon: typeof TrainFront;
  iconBg: string;
  iconColor: string;
  delta: number;
  deltaBasis: string;
  exactDeltaTitle: string;
  body: string;
  extraNote?: string;
  actionLabel: string;
  onAction: () => void;
}

export function ImpactView({
  bundle,
  language,
  onOpenDetailed,
  onOpenDistricts,
  onOpenSector,
  onBackToBudget,
}: ImpactViewProps) {
  const recon = useMemo(() => buildNationalReconciliation(bundle), [bundle]);

  const liveStats = useMemo(() => {
    const byId = new Map(bundle.departments.departments.map((d) => [d.id, d]));
    const dotr = byId.get('department-of-transportation');
    const deped = byId.get('department-of-education');
    const sucs = byId.get('state-universities-and-colleges');
    const dswd = byId.get('department-of-social-welfare-and-development');
    const dilg = byId.get('department-of-the-interior-and-local-government');
    const bsgc = byId.get('budgetary-support-to-government-corporations');
    const da = byId.get('department-of-agriculture');

    const philhealth = bsgc?.agencies.find((a) =>
      a.name.toLowerCase().includes('philippine health insurance')
    );
    const niaAgency = bsgc?.agencies.find((a) =>
      a.name.toLowerCase().includes('national irrigation administration')
    );

    const dpwhProg = recon.programs.find((p) => p.key === 'dpwh');
    const hfepProg = recon.programs.find((p) => p.key === 'hfep');
    const fmrProg = recon.programs.find((p) => p.key === 'fmr');

    const depedPerThousand = deped
      ? Math.round((deped.senate / recon.obligationTotal) * 1000)
      : 127;

    return {
      dotrNet: dotr?.net ?? 35_493_316_000,
      depedNet: deped?.net ?? 4_912_962_000,
      depedPerThousand,
      sucsNet: sucs?.net ?? 2_871_838_000,
      dswdNet: dswd?.net ?? -9_420_952_000,
      dilgNet: dilg?.net ?? 4_023_809_000,
      bsgcNet: bsgc?.net ?? 28_246_520_000,
      philhealthNet: philhealth?.net ?? 19_800_000_000,
      philhealthHouse: philhealth?.house ?? 74_449_000_000,
      philhealthSenate: philhealth?.senate ?? 94_249_000_000,
      daNet: da?.net ?? -2_000_000_000,
      niaNet: niaAgency?.net ?? 2_334_000_000,
      dpwhCutVsNep: dpwhProg ? dpwhProg.senate_php - dpwhProg.nep_php : -52_047_689_750,
      hfepVsHouse: hfepProg ? hfepProg.senate_php - hfepProg.house_php : 5_488_000_000,
      fmrSenate: fmrProg?.senate_php ?? 16_000_000_000,
    };
  }, [bundle.departments.departments, recon.obligationTotal, recon.programs]);

  const vsHouseLabel = t(language, {
    fil: 'kumpara sa Kongreso',
    pag: 'no ikompara ed Kongreso',
    ceb: 'kumpara sa Kongreso',
    ilo: 'no idilig iti Kongreso',
    en: 'vs House bill',
  });

  const vsNepLabel = t(language, {
    fil: 'kumpara sa plano ng Pangulo',
    pag: 'no ikompara ed plano na Presidente',
    ceb: 'kumpara sa plano sa Presidente',
    ilo: 'no idilig iti plano ti Presidente',
    en: "vs President's plan",
  });

  const cards: ImpactCardModel[] = useMemo(() => {
    const dotrAmt = formatPhpSpoken(Math.abs(liveStats.dotrNet), language, { decimals: 1 });
    const depedAmt = formatPhpSpoken(Math.abs(liveStats.depedNet), language, { decimals: 1 });
    const sucsAmt = formatPhpSpoken(Math.abs(liveStats.sucsNet), language, { decimals: 1 });
    const dswdAmt = formatPhpSpoken(Math.abs(liveStats.dswdNet), language, { decimals: 1 });
    const dilgAmt = formatPhpSpoken(Math.abs(liveStats.dilgNet), language, { decimals: 1 });
    const bsgcAmt = formatPhpSpoken(Math.abs(liveStats.bsgcNet), language, { decimals: 1 });
    const phAmt = formatPhpSpoken(Math.abs(liveStats.philhealthNet), language, { decimals: 1 });
    const phHouseAmt = formatPhpSpoken(liveStats.philhealthHouse, language, { decimals: 1 });
    const phSenateAmt = formatPhpSpoken(liveStats.philhealthSenate, language, { decimals: 1 });
    const dpwhAmt = formatPhpSpoken(Math.abs(liveStats.dpwhCutVsNep), language, { decimals: 0 });
    const fmrAmt = formatPhpSpoken(liveStats.fmrSenate, language, { decimals: 0 });

    return [
      {
        id: 'commuters',
        audience: t(language, {
          fil: 'Mga nagko-commute',
          pag: 'Saray manbiabiahe',
          ceb: 'Mga tig-commute',
          ilo: 'Dagiti agbiahe ken komyuter',
          en: 'Daily commuters',
        }),
        acronym: t(language, {
          fil: 'Transportasyon (DOTr)',
          pag: 'Transportasyon (DOTr)',
          ceb: 'Transportasyon (DOTr)',
          ilo: 'Transportasion (DOTr)',
          en: 'Department of Transportation (DOTr)',
        }),
        icon: TrainFront,
        iconBg: 'bg-violet-50',
        iconColor: 'text-violet-700',
        delta: liveStats.dotrNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.dotrNet, { signed: true }),
        body: t(language, {
          fil: `Mas malaki ang pondo ng DOTr — dinagdagan ng ${dotrAmt} kumpara sa Kongreso. Tingnan kung may proyekto para sa tren, bus, o daungan sa inyong lugar.`,
          pag: `Mas baleg so pondo na DOTr — inaruman na ${dotrAmt} no ikompara ed Kongreso. Nengnengen no walay proyekto parad tren, bus, o pantalan ed lugar yo.`,
          ceb: `Mas dako ang pondo sa DOTr — gidugangan og ${dotrAmt} kumpara sa Kongreso. Tan-awa kung naay proyekto para sa tren, bus, o pantalan sa inyong lugar.`,
          ilo: `Dakdakkel ti pondo ti DOTr — nainayonan ti ${dotrAmt} no idilig iti Kongreso. Kitaem no adda proyekto para iti tren, bus, wenno sangladan iti lugaryo.`,
          en: `DOTr funding rose by ${dotrAmt} compared to the House bill. Check whether rail, bus, airport, or port projects in your region are funded.`,
        }),
        actionLabel: t(language, {
          fil: 'Tingnan ang pondo ng DOTr',
          pag: 'Nengnengen so pondo na DOTr',
          ceb: 'Tan-awa ang pondo sa DOTr',
          ilo: 'Kitaen ti pondo ti DOTr',
          en: 'Inspect DOTr budget',
        }),
        onAction: () =>
          onOpenDetailed({
            searchQuery: 'Department of Transportation',
            expandDeptId: 'department-of-transportation',
          }),
      },
      {
        id: 'parents',
        audience: t(language, {
          fil: 'Mga magulang ng estudyante',
          pag: 'Saray ateng na estudyante',
          ceb: 'Mga ginikanan sa estudyante',
          ilo: 'Dagiti nagannak kadagiti agad-adal',
          en: 'Parents of school children',
        }),
        acronym: t(language, {
          fil: 'Pampublikong eskwelahan (DepEd)',
          pag: 'Pampublikon eskuelaan (DepEd)',
          ceb: 'Pampublikong eskwelahan (DepEd)',
          ilo: 'Pampubliko a pagadalan (DepEd)',
          en: 'Department of Education (DepEd)',
        }),
        icon: BookOpen,
        iconBg: 'bg-blue-50',
        iconColor: 'text-blue-700',
        delta: liveStats.depedNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.depedNet, { signed: true }),
        body: t(language, {
          fil: `Dinagdagan ang DepEd ng ${depedAmt} kumpara sa Kongreso. Ito ang pinakamalaking hati sa buong badyet: mga ₱${liveStats.depedPerThousand} sa bawat ₱1,000.`,
          pag: `Inaruman so DepEd na ${depedAmt} no ikompara ed Kongreso. Iya so sankabalgan a parte ed intiron badyet: ngalngali ₱${liveStats.depedPerThousand} ed balang ₱1,000.`,
          ceb: `Gidugangan ang DepEd og ${depedAmt} kumpara sa Kongreso. Kini ang kinadak-ang bahin sa tibuok badyet: mga ₱${liveStats.depedPerThousand} sa matag ₱1,000.`,
          ilo: `Nainayonan ti DepEd ti ${depedAmt} no idilig iti Kongreso. Daytoy ti kadakkelan a bingay iti intero a badyet: agarup ₱${liveStats.depedPerThousand} iti tunggal ₱1,000.`,
          en: `DepEd was increased by ${depedAmt} over the House bill. It remains the single largest agency share at about ₱${liveStats.depedPerThousand} out of every ₱1,000.`,
        }),
        actionLabel: t(language, {
          fil: 'Tingnan ang pondo ng DepEd',
          pag: 'Nengnengen so pondo na DepEd',
          ceb: 'Tan-awa ang pondo sa DepEd',
          ilo: 'Kitaen ti pondo ti DepEd',
          en: 'Inspect DepEd budget',
        }),
        onAction: () =>
          onOpenDetailed({
            searchQuery: 'Department of Education',
            expandDeptId: 'department-of-education',
          }),
      },
      {
        id: 'college-students',
        audience: t(language, {
          fil: 'Mga estudyante sa kolehiyo',
          pag: 'Saray estudyante ed kolehio',
          ceb: 'Mga estudyante sa kolehiyo',
          ilo: 'Dagiti estudiante iti kolehio',
          en: 'State university students',
        }),
        acronym: t(language, {
          fil: 'Mga pampublikong unibersidad (SUCs)',
          pag: 'Saray pampublikon unibersidad (SUCs)',
          ceb: 'Mga pampublikong unibersidad (SUCs)',
          ilo: 'Pampubliko nga unibersidad (SUCs)',
          en: 'State Universities & Colleges (SUCs)',
        }),
        icon: GraduationCap,
        iconBg: 'bg-cyan-50',
        iconColor: 'text-cyan-700',
        delta: liveStats.sucsNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.sucsNet, { signed: true }),
        body: t(language, {
          fil: `Dinagdagan ng ${sucsAmt} ang state universities (SUCs) kumpara sa Kongreso. Alamin kung magkano ang pondo ng SUC sa inyong probinsya.`,
          pag: `Inaruman na ${sucsAmt} iray state universities (SUCs) no ikompara ed Kongreso. Amtaen no piga so pondo na SUC ed probinsya yo.`,
          ceb: `Gidugangan og ${sucsAmt} ang mga state university (SUCs) kumpara sa Kongreso. Susiha kung pila ang pondo sa SUC sa inyong probinsya.`,
          ilo: `Nainayonan ti ${sucsAmt} dagiti state universities (SUCs) no idilig iti Kongreso. Ammuem no mano ti pondo ti SUC iti probinsiayo.`,
          en: `State universities and colleges were increased by ${sucsAmt} over the House bill. Check the budget for the public university in your province.`,
        }),
        actionLabel: t(language, {
          fil: 'Tingnan ang pondo ng SUCs',
          pag: 'Nengnengen so pondo na SUCs',
          ceb: 'Tan-awa ang pondo sa SUCs',
          ilo: 'Kitaen ti pondo ti SUCs',
          en: 'Inspect SUCs budget',
        }),
        onAction: () =>
          onOpenDetailed({
            searchQuery: 'State Universities',
            expandDeptId: 'state-universities-and-colleges',
          }),
      },
      {
        id: 'ayuda',
        audience: t(language, {
          fil: 'Mga tumatanggap ng ayuda',
          pag: 'Saray umaawat na ayuda',
          ceb: 'Mga nakadawat og ayuda',
          ilo: 'Dagiti umaw-awat iti ayuda',
          en: '4Ps, AICS & social aid recipients',
        }),
        acronym: t(language, {
          fil: '4Ps, AICS at tulong (DSWD)',
          pag: '4Ps, AICS tan tulong (DSWD)',
          ceb: '4Ps, AICS ug tabang (DSWD)',
          ilo: '4Ps, AICS ken tulong (DSWD)',
          en: 'Social Welfare & Development (DSWD)',
        }),
        icon: HandHeart,
        iconBg: 'bg-orange-50',
        iconColor: 'text-orange-700',
        delta: liveStats.dswdNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.dswdNet, { signed: true }),
        body: t(language, {
          fil: `Binawasan ng ${dswdAmt} ang DSWD kumpara sa Kongreso. Hindi pa alam kung aling programa ang tatamaan, kaya mahalagang bantayan ang bicam.`,
          pag: `Inbawasan na ${dswdAmt} so DSWD no ikompara ed Kongreso. Agni amta no dinan a programa so naapektoan, kanyan importantin bantayan so bicam.`,
          ceb: `Gikunhoran og ${dswdAmt} ang DSWD kumpara sa Kongreso. Wala pa mahibal-i kung unsang programa ang maapektuhan, busa bantayi ang bicam.`,
          ilo: `Nakissayan ti ${dswdAmt} ti DSWD no idilig iti Kongreso. Saan pay nga ammo no ania a programa ti maapektaran, isu a bantayantayo ti bicam.`,
          en: `DSWD was cut by ${dswdAmt} compared to the House bill. Which specific aid programs will be affected is not settled yet, so watch the bicameral talks closely.`,
        }),
        actionLabel: t(language, {
          fil: 'Tingnan ang pondo ng DSWD',
          pag: 'Nengnengen so pondo na DSWD',
          ceb: 'Tan-awa ang pondo sa DSWD',
          ilo: 'Kitaen ti pondo ti DSWD',
          en: 'Inspect DSWD budget',
        }),
        onAction: () =>
          onOpenDetailed({
            searchQuery: 'Social Welfare',
            expandDeptId: 'department-of-social-welfare-and-development',
          }),
      },
      {
        id: 'barangay-police',
        audience: t(language, {
          fil: 'Barangay at kaligtasan',
          pag: 'Barangay tan kaligtasan',
          ceb: 'Barangay ug kaluwasan',
          ilo: 'Barangay ken kinatalged',
          en: 'Barangays & public safety',
        }),
        acronym: t(language, {
          fil: 'Pulis, bumbero at lokal na gobyerno (DILG)',
          pag: 'Pulis, bombero tan lokal ya gobyerno (DILG)',
          ceb: 'Pulis, bombero ug lokal nga gobyerno (DILG)',
          ilo: 'Pulis, bombero ken lokal a gobierno (DILG)',
          en: 'Interior & Local Government (DILG)',
        }),
        icon: Shield,
        iconBg: 'bg-teal-50',
        iconColor: 'text-teal-700',
        delta: liveStats.dilgNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.dilgNet, { signed: true }),
        body: t(language, {
          fil: `Dinagdagan ng ${dilgAmt} ang DILG kumpara sa Kongreso, kung saan kasama ang pulis (PNP), bumbero (BFP), at suporta sa lokal na pamahalaan.`,
          pag: `Inaruman na ${dilgAmt} so DILG no ikompara ed Kongreso, no iner kaiba iray pulis (PNP), bombero (BFP), tan suporta ed lokal ya gobyerno.`,
          ceb: `Gidugangan og ${dilgAmt} ang DILG kumpara sa Kongreso, diin apil ang pulis (PNP), bombero (BFP), ug suporta sa lokal nga gobyerno.`,
          ilo: `Nainayonan ti ${dilgAmt} ti DILG no idilig iti Kongreso, a pakairamanan ti pulis (PNP), bombero (BFP), ken suporta kadagiti lokal a gobierno.`,
          en: `DILG was increased by ${dilgAmt} over the House bill, covering the national police (PNP), fire protection (BFP), and local government support.`,
        }),
        actionLabel: t(language, {
          fil: 'Tingnan ang pondo ng DILG',
          pag: 'Nengnengen so pondo na DILG',
          ceb: 'Tan-awa ang pondo sa DILG',
          ilo: 'Kitaen ti pondo ti DILG',
          en: 'Inspect DILG budget',
        }),
        onAction: () =>
          onOpenDetailed({
            searchQuery: 'Interior and Local Government',
            expandDeptId: 'department-of-the-interior-and-local-government',
          }),
      },
      {
        id: 'philhealth',
        audience: t(language, {
          fil: 'Mga miyembro ng PhilHealth',
          pag: 'Saray miyembro na PhilHealth',
          ceb: 'Mga miyembro sa PhilHealth',
          ilo: 'Dagiti kameng ti PhilHealth',
          en: 'PhilHealth members',
        }),
        acronym: t(language, {
          fil: 'Pera para sa mga kumpanya ng gobyerno (BSGC)',
          pag: 'Kuarta parad saray kompanya na gobyerno (BSGC)',
          ceb: 'Kwarta para sa mga kompanya sa gobyerno (BSGC)',
          ilo: 'Pondo para kadagiti kompania ti gobierno (BSGC)',
          en: 'Government Corporations Support (BSGC)',
        }),
        icon: ShieldCheck,
        iconBg: 'bg-fuchsia-50',
        iconColor: 'text-fuchsia-700',
        delta: liveStats.philhealthNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.philhealthNet, { signed: true }),
        body: t(language, {
          fil: `Dinagdagan ng ${bsgcAmt} ang kabuuang pondo para sa mga kumpanya ng gobyerno (BSGC) — at ${phAmt} nito ay direktang dagdag sa PhilHealth (mula ${phHouseAmt} sa Kongreso, naging ${phSenateAmt} sa Senado).`,
          pag: `Inaruman na ${bsgcAmt} so intiron pondo parad saray kompanya na gobyerno (BSGC) — tan ${phAmt} ed saya et direktan inyarum ed PhilHealth (manlapud ${phHouseAmt} ed Kongreso, nagmaliw a ${phSenateAmt} ed Senado).`,
          ceb: `Gidugangan og ${bsgcAmt} ang tibuok pondo para sa mga kompanya sa gobyerno (BSGC) — ug ${phAmt} niini direktang dugang sa PhilHealth (gikan ${phHouseAmt} sa Kongreso, nahimong ${phSenateAmt} sa Senado).`,
          ilo: `Nainayonan ti ${bsgcAmt} ti dagup a pondo para kadagiti kompania ti gobierno (BSGC) — ket ${phAmt} kadaytoy ti direkta a nainayon iti PhilHealth (manipud ${phHouseAmt} iti Kongreso, nagbalin a ${phSenateAmt} iti Senado).`,
          en: `Total support for government corporations (BSGC) rose by ${bsgcAmt} — and ${phAmt} of that goes directly to PhilHealth (up from ${phHouseAmt} in the House to ${phSenateAmt} in the Senate).`,
        }),
        extraNote: t(language, {
          fil: 'May dagdag ding pondo ang mga pampublikong specialty hospitals (Heart, Lung, Kidney, at Children’s Medical Center).',
          pag: 'Walay inyarum met a pondo iray pampublikon specialty hospitals (Heart, Lung, Kidney, tan Children’s Medical Center).',
          ceb: 'May dugang usab nga pondo ang mga specialty hospital (Heart, Lung, Kidney, ug Children’s Medical Center).',
          ilo: 'Adda met nainayon a pondo kadagiti specialty hospitals (Heart, Lung, Kidney, ken Children’s Medical Center).',
          en: 'Specialty public hospitals (Heart, Lung, Kidney, and Children’s Medical Centers) also received additions under BSGC.',
        }),
        actionLabel: t(language, {
          fil: 'Tingnan ang listahan ng BSGC',
          pag: 'Nengnengen so listaan na BSGC',
          ceb: 'Tan-awa ang listahan sa BSGC',
          ilo: 'Kitaen ti listaan ti BSGC',
          en: 'Inspect BSGC & PhilHealth lines',
        }),
        onAction: () =>
          onOpenDetailed({
            searchQuery: 'Budgetary Support to Government Corporations',
            expandDeptId: 'budgetary-support-to-government-corporations',
          }),
      },
      {
        id: 'roads',
        audience: t(language, {
          fil: 'May kalsada o flood control sa lugar mo?',
          pag: 'Walay dalan o flood control ed lugar mo?',
          ceb: 'Naay dalan o flood control sa inyong lugar?',
          ilo: 'Adda kalsada wenno flood control iti lugaryo?',
          en: 'Waiting on a road or flood project?',
        }),
        acronym: t(language, {
          fil: 'Mga proyekto sa kalsada at tulay (DPWH)',
          pag: 'Saray proyekto ed dalan tan taytay (DPWH)',
          ceb: 'Mga proyekto sa dalan ug taytayan (DPWH)',
          ilo: 'Proyekto iti kalsada ken rangtay (DPWH)',
          en: 'Public Works & Highways (DPWH)',
        }),
        icon: MapPin,
        iconBg: 'bg-orange-50',
        iconColor: 'text-orange-700',
        delta: liveStats.dpwhCutVsNep,
        deltaBasis: vsNepLabel,
        exactDeltaTitle: formatPhpExact(liveStats.dpwhCutVsNep, { signed: true }),
        body: t(language, {
          fil: `Binawasan ng ${dpwhAmt} ang pondo ng mga proyekto ng DPWH kumpara sa plano ng Pangulo. Hanapin ang inyong lungsod o probinsya para makita ang pondo sa distrito ninyo.`,
          pag: `Inbawasan na ${dpwhAmt} so pondo na saray proyekto na DPWH no ikompara ed plano na Presidente. Anapen so syudad o probinsya yo pian nanengneng so pondo ed distrito yo.`,
          ceb: `Gikunhoran og ${dpwhAmt} ang pondo sa mga proyekto sa DPWH kumpara sa plano sa Presidente. Pangitaa ang inyong siyudad o probinsya aron makita ang pondo sa inyong distrito.`,
          ilo: `Nakissayan ti ${dpwhAmt} ti pondo dagiti proyekto ti DPWH no idilig iti plano ti Presidente. Birokem ti siudad wenno probinsiayo tapno makitam ti pondo ti distritoyo.`,
          en: `DPWH project funding was reduced by ${dpwhAmt} compared to the President's plan. Look up your city or province to check your local engineering district.`,
        }),
        actionLabel: t(language, {
          fil: 'Hanapin ang lugar mo',
          pag: 'Anapen so lugar mo',
          ceb: 'Pangitaa ang imong lugar',
          ilo: 'Biroken ti lugarmo',
          en: 'Find your district',
        }),
        onAction: onOpenDistricts,
      },
      {
        id: 'health-centers',
        audience: t(language, {
          fil: 'Pumupunta ka sa health center o pampublikong ospital?',
          pag: 'Onla ka ed health center o pampublikon ospital?',
          ceb: 'Moadto ka sa health center o pampublikong ospital?',
          ilo: 'Mapanka iti health center wenno pampubliko nga ospital?',
          en: 'Using public health centers & hospitals?',
        }),
        acronym: t(language, {
          fil: 'Health centers at ospital (DOH · HFEP)',
          pag: 'Health centers tan ospital (DOH · HFEP)',
          ceb: 'Health centers ug ospital (DOH · HFEP)',
          ilo: 'Health centers ken ospital (DOH · HFEP)',
          en: 'Department of Health (DOH · HFEP)',
        }),
        icon: HeartPulse,
        iconBg: 'bg-rose-50',
        iconColor: 'text-rose-700',
        delta: liveStats.hfepVsHouse,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.hfepVsHouse, { signed: true }),
        body: t(language, {
          fil: 'Mas malaki ang pondo sa bersyon ng Senado para sa pagpapatayo at pagbili ng gamit ng mga barangay health station, health center, at pampublikong ospital.',
          pag: 'Mas baleg so pondo ed bersion na Senado parad panagpaalagey tan panagsaliw na kagawaan na saray barangay health station, health center, tan pampublikon ospital.',
          ceb: 'Mas dako ang pondo sa bersyon sa Senado para sa pagtukod ug gamit sa mga health center ug pampublikong ospital.',
          ilo: 'Dakdakkel ti pondo iti bersion ti Senado para iti panagpatakder ken alikamen dagiti health center ken pampubliko nga ospital.',
          en: 'Funding to build and equip community health centers and public hospitals is higher in the Senate version.',
        }),
        actionLabel: t(language, {
          fil: 'Buksan ang pahina ng DOH',
          pag: 'Lukatan so pahina na DOH',
          ceb: 'Ablihi ang pahina sa DOH',
          ilo: 'Lukatan ti panid ti DOH',
          en: 'Open DOH page',
        }),
        onAction: () => onOpenSector('doh'),
      },
      {
        id: 'farmers',
        audience: t(language, {
          fil: 'Magsasaka ka o may pamilyang magsasaka?',
          pag: 'Dumaralos ka o walay pamilyam ya dumaralos?',
          ceb: 'Mag-uuma ka o naay pamilyang mag-uuma?',
          ilo: 'Mannalonka wenno adda pamiliam a mannalon?',
          en: 'Farmers & agriculture families',
        }),
        acronym: t(language, {
          fil: 'Agrikultura at farm-to-market roads (DA)',
          pag: 'Agrikultura tan farm-to-market roads (DA)',
          ceb: 'Agrikultura ug farm-to-market roads (DA)',
          ilo: 'Agrikultura ken farm-to-market roads (DA)',
          en: 'Department of Agriculture (DA)',
        }),
        icon: Sprout,
        iconBg: 'bg-emerald-50',
        iconColor: 'text-emerald-700',
        delta: liveStats.daNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.daNet, { signed: true }),
        body: t(language, {
          fil: `Mas mababa ang kabuuang pondo ng DA kumpara sa Kongreso, pero ibinalik ng Senado ang farm-to-market roads sa orihinal na ${fmrAmt}.`,
          pag: `Mas melag so intiron pondo na DA no ikompara ed Kongreso, balet impasubli na Senado so farm-to-market roads ed orihinal a ${fmrAmt}.`,
          ceb: `Mas ubos ang tibuok pondo sa DA kumpara sa Kongreso, pero gibalik sa Senado ang farm-to-market roads sa orihinal nga ${fmrAmt}.`,
          ilo: `Nababbaba ti dagup a pondo ti DA no idilig iti Kongreso, ngem insubli ti Senado ti farm-to-market roads iti orihinal a ${fmrAmt}.`,
          en: `Overall DA funding is lower than in the House bill, while farm-to-market roads were restored to the original ${fmrAmt}.`,
        }),
        actionLabel: t(language, {
          fil: 'Buksan ang pahina ng Agrikultura',
          pag: 'Lukatan so pahina na Agrikultura',
          ceb: 'Ablihi ang pahina sa Agrikultura',
          ilo: 'Lukatan ti panid ti Agrikultura',
          en: 'Open Agriculture page',
        }),
        onAction: () => onOpenSector('agriculture'),
      },
      {
        id: 'irrigation',
        audience: t(language, {
          fil: 'Umaasa ka sa patubig sa bukid?',
          pag: 'Manaasa ka ed panagparanum ed uma?',
          ceb: 'Nagsalig ka sa patubig sa uma?',
          ilo: 'Agpannurayka iti padanum iti talon?',
          en: 'Relying on farm irrigation?',
        }),
        acronym: t(language, {
          fil: 'Pambansang patubig (NIA)',
          pag: 'Nasyonal a panagparanum (NIA)',
          ceb: 'Nasudnong patubig (NIA)',
          ilo: 'Nasional a padanum (NIA)',
          en: 'National Irrigation Administration (NIA)',
        }),
        icon: Droplets,
        iconBg: 'bg-sky-50',
        iconColor: 'text-sky-700',
        delta: liveStats.niaNet,
        deltaBasis: vsHouseLabel,
        exactDeltaTitle: formatPhpExact(liveStats.niaNet, { signed: true }),
        body: t(language, {
          fil: 'Halos hindi nagbago ang pondo para sa mga proyektong patubig, habang mas malaki naman ang kabuuang suporta sa NIA sa bersyon ng Senado.',
          pag: 'Dandani anggapoy nauman ed pondo parad saray proyekton panagparanum, legan a mas baleg so intiron suporta ed NIA ed bersion na Senado.',
          ceb: 'Halos walay nausab sa pondo sa mga proyektong patubig, samtang mas dako ang tibuok suporta sa NIA sa bersyon sa Senado.',
          ilo: 'Dandani awan ti nagbaliw iti pondo para kadagiti proyekto ti padanum, bayat a dakdakkel ti dagup a suporta iti NIA iti bersion ti Senado.',
          en: 'Project-level irrigation stayed nearly steady while overall National Irrigation Administration (NIA) support increased in the Senate version.',
        }),
        actionLabel: t(language, {
          fil: 'Buksan ang pahina ng Patubig',
          pag: 'Lukatan so pahina na Panagparanum',
          ceb: 'Ablihi ang pahina sa Patubig',
          ilo: 'Lukatan ti panid ti Padanum',
          en: 'Open Irrigation (NIA) page',
        }),
        onAction: () => onOpenSector('irrigation'),
      },
    ];
  }, [
    language,
    liveStats,
    onOpenDetailed,
    onOpenDistricts,
    onOpenSector,
    vsHouseLabel,
    vsNepLabel,
  ]);

  return (
    <div className="space-y-10">
      {/* 1. Full-Width Hero */}
      <section className="w-full space-y-4">
        <p className="text-xs font-semibold tracking-wide text-slate-500">
          {t(language, {
            fil: 'Epekto ng Badyet 2027 sa pang-araw-araw na buhay',
            pag: 'Epekto na Badyet 2027 ed inagew-agew a bilay',
            ceb: 'Epekto sa Badyet 2027 sa adlaw-adlaw nga kinabuhi',
            ilo: 'Epekto ti Badyet 2027 iti inaldaw a panagbiag',
            en: 'How the 2027 National Budget affects everyday life',
          })}
        </p>

        <h1 className="w-full font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
          {t(language, {
            fil: 'Paano ito nakakaapekto sa atin?',
            pag: 'Panon iyan makaapekto ed sikatayo?',
            ceb: 'Giunsa kini makaapekto kanato?',
            ilo: 'Kasano a makaapekto daytoy kadatayo?',
            en: 'How does the 2027 budget affect us?',
          })}
        </h1>

        <p className="w-full text-base leading-relaxed text-slate-700 sm:text-lg">
          {t(language, {
            fil: 'Ang bawat dagdag o bawas ng Senado ay may direktang epekto sa biyahe, paaralan, ospital, ayuda, at kabuhayan natin. Piliin ang sitwasyong pinakamalapit sa iyo.',
            pag: 'Balang inyarum o inbawas na Senado et walay direktan epekto ed biahe, eskuelaan, ospital, ayuda, tan panagbilay tayo. Pilien so situasyon a sankasinggeran ed sika.',
            ceb: 'Ang matag dugang o kunhod sa Senado adunay direktang epekto sa biyahe, eskwelahan, ospital, ayuda, ug panginabuhian. Pilia ang sitwasyon nga labing duol kanimo.',
            ilo: 'Ti tunggal mainayon wenno makissay ti Senado ket addaan iti direkta nga epekto iti biahe, pagadalan, ospital, ayuda, ken pagbiagantayo. Piliem ti kasasaad nga asideg kenka.',
            en: 'Every addition or cut by the Senate touches daily commutes, classrooms, hospitals, social aid, and livelihoods. Pick the cards closest to your daily life.',
          })}
        </p>

        <div className="flex w-full items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm leading-relaxed text-amber-950">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold">
              {t(language, {
                fil: 'Hindi pa ito final.',
                pag: 'Agni iya final.',
                ceb: 'Dili pa kini pinal.',
                ilo: 'Saan pay a pinal daytoy.',
                en: 'Not final yet.',
              })}
            </strong>{' '}
            {t(language, {
              fil: 'Maaari pang magbago ang mga halagang ito sa pag-uusap ng Kongreso at Senado (bicam) bago pirmahan ng Pangulo.',
              pag: 'Nayari nin manuman irayan balor ed pantongtongan na Kongreso tan Senado (bicam) antis ya pirmaan na Presidente.',
              ceb: 'Mahimo pang mausab kini nga mga kantidad sa tigom sa Kongreso ug Senado (bicam) sa dili pa pirmahan sa Presidente.',
              ilo: 'Mabalin pay nga agbaliw dagitoy a gatad iti panagsarita ti Kongreso ken Senado (bicam) sakbay a pirmaan ti Presidente.',
              en: 'These numbers can still change during the House–Senate bicameral conference before the President signs the budget into law.',
            })}
          </p>
        </div>
      </section>

      {/* 2. Featured Card: Every Taxpayer (VAT) */}
      <section aria-labelledby="taxpayer-card-heading">
        <article className="flex flex-col gap-5 rounded-2xl border border-[#01407f] bg-[#01407f] p-6 text-white shadow-[0_12px_28px_rgba(1,64,127,0.14)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/12 text-[#fbc711]">
              <Receipt className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-xs font-bold tracking-wide text-[#fbc711]">
                {t(language, {
                  fil: 'Para sa bawat Pilipino',
                  pag: 'Parad balang Pilipino',
                  ceb: 'Para sa matag Pilipino',
                  ilo: 'Para iti tunggal Pilipino',
                  en: 'For every Filipino',
                })}
              </p>
              <h2
                id="taxpayer-card-heading"
                className="mt-1 font-display text-xl font-extrabold tracking-tight sm:text-2xl"
              >
                {t(language, {
                  fil: 'Lahat ng nagbabayad ng buwis',
                  pag: 'Amin ya manbabayar na buis',
                  ceb: 'Tanang nagbayad og buhis',
                  ilo: 'Amin nga agbaybayad iti buis',
                  en: 'Every single taxpayer',
                })}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#e3ecf8] sm:text-base">
                {t(language, {
                  fil: `Kahit hindi ka nagbabayad ng income tax, nagbabayad ka ng VAT sa bawat bili mo — sa groceries, kuryente, load, at gamit sa bahay. Pera mo rin ang ${formatPhpSpoken(recon.obligationTotal, 'fil')} na badyet na ito.`,
                  pag: `Anggano agka manbabayar na income tax, manbabayar ka na VAT ed balang salien mo — ed groceries, koriente, load, tan kagawaan ed abung. Kuartam met iyan ${formatPhpSpoken(recon.obligationTotal, 'pag')} a badyet.`,
                  ceb: `Bisan wala ka nagbayad og income tax, nagbayad ka og VAT sa matag palit nimo — sa groceries, kuryente, load, ug gamit sa balay. Kwarta usab nimo kining ${formatPhpSpoken(recon.obligationTotal, 'ceb')} nga badyet.`,
                  ilo: `Uray no saanka nga agbaybayad iti income tax, agbaybayadka iti VAT iti tunggal gumatangka — iti taraon, koriente, load, ken alikamen. Kuartam met daytoy a ${formatPhpSpoken(recon.obligationTotal, 'ilo')} a badyet.`,
                  en: `Even if you do not pay income tax, you pay VAT every time you buy groceries, electricity, mobile load, or household goods. This ${formatPhpSpoken(recon.obligationTotal, 'en')} budget is your money too.`,
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToBudget}
            className="bp-btn-gold inline-flex min-h-11 shrink-0 items-center justify-center gap-2 px-5 py-2.5 text-sm whitespace-nowrap"
          >
            <span>
              {t(language, {
                fil: 'Tingnan ang hati ng ₱1,000',
                pag: 'Nengnengen so bingay na ₱1,000',
                ceb: 'Tan-awa ang bahin sa ₱1,000',
                ilo: 'Kitaen ti bingay ti ₱1,000',
                en: 'See the ₱1,000 split',
              })}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </article>
      </section>

      {/* 3. Everyday Impact Cards Grid */}
      <section aria-labelledby="daily-impact-grid-heading" className="space-y-4">
        <h2
          id="daily-impact-grid-heading"
          className="font-display text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
        >
          {t(language, {
            fil: 'Sino ang apektado ng mga pagbabago ng Senado?',
            pag: 'Siopa iray apektado ed saray panag-uman na Senado?',
            ceb: 'Kinsa ang maapektuhan sa mga kausaban sa Senado?',
            ilo: 'Sino dagiti maapektaran kadagiti panagbaliw ti Senado?',
            en: 'Who is affected by the Senate changes?',
          })}
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {cards.map((card) => {
            const Icon = card.icon;
            const isUp = card.delta > 0;
            const isDown = card.delta < 0;

            return (
              <article
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div>
                  {/* Header: Icon + Plain Audience Title + Small Acronym Underneath */}
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold leading-snug text-slate-950">
                        {card.audience}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {card.acronym}
                      </p>
                    </div>
                  </div>

                  {/* Color + Icon + Plain-Word Change Badge (no bare minus sign) */}
                  <div
                    title={card.exactDeltaTitle}
                    className={`mt-4 inline-flex flex-wrap items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      isUp
                        ? 'border-blue-200 bg-blue-50 text-blue-800'
                        : isDown
                          ? 'border-orange-200 bg-orange-50 text-orange-800'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {isUp ? (
                      <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : isDown ? (
                      <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Minus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{formatChangePhrase(card.delta, language, { decimals: 1 })}</span>
                    <span className="font-normal opacity-80">({card.deltaBasis})</span>
                  </div>

                  {/* Everyday Impact Copy */}
                  <p className="mt-3.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                    {card.body}
                  </p>

                  {card.extraNote && (
                    <p className="mt-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                      {card.extraNote}
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={card.onAction}
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-900 hover:underline"
                  >
                    <span>{card.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
