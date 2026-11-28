import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight,
  FileText,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  FolderKanban,
  SearchCheck,
  ClipboardList,
  Smile,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const steps = [
    {
      number: '01',
      title: 'Report an Item',
      description: 'Submit details about your lost or found belongings.',
      icon: FileText,
    },
    {
      number: '02',
      title: 'Smart Matching',
      description: 'The system helps identify potential matches using item descriptions, dates, and locations.',
      icon: Sparkles,
    },
    {
      number: '03',
      title: 'Recover Your Belongings',
      description: 'Connect with the relevant person and complete the recovery process.',
      icon: CheckCircle2,
    },
  ];

  const benefits = [
    {
      title: 'Easy Lost & Found Reporting',
      description: 'Submit structured reports with category, location, date, and photos in under a minute.',
      icon: ClipboardList,
    },
    {
      title: 'Smart Item Matching',
      description: 'Automatically compares descriptions, categories, dates, and locations to surface likely matches.',
      icon: SearchCheck,
    },
    {
      title: 'Organized Item Management',
      description: 'Track all your open, pending, and resolved reports from a single clean dashboard.',
      icon: FolderKanban,
    },
    {
      title: 'Secure Claim Verification',
      description: 'Verify ownership with proof descriptions and private identifiers before approving handoff.',
      icon: ShieldCheck,
    },
    {
      title: 'User-Friendly Experience',
      description: 'Clear workflows and real-time notifications keep every step transparent and straightforward.',
      icon: Smile,
    },
  ];

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
                <span>SmartRecovery</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F172A] tracking-tight leading-[1.15]">
                Lost Something? Let&apos;s Help You Find It.
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl">
                SmartRecovery is a centralized lost and found platform that helps people report missing belongings, discover matching found items, and connect with their rightful owners through a simple and organized recovery process.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/report-lost"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#172554] hover:bg-[#1E3A8A] rounded-lg transition-colors shadow-subtle"
                >
                  <span>Report Lost Item</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-[#334155] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-lg transition-colors"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
                </Link>
              </div>
            </div>

            {/* Right Visual: Clean Recovery Process Diagram */}
            <div className="lg:col-span-5">
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Recovery Workflow
                  </span>
                  <span className="text-xs font-medium text-[#3B82F6]">3-Step Process</span>
                </div>

                <div className="space-y-3">
                  <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-md bg-[#172554] text-white flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A]">1. Submit Report</div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Log item category, description, date, and location.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-md bg-[#3B82F6] text-white flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A]">2. Automated Matching</div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        System scores potential lost &amp; found pairs objectively.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex items-start gap-3.5">
                    <div className="w-8 h-8 rounded-md bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A]">3. Verified Handoff</div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Confirm ownership proof and resolve the recovery claim.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="max-w-2xl mb-10">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6] mb-2">
            How It Works
          </h2>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            A clear, organized path from loss to recovery
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="bg-white p-6 rounded-lg border border-[#E2E8F0] shadow-subtle hover:border-[#CBD5E1] transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] text-[#172554] flex items-center justify-center">
                    <Icon className="w-5 h-5 stroke-[1.8]" />
                  </div>
                  <span className="text-xs font-semibold text-[#64748B]">{step.number}</span>
                </div>
                <h4 className="text-base font-semibold text-[#0F172A] mb-1.5">{step.title}</h4>
                <p className="text-sm text-[#64748B] leading-relaxed">{step.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Key Benefits */}
      <section className="bg-white border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#3B82F6] mb-2">
              Key Benefits
            </h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              Built for reliable and secure item recovery
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="p-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 hover:bg-white hover:border-[#CBD5E1] transition-colors"
                >
                  <div className="w-9 h-9 rounded-md bg-white border border-[#E2E8F0] text-[#172554] flex items-center justify-center mb-3.5">
                    <Icon className="w-4 h-4 stroke-[2]" />
                  </div>
                  <h4 className="text-sm font-semibold text-[#0F172A] mb-1">{benefit.title}</h4>
                  <p className="text-xs text-[#64748B] leading-relaxed">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
