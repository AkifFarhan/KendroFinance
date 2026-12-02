"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getDemoUser, subscribeDemoAuth } from "@/lib/demo-auth";
import TeamClient from "./TeamClient";

export default function TeamPage() {
  const [userEmail, setUserEmail] = useState<string>("demo@kendrafi.org");
  const [myRole, setMyRole] = useState<string>("OWNER");
  const [inviteToken, setInviteToken] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const user = getDemoUser();
      if (user?.email) {
        setUserEmail(user.email);
      }
    };
    sync();
    const params = new URLSearchParams(window.location.search);
    setInviteToken(params.get("invite_token"));
    return subscribeDemoAuth(sync);
  }, []);

  return (
    <main className="min-h-screen bg-[#F4F5F7] p-6">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-4">
          <Link
            href="/"
            className="text-xs font-semibold text-[#52423A] hover:text-[#FF5C00] transition-colors"
          >
            &larr; Back to KendraFi Workspace
          </Link>
        </div>
        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-lg font-extrabold text-gray-900">Team</h1>
          <p className="text-xs font-semibold text-gray-500">
            Dhaka Kendra Syndicate ·{" "}
            <span className="inline-block text-xs font-bold text-white bg-[#FF5C00] rounded-full px-3 py-1">
              {myRole}
            </span>
          </p>
        </header>
        <TeamClient
          myRole={myRole}
          myUserId="demo-owner"
          myEmail={userEmail}
          inviteToken={inviteToken}
          onRoleChange={setMyRole}
        />
      </div>
    </main>
  );
}
