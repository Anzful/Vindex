import { VinSearchForm } from "@/components/vin-search-form";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-24">
      <div className="space-y-6 text-center">
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
          Know Your Vehicle&apos;s
          <br />
          <span className="text-primary">Full History</span>
        </h1>
        <p className="mx-auto max-w-xl text-lg text-muted-foreground">
          Enter any VIN to instantly access accident records, title history,
          recall information, and more. Make informed decisions before you buy.
        </p>
      </div>
      <div className="mt-10 w-full flex justify-center">
        <VinSearchForm />
      </div>
      <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3 text-center max-w-3xl">
        <div>
          <p className="text-3xl font-bold">17M+</p>
          <p className="text-sm text-muted-foreground">Reports Generated</p>
        </div>
        <div>
          <p className="text-3xl font-bold">50+</p>
          <p className="text-sm text-muted-foreground">Data Sources</p>
        </div>
        <div>
          <p className="text-3xl font-bold">99.8%</p>
          <p className="text-sm text-muted-foreground">Accuracy Rate</p>
        </div>
      </div>
    </div>
  );
}
