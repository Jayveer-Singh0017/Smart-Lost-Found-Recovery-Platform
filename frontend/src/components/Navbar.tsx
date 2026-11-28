import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { NotificationDropdown } from './NotificationDropdown';
import { Compass, LogOut, Menu, X, Shield } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      active
        ? 'text-[#172554] bg-[#F1F5F9] font-semibold'
        : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
    }`;

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#172554] flex items-center justify-center text-white transition-colors group-hover:bg-[#1E3A8A]">
              <Compass className="w-4 h-4 stroke-[2.2]" />
            </div>
            <span className="font-bold text-lg tracking-tight text-[#0F172A]">
              Smart<span className="text-[#3B82F6]">Recovery</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-1">
            <Link to="/search" className={navLinkClass(isActive('/search'))}>
              Search Items
            </Link>
            <Link to="/report-lost" className={navLinkClass(isActive('/report-lost'))}>
              Report Lost
            </Link>
            <Link to="/report-found" className={navLinkClass(isActive('/report-found'))}>
              Report Found
            </Link>

            {isAuthenticated && (
              <>
                <Link to="/dashboard" className={navLinkClass(isActive('/dashboard'))}>
                  Dashboard
                </Link>
                <Link to="/claims" className={navLinkClass(isActive('/claims'))}>
                  Claims
                </Link>
              </>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wide transition-colors border ml-1 ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-[#172554] text-white border-[#172554]'
                    : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                <NotificationDropdown />
                <div className="h-5 w-px bg-[#E2E8F0]" />
                <div className="flex items-center gap-2">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 text-[#334155] hover:text-[#0F172A] transition-colors px-2 py-1.5 rounded-md hover:bg-[#F8FAFC]"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#172554] text-white flex items-center justify-center font-semibold text-xs">
                      {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm font-medium max-w-[130px] truncate text-[#0F172A]">
                      {user?.fullName}
                    </span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="p-2 text-[#64748B] hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#172554] hover:bg-[#1E3A8A] rounded-lg transition-colors shadow-subtle"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            {isAuthenticated && <NotificationDropdown />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 pt-3 pb-5 space-y-1">
          <Link
            to="/search"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Search Items
          </Link>
          <Link
            to="/report-lost"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Report Lost Item
          </Link>
          <Link
            to="/report-found"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Report Found Item
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Dashboard
              </Link>
              <Link
                to="/claims"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Claims
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Account Settings
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-sm font-semibold text-[#172554] hover:bg-[#F8FAFC]"
                >
                  Admin Portal
                </Link>
              )}
              <div className="pt-2 border-t border-[#E2E8F0]">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center px-4 py-2 rounded-lg text-sm font-medium text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#172554] hover:bg-[#1E3A8A]"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
