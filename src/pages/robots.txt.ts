import type { APIRoute } from 'astro';

// 公開前のプロトタイプは全クロールを拒否する（PUBLIC_ALLOW_INDEX=true で許可）
export const GET: APIRoute = ({ site }) => {
  const allow = import.meta.env.PUBLIC_ALLOW_INDEX === 'true';
  const sitemap = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/sitemap-index.xml`, site);
  const body = allow ? `User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n` : `User-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
