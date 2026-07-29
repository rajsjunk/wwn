"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ORGANIZATION_TYPES } from "@wwn/database/types";
import { authClient } from "@/lib/auth-client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState<(typeof ORGANIZATION_TYPES)[number]>("trainer");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const signUp = await authClient.signUp.email({
      email,
      password,
      name,
    });

    if (signUp.error) {
      setError(signUp.error.message ?? "Sign up failed");
      setLoading(false);
      return;
    }

    const orgResponse = await fetch("/api/organizations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: businessName,
        type: businessType,
      }),
    });

    if (!orgResponse.ok) {
      const payload = await orgResponse.json();
      setError(payload.error ?? "Failed to create workspace");
      setLoading(false);
      return;
    }

    const { organization } = await orgResponse.json();

    await fetch("/api/organizations/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: organization.id }),
    });

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="container" style={{ padding: "4rem 0", maxWidth: 480 }}>
      <h1 style={{ marginBottom: "0.5rem" }}>Create your workspace</h1>
      <p className="muted" style={{ marginBottom: "1.5rem" }}>
        Set up an isolated organization for your fitness business.
      </p>

      <form onSubmit={onSubmit} className="card">
        <div className="form-group">
          <label className="label" htmlFor="name">
            Your name
          </label>
          <input
            id="name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <AuthFields email={email} setEmail={setEmail} password={password} setPassword={setPassword} />

        <div className="form-group">
          <label className="label" htmlFor="businessName">
            Business name
          </label>
          <input
            id="businessName"
            className="input"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
            placeholder="e.g. Peak Performance Studio"
          />
        </div>

        <div className="form-group">
          <label className="label" htmlFor="businessType">
            Business type
          </label>
          <select
            id="businessType"
            className="select"
            value={businessType}
            onChange={(e) =>
              setBusinessType(e.target.value as (typeof ORGANIZATION_TYPES)[number])
            }
          >
            {ORGANIZATION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <p style={{ color: "var(--danger)", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {error}
          </p>
        ) : null}

        <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Creating workspace…" : "Create workspace"}
        </button>
      </form>

      <p className="muted" style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </main>
  );
}

function AuthFields({
  email,
  setEmail,
  password,
  setPassword,
}: {
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
}) {
  return (
    <>
      <div className="form-group">
        <label className="label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </div>

      <div className="form-group">
        <label className="label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={10}
          autoComplete="new-password"
        />
      </div>
    </>
  );
}
