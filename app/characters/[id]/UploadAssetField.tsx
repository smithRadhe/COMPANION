"use client";

import { useState } from "react";

export default function UploadAssetField({ characterId, targetField, label }: { characterId: string; targetField: string; label: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true); setMessage("Uploading securely…");
    try {
      const body = new FormData(); body.set("file", file);
      const response = await fetch(`/api/characters/${characterId}/upload`, { method: "POST", body });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error || "Upload failed.");
      const form = document.querySelector("form[data-character-profile]");
      const field = form?.querySelector(`[name="${targetField}"]`) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!field) throw new Error("The matching profile field was not found.");
      if (targetField === "mediaUrls") {
        let urls: string[] = [];
        try { const parsed = JSON.parse(field.value || "[]"); if (Array.isArray(parsed)) urls = parsed.filter((x): x is string => typeof x === "string"); } catch { /* replace invalid JSON */ }
        field.value = JSON.stringify([...urls, result.url].slice(0, 30), null, 2);
      } else field.value = result.url;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      field.dispatchEvent(new Event("change", { bubbles: true }));
      setMessage("Upload complete. Save the profile to keep this link.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Upload failed."); }
    finally { setBusy(false); }
  }
  return <label className="block text-xs font-medium text-[#54656f]">{label}
    <input type="file" accept="image/*,audio/*,video/*" disabled={busy} onChange={(event) => { void upload(event.target.files?.[0]); event.currentTarget.value = ""; }} className="mt-1 block w-full text-xs" />
    {message && <span className="mt-1 block" aria-live="polite">{message}</span>}
  </label>;
}
