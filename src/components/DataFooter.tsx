import { ExternalLink } from 'lucide-react';
import { BETTERGOV_ENDPOINTS } from '../services/bettergov';
import { formatIsoDate } from '../utils/format';

interface DataFooterProps {
  senateBuiltAt?: string;
}

export function DataFooter({ senateBuiltAt }: DataFooterProps) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3">
              <picture className="shrink-0">
                <source srcSet="/logo.webp" type="image/webp" />
                <img
                  src="/logo.png"
                  alt="PH Budget Tracker"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                />
              </picture>
              <div>
                <div className="font-display text-sm font-bold tracking-tight text-slate-950">
                  PH Budget Tracker
                </div>
                <h2 className="text-xs font-medium text-slate-500">
                  Data Sources &amp; Methodology
                </h2>
              </div>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              All FY2027 budget figures are fetched directly from{' '}
              <a
                href="https://budget.bettergov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900"
              >
                BetterGov.ph
              </a>{' '}
              open civic APIs and static Senate Committee Report datasets (denominated in exact Philippine pesos).
              House impeachment plenary vote records reflect the May 11, 2026 nominal roll-call vote on House
              Resolution No. 989 (Committee Report No. 261) in the 20th Congress.
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
              Limitations: Senate 3rd reading and Bicameral Conference Committee amendments are not yet finalized.
              DPWH figures represent District Engineering Office (DEO) allocations, not personal lawmaker funds;
              Shared DEO (Tier B) totals are undivided across co-served districts. Five BARMM geographic districts
              operate outside DPWH DEO structures and therefore have no DPWH DEO figures.
            </p>
          </div>

          <div className="md:col-span-6">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Public Endpoints Queried
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
              {[
                { label: 'FY2027 NEP Overview', url: BETTERGOV_ENDPOINTS.nepOverview },
                { label: 'Senate Committee Report Overview', url: BETTERGOV_ENDPOINTS.senateOverview },
                { label: 'Senate Committee Report Departments (44)', url: BETTERGOV_ENDPOINTS.senateDepartments },
                { label: 'Senate Committee Report DEO Districts', url: BETTERGOV_ENDPOINTS.senateDistricts },
                { label: 'House Bill 10858 Districts (254)', url: BETTERGOV_ENDPOINTS.hgabDistricts },
              ].map((item) => (
                <li key={item.url} className="flex items-center justify-between gap-3">
                  <span className="truncate">{item.label}</span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    JSON
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            {senateBuiltAt && (
              <p className="mt-4 text-xs text-slate-500">
                Senate CR dataset snapshot: {formatIsoDate(senateBuiltAt)} · Powered by BetterGov.ph open data
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
