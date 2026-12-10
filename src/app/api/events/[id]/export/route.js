import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildCsvDocument } from "@/lib/utils/csv";

export async function GET(_request, { params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: event } = await supabase.from("events").select("id, slug, title").eq("id", id).eq("org_id", user.id).maybeSingle();
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { data: fields } = await supabase.from("form_fields").select("field_key, label").eq("event_id", id).order("position");
  const { data: regs } = await supabase.from("registrations").select("registration_code, attendee_name, attendee_email, attendee_phone, answers, created_at, ticket_categories(name)").eq("event_id", id).order("created_at", { ascending: false });

  const dynamicCols = fields ?? [];
  const headers = ["Registration ID", "Name", "Email", "Phone", "Ticket Category", "Registered At", ...dynamicCols.map((f) => f.label)];
  const rows = (regs ?? []).map((r) => [
    r.registration_code,
    r.attendee_name,
    r.attendee_email,
    r.attendee_phone,
    r.ticket_categories?.name ?? "",
    r.created_at,
    ...dynamicCols.map((f) => r.answers?.[f.field_key] ?? ""),
  ]);

  const csv = buildCsvDocument(headers, rows);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-participants.csv"`,
    },
  });
}
