import { StatusAlert } from "@/components/ui/Alert";

export function ErrorBanner({ message }: { message: string }) {
  return (
    <StatusAlert variant="destructive" title="Error" className="mb-6">
      {message}
    </StatusAlert>
  );
}
