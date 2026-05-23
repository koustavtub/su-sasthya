import PatientDetailClient from "./PatientDetailClient";

export async function generateStaticParams() {
  return [{ id: "_" }];
}

export default function PatientDetailPage() {
  return <PatientDetailClient />;
}
