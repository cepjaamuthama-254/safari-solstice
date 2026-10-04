export interface VisitorInfo {
  country: string | null;
  city: string | null;
  device: string;
}

const detectDevice = () => {
  const ua = navigator.userAgent;
  const type = /iPad|Tablet/i.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'Mobile' : 'Desktop';
  const os = /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iOS/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Other';
  return `${type} · ${os}`;
};

let cached: Promise<VisitorInfo> | null = null;

export const getVisitorInfo = (): Promise<VisitorInfo> => {
  if (cached) return cached;
  cached = (async () => {
    const device = detectDevice();
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch('https://ipapi.co/json/', { signal: ctrl.signal });
      clearTimeout(t);
      const j = await res.json();
      return { country: j.country_name?.slice(0, 80) ?? null, city: j.city?.slice(0, 80) ?? null, device };
    } catch {
      return { country: null, city: null, device };
    }
  })();
  return cached;
};
