import * as Flags from 'country-flag-icons/react/3x2';
import { reviewCountries, visitLabel } from '@/lib/reviewMetadata';

export function CountryLabel({ code, country }: { code?: string | null; country?: string | null }) {
  const normalized = code?.toUpperCase() || reviewCountries.find((c) => c.name === country)?.code;
  const Flag = normalized ? Flags[normalized as keyof typeof Flags] : undefined;
  if (!Flag) return null;
  return <span className="inline-flex items-center gap-1.5"><Flag className="w-5 h-auto shrink-0" title={normalized} />{normalized}</span>;
}

export default function ReviewMetadata({ code, country, visitedOn, className = 'mt-2 mb-3' }: { code?: string | null; country?: string | null; visitedOn?: string | null; className?: string }) {
  return <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground ${className}`}><CountryLabel code={code} country={country} />{visitLabel(visitedOn) && <span>{visitLabel(visitedOn)}</span>}</div>;
}