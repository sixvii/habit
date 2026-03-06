import { Spinner } from "@/components/ui/spinner";

interface FullPageLoaderProps {
  label?: string;
}

export default function FullPageLoader({ label = "Loading..." }: FullPageLoaderProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Spinner className="h-8 w-8" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    </div>
  );
}
