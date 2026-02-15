import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { VinReportData } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: unlocks } = await supabase
    .from("user_unlocks")
    .select("*, vin_reports(*)")
    .eq("user_id", user.id)
    .order("unlocked_at", { ascending: false });

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold">My Reports</h1>
      <p className="mt-1 text-muted-foreground">
        VINs you have previously checked
      </p>

      <div className="mt-8 space-y-4">
        {!unlocks || unlocks.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                You haven&apos;t checked any VINs yet.
              </p>
              <Link
                href="/"
                className="mt-2 inline-block text-primary underline"
              >
                Search for a VIN
              </Link>
            </CardContent>
          </Card>
        ) : (
          unlocks.map((unlock) => {
            const report = unlock.vin_reports;
            const data = report?.data as VinReportData | undefined;

            return (
              <Link key={unlock.id} href={`/report/${unlock.vin}`}>
                <Card className="transition-colors hover:bg-muted/50">
                  <CardContent className="flex items-center justify-between py-4">
                    <div>
                      <p className="font-mono font-medium">{unlock.vin}</p>
                      {data && (
                        <p className="text-sm text-muted-foreground">
                          {data.year} {data.make} {data.model} {data.trim}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {data && (
                        <Badge
                          variant={
                            data.overall_score >= 80 ? "default" : "destructive"
                          }
                        >
                          Score: {data.overall_score}
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {new Date(unlock.unlocked_at).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
