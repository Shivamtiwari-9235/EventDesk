"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/browser";

export default function EventStatusControl({ eventId, status, ticketCount }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const published = status === "published";
  const canChangeStatus = ["draft", "published", "closed"].includes(status);

  async function updateStatus() {
    setMessage("");
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("events")
        .update({ status: published ? "closed" : "published" })
        .eq("id", eventId);
      if (error) {
        setMessage("We couldn't update the event. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setMessage("We couldn't update the event right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        variant={published ? "outline" : "primary"}
        size="sm"
        loading={loading}
        disabled={!canChangeStatus || (!published && ticketCount === 0)}
        onClick={updateStatus}
        title={canChangeStatus && !published && ticketCount === 0 ? "Add a ticket type before publishing." : undefined}
      >
        {!canChangeStatus ? "Unavailable" : published ? "Close registrations" : status === "closed" ? "Reopen registrations" : "Publish event"}
      </Button>
      {message && <p role="alert" className="max-w-56 text-right text-[11px] text-danger">{message}</p>}
      {canChangeStatus && !published && ticketCount === 0 && <p className="max-w-56 text-right text-[11px] text-ink-muted">Add a ticket type before publishing.</p>}
    </div>
  );
}
