import DoctorDetailClient from "./DoctorDetailClient";

export async function generateStaticParams() {
  return [{ id: "_" }];
}

export default function DoctorDetailPage() {
  return <DoctorDetailClient />;
}
