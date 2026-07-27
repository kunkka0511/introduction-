import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

type Cleanup = () => void;

const chapterLabels: Record<string, string> = {
  hero: 'Hero',
  introduction: 'Introduction',
  skills: 'Skills',
  work: 'Work',
  gallery: 'Gallery',
  sequences: 'Process',
  about: 'About',
  testimony: 'Testimony',
  opportunities: 'Opportunities',
  contact: 'Contact',
};

export const initMotion = async (): Promise<Cleanup> => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return () => {};

  gsap.registerPlugin(ScrollTrigger);
  const cleanup: Cleanup[] = [];

  const lenis = new Lenis({
    duration: 1.05,
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1,
  });
  const updateLenis = (time: number) => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(updateLenis);
  gsap.ticker.lagSmoothing(0);
  cleanup.push(() => {
    gsap.ticker.remove(updateLenis);
    lenis.destroy();
  });

  const context = gsap.context(() => {
    gsap.fromTo(
      '[data-hero-line]',
      { yPercent: 115, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1.15,
        stagger: 0.11,
        ease: 'power4.out',
        delay: 0.08,
      },
    );

    gsap.fromTo(
      '[data-hero-detail]',
      { y: 36, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.45,
      },
    );

    gsap.utils.toArray<HTMLElement>('.reveal, .reveal-up').forEach((element) => {
      const strongerRise = element.classList.contains('reveal-up');
      gsap.fromTo(
        element,
        { y: strongerRise ? 110 : 48, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: strongerRise ? 1.15 : 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true,
          },
        },
      );
    });

    const parallaxShape = document.querySelector<HTMLElement>('[data-parallax-shape]');
    if (parallaxShape) {
      gsap.to(parallaxShape, {
        yPercent: -16,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    }
  });
  cleanup.push(() => context.revert());

  const progress = document.querySelector<HTMLElement>('[data-progress-bar]');
  if (progress) {
    ScrollTrigger.create({
      start: 0,
      end: () => ScrollTrigger.maxScroll(window),
      onUpdate: (self) => {
        progress.style.transform = `scaleX(${self.progress})`;
      },
    });
  }

  const chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
  const updateChapter = (section: HTMLElement, fallbackIndex: number) => {
    const id = section.dataset.chapter ?? 'hero';
    window.dispatchEvent(new CustomEvent('portfolio:chapter', {
      detail: {
        index: section.dataset.chapterIndex ?? String(fallbackIndex + 1).padStart(2, '0'),
        label: chapterLabels[id] ?? id,
      },
    }));
  };

  chapters.forEach((chapter, index) => {
    ScrollTrigger.create({
      trigger: chapter,
      start: 'top 48%',
      end: 'bottom 48%',
      onEnter: () => updateChapter(chapter, index),
      onEnterBack: () => updateChapter(chapter, index),
    });
  });

  const desktopMotion = gsap.matchMedia();
  desktopMotion.add('(min-width: 960px)', () => {
    const horizontalSections = [...document.querySelectorAll<HTMLElement>('[data-horizontal-section]')];
    const horizontalTweens: gsap.core.Tween[] = [];

    horizontalSections.forEach((section) => {
      const rail = section.querySelector<HTMLElement>('[data-horizontal-rail]');
      if (!rail) return;
      const distance = () => Math.max(0, rail.scrollWidth - window.innerWidth + window.innerWidth * 0.08);
      if (distance() < 32) return;

      const tween = gsap.to(rail, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      horizontalTweens.push(tween);
    });

    return () => {
      horizontalTweens.forEach((tween) => tween.kill());
      gsap.set('[data-horizontal-rail]', { clearProps: 'transform' });
    };
  });
  cleanup.push(() => desktopMotion.revert());

  const navigate = (event: Event) => {
    const link = event.currentTarget as HTMLAnchorElement;
    const id = link.dataset.chapterLink;
    if (!id) return;
    const section = document.querySelector<HTMLElement>(`[data-chapter="${id}"]`);
    if (!section) return;
    event.preventDefault();
    lenis.scrollTo(section.getBoundingClientRect().top + window.scrollY - 64, { duration: 1.05 });
    if (location.hash !== `#${section.id}`) history.pushState(null, '', `#${section.id}`);
  };
  const chapterLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]')];
  chapterLinks.forEach((link) => link.addEventListener('click', navigate));
  cleanup.push(() => chapterLinks.forEach((link) => link.removeEventListener('click', navigate)));

  const chapterScrollPosition = (section: HTMLElement) =>
    section.getBoundingClientRect().top + window.scrollY - 64;

  const followHash = () => {
    const hash = location.hash.replace('#', '');
    if (!hash) return;
    const section = document.getElementById(hash);
    if (section) lenis.scrollTo(chapterScrollPosition(section), { duration: 0.9 });
  };
  window.addEventListener('hashchange', followHash);
  cleanup.push(() => window.removeEventListener('hashchange', followHash));

  const refresh = () => ScrollTrigger.refresh();
  document.fonts.ready.then(() => {
    refresh();
    window.requestAnimationFrame(followHash);
  }).catch(() => {});
  window.addEventListener('load', refresh, { once: true });
  cleanup.push(() => window.removeEventListener('load', refresh));

  return () => {
    cleanup.forEach((dispose) => dispose());
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  };
};
