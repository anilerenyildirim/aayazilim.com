/**
 * Build hedefi. Cloudflare'de main dalı production sayılır
 * (Workers Builds: WORKERS_CI_BRANCH, Pages: CF_PAGES_BRANCH).
 * Yerelde BUILD_TARGET=production ile zorlanabilir.
 */
export function productionMi(): boolean {
  const env = typeof process !== 'undefined' ? process.env : {};
  if (env.BUILD_TARGET === 'production') return true;
  if (env.BUILD_TARGET === 'preview') return false;
  return (env.WORKERS_CI_BRANCH ?? env.CF_PAGES_BRANCH) === 'main';
}
