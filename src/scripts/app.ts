import { initMotion } from './motion';

type Cleanup = () => void;

let cleanups: Cleanup[] = [];
document.documentElement.dataset.portfolioApp = 'loading';

const initMenu = (): Cleanup => {
  const trigger = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const overlay = document.querySelector<HTMLElement>('[data-menu-overlay]');
  const close = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!trigger || !overlay || !close) return () => {};

  let previousFocus: HTMLElement | null = null;
  const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  const setOpen = (open: boolean) => {
    overlay.classList.toggle('is-open', open);
    overlay.setAttribute('aria-hidden', String(!open));
    trigger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : trigger;
      close.focus();
    } else {
      previousFocus?.focus();
    }
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (!overlay.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key !== 'Tab') return;
    const focusable = [...overlay.querySelectorAll<HTMLElement>(focusableSelector)]
      .filter((element) => !element.hasAttribute('disabled'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const closeOnLink = () => setOpen(false);
  const handleOpen = () => setOpen(!overlay.classList.contains('is-open'));
  trigger.addEventListener('click', handleOpen);
  close.addEventListener('click', closeOnLink);
  overlay.querySelectorAll('[data-menu-link]').forEach((link) => link.addEventListener('click', closeOnLink));
  document.addEventListener('keydown', handleKeydown);

  return () => {
    trigger.removeEventListener('click', handleOpen);
    close.removeEventListener('click', closeOnLink);
    overlay.querySelectorAll('[data-menu-link]').forEach((link) => link.removeEventListener('click', closeOnLink));
    document.removeEventListener('keydown', handleKeydown);
    document.body.style.overflow = '';
  };
};

const initNav = (): Cleanup => {
  const nav = document.querySelector<HTMLElement>('[data-site-nav]');
  if (!nav) return () => {};
  const update = () => nav.classList.toggle('is-compact', window.scrollY > 80);
  update();
  window.addEventListener('scroll', update, { passive: true });

  const handleChapter = (event: Event) => {
    const detail = (event as CustomEvent<{ index: string; label: string }>).detail;
    document.querySelector<HTMLElement>('[data-active-index]')?.replaceChildren(detail.index);
    document.querySelector<HTMLElement>('[data-active-label]')?.replaceChildren(detail.label);
  };
  window.addEventListener('portfolio:chapter', handleChapter as EventListener);

  return () => {
    window.removeEventListener('scroll', update);
    window.removeEventListener('portfolio:chapter', handleChapter as EventListener);
  };
};

const initTabs = (): Cleanup => {
  const containers = document.querySelectorAll<HTMLElement>('[data-tabs]');
  const disposers: Cleanup[] = [];

  containers.forEach((container) => {
    const tabs = [...container.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const panels = [...container.querySelectorAll<HTMLElement>('[role="tabpanel"]')];

    const selectTab = (tab: HTMLButtonElement, focus = false) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== tab.getAttribute('aria-controls');
      });
      if (focus) tab.focus();
    };

    const handleClick = (event: Event) => selectTab(event.currentTarget as HTMLButtonElement);
    const handleKeydown = (event: KeyboardEvent) => {
      const current = event.currentTarget as HTMLButtonElement;
      const index = tabs.indexOf(current);
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      const nextTab = tabs[next];
      if (nextTab) selectTab(nextTab, true);
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', handleClick);
      tab.addEventListener('keydown', handleKeydown);
    });

    disposers.push(() => tabs.forEach((tab) => {
      tab.removeEventListener('click', handleClick);
      tab.removeEventListener('keydown', handleKeydown);
    }));
  });

  return () => disposers.forEach((dispose) => dispose());
};

const initSkills = (): Cleanup => {
  const rows = [...document.querySelectorAll<HTMLButtonElement>('[data-skill-row]')];
  const panels = [...document.querySelectorAll<HTMLElement>('[data-skill-preview]')];
  if (!rows.length) return () => {};

  const activate = (index: number) => {
    rows.forEach((row, rowIndex) => {
      const active = rowIndex === index;
      row.classList.toggle('is-active', active);
      row.setAttribute('aria-pressed', String(active));
    });
    panels.forEach((panel, panelIndex) => panel.classList.toggle('is-active', panelIndex === index));
  };

  const handlers = rows.map((row, index) => {
    const handler = () => activate(index);
    row.addEventListener('click', handler);
    row.addEventListener('mouseenter', handler);
    row.addEventListener('focus', handler);
    return handler;
  });

  return () => rows.forEach((row, index) => {
    const handler = handlers[index];
    if (!handler) return;
    row.removeEventListener('click', handler);
    row.removeEventListener('mouseenter', handler);
    row.removeEventListener('focus', handler);
  });
};

