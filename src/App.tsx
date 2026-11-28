import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useState } from 'react';
import { ReportDemoModal } from './components/demo/ReportDemoModal';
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
import type {
  EnabledLanguageCode,
  LanguageRolesState,
} from '../shared/languages';
import {
  CivicCategory,
  ComplaintFormState,
  DEFAULT_COMPLAINT,
  STORY_CHAPTERS,
  VoiceLang,
} from './lib/assets';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CivicCategory | null>(
    null,
  );
  const [complaint, setComplaint] = useState<ComplaintFormState>(DEFAULT_COMPLAINT);
  const [confirmed, setConfirmed] = useState(false);
  const [voiceLang, setVoiceLang] = useState<VoiceLang>('english');
  const [languageRoles, setLanguageRoles] = useState<LanguageRolesState>({
    uiLanguage: 'en',
    speechInputLanguage: 'en',
    assistantLanguage: 'en',
    documentLanguage: 'en',
  });
  const [activeChapterId, setActiveChapterId] = useState<string>('home');
  const [chapterNavVisible, setChapterNavVisible] = useState<boolean>(false);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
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
  }, []);

  const openDemo = (category?: CivicCategory) => {
    setSelectedCategory(category ?? null);
    setDemoModalOpen(true);
  };

  const handleGlobalLanguageChange = (next: EnabledLanguageCode) => {
    setLanguageRoles((prev) => ({
      ...prev,
      uiLanguage: next,
      speechInputLanguage: next,
      assistantLanguage: next,
    }));
    setVoiceLang(next === 'hi' ? 'hindi' : 'english');
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* 1. Fixed Navigation */}
      <Navigation
        uiLanguage={languageRoles.uiLanguage}
        onChangeUiLanguage={handleGlobalLanguageChange}
        onOpenReportDemo={() => openDemo()}
      />

      <main>
        {/* 2. Hero + Scroll-Driven "Every Report Starts a Change." + Story Journey Sections */}
        <HeroAndChangeShowcase onOpenReportDemo={() => openDemo()} />
        <DiscoverSection />
        <CaptureSection />
        <VoiceSection voiceLang={voiceLang} onChangeVoiceLang={setVoiceLang} />
        <OrganiseSection complaint={complaint} voiceLang={voiceLang} />
        <ReviewSection
          complaint={complaint}
          confirmed={confirmed}
          onUpdateComplaint={(next) => {
            setComplaint(next);
            setConfirmed(false);
          }}
          onConfirmComplaint={() => setConfirmed(true)}
        />
        <SavedSection
          complaint={complaint}
          confirmed={confirmed}
          onOpenReportDemo={() => openDemo()}
        />

        {/* 3. Lower Editorial & Platform Sections */}
        <CivicDataGap />
        <HowItWorks />
        <ComplaintCategories onSelectCategoryDemo={(cat) => openDemo(cat)} />
        <HorizontalStory />
        <IndiaWideSection />
        <TrustSection />
        <FinalCTA onOpenReportDemo={() => openDemo()} />
      </main>

      {/* 4. Footer */}
      <Footer />

      {/* 5. Floating Chapter Progress Bar (01 Discover -> 07 Saved) */}
      <ChapterProgressNav
        activeChapterId={activeChapterId}
        visible={chapterNavVisible && !demoModalOpen}
      />

      {/* 6. Interactive Guided Prototype Drawer */}
      <ReportDemoModal
        isOpen={demoModalOpen}
        initialCategory={selectedCategory}
        languageRoles={languageRoles}
        onChangeLanguageRoles={(updater) => {
          setLanguageRoles((prev) => {
            const next = typeof updater === 'function' ? updater(prev) : updater;
            setVoiceLang(next.uiLanguage === 'hi' ? 'hindi' : 'english');
            return next;
          });
        }}
        onClose={() => setDemoModalOpen(false)}
      />
    </div>
  );
}
