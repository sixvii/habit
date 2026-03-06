import { Spinner } from "@/components/ui/spinner";
import { useNavigation } from "react-router-dom";

export default function RouteProgress() {
  const navigation = useNavigation();
  const isLoading = navigation.state !== "idle";

  return (
    <div
      className={`fixed top-3 right-3 z-[120] transition-opacity duration-200 ${
        isLoading ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      aria-hidden={!isLoading}
    >
      <div className="flex items-center gap-2 rounded-full border border-border bg-background/95 px-3 py-1.5 shadow-sm backdrop-blur-sm">
        <Spinner className="h-4 w-4 text-foreground" />
        <span className="text-xs font-medium text-foreground">Loading</span>
      </div>
    </div>
  );
}
