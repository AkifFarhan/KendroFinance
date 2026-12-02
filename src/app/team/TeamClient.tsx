"use client";

import { useEffect, useState } from "react";
import { clearDemoUser } from "@/lib/demo-auth";

type Member = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
};

const ROLE_OPTIONS = ["ADMIN", "MEMBER", "VIEWER"] as const;
const ROLE_BADGE: Record<string, string> = {
  OWNER: "bg-[#FF5C00]",
  ADMIN: "bg-gray-900",
  MEMBER: "bg-blue-600",
  VIEWER: "bg-gray-400",
};

const INITIAL_MEMBERS: Member[] = [
  {
    id: "demo-owner",
    email: "demo@kendrafi.org",
    name: "Demo Operator",
    role: "OWNER",
    createdAt: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "m-2",
    email: "farhana@dhakakendra.org",
    name: "Farhana Rahman",
    role: "ADMIN",
    createdAt: "2026-01-20T00:00:00.000Z",
  },
  {
    id: "m-3",
    email: "tariq@rahimstore.bd",
    name: "Tariq Ahmed",
    role: "MEMBER",
    createdAt: "2026-02-01T00:00:00.000Z",
  },
  {
    id: "m-4",
    email: "auditor@kendrafi.org",
    name: "Risk Auditor",
    role: "VIEWER",
    createdAt: "2026-02-10T00:00:00.000Z",
  },
];

export default function TeamClient({
  myRole,
  myUserId,
  myEmail,
  inviteToken,
  onRoleChange,
}: {
  myRole: string;
  myUserId: string;
  myEmail: string;
  inviteToken: string | null;
  onRoleChange?: (role: string) => void;
}) {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [email, setEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<(typeof ROLE_OPTIONS)[number]>("MEMBER");
  const [notice, setNotice] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(inviteToken);

  const canManage = myRole === "OWNER" || myRole === "ADMIN";

  useEffect(() => {
    setMembers((prev) =>
      prev.map((m) => (m.id === myUserId ? { ...m, email: myEmail } : m))
    );
  }, [myEmail, myUserId]);

  useEffect(() => {
    setToken(inviteToken);
  }, [inviteToken]);

  function acceptInvite() {
    if (!token) return;
    setToken(null);
    setNotice("Invite accepted — you are now MEMBER.");
  }

  function createInvite(e: React.FormEvent) {
    e.preventDefault();
    const targetEmail = email.trim() || `member-${members.length + 1}@kendrafi.org`;
    const newMember: Member = {
      id: `m-${Date.now()}`,
      email: targetEmail,
      name: null,
      role: inviteRole,
      createdAt: new Date().toISOString(),
    };
    setMembers((prev) => [...prev, newMember]);
    setEmail("");
    setNotice(`Invite created and added: ${targetEmail} (${inviteRole})`);
  }

  function changeRole(userId: string, role: string) {
    setMembers((prev) => prev.map((m) => (m.id === userId ? { ...m, role } : m)));
    setNotice(`Updated role to ${role}.`);
  }

  function removeMember(userId: string) {
    setMembers((prev) => prev.filter((m) => m.id !== userId));
    setNotice("Member removed from organization.");
  }

  function transfer(userId: string) {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === userId) return { ...m, role: "OWNER" };
        if (m.id === myUserId) return { ...m, role: "ADMIN" };
        return m;
      })
    );
    onRoleChange?.("ADMIN");
    setNotice("Ownership transferred — you are now ADMIN.");
  }

  function leave() {
    clearDemoUser();
    window.location.href = "/";
  }

  return (
    <div className="mt-4 space-y-4">
      {token && (
        <div className="flex items-center justify-between bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
          <p className="text-xs font-semibold text-gray-800">You have a pending team invite.</p>
          <button
            onClick={acceptInvite}
            className="text-xs font-bold text-white bg-[#FF5C00] rounded-lg px-3 py-1.5 hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-1"
          >
            Accept invite
          </button>
        </div>
      )}
      {notice && (
        <p role="status" className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 break-all">
          {notice}
        </p>
      )}

      <section className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-200">
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-b border-gray-100 last:border-0">
                <td className="px-4 py-3 font-semibold text-gray-900">{m.email}</td>
                <td className="px-4 py-3">
                  {canManage && m.id !== myUserId ? (
                    <select
                      value={m.role}
                      onChange={(e) => changeRole(m.id, e.target.value)}
                      aria-label={`Change role for ${m.email}`}
                      className="text-xs font-bold border border-gray-300 rounded-lg px-2 py-1 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-1"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span
                      className={`inline-block text-xs font-bold text-white rounded-full px-3 py-1 ${ROLE_BADGE[m.role] ?? "bg-gray-400"}`}
                    >
                      {m.role}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  {myRole === "OWNER" && m.id !== myUserId && (
                    <button
                      onClick={() => transfer(m.id)}
                      className="text-xs font-bold text-gray-700 border border-gray-300 rounded-lg px-2 py-1 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-1"
                    >
                      Transfer ownership
                    </button>
                  )}
                  {canManage && m.id !== myUserId && (
                    <button
                      onClick={() => removeMember(m.id)}
                      className="text-xs font-bold text-red-600 border border-red-200 rounded-lg px-2 py-1 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-1"
                    >
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {canManage && (
        <form
          onSubmit={createInvite}
          className="bg-white border border-gray-200 rounded-2xl shadow-sm p-4 flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@example.com"
            aria-label="Invite email"
            className="flex-1 min-w-[200px] text-sm border border-gray-300 rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-1"
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as (typeof ROLE_OPTIONS)[number])}
            aria-label="Invite role"
            className="text-xs font-bold border border-gray-300 rounded-lg px-2 py-2 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-1"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="text-xs font-bold text-white bg-[#FF5C00] rounded-lg px-4 py-2 hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-1"
          >
            Invite
          </button>
        </form>
      )}

      <button
        onClick={leave}
        className="text-xs font-bold text-gray-700 bg-white border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-1"
      >
        Leave organization
      </button>
    </div>
  );
}
