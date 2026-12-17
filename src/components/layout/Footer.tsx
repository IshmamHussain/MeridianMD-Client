import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { CareSyncLogo } from '@/components/ui/StatusBadge';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--color-border)] bg-[#0e3f3b] text-[#eef5f3] dark:bg-[#071110]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="[&_span]:!text-[#fcfbf8] [&_span+span]:!text-[#a9cbc5]">
              <CareSyncLogo />
            </div>
            <p className="text-sm leading-relaxed text-[#bdd6d1]">
              Connecting patients with verified medical specialists, transparent consultation schedules, AI-guided symptom triage, and secure telehealth across Bangladesh.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {/* Modern X logo as required by specification */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CareSync on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CareSync on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs font-bold text-white transition-colors hover:bg-white/15"
              >
                in
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CareSync on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs font-bold text-white transition-colors hover:bg-white/15"
              >
                fb
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Care Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#bdd6d1]">
              <li>
                <Link href="/specialists" className="hover:text-white">
                  Find Specialists
                </Link>
              </li>
              <li>
                <Link href="/clinics" className="hover:text-white">
                  Clinics &amp; Departments
                </Link>
              </li>
              <li>
                <Link href="/ai-assistant" className="hover:text-white">
                  AI Health Assistant
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-white">
                  How CareSync Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Organization</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#bdd6d1]">
              <li>
                <Link href="/about" className="hover:text-white">
                  About Us &amp; Clinical Standards
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact &amp; Support Desk
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white">
                  Join as a Medical Specialist
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white">
                  Role-Based Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Patient Support</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#bdd6d1]">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#eda060]" />
                <span>24/7 Care Desk: +880 9612-800900</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#eda060]" />
                <span>care@caresync.health</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#eda060]" />
                <span>House 42, Road 71, Gulshan-2, Dhaka 1212</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-white/12 bg-white/5 p-4 text-xs leading-relaxed text-[#c9dfdb]">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#eda060]" />
            <p>
              <strong className="text-white">Medical Disclaimer:</strong> CareSync connects patients with licensed healthcare professionals and provides AI-assisted triage guidance for informational purposes only. AI guidance does not constitute a medical diagnosis or replace in-person clinical evaluation. For life-threatening emergencies, call 999 or visit your nearest emergency room immediately.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#9cbcb6] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CareSync Health Technologies. All rights reserved.</p>
          <p>Verified Specialists • Encrypted Telehealth • SSLCommerz Secured</p>
        </div>
      </div>
    </footer>
  );
}
