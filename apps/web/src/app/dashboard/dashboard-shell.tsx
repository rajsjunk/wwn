"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

interface Organization {
  id: string;
  name: string;
  slug: string;
  type: string;
  role: string;
}

export function DashboardShell({
  user,
}: {
  user: { name?: string | null; email?: string | null };
}) {
  const router = useRouter();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<string | null>(null);
  const [invitations, setInvitations] = useState<unknown[]>([]);
  const [clients, setClients] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const orgRes = await fetch("/api/organizations");
    if (!orgRes.ok) {
      setError("Failed to load organizations");
      setLoading(false);
      return;
    }

    const orgData = await orgRes.json();
    setOrganizations(orgData.organizations ?? []);

    if (orgData.organizations?.length > 0) {
      const firstId = orgData.organizations[0].id as string;
      setActiveOrgId(firstId);

      await fetch("/api/organizations/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId: firstId }),
      });

      const [invRes, clientRes] = await Promise.all([
        fetch("/api/invitations"),
        fetch("/api/clients"),
      ]);

      if (invRes.ok) {
        const invData = await invRes.json();
        setInvitations(invData.invitations ?? []);
      }

      if (clientRes.ok) {
        const clientData = await clientRes.json();
        setClients(clientData.clients ?? []);
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function switchOrg(organizationId: string) {
    await fetch("/api/organizations/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId }),
    });
    setActiveOrgId(organizationId);
    await load();
  }

  async function signOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const activeOrg = organizations.find((org) => org.id === activeOrgId);

  return (
    <main className="container" style={{ padding: "2rem 0 4rem" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <p className="muted" style={{ fontSize: "0.85rem" }}>
            Workspace
          </p>
          <h1 style={{ fontSize: "1.5rem" }}>{activeOrg?.name ?? "WWN Dashboard"}</h1>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <span className="muted" style={{ fontSize: "0.9rem" }}>
            {user.name ?? user.email}
          </span>
          <button type="button" className="btn btn-secondary" onClick={() => void signOut()}>
            Sign out
          </button>
        </div>
      </header>

      {loading ? <p className="muted">Loading workspace…</p> : null}
      {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}

      {!loading && organizations.length === 0 ? (
        <section className="card">
          <h2 style={{ marginBottom: "0.5rem" }}>No workspace yet</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Create an organization to get started.
          </p>
          <Link href="/signup" className="btn btn-primary">
            Create workspace
          </Link>
        </section>
      ) : null}

      {organizations.length > 0 ? (
        <div className="grid-2" style={{ marginBottom: "1.5rem" }}>
          <section className="card">
            <h2 style={{ fontSize: "1rem", marginBottom: "0.75rem" }}>Your organizations</h2>
            <ul style={{ listStyle: "none", display: "grid", gap: "0.5rem" }}>
              {organizations.map((org) => (
                <li key={org.id}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{
                      width: "100%",
                      justifyContent: "space-between",
                      borderColor: org.id === activeOrgId ? "var(--accent)" : undefined,
                    }}
                    onClick={() => void switchOrg(org.id)}
                  >
                    <span>{org.name}</span>
                    <span className="badge">{org.role}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2 style={{ fontSize: "1rem", marginBottom: "0.75rem" }}>Tenant isolation</h2>
            <p className="muted" style={{ fontSize: "0.9rem" }}>
              Active organization ID: <code>{activeOrgId}</code>
            </p>
            <p className="muted" style={{ fontSize: "0.9rem", marginTop: "0.5rem" }}>
              API routes scope all queries with <code>organization_id</code>. Data from other
              businesses is never returned.
            </p>
          </section>
        </div>
      ) : null}

      {organizations.length > 0 ? (
        <WorkspaceStats invitations={invitations} clients={clients} role={activeOrg?.role} />
      ) : null}
    </main>
  );
}

function WorkspaceStats({
  invitations,
  clients,
  role,
}: {
  invitations: unknown[];
  clients: unknown[];
  role?: string;
}) {
  return (
    <div className="grid-2">
      <section className="card">
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Pending invitations</h2>
        <p className="muted">{invitations.length} invitation(s) in this workspace</p>
        {role === "owner" || role === "manager" ? (
          <p className="muted" style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
            Use POST /api/invitations to invite managers, trainers, receptionists, or clients.
          </p>
        ) : null}
      </section>

      <section className="card">
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Clients</h2>
        <p className="muted">{clients.length} client profile(s) in this workspace</p>
      </section>
    </div>
  );
}
