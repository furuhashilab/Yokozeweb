import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isSmallScreen } from './lifecycle';

gsap.registerPlugin(ScrollTrigger);

/**
 * data-reveal="mask"  : 写真などを下から上へマスクで現す
 * data-reveal="lines" : 子要素 .line > span を行ごとにせり上げる（大見出し）
 * data-reveal="fade"  : 控えめなフェード（注釈など）
 * data-parallax="0.12": スクロールに応じて縦にずらす（値は移動量の割合）
 * 返り値の関数で、作成したアニメーションと ScrollTrigger をすべて破棄する。
 */
export function setupReveals(): () => void {
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('[data-reveal="mask"]').forEach((el) => {
      const img = el.querySelector('img');
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'expo.out' });
      if (img) tl.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0);
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
      gsap.set(el, { opacity: 1 });
      gsap.from(el.querySelectorAll('.line > span'), {
        yPercent: 110,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
      gsap.to(el, { opacity: 1, duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    // モバイルでは視差を省略して負荷を下げる
    if (!isSmallScreen()) {
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const amt = Number(el.dataset.parallax || 0.1);
        gsap.fromTo(
          el,
          { yPercent: amt * 100 },
          {
            yPercent: -amt * 100,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });
    }
  });
  // 画像やフォントの読み込みで高さが変わったら位置を再計算
  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh, { once: true });
  document.fonts?.ready.then(refresh);
  return () => {
    ctx.revert();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  };
}
