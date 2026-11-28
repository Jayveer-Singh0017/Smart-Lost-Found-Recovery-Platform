import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemService } from '../services/itemService';
import { claimService } from '../services/claimService';
import { ItemSummaryResponse, ClaimResponse } from '../types';
import { StatCard } from '../components/StatCard';
import { ItemCard } from '../components/ItemCard';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  Search,
} from 'lucide-react';

export const UserDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [myReports, setMyReports] = useState<ItemSummaryResponse[]>([]);
  const [myClaims, setMyClaims] = useState<ClaimResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [reportsData, claimsData] = await Promise.all([
          itemService.getMyReports(0, 8),
          claimService.getMyClaims(0, 5),
        ]);
        setMyReports(reportsData.content);
        setMyClaims(claimsData.content);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const openCount = myReports.filter((r) => r.status === 'OPEN' || r.status === 'CLAIM_PENDING').length;
  const resolvedCount = myReports.filter((r) => r.status === 'RESOLVED').length;
  const pendingClaimsCount = myClaims.filter((c) => c.status === 'PENDING').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#0F172A]">
      {/* Header */}
      <div className="bg-white rounded-lg p-6 border border-[#E2E8F0] shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#3B82F6] uppercase tracking-wider">Dashboard</span>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] mt-0.5">
            Welcome back, {user?.fullName}
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage your reported items, inspect potential matches, and track ownership claims.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/search"
            className="px-3.5 py-2 bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] font-medium text-sm rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <Search className="w-4 h-4" />
            <span>Search Items</span>
          </Link>
          <Link
            to="/report-lost"
            className="px-3.5 py-2 bg-[#172554] hover:bg-[#1E3A8A] text-white font-medium text-sm rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Lost</span>
          </Link>
          <Link
            to="/report-found"
            className="px-3.5 py-2 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium text-sm rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Found</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row (shown when user has activity) */}
      {!loading && (myReports.length > 0 || myClaims.length > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Reports"
            value={myReports.length}
            icon={FileText}
            subtitle="Reports you created"
            iconColor="text-[#172554]"
            iconBg="bg-[#F1F5F9] border border-[#E2E8F0]"
          />
          <StatCard
            title="Active Listings"
            value={openCount}
            icon={Clock}
            subtitle="Open or claim pending"
            iconColor="text-[#3B82F6]"
            iconBg="bg-blue-50 border border-blue-200"
          />
          <StatCard
            title="Recovered"
            value={resolvedCount}
            icon={CheckCircle2}
            subtitle="Resolved reports"
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50 border border-emerald-200"
          />
          <StatCard
            title="Pending Claims"
            value={pendingClaimsCount}
            icon={ShieldCheck}
            subtitle="Awaiting review"
            iconColor="text-amber-600"
            iconBg="bg-amber-50 border border-amber-200"
          />
        </div>
      )}

      {/* My Reports Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">My Reports</h2>
            <p className="text-xs text-[#64748B] mt-0.5">Lost and found items you have submitted</p>
          </div>
          <Link
            to="/report-lost"
            className="text-xs font-medium text-[#3B82F6] hover:text-[#2563EB] transition-colors flex items-center gap-1"
          >
            New report <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-lg p-4 border border-[#E2E8F0] animate-pulse space-y-3">
                <div className="aspect-[16/10] bg-[#F1F5F9] rounded-md" />
                <div className="h-4 bg-[#F1F5F9] rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : myReports.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {myReports.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No reports submitted yet"
            description="Report a lost or found item to track it here and check for potential matches."
            actionText="Report Lost Item"
            actionLink="/report-lost"
          />
        )}
      </div>

      {/* Recent Claims Overview */}
      <div className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3.5">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Recent Claims</h3>
            <p className="text-xs text-[#64748B]">Ownership claims you submitted on found items</p>
          </div>
          <Link to="/claims" className="text-xs font-medium text-[#3B82F6] hover:text-[#2563EB]">
            View all claims →
          </Link>
        </div>

        {myClaims.length === 0 ? (
          <p className="text-sm text-[#64748B] py-6 text-center">No claims submitted yet.</p>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {myClaims.map((claim) => (
              <div key={claim.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <span className="font-medium text-[#0F172A] truncate block">{claim.itemTitle}</span>
                  <span className="text-xs text-[#64748B]">
                    Submitted {new Date(claim.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <Badge status={claim.status} size="sm" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
