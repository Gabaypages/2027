import { ExternalLink } from 'lucide-react';
import { BETTERGOV_ENDPOINTS } from '../services/bettergov';
import { formatIsoDate } from '../utils/format';

interface DataFooterProps {
  senateBuiltAt?: string;
}

export function DataFooter({ senateBuiltAt }: DataFooterProps) {
  return (
    <footer className="mt-16 border-t-[3px] border-[#01407f] bg-white">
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
                <div className="font-display text-sm font-extrabold tracking-tight text-[#01407f]">
                  PH Budget Tracker
                </div>
                <p className="text-xs italic text-[#4b5b6b]">
                  Independent civic technology · Not an official government portal
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#4b5b6b]">
              All FY2027 budget figures are fetched directly from{' '}
              <a
                href="https://budget.bettergov.ph"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#01407f] underline decoration-[#b7cff0] underline-offset-4 hover:text-[#1a6fd1] hover:decoration-[#1a6fd1]"
              >
                BetterGov.ph
              </a>{' '}
              open civic APIs and static Senate Committee Report datasets (denominated in exact Philippine pesos).
              House impeachment plenary vote records reflect the May 11, 2026 nominal roll-call vote on House
              Resolution No. 989 (Committee Report No. 261) in the 20th Congress.
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-[#5c6d7e]">
              Limitations: Senate 3rd reading and Bicameral Conference Committee amendments are not yet finalized.
              DPWH figures represent District Engineering Office (DEO) allocations, not personal lawmaker funds;
              Shared DEO (Tier B) totals are undivided across co-served districts. Five BARMM geographic districts
              operate outside DPWH DEO structures and therefore have no DPWH DEO figures.
            </p>
          </div>

          <div className="md:col-span-6">
            <h2 className="font-display text-sm font-bold text-[#01407f]">
              Public Endpoints Queried
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#4b5b6b]">
              {[
                { label: 'FY2027 NEP Overview', url: BETTERGOV_ENDPOINTS.nepOverview, kind: 'JSON' },
                { label: 'Senate Committee Report Overview', url: BETTERGOV_ENDPOINTS.senateOverview, kind: 'JSON' },
                { label: 'Senate Committee Report Departments (44)', url: BETTERGOV_ENDPOINTS.senateDepartments, kind: 'JSON' },
                { label: 'Senate Committee Report DEO Districts', url: BETTERGOV_ENDPOINTS.senateDistricts, kind: 'JSON' },
                { label: 'Senate CR Per-Project DPWH Dataset', url: BETTERGOV_ENDPOINTS.senateDpwhProjectsParquet, kind: 'PARQUET' },
                { label: 'House Bill 10858 Districts (254)', url: BETTERGOV_ENDPOINTS.hgabDistricts, kind: 'JSON' },
              ].map((item) => (
                <li key={item.url} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate">{item.label}</span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#1a6fd1] hover:text-[#01407f] hover:underline whitespace-nowrap shrink-0"
                  >
                    {item.kind}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            {senateBuiltAt && (
              <p className="mt-4 text-xs text-[#5c6d7e]">
                Senate CR dataset snapshot: {formatIsoDate(senateBuiltAt)} · Powered by BetterGov.ph open data
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
