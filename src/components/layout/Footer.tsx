import { Database, ShieldAlert } from 'lucide-react';
import { DATASET_METADATA } from '@/data';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-indigo-300">
                F
              </span>
              <span className="text-sm font-bold tracking-tight text-slate-900">
                Filesure Intelligent Company Search
              </span>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-500">
              A client-side corporate due diligence search platform designed for chartered
              accountants, legal counsel, and business owners to verify names, rename histories,
              and registration numbers rapidly.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-500">
              <li>
                <a href="#registry" className="hover:text-slate-900">
                  Company Registry
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-slate-900">
                  Key Capabilities
                </a>
              </li>
              <li>
                <a href="#methodology" className="hover:text-slate-900">
                  Fuzzy Search Methodology
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3.5 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-semibold">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                Fictional Dataset Notice
              </div>
              <p className="mt-1.5 leading-relaxed text-amber-800/90">
                {DATASET_METADATA.disclaimer}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-slate-400" />
            <span>
              Source: <code className="font-mono text-[11px]">{DATASET_METADATA.sourceFile}</code> ·{' '}
              {DATASET_METADATA.totalRecords} Records · {DATASET_METADATA.statesCount} States ·{' '}
              {DATASET_METADATA.statusesCount} Statuses
            </span>
          </div>
          <p>© {new Date().getFullYear()} Filesure Project Submission. Built with React, TypeScript &amp; Fuse.js.</p>
        </div>
      </div>
    </footer>
  );
}
