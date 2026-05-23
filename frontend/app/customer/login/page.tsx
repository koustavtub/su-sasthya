import { Suspense } from "react";
import { CustomerAuthProvider } from "@/components/customer/CustomerAuthProvider";
import { CustomerAuthGuard } from "@/components/customer/CustomerAuthGuard";
import CustomerLoginPage from "./CustomerLoginPage";

export const metadata = {
  title: "Citizen Login — Su Swasthya",
  description: "Register or log in to book OPD appointments and access your health records.",
};

export default function Page() {
  return (
    <CustomerAuthProvider>
      <CustomerAuthGuard>
        <Suspense>
          <CustomerLoginPage />
        </Suspense>
      </CustomerAuthGuard>
    </CustomerAuthProvider>
  );
}
