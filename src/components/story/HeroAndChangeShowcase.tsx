import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Mic,
  Play,
  Route,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useI18n } from '../../i18n';
import { ASSETS } from '../../lib/assets';
import {
  EveryReportDeckSection,
  type ReportJourneyCard,
} from './EveryReportDeckSection';
import { HeroReportStage } from './HeroReportStage';

const HERO_CHAPTERS = [
  'Discover',
  'Capture',
  'Photograph',
  'Speak',
  'Organise',
  'Review',
] as const;

gsap.registerPlugin(ScrollTrigger);

interface HeroAndChangeShowcaseProps {
  onOpenReportDemo: () => void;
}

interface HeroCardConfig extends ReportJourneyCard {
  arcSwayX: number;
  floatDelay: number;
  floatY: number;
}

const REPORT_CARDS: HeroCardConfig[] = [
  {
    id: 'report-card-0',
    img: ASSETS.heroStreet,
    objPos: '50% 78%',
    tag: '01 · Street context',
    title: 'Sector 14 lane',
    stepLabel: 'Spot issue',
    detail: 'Broken road edge spotted near the morning residential turn',
    status: 'Located · Ward 14',
    category: 'Street Context',
    location: 'Sector 14 Main Turn, Gurugram',
    submittedDate: '27 Nov · 08:14 AM',
    voiceNote: '"Sector 14 lane ke mod par road tooti hui hai..."',
    targetSection: 'discover',
    arcSwayX: -84,
    floatDelay: 0,
    floatY: -5,
  },
  {
    id: 'report-card-1',
    img: ASSETS.potholeCloseup,
    objPos: '50% 50%',
    tag: '02 · Close-up photo',
    title: 'Broken asphalt patch',
    stepLabel: 'Capture',
    detail: 'Deep road cavity risking two-wheeler skids near school turn',
    status: 'Verified & Routed',
    category: 'Road Damage / Pothole',
    location: 'Ward 14 · Sector 14 Residential Lane',
    submittedDate: '27 Nov · Voice + Photo',
    voiceNote: '"Sector 14 park ke paas bada gaddha hai, 5 din se..."',
    targetSection: 'capture',
    arcSwayX: -38,
    floatDelay: 0.45,
    floatY: -7,
  },
  {
    id: 'report-card-2',
    img: ASSETS.urbanIndia,
    objPos: '50% 50%',
    tag: '03 · Spoken voice',
    title: '"Outside Sector 14 park"',
    stepLabel: 'Describe',
    detail: 'Hindi / Hinglish voice explanation transcribed into clear text',
    status: 'Voice captured',
    category: 'Multilingual Voice Note',
    location: 'Community Park Gate, Sector 14',
    submittedDate: '27 Nov · 18 sec audio',
    voiceNote: '"Community park ke bahar school ke paas problem hai..."',
    targetSection: 'voice',
    arcSwayX: 0,
    floatDelay: 0.9,
    floatY: -6,
  },
  {
    id: 'report-card-3',
    img: ASSETS.ruralIndia,
    objPos: '50% 50%',
    tag: '04 · Landmark lock',
    title: 'Community school route',
    stepLabel: 'Organise',
    detail: 'Matched automatically to the local road maintenance unit',
    status: '7 fields structured',
    category: 'Landmark & Routing',
    location: 'Near Community School Crossing',
    submittedDate: '27 Nov · Auto-mapped',
    voiceNote: '"School wali gali ke saamne landmark note kiya..."',
    targetSection: 'organise',
    arcSwayX: 42,
    floatDelay: 1.3,
    floatY: -7,
  },
  {
    id: 'report-card-4',
    img: ASSETS.potholeCloseup,
    objPos: '72% 45%',
    tag: '05 · Organised draft',
    title: 'NS-DEMO-0142 ready',
    stepLabel: 'Actionable',
    detail: 'Reviewed by citizen and saved to neighbourhood history',
    status: 'Ready for follow-up',
    category: 'Citizen Record',
    location: 'Ward 14 Civic History',
    submittedDate: '27 Nov · Confirmed',
    voiceNote: '"Citizen reviewed & saved draft NS-DEMO-0142"',
    targetSection: 'saved',
    arcSwayX: 88,
    floatDelay: 1.7,
    floatY: -5,
  },
];

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function progressToCardPosition(p: number, totalCards: number): number {
  const maxIdx = totalCards - 1;
  if (maxIdx <= 0) return 0;
  const scaled = clamp01(p) * maxIdx;
  const base = Math.floor(scaled);
  if (base >= maxIdx) return maxIdx;
  const local = scaled - base;
  const dwell = 0.1;
  const normalized = clamp01((local - dwell) / (1 - 2 * dwell));
  return base + easeInOutSine(normalized);
}

function wrappedFanDelta(index: number, activePos: number, total: number): number {
  const raw = (((index - activePos) % total) + total) % total;
  return raw > total / 2 ? raw - total : raw;
}

interface FanSlotPose {
  tx: number;
  ty: number;
  tz: number;
  scale: number;
  rotY: number;
  rotZ: number;
  opacity: number;
  zIndex: number;
}

function computeFanSlotPose(
  index: number,
  u: number,
  total: number,
  cardW: number,
): FanSlotPose {
  const nearOffset = cardW * 0.54;
  const farOffset = cardW * 0.94;
  const d = wrappedFanDelta(index, u, total);
  const absD = Math.abs(d);
  const sign = d === 0 ? 0 : d > 0 ? 1 : -1;

  if (absD <= 1) {
    const t = easeInOutSine(absD);
    return {
      tx: sign * nearOffset * t,
      ty: 4 * t,
      tz: -82 * t,
      scale: lerp(1, 0.85, t),
      rotY: -sign * 10 * t,
      rotZ: sign * 2.2 * t,
      opacity: lerp(1, 0.88, t),
      zIndex: Math.round(lerp(50, 30, t)),
    };
  }
  if (absD <= 2) {
    const t = easeInOutSine(absD - 1);
    return {
      tx: sign * lerp(nearOffset, farOffset, t),
      ty: lerp(4, 10, t),
      tz: lerp(-82, -165, t),
      scale: lerp(0.85, 0.72, t),
      rotY: -sign * lerp(10, 16, t),
      rotZ: sign * lerp(2.2, 3.8, t),
      opacity: lerp(0.88, 0.62, t),
      zIndex: Math.round(lerp(30, 15, t)),
    };
  }
  const t = easeInOutSine((absD - 2) / 0.5);
  return {
    tx: sign * lerp(farOffset, 0, t),
    ty: lerp(10, 16, t),
    tz: lerp(-165, -245, t),
    scale: lerp(0.72, 0.6, t),
    rotY: -sign * lerp(16, 0, t),
    rotZ: sign * lerp(3.8, 0, t),
    opacity: lerp(0.62, 0.14, t),
    zIndex: Math.round(lerp(15, 2, t)),
  };
}

