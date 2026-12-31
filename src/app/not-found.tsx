import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div style={{ textAlign: "center" }}>
        <p style={{ color: "#315b43", fontWeight: 700 }}>MARKETHUB</p>
        <h1>Page not found</h1>
        <p>That page doesn&apos;t exist yet. Let&apos;s get you back to the marketplace.</p>
        <Link href="/" style={{ color: "#315b43", fontWeight: 700 }}>Back to home →</Link>
      </div>
    </main>
  );
}
