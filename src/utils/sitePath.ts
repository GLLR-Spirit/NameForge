const APP_BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '') || '';

export function withAppBasePath(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : '/' + path;
  return APP_BASE_PATH ? APP_BASE_PATH + normalizedPath : normalizedPath;
}

export function stripAppBasePath(pathname: string): string {
  if (!APP_BASE_PATH) return pathname;
  if (pathname === APP_BASE_PATH || pathname === APP_BASE_PATH + '/') return '/';
  return pathname.startsWith(APP_BASE_PATH + '/')
    ? pathname.slice(APP_BASE_PATH.length)
    : pathname;
}