export function HeroAndChangeShowcase({
  onOpenReportDemo,
}: HeroAndChangeShowcaseProps) {
  const reducedMotion = useReducedMotion();

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const changeSectionRef = useRef<HTMLElement | null>(null);
  const stickyStageRef = useRef<HTMLDivElement | null>(null);

  const bgStreetRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const fanAnchorRef = useRef<HTMLDivElement | null>(null);
  const fanStageRef = useRef<HTMLDivElement | null>(null);

  const travelCardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const infoPanelRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressPctRef = useRef<HTMLSpanElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  // Unified scroll progress refs for 60fps ticker damping across:
  // 1) Hero internal phases (Discover -> Camera View -> Evidence)
  // 2) Hero-to-Fan downward card travel
  // 3) 3D Fan transitions (01 -> 05)
  const targetPRef = useRef(0);
  const currentPRef = useRef(0);
  const flightStartPRef = useRef(0.18);
  const pinEntryPRef = useRef(0.32);
  const lastHeroAnchorRectRef = useRef<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const applyMasterRef = useRef<((p: number) => void) | null>(null);
  const lastHeroPhaseRef = useRef(0);
  const lastHeroPartRef = useRef(0);
  const lastActiveIdxRef = useRef(0);
  const inFanPhaseRef = useRef(false);

  const [heroPhase, setHeroPhase] = useState(0); // 0..5 (Discover..Review)
  const [heroPart, setHeroPart] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inFanPhase, setInFanPhase] = useState(false);

  const [isDesktopStage, setIsDesktopStage] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth >= 900 && window.innerHeight >= 560
      : true,
  );

  useEffect(() => {
    const checkViewport = () => {
      const next =
        window.innerWidth >= 900 && window.innerHeight >= 560 && !reducedMotion;
      setIsDesktopStage(next);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, [reducedMotion]);

  useEffect(() => {
    if (!isDesktopStage || heroPhase >= 2) return;
    const id = window.requestAnimationFrame(() => {
      applyMasterRef.current?.(currentPRef.current);
    });
    return () => window.cancelAnimationFrame(id);
  }, [heroPhase, isDesktopStage]);

  useGSAP(
    () => {
      if (reducedMotion || !wrapperRef.current || !heroSectionRef.current) return;

      // 1. Hero copy & staggered clip-path headline reveal (matched to nagriksuno 7)
      const skipHeroDelay = window.scrollY > 60;
      gsap.fromTo(
        '.hero-line-reveal',
        { y: 16, opacity: 0, clipPath: 'inset(0 0 14% 0)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.85,
          stagger: 0.08,
          ease: 'cubic-bezier(0.18, 0.74, 0.28, 1)',
          delay: skipHeroDelay ? 0 : 0.04,
        },
      );
      gsap.fromTo(
        '.hero-fade-item',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
          delay: skipHeroDelay ? 0 : 0.14,
        },
      );

      // 2. Subtle ambient push-in on the framed street photo
      gsap.fromTo(
        '.hero-bg-drift',
        { scale: 1 },
        {
          scale: isDesktopStage ? 1.045 : 1.025,
          duration: 14,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        },
      );

      if (!isDesktopStage) {
        gsap.fromTo(
          '.mobile-hero-card',
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.05,
            ease: 'power2.out',
            delay: window.scrollY > 60 ? 0 : 0.18,
          },
        );
      }

      // Gentle pointer parallax on the framed street photo only (desktop)
      const isFinePointer = window.matchMedia('(pointer: fine)').matches;
      let onPointerMove: ((e: PointerEvent) => void) | null = null;
      if (isDesktopStage && isFinePointer) {
        const setBgX = gsap.quickTo('.hero-bg-pointer', 'x', {
          duration: 1.1,
          ease: 'power3.out',
        });
        const setBgY = gsap.quickTo('.hero-bg-pointer', 'y', {
          duration: 1.1,
          ease: 'power3.out',
        });
        onPointerMove = (e: PointerEvent) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          setBgX(nx * -8);
          setBgY(ny * -5);
        };
        window.addEventListener('pointermove', onPointerMove, { passive: true });
      }

      // 3. Desktop (>=900px & >=560px): Unified 3-Stage Choreography
      //    Stage A: Hero internal scroll (Discover -> Camera View -> Evidence)
      //    Stage B: Cards travel downward from Hero -> settle into 5-position 3D fan
      //    Stage C: Scroll-driven 3D fan transitions (01 -> 05) + release
      const mm = gsap.matchMedia();

      mm.add('(min-width: 900px) and (min-height: 560px)', () => {
        const wrapper = wrapperRef.current!;
        const overlay = overlayRef.current;
        const heroEl = heroSectionRef.current!;
        const changeEl = changeSectionRef.current;
        const fanAnchor = fanAnchorRef.current;
        const fanStage = fanStageRef.current;

        if (!overlay || !changeEl || !fanAnchor || !fanStage) return;

        // Subtle idle float on inner wrapper (only active in Hero, fades smoothly as cards travel down)
        const floatTweens = gsap.utils
          .toArray<HTMLElement>('.travel-card-float')
          .map((el, i) =>
            gsap.to(el, {
              y: REPORT_CARDS[i].floatY * 0.55,
              duration: 2.6 + i * 0.24,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: REPORT_CARDS[i].floatDelay,
            }),
          );

        const skipInitialDelay = window.scrollY > 60;
        const entranceTweens = travelCardRefs.current.map((card, i) => {
          if (!card) return null;
          const inner = card.querySelector('.travel-card-inner');
          if (!inner) return null;
          if (skipInitialDelay) {
            gsap.set(inner, { y: 0, opacity: 1, scale: 1 });
            return null;
          }
          return gsap.fromTo(
            inner,
            { y: 64, opacity: 0, scale: 0.92 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.55,
              delay: 0.14 + i * 0.05,
              ease: 'back.out(1.2)',
            },
          );
        });

        const computePinProgress = () => {
          const totalTravel = Math.max(
            1,
            wrapper.offsetHeight - window.innerHeight,
          );
          const heroPinDist = Math.max(
            0,
            heroEl.offsetHeight - window.innerHeight,
          );
          flightStartPRef.current = clamp01(heroPinDist / totalTravel);
          pinEntryPRef.current = clamp01(
            Math.max(flightStartPRef.current + 0.06, changeEl.offsetTop / totalTravel),
          );
        };

        const applyMasterProgress = (p: number) => {
          const oRect = overlay.getBoundingClientRect();
          const liveFanAnchor = fanAnchorRef.current ?? fanAnchor;
          const rawAnchorRect = liveFanAnchor.getBoundingClientRect();
          if (rawAnchorRect.width > 20 && rawAnchorRect.height > 20) {
            lastHeroAnchorRectRef.current = {
              left: rawAnchorRect.left,
              top: rawAnchorRect.top,
              width: rawAnchorRect.width,
              height: rawAnchorRect.height,
            };
          }
          const fanAnchorRect =
            rawAnchorRect.width > 20 && rawAnchorRect.height > 20
              ? rawAnchorRect
              : (lastHeroAnchorRectRef.current ?? rawAnchorRect);
          const stageRect = fanStage.getBoundingClientRect();

          const flightStart = flightStartPRef.current;
          const pinEntry = pinEntryPRef.current;

          // Stage A: Hero internal scroll progress (0 -> 1 while #home is pinned, 6 chapters 0..5)
          const heroPhaseP =
            flightStart > 0.01 ? clamp01(p / flightStart) : 1;
          const heroT = heroPhaseP * 5.99;
          const nextHeroPhase = Math.min(5, Math.floor(heroT));
          const nextHeroPart = heroT % 1;
          if (nextHeroPhase !== lastHeroPhaseRef.current) {
            lastHeroPhaseRef.current = nextHeroPhase;
            setHeroPhase(nextHeroPhase);
            lastHeroPartRef.current = nextHeroPart;
            setHeroPart(nextHeroPart);
          } else if (
            nextHeroPhase === 3 &&
            Math.abs(nextHeroPart - lastHeroPartRef.current) > 0.025
          ) {
            lastHeroPartRef.current = nextHeroPart;
            setHeroPart(nextHeroPart);
          }

          if (heroStageRef.current) {
            heroStageRef.current.style.setProperty(
              '--hero-progress',
              heroPhaseP.toFixed(4),
            );
          }

          // Smooth zoom into the pothole inside the framed photo during Hero phases 0 -> 2
          if (bgStreetRef.current) {
            const photoZoom = 1 + easeInOutSine(clamp01(heroT / 2.7)) * 0.48;
            bgStreetRef.current.style.transform = `scale(${photoZoom.toFixed(4)})`;
          }

          // Stage B: Hero-to-Fan downward travel (0 -> 1 between #home unpin and #every-report pin)
          const entryP = clamp01(
            (p - flightStart) / Math.max(0.04, pinEntry - flightStart),
          );
          // Stage C: 3D Fan transitions (0 -> 1 while #every-report is pinned)
          const fanP = clamp01(
            (p - pinEntry) / Math.max(0.05, 1 - pinEntry),
          );

          // Responsive destination fan card size from left-column stage width
          const stageW = stageRect.width || 660;
          const stageH = stageRect.height || 460;
          const destCardW = clamp(
            Math.min(stageW / 2.68, stageH * 0.72),
            164,
            288,
          );
          const destCardH = Math.round(destCardW * 1.24);

          const stageCenterX = stageRect.left - oRect.left + stageRect.width / 2;
          const stageCenterY = stageRect.top - oRect.top + stageRect.height / 2;

          // Responsive hero fan coordinates
          const heroCardW = clamp(fanAnchorRect.width * 0.24, 88, 128);
          const heroSpread = clamp(
            (fanAnchorRect.width - heroCardW) * 0.42,
            42,
            118,
          );
          const heroScale = heroCardW / destCardW;
          const heroAnchorCenterX =
            fanAnchorRect.left - oRect.left + fanAnchorRect.width / 2;
          const heroAnchorCenterY =
            fanAnchorRect.top - oRect.top + fanAnchorRect.height / 2;

          // Float amplitude fades out smoothly as cards leave Hero
          const floatMix = clamp01(1 - entryP / 0.35);
          floatTweens.forEach((tw) => tw.timeScale(0.15 + floatMix * 0.85));

          // Continuous fan position u in [0, 4] (stays 0 throughout Stage A & Stage B!)
          const u =
            p <= pinEntry ? 0 : progressToCardPosition(fanP, REPORT_CARDS.length);

          const nowInFan = entryP >= 0.88;
          if (nowInFan !== inFanPhaseRef.current) {
            inFanPhaseRef.current = nowInFan;
            setInFanPhase(nowInFan);
          }

          const nearestIdx = clamp(Math.round(u), 0, REPORT_CARDS.length - 1);
          if (nearestIdx !== lastActiveIdxRef.current) {
            lastActiveIdxRef.current = nearestIdx;
            setActiveIndex(nearestIdx);
          }

          REPORT_CARDS.forEach((cfg, i) => {
            const cardEl = travelCardRefs.current[i];
            if (!cardEl) return;

            cardEl.style.width = `${destCardW}px`;
            cardEl.style.height = `${destCardH}px`;

            const normIdx = (i - 2) * 0.5;
            const heroCenterX = heroAnchorCenterX + normIdx * heroSpread;
            const heroCenterY = heroAnchorCenterY + Math.abs(normIdx) * 10;
            const heroRotZ = (i - 2) * 4.6;

            const fanPose = computeFanSlotPose(
              i,
              u,
              REPORT_CARDS.length,
              destCardW,
            );

            let cx: number;
            let cy: number;
            let cz: number;
            let scale: number;
            let rotY: number;
            let rotZ: number;
            let opacity: number;
            let zIndex: number;

            if (p <= pinEntry) {
              // Stage B: Staggered cinematic flight from Hero -> 5-position 3D Fan (u = 0)
              const staggerStart = i * 0.02;
              const localEntry = easeInOutSine(
                clamp01((entryP - staggerStart) / 0.9),
              );
              const arcX = Math.sin(Math.PI * localEntry) * cfg.arcSwayX;

              cx = lerp(heroCenterX, stageCenterX + fanPose.tx, localEntry) + arcX;
              cy = lerp(heroCenterY, stageCenterY + fanPose.ty, localEntry);
              cz = lerp(0, fanPose.tz, localEntry);
              scale = lerp(heroScale, fanPose.scale, localEntry);
              rotY = lerp(0, fanPose.rotY, localEntry);
              rotZ = lerp(heroRotZ, fanPose.rotZ, localEntry);
              opacity = lerp(1, fanPose.opacity, localEntry);
              zIndex = localEntry < 0.45 ? 20 + i : fanPose.zIndex;
            } else {
              // Stage C: Scroll-driven 3D fan transitions (01 -> 05)
              cx = stageCenterX + fanPose.tx;
              cy = stageCenterY + fanPose.ty;
              cz = fanPose.tz;
              scale = fanPose.scale;
              rotY = fanPose.rotY;
              rotZ = fanPose.rotZ;
              opacity = fanPose.opacity;
              zIndex = fanPose.zIndex;
            }

            const leftPx = cx - destCardW / 2;
            const topPx = cy - destCardH / 2;

            // Hide cards cleanly during full-screen Phase 2 & Report Phases 3-5,
            // then fade right back in as Stage B flight begins.
            const stageVisibility =
              p <= flightStart
                ? 1 - easeInOutSine(clamp01((heroT - 1.75) / 0.35))
                : easeInOutSine(clamp01(entryP / 0.22));
            const finalOpacity = opacity * stageVisibility;

            cardEl.style.transform = `translate3d(${leftPx.toFixed(2)}px, ${topPx.toFixed(2)}px, ${cz.toFixed(2)}px) perspective(1400px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
            cardEl.style.opacity = finalOpacity.toFixed(3);
            cardEl.style.pointerEvents = finalOpacity < 0.05 ? 'none' : 'auto';
            cardEl.style.zIndex = String(zIndex);
          });

          // Synchronized Right-Side Info Panel reveal at end of Phase 1
          if (infoPanelRef.current) {
            const panelVis = easeInOutCubic(clamp01((entryP - 0.58) / 0.36));
            infoPanelRef.current.style.opacity = panelVis.toFixed(3);
            infoPanelRef.current.style.transform = `translate3d(0, ${((1 - panelVis) * 22).toFixed(1)}px, 0)`;
          }

          // Synchronized Progress Bar & Ambient Glow
          const pct = clamp01(u / Math.max(1, REPORT_CARDS.length - 1)) * 100;
          if (progressBarRef.current) {
            progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
          }
          if (progressPctRef.current) {
            progressPctRef.current.textContent = `${Math.round(pct)}%`;
          }
          if (glowRef.current) {
            const glowVis = easeInOutCubic(clamp01((entryP - 0.5) / 0.45));
            const shiftX =
              (u / Math.max(1, REPORT_CARDS.length - 1) - 0.5) * 18;
            glowRef.current.style.opacity = (glowVis * 0.8).toFixed(2);
            glowRef.current.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;
          }
        };

        // Frame-rate-independent buttery damping across 60Hz/120Hz displays
        const tickMaster = () => {
          const cur = currentPRef.current;
          const tgt = targetPRef.current;
          const diff = tgt - cur;

          if (Math.abs(diff) > 0.00008) {
            const dt = gsap.ticker.deltaRatio(60);
            const alpha = 1 - Math.pow(1 - 0.095, dt);
            const next = Math.abs(diff) < 0.00015 ? tgt : lerp(cur, tgt, alpha);
            currentPRef.current = next;
            applyMasterProgress(next);
          }
        };

        gsap.ticker.add(tickMaster);
        applyMasterRef.current = applyMasterProgress;

        computePinProgress();
        applyMasterProgress(0);

        const flightTrigger = ScrollTrigger.create({
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            computePinProgress();
            targetPRef.current = self.progress;
            currentPRef.current = self.progress;
            applyMasterProgress(self.progress);
          },
          onUpdate: (self) => {
            targetPRef.current = self.progress;
          },
        });

        let rafId = 0;
        const scheduleRecalc = () => {
          window.cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(() => {
            computePinProgress();
            ScrollTrigger.refresh();
            applyMasterProgress(currentPRef.current);
          });
        };

        const ro = new ResizeObserver(scheduleRecalc);
        ro.observe(wrapper);
        if (stickyStageRef.current) ro.observe(stickyStageRef.current);
        ro.observe(fanStage);
        window.addEventListener('resize', scheduleRecalc);

        return () => {
          applyMasterRef.current = null;
          gsap.ticker.remove(tickMaster);
          window.cancelAnimationFrame(rafId);
          window.removeEventListener('resize', scheduleRecalc);
          ro.disconnect();
          flightTrigger.kill();
          floatTweens.forEach((t) => t.kill());
          entranceTweens.forEach((t) => t?.kill());
        };
      });

      return () => {
        mm.revert();
        if (onPointerMove) window.removeEventListener('pointermove', onPointerMove);
      };
    },
    { scope: wrapperRef, dependencies: [reducedMotion, isDesktopStage] },
  );

  const jumpToTarget = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToFanCard = (idx: number) => {
    const targetIdx = clamp(idx, 0, REPORT_CARDS.length - 1);
    const changeEl = changeSectionRef.current;
    if (!isDesktopStage || !changeEl) return;
    const totalScrollable = Math.max(
      1,
      changeEl.offsetHeight - window.innerHeight,
    );
    const targetProgress = targetIdx / Math.max(1, REPORT_CARDS.length - 1);
    const targetTop = changeEl.offsetTop + targetProgress * totalScrollable;
    window.scrollTo({
      top: targetTop,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const scrollToHeroPhase = (targetPhase: number) => {
    const clamped = clamp(targetPhase, 0, HERO_CHAPTERS.length - 1);
    const heroEl = heroSectionRef.current;
    if (!isDesktopStage || !heroEl) {
      setHeroPhase(clamped);
      setHeroPart(1);
      return;
    }
    const scrollable = Math.max(1, heroEl.offsetHeight - window.innerHeight);
    const frac = (clamped + 0.04) / 5.99;
    window.scrollTo({
      top: heroEl.offsetTop + frac * scrollable,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const activeCard = REPORT_CARDS[activeIndex] ?? REPORT_CARDS[0];
  const formattedNumber = String(activeIndex + 1).padStart(2, '0');
  const totalFormatted = String(REPORT_CARDS.length).padStart(2, '0');

  return (
    <div ref={wrapperRef} className="relative overflow-x-clip">
      {/* =====================================================================
          SINGLE-SOURCE STICKY 3D FLIGHT + FAN OVERLAY (Desktop Stage Only)
          The exact same 5 cards fly down from Hero -> settle into 3D Fan -> rotate 01..05
         ===================================================================== */}
      {isDesktopStage && (
        <div
          ref={overlayRef}
          aria-label="Scroll-driven civic report cards"
          style={{
            transformStyle: 'preserve-3d',
          }}
          className="pointer-events-none sticky top-0 z-25 -mb-[100svh] h-[100svh] w-full overflow-x-clip"
        >
          {REPORT_CARDS.map((card, i) => {
            const isActive = inFanPhase && i === activeIndex;
            return (
              <button
                key={card.id}
                ref={(el) => {
                  travelCardRefs.current[i] = el;
                }}
                type="button"
                onClick={() => {
                  if (!inFanPhaseRef.current) {
                    jumpToTarget('every-report');
                  } else {
                    scrollToFanCard(i);
                  }
                }}
                aria-label={`${card.tag}: ${card.title}`}
                aria-current={isActive ? 'step' : undefined}
                style={{
                  transformOrigin: 'center center',
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
                className="pointer-events-auto absolute top-0 left-0 text-left will-change-transform focus-visible:outline-2 focus-visible:outline-[var(--ink)]"
              >
                <div className="travel-card-float h-full w-full">
                  <div
                    className={`travel-card-inner flex h-full w-full flex-col overflow-hidden rounded-[24px] bg-white p-2 transition-[box-shadow,border-color] duration-300 sm:p-2.5 ${
                      isActive
                        ? 'border-[1.5px] border-[var(--mint)] shadow-[0_32px_72px_rgba(17,19,21,0.18),0_10px_28px_rgba(59,126,109,0.14)] ring-1 ring-[var(--mint)]/70'
                        : 'border border-white/95 shadow-[0_18px_40px_rgba(17,19,21,0.12)]'
                    }`}
                  >
                    <div className="relative flex-1 overflow-hidden rounded-[17px] bg-[var(--paper)]">
                      <img
                        src={card.img}
                        alt={`${card.tag}: ${card.title}`}
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: card.objPos }}
                        className="h-full w-full object-cover"
                      />

                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/70 bg-white/95 px-2 py-0.5 shadow-xs backdrop-blur-xs">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? 'bg-[var(--teal-dark)]' : 'bg-[var(--muted)]'
                          }`}
                        />
                        <span className="font-mono-tabular text-[10px] font-semibold text-[var(--ink)]">
                          {String(i + 1).padStart(2, '0')} / {totalFormatted}
                        </span>
                      </div>

                      <div className="absolute bottom-2.5 left-2.5 rounded-lg bg-[var(--ink)]/84 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-xs">
                        {card.stepLabel}
                      </div>
                    </div>

                    <div className="px-1.5 pt-2.5 pb-0.5">
                      <span className="block truncate text-[10.5px] font-semibold tracking-wide text-[var(--teal-dark)]">
                        {card.tag}
                      </span>
                      <span className="font-display mt-0.5 block truncate text-[14px] font-semibold text-[var(--ink)] sm:text-[15.5px]">
                        {card.title}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* =====================================================================
          HERO SECTION (#home) — Matched 1:1 to NagrikSuno Civic Studio 6-Phase Story
         ===================================================================== */}
      <section
        id="home"
        ref={heroSectionRef}
        className={`relative bg-[#F5F7FA] ${
          isDesktopStage ? 'h-[460vh]' : 'flex min-h-[max(600px,100svh)] flex-col justify-center py-16'
        }`}
        aria-label="Hero: Discover the problem"
      >
        <div
          ref={heroStageRef}
          className={
            isDesktopStage
              ? 'sticky top-0 flex min-h-[100svh] w-full flex-col justify-center overflow-hidden px-[5vw] pt-[82px] pb-[76px]'
              : 'relative z-10 mx-auto w-full max-w-[1700px] px-[5vw] pt-8 pb-20'
          }
        >
          {/* Phases 0, 1, 2: Hero Layout (Phase 2 expands full-stage!) */}
          <div
            className={
              heroPhase >= 3
                ? 'hidden'
                : heroPhase === 2 && isDesktopStage
                  ? 'absolute inset-[86px_5vw_82px] block w-auto'
                  : 'mx-auto grid w-full max-w-[1700px] grid-cols-1 items-center gap-7 min-[900px]:grid-cols-[0.9fr_1.1fr] min-[900px]:gap-[4%]'
            }
          >
            {/* Left Column: Intro (Phase 0) */}
            <div
              ref={heroCopyRef}
              className={`relative z-20 will-change-transform ${
                heroPhase === 2 && isDesktopStage ? 'hidden' : ''
              }`}
            >
              <div
                className={`transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  heroPhase > 0
                    ? 'pointer-events-none -translate-y-3 opacity-0 max-[899px]:hidden'
                    : 'translate-y-0 opacity-100'
                }`}
              >
                <div className="hero-fade-item font-mono-tabular flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.095em] text-[#256B83]">
                  <span className="inline-block h-[2px] w-[29px] bg-[#256B83]" />
                  <span>{useI18n().dict.landing.heroEyebrow}</span>
                </div>

                <h1 className="font-display mt-6 mb-5 text-[clamp(3.1rem,5.7vw,6.4rem)] leading-[1.025] font-normal tracking-[-0.05em] text-[#172B3A]">
                  <span className="hero-line-reveal block will-change-transform">
                    {useI18n().dict.landing.heroLine1}
                  </span>
                  <span className="hero-line-reveal block will-change-transform">
                    {useI18n().dict.landing.heroLine2}
                  </span>
                  <span className="hero-line-reveal block will-change-transform">
                    <em className="not-italic text-[#256B83]">
                      {useI18n().dict.landing.heroVoiceWord}
                    </em>{' '}
                    {useI18n().dict.landing.heroLine3Suffix}
                  </span>
                </h1>

                <p className="hero-fade-item max-w-[415px] text-[clamp(1rem,1.22vw,1.375rem)] leading-[1.5] text-[#526579]">
                  {useI18n().dict.landing.heroSubheadline}
                </p>

                <div className="hero-fade-item mt-[26px] flex flex-wrap items-center gap-[22px]">
                  <button
                    type="button"
                    onClick={onOpenReportDemo}
                    className="btn-press inline-flex items-center gap-[9px] rounded-full bg-[#256B83] px-[23px] py-[14px] text-[15px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[#1D586D]"
                  >
                    <Mic className="h-[18px] w-[18px]" />
                    <span>{useI18n().dict.landing.heroCtaReport}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToHeroPhase(1)}
                    className="btn-press inline-flex items-center gap-[9px] bg-transparent text-[14px] font-medium text-[#172B3A] transition-colors hover:text-[#1D586D]"
                  >
                    <Play className="h-[15px] w-[15px] text-[#256B83]" />
                    <span>{useI18n().dict.landing.heroCtaDemo}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column (or Full Stage in Phase 2): Framed Street Viewfinder + Caption + 5-Card Fan Below Picture */}
            <div className={`relative ${heroPhase === 2 && isDesktopStage ? 'h-full w-full' : ''}`}>
              <div
                className={`relative transition-transform duration-[850ms] ease-[cubic-bezier(0.22,0.8,0.25,1)] will-change-transform ${
                  heroPhase === 2 && isDesktopStage
                    ? 'h-full w-full transform-none'
                    : heroPhase === 1
                      ? 'min-[900px]:scale-[1.055] min-[900px]:-translate-x-[1%]'
                      : 'scale-100'
                }`}
              >
                <div
                  className={`relative overflow-hidden rounded-[5px] bg-[#DCE5EC] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    heroPhase === 2 && isDesktopStage
                      ? 'hero-unmask hero-camera-flash h-full w-full'
                      : `h-[clamp(250px,40vh,430px)] ${heroPhase === 2 ? 'hero-camera-flash' : ''}`
                  }`}
                >
                  <div
                    ref={bgStreetRef}
                    className="h-full w-full will-change-transform"
                    style={{ transformOrigin: '55% 78%' }}
                  >
                    <div className="hero-bg-pointer h-full w-full will-change-transform">
                      <div
                        className="hero-bg-drift h-full w-full will-change-transform"
                        style={{ transformOrigin: '55% 78%' }}
                      >
                        <img
                          src={ASSETS.heroStreet}
                          alt="Sunlit Indian residential street with a water-filled pothole in the foreground"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Top FIELD DEMO + Camera bar */}
                  <div className="pointer-events-none absolute inset-x-5 top-[19px] flex items-center justify-between text-white">
                    <span className="font-mono-tabular inline-flex items-center gap-2 rounded-[3px] bg-[#fffffff0] px-[10px] py-[6px] text-[12px] font-medium tracking-[0.1em] text-[#172B3A]">
                      <i className="inline-block h-[6px] w-[6px] animate-pulse rounded-full bg-[#256B83]" />
                      FIELD DEMO
                    </span>
                    <Camera className="h-[18px] w-[18px] drop-shadow" />
                  </div>

                  {/* Viewfinder focus corner brackets framing the pothole (locks in Phase 1, fades in Phase 2) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-[64%] left-[29%] h-[25%] w-[42%] transition-all duration-500 ${
                      heroPhase === 1
                        ? 'hero-lock'
                        : heroPhase === 2
                          ? 'opacity-0'
                          : 'scale-100 opacity-100'
                    }`}
                  >
                    <i className="absolute top-0 left-0 h-[19px] w-[19px] border-t-[1.5px] border-l-[1.5px] border-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
                    <i className="absolute top-0 right-0 h-[19px] w-[19px] border-t-[1.5px] border-r-[1.5px] border-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
                    <i className="absolute bottom-0 left-0 h-[19px] w-[19px] border-b-[1.5px] border-l-[1.5px] border-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
                    <i className="absolute right-0 bottom-0 h-[19px] w-[19px] border-r-[1.5px] border-b-[1.5px] border-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
                  </div>

                  {/* Shutter button in Phase 1 (Camera View) */}
                  {heroPhase === 1 && (
                    <button
                      type="button"
                      onClick={() => scrollToHeroPhase(2)}
                      aria-label="Capture demonstration photo"
                      className="btn-press absolute bottom-[18px] left-[calc(50%-22px)] h-[44px] w-[44px] rounded-full border-[3px] border-white bg-[#ffffffd9] outline-2 outline-[#82968e]"
                    />
                  )}

                  {/* Photo attached pill in Phase 2 (Evidence) */}
                  {heroPhase === 2 && (
                    <div className="hero-appear absolute right-[22px] bottom-[20px] inline-flex items-center gap-[10px] rounded-[30px] bg-[#E8F4EF] px-[13px] py-[7px] text-[13px] font-medium text-[#218567] shadow-sm">
                      <Check className="h-4 w-4 text-[#218567]" />
                      <span>Photo attached</span>
                    </div>
                  )}
                </div>

                {/* Caption bar below framed photo (hidden in Phase 2 full-screen) */}
                {heroPhase < 2 && (
                  <div className="font-mono-tabular flex items-center justify-between pt-3 text-[12px] tracking-[0.095em] text-[#526579]">
                    <span className="inline-flex items-center gap-[10px] tracking-normal">
                      <MapPin className="h-[14px] w-[14px]" />
                      Sector 14, India
                    </span>
                    <span>ROAD DAMAGE</span>
                  </div>
                )}
              </div>

              {/* Existing 5-card fan anchor shifted cleanly BELOW the picture & caption (always mounted so ref never detaches) */}
              {isDesktopStage && (
                <div
                  ref={fanAnchorRef}
                  aria-hidden="true"
                  className={`pointer-events-none mt-4 w-full ${
                    heroPhase >= 2 ? 'hidden' : 'h-[clamp(145px,18vw,200px)]'
                  }`}
                />
              )}

              {/* Mobile / Compact 5-card preview grid */}
              {!isDesktopStage && (
                <div
                  aria-label="Civic report steps preview"
                  className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-5"
                >
                  {REPORT_CARDS.map((card, i) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => jumpToTarget('every-report')}
                      style={{
                        transform: reducedMotion
                          ? 'none'
                          : `rotate(${(i - 2) * 2.5}deg)`,
                      }}
                      className="mobile-hero-card btn-press overflow-hidden rounded-xl border border-white/90 bg-white p-1.5 text-left shadow-[0_12px_28px_rgba(17,19,21,0.1)]"
                    >
                      <div className="aspect-[4/3.6] w-full overflow-hidden rounded-lg bg-[var(--paper)]">
                        <img
                          src={card.img}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          style={{ objectPosition: card.objPos }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="mt-1.5 block truncate text-[9.5px] font-semibold text-[var(--teal-dark)]">
                        {card.tag}
                      </span>
                      <span className="block truncate text-[11px] font-semibold text-[var(--ink)]">
                        {card.title}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Camera Caption (Phases 1 & 2 — floats over bottom-left in Phase 2 just like nagriksuno 7) */}
          {heroPhase > 0 && heroPhase < 3 && (
            <div
              key={heroPhase}
              className={`hero-appear z-20 ${
                heroPhase === 2 && isDesktopStage
                  ? 'absolute bottom-[116px] left-[8vw] w-auto rounded-[7px] bg-[#fffffff5] px-[22px] py-[18px] shadow-sm'
                  : 'min-[900px]:absolute min-[900px]:left-[5vw] min-[900px]:w-[32%]'
              }`}
            >
              <span className="font-mono-tabular block text-[12px] font-semibold tracking-[0.095em] text-[#256B83]">
                {heroPhase === 1 ? 'CAMERA VIEW' : 'EVIDENCE'}
              </span>

              <h2
                className={`font-display leading-[1.03] font-normal tracking-[-0.05em] text-[#172B3A] ${
                  heroPhase === 2 && isDesktopStage
                    ? 'mt-2 mb-3.5 text-[clamp(26px,3.15vw,52px)]'
                    : 'my-5 text-[clamp(34px,4vw,72px)]'
                }`}
              >
                {heroPhase === 1 ? 'Capture the problem.' : 'One photo, attached.'}
              </h2>

              <button
                type="button"
                onClick={() => scrollToHeroPhase(heroPhase + 1)}
                className="btn-press inline-flex items-center gap-[9px] rounded-full border border-[#C8D4DE] bg-white px-[23px] py-[14px] text-[15px] font-semibold text-[#172B3A] transition-colors hover:border-[#256B83]"
              >
                {heroPhase === 1 ? 'Take photo' : 'Continue to voice'}
              </button>
            </div>
          )}

          {/* Phases 3, 4, 5: Speak -> Organise -> Review (nagriksuno 7 Report component) */}
          {heroPhase >= 3 && (
            <HeroReportStage
              phase={heroPhase}
              progress={isDesktopStage ? heroPart : 1}
            />
          )}

          {/* Bottom Story Footer (nagriksuno 7 .storyFoot 01 / 06 + 2px mint progress line) */}
          <div className="absolute inset-x-[5vw] bottom-0 flex h-[64px] items-center justify-between gap-4 border-t border-[#DCE5EC] min-[900px]:h-[72px] min-[900px]:gap-6">
            <div className="font-mono-tabular flex items-center gap-2.5 text-[12px] tracking-[0.095em] text-[#526579]">
              <b className="text-[17px] text-[#172B3A]">
                {String(heroPhase + 1).padStart(2, '0')}
              </b>
              <span>/ 06</span>
            </div>

            <div className="flex items-center gap-1.5 min-[900px]:gap-[22px]">
              {HERO_CHAPTERS.map((c, i) => {
                const active = heroPhase === i;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Go to ${c}`}
                    aria-current={active ? 'step' : undefined}
                    onClick={() => scrollToHeroPhase(i)}
                    className={`font-mono-tabular flex items-center gap-[7px] bg-transparent py-2 text-[0px] tracking-normal transition-colors min-[900px]:py-0 min-[900px]:text-[12px] ${
                      active ? 'font-semibold text-[#256B83]' : 'text-[#526579] hover:text-[#256B83]'
                    }`}
                  >
                    <i
                      className={`block h-[2px] transition-all duration-300 ${
                        active
                          ? 'w-[20px] bg-[#256B83] min-[900px]:w-[28px]'
                          : 'w-[13px] bg-[#DCE5EC] min-[900px]:w-[16px]'
                      }`}
                    />
                    {c}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous chapter"
                disabled={heroPhase === 0}
                onClick={() => scrollToHeroPhase(heroPhase - 1)}
                className="inline-flex h-[31px] w-[31px] items-center justify-center rounded-full border border-[#DCE5EC] bg-transparent text-[#172B3A] transition-colors hover:border-[#256B83] disabled:opacity-45 min-[900px]:h-[33px] min-[900px]:w-[33px]"
              >
                <ChevronLeft className="h-[15px] w-[15px]" />
              </button>
              <button
                type="button"
                aria-label="Next chapter"
                disabled={heroPhase === HERO_CHAPTERS.length - 1}
                onClick={() => scrollToHeroPhase(heroPhase + 1)}
                className="inline-flex h-[31px] w-[31px] items-center justify-center rounded-full border border-[#DCE5EC] bg-transparent text-[#172B3A] transition-colors hover:border-[#256B83] disabled:opacity-45 min-[900px]:h-[33px] min-[900px]:w-[33px]"
              >
                <ChevronRight className="h-[15px] w-[15px]" />
              </button>
            </div>
          </div>

          {isDesktopStage && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left bg-[#256B83]"
              style={{ transform: 'scaleX(var(--hero-progress, 0))' }}
            />
          )}
        </div>
      </section>

      {/* =====================================================================
          EVERY REPORT STARTS A CHANGE (#every-report)
         ===================================================================== */}
      {isDesktopStage ? (
        <section
          id="every-report"
          ref={changeSectionRef}
          aria-label="Every Report Starts a Change — 3D Report Fan"
          className="relative h-[440vh] scroll-mt-16 border-t border-[var(--line)] bg-[var(--paper)]"
        >
          <div
            ref={stickyStageRef}
            className="sticky top-0 flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip px-6 pt-[74px] pb-6 lg:px-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 62% 54% at 32% 54%, rgba(191,231,217,0.34) 0%, rgba(220,239,241,0.18) 46%, rgba(242,248,246,0) 78%)',
              }}
            />

            <div className="relative z-10 mx-auto flex w-full max-w-[1300px] flex-col">
              {/* Section Header */}
              <div className="flex flex-wrap items-end justify-between gap-3 pb-4 lg:pb-6">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-[var(--teal-dark)]">
                    <Route className="h-3.5 w-3.5" />
                    <span>FROM CITIZEN VOICE TO ACTION</span>
                  </div>
                  <h2 className="font-display mt-1 text-[clamp(1.65rem,3vw,2.75rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[var(--ink)]">
                    Every Report{' '}
                    <span className="text-[var(--muted)]">Starts a Change.</span>
                  </h2>
                </div>

                {/* Journey Stepper Pill */}
                <div className="flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-white/95 px-3.5 py-1.5 shadow-2xs">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--ink)]">
                    {formattedNumber}/{totalFormatted}
                  </span>
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Report steps">
                    {REPORT_CARDS.map((card, i) => {
                      const isCurrent = i === activeIndex;
                      const isPast = i < activeIndex;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`Jump to report ${i + 1}: ${card.title}`}
                          onClick={() => scrollToFanCard(i)}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            isCurrent
                              ? 'w-6 bg-[var(--teal-dark)]'
                              : isPast
                                ? 'w-2.5 bg-[var(--teal)]'
                                : 'w-2 bg-[var(--line)] hover:bg-[var(--muted)]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Two-Column Composition: Left Fan Stage Anchor + Right Editorial Info Panel */}
              <div className="relative grid grid-cols-12 items-center gap-6 lg:gap-10">
                {/* LEFT SIDE (~58%): Destination anchor where the 5 traveling cards settle into the 3D fan */}
                <div className="relative col-span-7">
                  <div
                    ref={fanStageRef}
                    aria-hidden="true"
                    className="relative mx-auto flex h-[clamp(300px,54vh,460px)] w-full items-center justify-center"
                  >
                    <div
                      ref={glowRef}
                      style={{
                        opacity: 0,
                        background:
                          'radial-gradient(circle, rgba(117,185,168,0.34) 0%, rgba(191,231,217,0.2) 55%, rgba(242,248,246,0) 78%)',
                      }}
                      className="pointer-events-none absolute h-[74%] w-[46%] rounded-full blur-3xl"
                    />
                  </div>
                </div>

                {/* RIGHT SIDE (~42%): Synchronized Editorial Information Panel */}
                <div
                  ref={infoPanelRef}
                  style={{ opacity: 0 }}
                  className="relative col-span-5"
                >
                  <div className="rounded-[24px] border border-[var(--line)] bg-white/96 p-5 shadow-[0_24px_56px_rgba(17,19,21,0.06)] backdrop-blur-sm sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tabular inline-flex items-center rounded-lg bg-[var(--paper)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)]">
                          {formattedNumber} / {totalFormatted}
                        </span>
                        <span className="text-[11px] font-semibold tracking-[0.1em] text-[var(--teal-dark)] uppercase">
                          {activeCard.category}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mint)] bg-[var(--mint-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--teal-dark)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--teal-dark)]" />
                        {activeCard.status}
                      </span>
                    </div>

                    <div key={activeCard.id} className="mt-5 transition-opacity duration-300">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--teal)]" />
                        <span>Stage {formattedNumber} · {activeCard.stepLabel}</span>
                      </span>

                      <h3 className="font-display mt-1.5 text-[clamp(1.4rem,2.2vw,1.95rem)] leading-[1.14] font-semibold tracking-[-0.025em] text-[var(--ink)]">
                        {activeCard.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink2)] sm:text-[15px]">
                        {activeCard.detail}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-2.5">
                        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
                          <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                            <MapPin className="h-3 w-3 text-[var(--teal-dark)]" />
                            Location
                          </span>
                          <span className="mt-1 block text-xs font-semibold text-[var(--ink)] sm:text-[13px]">
                            {activeCard.location}
                          </span>
                        </div>

                        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
                          <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                            <Calendar className="h-3 w-3 text-[var(--teal-dark)]" />
                            Reporting Detail
                          </span>
                          <span className="mt-1 block text-xs font-semibold text-[var(--ink)] sm:text-[13px]">
                            {activeCard.submittedDate}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-[var(--mint)] bg-[var(--mint-soft)]/50 p-3.5">
                        <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-[var(--teal-dark)] uppercase">
                          <Mic className="h-3 w-3" />
                          Citizen Context
                        </span>
                        <p className="mt-1 text-xs leading-relaxed font-medium text-[var(--ink)] sm:text-[13px]">
                          {activeCard.voiceNote}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-[var(--line)] pt-4">
                      <div className="flex items-center justify-between text-[11px] font-medium text-[var(--ink2)]">
                        <span>Five-report journey</span>
                        <span
                          ref={progressPctRef}
                          className="font-mono-tabular font-semibold text-[var(--teal-dark)]"
                        >
                          0%
                        </span>
                      </div>

                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--line)]">
                        <div
                          ref={progressBarRef}
                          style={{ width: '0%' }}
                          className="h-full rounded-full bg-[var(--teal-dark)]"
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => jumpToTarget(activeCard.targetSection)}
                          className="btn-press inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--teal-dark)] hover:text-[var(--ink)]"
                        >
                          <span>Inspect this step below</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>

                        {activeIndex === REPORT_CARDS.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => jumpToTarget('discover')}
                            className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-[var(--ink)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#23272B]"
                          >
                            <span>Continue story</span>
                            <ArrowDown className="h-3.5 w-3.5 text-[var(--mint)]" />
                          </button>
                        ) : (
                          <span className="text-[11px] text-[var(--muted)]">
                            Scroll to advance fan
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <EveryReportDeckSection
          cards={REPORT_CARDS}
          onJumpToSection={jumpToTarget}
        />
      )}
    </div>
  );
}
