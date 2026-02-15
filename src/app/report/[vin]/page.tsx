import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { VinReportData } from "@/lib/types";

interface ReportPageProps {
  params: Promise<{ vin: string }>;
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { vin } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: report } = await supabase
    .from("vin_reports")
    .select("*")
    .eq("vin", vin.toUpperCase())
    .maybeSingle();

  if (!report) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Report Not Found</h1>
        <p className="mt-2 text-muted-foreground">
          No report found for VIN: {vin}. Please search from the home page.
        </p>
      </div>
    );
  }

  const data = report.data as VinReportData;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              {data.year} {data.make} {data.model} {data.trim}
            </h1>
            <p className="mt-1 font-mono text-muted-foreground">VIN: {data.vin}</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{data.overall_score}</div>
            <Badge
              variant={data.overall_score >= 80 ? "default" : "destructive"}
            >
              {data.overall_score >= 80 ? "Good" : "Fair"}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Vehicle Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <DetailRow label="Engine" value={data.engine} />
            <DetailRow label="Transmission" value={data.transmission} />
            <DetailRow label="Drivetrain" value={data.drivetrain} />
            <DetailRow label="Fuel Type" value={data.fuel_type} />
            <DetailRow
              label="Mileage"
              value={`${data.mileage.toLocaleString()} miles`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              Title History ({data.title_records.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.title_records.length === 0 ? (
              <p className="text-sm text-muted-foreground">No records found</p>
            ) : (
              <div className="space-y-3">
                {data.title_records.map((record, i) => (
                  <div key={i}>
                    {i > 0 && <Separator className="mb-3" />}
                    <div className="flex justify-between text-sm">
                      <span>{record.date}</span>
                      <Badge variant="outline">{record.title_type}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {record.state} — {record.odometer.toLocaleString()} mi
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              Accident Records ({data.accident_records.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.accident_records.length === 0 ? (
              <p className="text-sm text-green-600 font-medium">
                No accidents reported
              </p>
            ) : (
              <div className="space-y-3">
                {data.accident_records.map((record, i) => (
                  <div key={i}>
                    {i > 0 && <Separator className="mb-3" />}
                    <div className="flex justify-between text-sm">
                      <span>{record.date}</span>
                      <Badge
                        variant={
                          record.severity === "Minor"
                            ? "outline"
                            : "destructive"
                        }
                      >
                        {record.severity}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {record.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {record.location}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              Recall Information ({data.recall_records.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.recall_records.length === 0 ? (
              <p className="text-sm text-green-600 font-medium">
                No recalls found
              </p>
            ) : (
              <div className="space-y-3">
                {data.recall_records.map((record, i) => (
                  <div key={i}>
                    {i > 0 && <Separator className="mb-3" />}
                    <p className="text-sm font-medium">{record.component}</p>
                    <p className="text-sm text-muted-foreground">
                      {record.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {record.date} — {record.remedy}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}
