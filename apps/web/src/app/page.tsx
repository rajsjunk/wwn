import Link from "next/link";

const features = [
  {
    title: "Organization isolation",
    body: "Every database row belongs to an organization. Tenant context is enforced in API routes and PostgreSQL RLS.",
  },
  {
    title: "Role-based access",
    body: "Owners, managers, trainers, receptionists, and clients — each with scoped permissions inside their workspace.",
  },
  {
    title: "Built to scale",
    body: "Indexed organization_id on all tenant tables, connection pooling, and a monorepo ready for thousands of businesses.",
  },
];

export default function HomePage() {
  return (
    <main>
      <header className="container" style={{ padding: "2rem 0" }}>
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <strong style={{ fontSize: "1.25rem" }}>WWN</strong>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Link href="/login" className="btn btn-secondary">
              Sign in
            </Link>
          </div>
        </nav>
      </header>

      <section className="container" style={{ padding: "4rem 0 6rem" }}>
        <p className="badge" style={{ marginBottom: "1rem" }}>
          Multi-tenant fitness platform
        </p>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.25rem)", lineHeight: 1.1, maxWidth: "18ch" }}>
          Run your fitness business in an isolated workspace
        </h1>
        <p className="muted" style={{ marginTop: "1rem", maxWidth: "52ch", fontSize: "1.05rem" }}>
          WWN is built for trainers, gyms, and studios — like Trainerize or Mindbody. Every
          business gets its own organization. Invite managers, trainers, receptionists, and clients with zero data
          sharing between businesses.
        </p>
        <CtaLinks />
      </section>

      <section className="container" style={{ paddingBottom: "5rem" }}>
        <div className="grid-2">
          {features.map((feature) => (
            <article key={feature.title} className="card">
              <h2 style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>{feature.title}</h2>
              <p className="muted">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function CtaLinks() {
  return (
    <div style={{ marginTop: "2rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      <Link href="/signup" className="btn btn-primary">
        Start free workspace
      </Link>
      <Link href="/login" className="btn btn-secondary">
        Sign in
      </Link>
    </div>
  );
}
