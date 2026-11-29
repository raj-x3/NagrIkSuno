import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useState } from 'react';
import { Navigation } from './components/navigation/Navigation';
import { CivicDataGap } from './components/sections/CivicDataGap';
import { ComplaintCategories } from './components/sections/ComplaintCategories';
import { FinalCTA } from './components/sections/FinalCTA';
import { Footer } from './components/sections/Footer';
import { HorizontalStory } from './components/sections/HorizontalStory';
import { HowItWorks } from './components/sections/HowItWorks';
import { IndiaWideSection } from './components/sections/IndiaWideSection';
import { TrustSection } from './components/sections/TrustSection';
import { CaptureSection } from './components/story/CaptureSection';
import { ChapterProgressNav } from './components/story/ChapterProgressNav';
import { DiscoverSection } from './components/story/DiscoverSection';
import { HeroAndChangeShowcase } from './components/story/HeroAndChangeShowcase';
import { OrganiseSection } from './components/story/OrganiseSection';
import { ReviewSection } from './components/story/ReviewSection';
import { SavedSection } from './components/story/SavedSection';
import { VoiceSection } from './components/story/VoiceSection';
import type { EnabledLanguageCode } from '../shared/languages';
import { I18nProvider, useI18n } from './i18n';
import {
  CivicCategory,
  ComplaintFormState,
  STORY_CHAPTERS,
  VoiceLang,
} from './lib/assets';
import { ReportPage } from './pages/ReportPage';

gsap.registerPlugin(ScrollTrigger);

interface RouteState {
  pathname: string;
  categoryId: string | null;
  tab: 'new' | 'history';
}

function readRouteState(): RouteState {
  if (typeof window === 'undefined') {
    return { pathname: '/', categoryId: null, tab: 'new' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    pathname: window.location.pathname,
    categoryId: params.get('category'),
    tab: params.get('tab') === 'history' ? 'history' : 'new',
  };
}

function AppContent() {
  const [route, setRoute] = useState<RouteState>(readRouteState);
  const [editedComplaint, setEditedComplaint] =
    useState<ComplaintFormState | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const { languageRoles, setApplicationLanguage, dict } =
    useI18n();
  const complaint = editedComplaint ?? dict.story.defaultComplaint;
  const voiceLang: VoiceLang =
    languageRoles.uiLanguage === 'hi' ? 'hindi' : 'english';
  const [activeChapterId, setActiveChapterId] = useState<string>('home');
  const [chapterNavVisible, setChapterNavVisible] = useState<boolean>(false);

  const isReportRoute = route.pathname === '/report';

  useEffect(() => {
    const onPopState = () => {
      setRoute(readRouteState());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((path: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      setRoute(readRouteState());
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    if (isReportRoute) return;
    let timer = 0;
    const scheduleRefresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    };

    document.fonts?.ready?.then(scheduleRefresh);
    window.addEventListener('load', scheduleRefresh);
    window.addEventListener('resize', scheduleRefresh);

    const imgs = Array.from(document.querySelectorAll('img'));
    imgs.forEach((img) => {
      if (!img.complete) {
        img.addEventListener('load', scheduleRefresh, { once: true });
      }
    });

    scheduleRefresh();

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', scheduleRefresh);
      window.removeEventListener('resize', scheduleRefresh);
    };
  }, [isReportRoute]);

  useEffect(() => {
    if (isReportRoute) return;
    const chapterIds = STORY_CHAPTERS.map((c) => c.id);
    const elements = chapterIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const updateActiveChapter = () => {
      const mid = window.innerHeight * 0.42;
      let current = chapterIds[0];
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          current = el.id;
        }
      }
      setActiveChapterId(current);

      const savedEl = document.getElementById('saved');
      const savedBottom = savedEl ? savedEl.getBoundingClientRect().bottom : Infinity;
      const showNav = window.scrollY > 140 && savedBottom > window.innerHeight * 0.25;
      setChapterNavVisible(showNav);
    };

    updateActiveChapter();
    window.addEventListener('scroll', updateActiveChapter, { passive: true });
    window.addEventListener('resize', updateActiveChapter);
    return () => {
      window.removeEventListener('scroll', updateActiveChapter);
      window.removeEventListener('resize', updateActiveChapter);
    };
  }, [isReportRoute]);

  const openReportPage = (category?: CivicCategory) => {
    const target = category ? `/report?category=${encodeURIComponent(category.id)}` : '/report';
    navigateTo(target);
  };

  const handleGlobalLanguageChange = (next: EnabledLanguageCode) => {
    setApplicationLanguage(next);
  };

  if (isReportRoute) {
    return (
      <ReportPage
        initialCategoryId={route.categoryId}
        initialTab={route.tab}
        onNavigateHome={() => navigateTo('/')}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* 1. Fixed Navigation */}
      <Navigation
        uiLanguage={languageRoles.uiLanguage}
        onChangeUiLanguage={handleGlobalLanguageChange}
        onOpenReportDemo={() => openReportPage()}
      />

      <main>
        {/* 2. Hero + Scroll-Driven "Every Report Starts a Change." + Story Journey Sections */}
        <HeroAndChangeShowcase onOpenReportDemo={() => openReportPage()} />
        <DiscoverSection />
        <CaptureSection />
        <VoiceSection
          voiceLang={voiceLang}
          onChangeVoiceLang={(next) =>
            setApplicationLanguage(next === 'hindi' ? 'hi' : 'en')
          }
        />
        <OrganiseSection complaint={complaint} voiceLang={voiceLang} />
        <ReviewSection
          complaint={complaint}
          confirmed={confirmed}
          onUpdateComplaint={(next) => {
            setEditedComplaint(next);
            setConfirmed(false);
          }}
          onConfirmComplaint={() => setConfirmed(true)}
        />
        <SavedSection
          complaint={complaint}
          confirmed={confirmed}
          onOpenReportDemo={() => openReportPage()}
        />

        {/* 3. Lower Editorial & Platform Sections */}
        <CivicDataGap />
        <HowItWorks />
        <ComplaintCategories onSelectCategoryDemo={(cat) => openReportPage(cat)} />
        <HorizontalStory />
        <IndiaWideSection />
        <TrustSection />
        <FinalCTA onOpenReportDemo={() => openReportPage()} />
      </main>

      {/* 4. Footer */}
      <Footer />

      {/* 5. Floating Chapter Progress Bar (01 Discover -> 07 Saved) */}
      <ChapterProgressNav
        activeChapterId={activeChapterId}
        visible={chapterNavVisible}
      />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}
