/**
 * Build hedefi. Cloudflare Pages'te main dalı production sayılır.
 * Yerelde BUILD_TARGET=production ile zorlanabilir.
 */
export function productionMi(): boolean {
  const env = typeof process !== 'undefined' ? process.env : {};
  if (env.BUILD_TARGET === 'production') return true;
  if (env.BUILD_TARGET === 'preview') return false;
  return env.CF_PAGES_BRANCH === 'main';
}
