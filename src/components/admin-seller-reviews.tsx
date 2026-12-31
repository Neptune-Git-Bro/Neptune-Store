"use client";

import { useCallback, useEffect, useState } from "react";

type SellerApplication = {
  id: string;
  display_name: string;
  email: string;
  status: string;
  created_at: string;
};

export function AdminSellerReviews() {
  const [sellers, setSellers] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/sellers", { cache: "no-store" });
      const data = await response.json() as { sellers?: SellerApplication[]; error?: string };
      if (!response.ok) throw new Error(data.error || "Could not load applications.");
      setSellers(data.sellers ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch pending applications after the dashboard mounts.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  async function review(sellerId: string, decision: "approve" | "reject") {
    const confirmed = window.confirm(decision === "approve"
      ? "Approve this seller? They will be able to publish products."
      : "Reject this application? The seller account will be suspended.");
    if (!confirmed) return;
    setBusyId(sellerId);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/sellers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sellerId, decision })
      });
      const data = await response.json() as { message?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "Review failed.");
      setMessage(data.message || "Application updated.");
      setSellers((current) => current.filter((seller) => seller.id !== sellerId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="admin-review-section">
      <div className="admin-review-heading">
        <div><span className="eyebrow">REQUIRES REVIEW</span><h2>Pending applications</h2></div>
        <button className="admin-refresh-button" type="button" onClick={() => void load()} disabled={loading}>Refresh</button>
      </div>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="admin-empty">Loading seller applications...</p> : sellers.length === 0 ? (
        <div className="admin-empty"><strong>You&apos;re all caught up.</strong><span>There are no pending seller applications right now.</span></div>
      ) : (
        <div className="admin-application-list">
          {sellers.map((seller) => (
            <article className="admin-application" key={seller.id}>
              <div className="admin-application-details">
                <strong>{seller.display_name}</strong>
                <span>{seller.email}</span>
                <small>Applied {new Date(seller.created_at).toLocaleDateString()}</small>
              </div>
              <div className="admin-application-actions">
                <button type="button" className="admin-approve-button" disabled={busyId !== null} onClick={() => void review(seller.id, "approve")}>{busyId === seller.id ? "Working..." : "Approve"}</button>
                <button type="button" className="admin-reject-button" disabled={busyId !== null} onClick={() => void review(seller.id, "reject")}>Reject</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
