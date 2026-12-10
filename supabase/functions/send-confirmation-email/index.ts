import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
  try {
    const { to, attendeeName, eventTitle, eventDate, venue, ticketName, registrationCode } = await req.json();
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const from = Deno.env.get("EMAIL_FROM") ?? "EventDesk <noreply@example.com>";
    if (!resendKey) return new Response(JSON.stringify({ skipped: true }), { status: 200 });

    const html = `
      <div style="background:#FAF7F2;padding:32px;font-family:Georgia,serif;color:#1B1A17;">
        <div style="max-width:520px;margin:0 auto;background:#FFFDF9;border:1px solid #1B1A17;padding:28px;border-radius:8px;">
          <p style="font-family:monospace;font-size:11px;color:#D9532B;text-transform:uppercase;">Registration Confirmed</p>
          <h1 style="margin:8px 0 12px;font-size:26px;">${eventTitle}</h1>
          <p style="font-family:sans-serif;font-size:14px;color:#5C5852;">Hi ${attendeeName}, your free <strong>${ticketName}</strong> is confirmed.</p>
          <hr style="border:none;border-top:1px dashed #B8B0A2;margin:20px 0;" />
          <p style="font-family:sans-serif;font-size:13px;"><strong>Date:</strong> ${eventDate}<br/><strong>Location:</strong> ${venue}</p>
          <p style="font-family:monospace;font-size:16px;margin-top:16px;">Ticket ID: <strong>${registrationCode}</strong></p>
        </div>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: `Your pass for ${eventTitle} (${registrationCode})`, html }),
    });
    return new Response(JSON.stringify({ sent: res.ok }), { status: res.ok ? 200 : 500 });
  } catch {
    return new Response(JSON.stringify({ sent: false }), { status: 500 });
  }
});
