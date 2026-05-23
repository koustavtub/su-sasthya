import { CustomerAuthProvider } from "@/components/customer/CustomerAuthProvider";
import { CustomerAuthGuard } from "@/components/customer/CustomerAuthGuard";
import { CustomerShell } from "@/components/customer/CustomerShell";

export const metadata = {
  title: "Su Swasthya — Citizen Portal",
  description: "Book OPD appointments and access your health records across West Bengal government hospitals.",
};

export default function CustomerPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerAuthProvider>
      <CustomerAuthGuard>
        <CustomerShell>{children}</CustomerShell>
      </CustomerAuthGuard>
    </CustomerAuthProvider>
  );
}