const initCursor = (): Cleanup => {
  const cursor = document.querySelector<HTMLElement>('[data-cursor]');
  const label = cursor?.querySelector<HTMLElement>('[data-cursor-label]');
  if (!cursor || !label || matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  let frame = 0;
  let x = -100;
  let y = -100;
  const render = () => {
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    frame = 0;
  };
  const move = (event: PointerEvent) => {
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(render);
  };
  const show = (event: Event) => {
    const target = event.currentTarget as HTMLElement;
    label.textContent = target.dataset.cursorText || 'View';
    cursor.classList.add('is-visible');
  };
  const hide = () => cursor.classList.remove('is-visible');
  const targets = [...document.querySelectorAll<HTMLElement>('[data-cursor-text], [data-project-card] a')];

  window.addEventListener('pointermove', move, { passive: true });
  targets.forEach((target) => {
    target.addEventListener('pointerenter', show);
    target.addEventListener('pointerleave', hide);
  });

  return () => {
    window.removeEventListener('pointermove', move);
    targets.forEach((target) => {
      target.removeEventListener('pointerenter', show);
      target.removeEventListener('pointerleave', hide);
    });
    cancelAnimationFrame(frame);
  };
};

const initCopy = (): Cleanup => {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-copy-email]')];
  const handlers = buttons.map((button) => async () => {
    const email = button.dataset.copyEmail;
    if (!email) return;
    await navigator.clipboard.writeText(email);
    const copyLabel = button.lastElementChild;
    if (copyLabel) copyLabel.textContent = 'Copied';
    window.setTimeout(() => {
      if (copyLabel) copyLabel.textContent = 'Copy';
    }, 1800);
  });
  buttons.forEach((button, index) => {
    const handler = handlers[index];
    if (handler) button.addEventListener('click', handler);
  });
  return () => buttons.forEach((button, index) => {
    const handler = handlers[index];
    if (handler) button.removeEventListener('click', handler);
  });
};

const initLightbox = (): Cleanup => {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  const items = [...document.querySelectorAll<HTMLButtonElement>('[data-lightbox-item]')];
  const title = dialog?.querySelector<HTMLElement>('[data-lightbox-title]');
  const image = dialog?.querySelector<HTMLImageElement>('[data-lightbox-image]');
  const count = dialog?.querySelector<HTMLElement>('[data-lightbox-count]');
  const close = dialog?.querySelector<HTMLButtonElement>('[data-lightbox-close]');
  const previous = dialog?.querySelector<HTMLButtonElement>('[data-lightbox-prev]');
  const next = dialog?.querySelector<HTMLButtonElement>('[data-lightbox-next]');
  if (!dialog || !title || !image || !count || !close || !previous || !next || !items.length) return () => {};

  let active = 0;
  const render = () => {
    const item = items[active];
    const label = item?.dataset.lightboxLabel ?? 'Gallery image';
    const source = item?.dataset.lightboxSrc;
    title.textContent = label;
    image.alt = label;
    if (source) image.src = source;
    count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  };
  const openHandlers = items.map((_, index) => () => {
    active = index;
    render();
    dialog.showModal();
  });
  const closeDialog = () => dialog.close();
  const goPrevious = () => {
    active = (active - 1 + items.length) % items.length;
    render();
  };
  const goNext = () => {
    active = (active + 1) % items.length;
    render();
  };
  const handleKeydown = (event: KeyboardEvent) => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') goPrevious();
    if (event.key === 'ArrowRight') goNext();
  };
  items.forEach((item, index) => {
    const handler = openHandlers[index];
    if (handler) item.addEventListener('click', handler);
  });
  close.addEventListener('click', closeDialog);
  previous.addEventListener('click', goPrevious);
  next.addEventListener('click', goNext);
  document.addEventListener('keydown', handleKeydown);

  return () => {
    items.forEach((item, index) => {
      const handler = openHandlers[index];
      if (handler) item.removeEventListener('click', handler);
    });
    close.removeEventListener('click', closeDialog);
    previous.removeEventListener('click', goPrevious);
    next.removeEventListener('click', goNext);
    document.removeEventListener('keydown', handleKeydown);
  };
};

const setup = async () => {
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [initMenu(), initNav(), initTabs(), initSkills(), initCursor(), initCopy(), initLightbox()];
  cleanups.push(await initMotion());

  const canvas = document.querySelector<HTMLCanvasElement>('[data-webgl-hero]');
  if (canvas && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const { initWebGLHero } = await import('./webgl');
    cleanups.push(await initWebGLHero(canvas));
  }
  document.documentElement.dataset.portfolioApp = 'ready';
};

const teardown = () => {
  cleanups.forEach((cleanup) => cleanup());
  cleanups = [];
};

document.addEventListener('astro:page-load', setup);
document.addEventListener('astro:before-swap', teardown);

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setup, { once: true });
} else {
  void setup();
}
