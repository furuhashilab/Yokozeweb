import { onPage, prefersReducedMotion, isSmallScreen } from './lifecycle';

/**
 * サイト共通の演出：
 *  - 背景面（dark / paper）の検出 → ヘッダーと標高計の色を切り替える
 *  - 標高計（スクロール位置 → 横瀬町の標高）
 *  - スクロール連動のリビール（GSAP は使う要素があるページでだけ読み込む）
 */
export function boot() {
  onPage(() => {
    const cleanups: (() => void)[] = [];
    cleanups.push(trackSurface());
    cleanups.push(altimeter());
    let killed = false;
    let revert: (() => void) | undefined;
    if (document.querySelector('[data-reveal], [data-parallax]')) {
      if (prefersReducedMotion()) {
        // アニメーションなしで即表示（CSS 側でも打ち消している）
      } else {
        import('./reveal').then(({ setupReveals }) => {
          if (!killed) revert = setupReveals();
        });
      }
    }
    return () => {
      killed = true;
      revert?.();
      cleanups.forEach((c) => c());
    };
  });
}

function trackSurface(): () => void {
  const root = document.documentElement;
  const sections = [...document.querySelectorAll<HTMLElement>('[data-surface]')];
  if (!sections.length) {
    delete root.dataset.under;
    return () => {};
  }
  const probe = 36; // ヘッダー中央の高さ
  let raf = 0;
  const update = () => {
    raf = 0;
    let under = 'dark';
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) {
        under = s.dataset.surface ?? 'dark';
        break;
      }
    }
    root.dataset.under = under;
    root.toggleAttribute('data-scrolled', scrollY > 24);
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  return () => {
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
    cancelAnimationFrame(raf);
  };
}

function altimeter(): () => void {
  const el = document.querySelector<HTMLElement>('[data-altimeter]');
  if (!el) return () => {};
  const min = Number(el.dataset.min);
  const max = Number(el.dataset.max);
  const value = el.querySelector<HTMLElement>('[data-alt-value]')!;
  const marker = el.querySelector<HTMLElement>('[data-alt-marker]')!;
  const track = marker.parentElement!;
  let raf = 0;
  let last = -1;
  const update = () => {
    raf = 0;
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    const p = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
    const elev = min + p * (max - min);
    // モバイルでは、Hero の注記（スクロール標高の説明）が画面下端にあるあいだ標高計を退避し、注記を覆わない
    const note = document.getElementById('altimeter-note');
    if (note && matchMedia('(max-width: 760px)').matches) {
      const r = note.getBoundingClientRect();
      el.toggleAttribute('data-yield', r.top < innerHeight && r.bottom > innerHeight - el.offsetHeight - 24);
    } else {
      el.removeAttribute('data-yield');
    }
    if (Math.abs(elev - last) < 0.05) return;
    last = elev;
    value.textContent = elev.toFixed(1);
    marker.style.transform = `translateY(${-p * track.clientHeight}px)`;
    dispatchEvent(new CustomEvent('yokoze:elev', { detail: { elev, progress: p } }));
  };
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  return () => {
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
    cancelAnimationFrame(raf);
  };
}

export { isSmallScreen };
