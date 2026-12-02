import React from 'react';
import { CheckCircle2, Mail, Phone, Shield, UserCheck, Users } from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { ALL_ROLES, canManageCommittee, ROLE_META } from '../lib/permissions';
import type { ChapterRole, MemberStatus } from '../types';

export const CommitteePage: React.FC = () => {
  const { currentUser, profiles, updateMemberRoleStatus } = useOps();

  if (!currentUser) return null;

  const canManage = canManageCommittee(currentUser.role);
  const pendingMembers = profiles.filter((p) => p.status === 'pending');
  const activeMembers = profiles.filter((p) => p.status === 'active');
  const alumniMembers = profiles.filter((p) => p.status === 'alumni');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#2c3e50]">
          Executive Committee & Role Access
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Approve new volunteers, assign ExCom roles, and transition outgoing members to Alumni each year.
        </p>
      </div>

      {/* Pending Approvals Banner */}
      {pendingMembers.length > 0 && (
        <div className="cs-card cs-card-accent p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2c3e50] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#e67e22]" /> Pending Member Access Requests (
              {pendingMembers.length})
            </h3>
          </div>
          <div className="space-y-2.5">
            {pendingMembers.map((member) => (
              <div
                key={member.id}
                className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#2c3e50]">{member.full_name}</p>
                  <p className="text-xs text-slate-600">
                    {member.email} · {member.semester || 'Premier University'} · Requested:{' '}
                    <strong className="text-[#e67e22]">
                      {ROLE_META[member.requested_role || member.role].label}
                    </strong>
                  </p>
                </div>
                {canManage ? (
                  <button
                    onClick={() =>
                      updateMemberRoleStatus(
                        member.id,
                        member.requested_role || member.role,
                        'active'
                      )
                    }
                    className="btn-cs-primary px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve Member
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">Awaiting Chairperson approval</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active ExCom & Members Grid */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-[#2c3e50] flex items-center gap-2">
          <Users className="w-4 h-4 text-[#e67e22]" /> Active 2026 Committee & Volunteers (
          {activeMembers.length})
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeMembers.map((member) => {
            const meta = ROLE_META[member.role];
            return (
              <div key={member.id} className="cs-card cs-card-accent p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full cs-slate-gradient text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {member.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#2c3e50] truncate">
                        {member.full_name}
                      </h4>
                      <p className="text-[11px] text-slate-500 truncate">
                        {member.semester || `Committee ${member.committee_year}`}
                      </p>
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.bg} ${meta.color}`}
                >
                  {meta.label}
                </span>

                <div className="space-y-1 text-xs text-slate-600 pt-1">
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {member.email}
                  </p>
                  {member.phone && (
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {member.phone}
                    </p>
                  )}
                </div>

                {canManage && member.id !== currentUser.id && (
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    <select
                      aria-label={`Role for ${member.full_name}`}
                      value={member.role}
                      onChange={(e) =>
                        updateMemberRoleStatus(
                          member.id,
                          e.target.value as ChapterRole,
                          member.status
                        )
                      }
                      className="flex-1 rounded-lg border border-slate-200 px-2 py-1.5 text-[11px] font-semibold bg-white"
                    >
                      {ALL_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {ROLE_META[r].label}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={`Status for ${member.full_name}`}
                      value={member.status}
                      onChange={(e) =>
                        updateMemberRoleStatus(
                          member.id,
                          member.role,
                          e.target.value as MemberStatus
                        )
                      }
                      className="rounded-lg border border-slate-200 px-2 py-1.5 text-[11px] font-semibold bg-white"
                    >
                      <option value="active">Active</option>
                      <option value="alumni">Alumni</option>
                    </select>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {alumniMembers.length > 0 && (
        <div className="cs-card p-5 space-y-2">
          <h4 className="text-sm font-bold text-slate-600">Alumni Panel ({alumniMembers.length})</h4>
          <div className="flex flex-wrap gap-2">
            {alumniMembers.map((a) => (
              <span
                key={a.id}
                className="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600"
              >
                {a.full_name} ({ROLE_META[a.role].short}, {a.committee_year})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Role Permissions Guide */}
      <div className="cs-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-[#2c3e50] flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#0066cc]" /> Chapter Role Responsibilities Guide
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ALL_ROLES.map((role) => (
            <div key={role} className="p-3 rounded-xl bg-[#f8f9fb] border border-slate-100">
              <p className="text-xs font-bold text-[#2c3e50]">{ROLE_META[role].label}</p>
              <p className="text-[11px] text-slate-600 mt-1">{ROLE_META[role].description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
