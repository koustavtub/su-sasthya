import LabDetailClient from "./LabDetailClient";

export async function generateStaticParams() {
  return [{ id: "_" }];
}

export default function LabDetailPage() {
  return <LabDetailClient />;
}
