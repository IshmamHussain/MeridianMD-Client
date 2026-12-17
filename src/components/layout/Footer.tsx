import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { CareSyncLogo } from '@/components/ui/StatusBadge';

export function Footer() {
  return (
    <footer className="relative mt-20 overflow-hidden border-t border-[var(--color-border)] bg-[#232822] text-[#f3efe4] dark:bg-[#0d120e]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <CareSyncLogo inverted />
            <p className="text-sm leading-relaxed text-[#c6ccc1]">
              Specialist care that feels human. Verified clinicians, transparent schedules, AI-guided department triage, and seamless Video or In-Clinic consultations.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {/* Modern X logo */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MeridianMD on X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/6 text-white transition-colors hover:bg-[#68b96a] hover:text-[#1a221b]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MeridianMD on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/6 text-xs font-bold text-white transition-colors hover:bg-[#f5e211] hover:text-[#2c2e2a]"
              >
                in
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MeridianMD on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/6 text-xs font-bold text-white transition-colors hover:bg-[#ff705d] hover:text-white"
              >
                fb
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Care Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#c6ccc1]">
              <li><Link href="/specialists" className="hover:text-[#f5e211]">Find Specialists</Link></li>
              <li><Link href="/clinics" className="hover:text-[#f5e211]">Clinics &amp; Departments</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-[#f5e211]">AI Health Assistant</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[#f5e211]">How MeridianMD Works</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Organization</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#c6ccc1]">
              <li><Link href="/about" className="hover:text-[#8ed462]">About Us &amp; Clinical Standards</Link></li>
              <li><Link href="/contact" className="hover:text-[#8ed462]">Contact &amp; Support Desk</Link></li>
              <li><Link href="/register" className="hover:text-[#8ed462]">Join as a Medical Specialist</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#8ed462]">Role-Based Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Patient Support</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#c6ccc1]">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e211]" />
                <span>24/7 Care Desk: +880 9612-800900</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#ff705d]" />
                <span>care@meridianmd.health</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8ed462]" />
                <span>House 42, Road 71, Gulshan-2, Dhaka 1212</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-3xl border border-white/12 bg-white/5 p-4 text-xs leading-relaxed text-[#d3d8ce]">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e211]" />
            <p>
              <strong className="text-white">Medical Disclaimer:</strong> MeridianMD connects patients with licensed healthcare professionals and provides AI-assisted symptom triage for informational purposes only. AI guidance does not constitute a medical diagnosis or replace clinical evaluation. For life-threatening emergencies, call 999 or visit your nearest emergency room immediately.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#9ca599] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} MeridianMD Health. All rights reserved.</p>
          <p>BMDC-Verified Specialists • Encrypted Telehealth • SSLCommerz Secured</p>
        </div>
      </div>
    </footer>
  );
}
