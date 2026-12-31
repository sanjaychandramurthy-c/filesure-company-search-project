import { useState } from 'react';
import { Download, Menu, ShieldCheck, X } from 'lucide-react';

interface HeaderProps {
  totalRecords: number;
  filteredCount: number;
  onExportCsv: () => void;
  onResetHome: () => void;
}

export function Header({
  totalRecords,
  filteredCount,
  onExportCsv,
  onResetHome,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#registry', label: 'Registry' },
    { href: '#capabilities', label: 'Capabilities' },
    { href: '#methodology', label: 'Search Engine' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            onResetHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform group-hover:scale-[1.03]">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M5.5 5.5C5.5 4.95 5.95 4.5 6.5 4.5H13.5C14.05 4.5 14.5 4.95 14.5 5.5V7H8.5V10H13.5V12.5H8.5V19H5.5V5.5Z"
                fill="#818CF8"
              />
              <circle cx="16" cy="15.5" r="3" stroke="#F8FAFC" strokeWidth="1.8" />
              <path d="M18.3 17.8L20.5 20" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold tracking-tight text-slate-900">
                Filesure
              </span>
              <span className="hidden rounded-full border border-indigo-200/70 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-700 uppercase sm:inline-flex">
                Intelligence
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-500 sm:block">
              Corporate Registry &amp; Verification
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 lg:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>{totalRecords} Fictional Records</span>
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            title={
              filteredCount < totalRecords
                ? `Export ${filteredCount} filtered company records as CSV`
                : `Export all ${totalRecords} company records as CSV`
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {filteredCount < totalRecords ? 'Export Filtered' : 'Export CSV'}
            </span>
            <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
              {filteredCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex items-center gap-1.5 border-t border-slate-100 px-3 pt-2.5 text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>{totalRecords} fictional Indian corporate records loaded locally</span>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
