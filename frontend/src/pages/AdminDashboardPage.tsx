import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/adminService';
import { AdminDashboardStatsDto } from '../types';
import { StatCard } from '../components/StatCard';
import {
  Users,
  FileQuestion,
  FileCheck,
  CheckCircle2,
  ShieldAlert,
  History,
  Shield,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardStatsDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await adminService.getDashboardStats();
        setStats(data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-[#0F172A]">
        <div className="w-9 h-9 border-4 border-[#E2E8F0] border-t-[#172554] rounded-full animate-spin mx-auto" />
        <p className="text-[#64748B] text-xs mt-3">Loading administrator metrics...</p>
      </div>
    );
  }

  const typeData = [
    { name: 'Lost Items', count: stats?.totalLostReports || 0, fill: '#E11D48' },
    { name: 'Found Items', count: stats?.totalFoundReports || 0, fill: '#059669' },
  ];

  const statusData = [
    { name: 'Open', value: stats?.totalOpenReports || 0, color: '#3B82F6' },
    { name: 'Resolved', value: stats?.totalResolvedReports || 0, color: '#059669' },
    { name: 'Pending Claims', value: stats?.pendingClaimsCount || 0, color: '#D97706' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#0F172A]">
      {/* Header */}
      <div className="bg-white rounded-lg p-6 border border-[#E2E8F0] shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6] uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            <span>Administration</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">System Operations &amp; Metrics</h1>
          <p className="text-sm text-[#64748B]">
            Platform metrics, moderation queue, claim oversight, and audit logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <Link
            to="/admin/moderation"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] transition-colors flex items-center gap-1.5"
          >
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>Moderation ({stats?.pendingModerationCount || 0})</span>
          </Link>
          <Link
            to="/admin/users"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] transition-colors flex items-center gap-1.5"
          >
            <Users className="w-4 h-4 text-[#3B82F6]" />
            <span>Users</span>
          </Link>
          <Link
            to="/admin/claims"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] transition-colors flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Claims</span>
          </Link>
          <Link
            to="/admin/audit-logs"
            className="px-3.5 py-2 rounded-lg bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] transition-colors flex items-center gap-1.5"
          >
            <History className="w-4 h-4 text-[#172554]" />
            <span>Audit Logs</span>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers || 0}
          icon={Users}
          subtitle="Registered accounts"
          iconColor="text-[#3B82F6]"
          iconBg="bg-blue-50 border border-blue-200"
        />
        <StatCard
          title="Lost Reports"
          value={stats?.totalLostReports || 0}
          icon={FileQuestion}
          subtitle="Submitted lost items"
          iconColor="text-rose-600"
          iconBg="bg-rose-50 border border-rose-200"
        />
        <StatCard
          title="Found Reports"
          value={stats?.totalFoundReports || 0}
          icon={FileCheck}
          subtitle="Submitted found items"
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50 border border-emerald-200"
        />
        <StatCard
          title="Resolved Items"
          value={stats?.totalResolvedReports || 0}
          icon={CheckCircle2}
          subtitle="Completed recoveries"
          iconColor="text-[#172554]"
          iconBg="bg-[#F1F5F9] border border-[#E2E8F0]"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg border border-[#E2E8F0] shadow-subtle space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">Report Volume</h3>
              <p className="text-xs text-[#64748B]">Lost vs. Found submissions</p>
            </div>
            <TrendingUp className="w-4 h-4 text-[#3B82F6]" />
          </div>

          <div className="h-64 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    color: '#0F172A',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={48}>
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-[#E2E8F0] shadow-subtle space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">Status Distribution</h3>
              <p className="text-xs text-[#64748B]">Breakdown by lifecycle status</p>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>

          <div className="h-64 pt-2 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    color: '#0F172A',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#64748B' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Launch */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/admin/moderation"
          className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle hover:border-[#CBD5E1] transition-colors flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#3B82F6] transition-colors">
              Moderation Queue
            </h4>
            <p className="text-xs text-[#64748B]">
              {stats?.pendingModerationCount || 0} flagged items pending review
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#3B82F6] transition-colors" />
        </Link>

        <Link
          to="/admin/categories"
          className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle hover:border-[#CBD5E1] transition-colors flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#3B82F6] transition-colors">
              Category Management
            </h4>
            <p className="text-xs text-[#64748B]">Manage item categories and status</p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#3B82F6] transition-colors" />
        </Link>

        <Link
          to="/admin/audit-logs"
          className="bg-white p-5 rounded-lg border border-[#E2E8F0] shadow-subtle hover:border-[#CBD5E1] transition-colors flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-[#0F172A] group-hover:text-[#3B82F6] transition-colors">
              Audit Logs
            </h4>
            <p className="text-xs text-[#64748B]">Chronological record of system actions</p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#3B82F6] transition-colors" />
        </Link>
      </div>
    </div>
  );
};
