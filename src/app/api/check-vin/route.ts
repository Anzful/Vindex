import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { mockVinAuditFetch } from "@/lib/mock-vinaudit";
import { NextResponse } from "next/server";

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/i;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const vin = (body.vin as string)?.toUpperCase().trim();

    if (!vin || !VIN_REGEX.test(vin)) {
      return NextResponse.json(
        { error: "Invalid VIN. Must be 17 alphanumeric characters." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Check if user already unlocked this VIN
    const { data: existingUnlock } = await admin
      .from("user_unlocks")
      .select("id")
      .eq("user_id", user.id)
      .eq("vin", vin)
      .maybeSingle();

    // Check if report exists in cache
    const { data: cachedReport } = await admin
      .from("vin_reports")
      .select("*")
      .eq("vin", vin)
      .maybeSingle();

    if (cachedReport && existingUnlock) {
      // User already has access — return cached data
      return NextResponse.json({ report: cachedReport });
    }

    if (cachedReport && !existingUnlock) {
      // Report exists but user hasn't unlocked it yet
      // Simulate payment success, create unlock record
      const { error: unlockError } = await admin
        .from("user_unlocks")
        .insert({ user_id: user.id, vin });

      if (unlockError) {
        return NextResponse.json(
          { error: "Failed to record unlock" },
          { status: 500 }
        );
      }

      return NextResponse.json({ report: cachedReport });
    }

    // Report not in cache — fetch from mock VinAudit API
    const reportData = mockVinAuditFetch(vin);

    // Save to vin_reports cache
    const { error: insertReportError } = await admin
      .from("vin_reports")
      .insert({ vin, data: reportData });

    if (insertReportError) {
      return NextResponse.json(
        { error: "Failed to cache report" },
        { status: 500 }
      );
    }

    // Create unlock record
    const { error: unlockError } = await admin
      .from("user_unlocks")
      .insert({ user_id: user.id, vin });

    if (unlockError) {
      return NextResponse.json(
        { error: "Failed to record unlock" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      report: { vin, data: reportData, created_at: new Date().toISOString() },
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
