import OtDetailClient from "./OtDetailClient";

export async function generateStaticParams() {
  return [{ id: "_" }];
}

export default function OtDetailPage() {
  return <OtDetailClient />;
}
