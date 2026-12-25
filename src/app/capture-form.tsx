"use client";

import { useState } from "react";
import { whatsappMessage, whatsappNumber } from "@/config";

export default function CaptureForm() {
  const [name, setName] = useState("");
  const [anchor, setAnchor] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    setError("");
    setSubmitting(true);

    // Best-effort: don't block the handoff to WhatsApp on the webhook call.
    fetch("/api/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        anchor: anchor.trim(),
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {
      /* capture is best-effort; the WhatsApp handoff below always happens */
    });

    const text = encodeURIComponent(whatsappMessage(name, anchor));
    window.location.href = `https://wa.me/${whatsappNumber}?text=${text}`;
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Let's stay in touch</h2>
      <p className="hint">Drop your name and I'll ping you on WhatsApp.</p>

      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Jane Doe"
        autoComplete="name"
        required
      />

      <label htmlFor="anchor">LinkedIn or company (optional)</label>
      <input
        id="anchor"
        value={anchor}
        onChange={(e) => setAnchor(e.target.value)}
        placeholder="linkedin.com/in/janedoe"
      />

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Opening WhatsApp…" : "Send & open WhatsApp"}
      </button>
    </form>
  );
}
