import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white text-[#64748B] text-sm border-t border-[#E2E8F0] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          {/* Brand Info */}
          <div className="max-w-sm space-y-2.5">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-[#172554] flex items-center justify-center text-white">
                <Compass className="w-4 h-4 stroke-[2.2]" />
              </div>
              <span className="font-bold text-base text-[#0F172A] tracking-tight">
                Smart<span className="text-[#3B82F6]">Recovery</span>
              </span>
            </Link>
            <p className="text-xs text-[#64748B] leading-relaxed">
              A centralized lost and found platform helping people report missing belongings, discover potential matches, and complete verified recoveries.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap gap-x-10 gap-y-4 text-xs">
            <div className="space-y-2">
              <h4 className="font-semibold text-[#0F172A] uppercase tracking-wider text-[11px]">
                Platform
              </h4>
              <ul className="space-y-1.5">
                <li>
                  <Link to="/search" className="hover:text-[#0F172A] transition-colors">
                    Search Items
                  </Link>
                </li>
                <li>
                  <Link to="/report-lost" className="hover:text-[#0F172A] transition-colors">
                    Report Lost Item
                  </Link>
                </li>
                <li>
                  <Link to="/report-found" className="hover:text-[#0F172A] transition-colors">
                    Report Found Item
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#0F172A] uppercase tracking-wider text-[11px]">
                Account
              </h4>
              <ul className="space-y-1.5">
                <li>
                  <Link to="/dashboard" className="hover:text-[#0F172A] transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/claims" className="hover:text-[#0F172A] transition-colors">
                    Claims
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#0F172A] transition-colors">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] gap-3">
          <p>© {new Date().getFullYear()} SmartRecovery. All rights reserved.</p>
          <p>Centralized Lost &amp; Found Recovery System</p>
        </div>
      </div>
    </footer>
  );
};
