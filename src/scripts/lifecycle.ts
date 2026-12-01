/**
 * Astro の ClientRouter（ページ遷移）に対応した初期化ヘルパー。
 * fn はページ表示ごとに実行され、返した関数は次のページへ切り替わる直前に呼ばれる。
 * アニメーション・イベントリスナー・地図インスタンスの破棄はここで行う。
 */
export type Cleanup = void | (() => void);

export function onPage(fn: () => Cleanup | Promise<Cleanup>) {
  let cleanup: Cleanup;
  document.addEventListener('astro:page-load', async () => {
    cleanup = await fn();
  });
  document.addEventListener('astro:before-swap', () => {
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
  });
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isSmallScreen = () => matchMedia('(max-width: 760px)').matches;
