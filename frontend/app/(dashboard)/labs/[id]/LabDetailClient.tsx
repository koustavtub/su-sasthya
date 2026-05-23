"use client";

import { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { toast } from "sonner";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/Input";
import { LoadingState } from "@/components/ui/Loading";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "ordered", label: "Ordered" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function LabDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [results, setResults] = useState("");

  const fetchReport = useCallback(async () => {
    const report = await api.labReports.get(id);
    setStatus(report.status);
    setResults(report.results ? JSON.stringify(report.results, null, 2) : "");
    return report;
  }, [id]);

  const { data: report, loading, error: loadError, reload } = useAsync(fetchReport, [id]);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      let parsedResults: Record<string, unknown> | undefined;
      if (results.trim()) {
        parsedResults = JSON.parse(results) as Record<string, unknown>;
      }
      await api.labReports.updateStatus(id, { status, results: parsedResults });
      toast.success("Lab report updated");
      reload();
    } catch (err) {
      if (err instanceof SyntaxError) {
        setError("Results must be valid JSON");
      } else {
        setError(err instanceof ApiClientError ? err.message : "Failed to update");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;
  if (loadError) return <ErrorBanner message={loadError} />;
  if (!report) return <ErrorBanner message="Lab report not found" />;

  return (
    <div>
      <PageHeader
        title={`Lab: ${report.test_code}`}
        description={`Report ID: ${report.id}`}
        actions={
          <Link href="/labs" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
            Back to list
          </Link>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardTitle>Report Details</CardTitle>
          <CardDescription className="mb-4">Order information</CardDescription>
          <dl className="space-y-3 text-sm">
            <Row label="Status">
              <Badge variant={statusBadgeVariant(report.status)}>
                {report.status.replace("_", " ")}
              </Badge>
            </Row>
            <Row label="Patient ID" value={report.patient_id} mono />
            <Row label="Ordered At" value={formatDateTime(report.ordered_at)} />
            {report.completed_at && (
              <Row label="Completed At" value={formatDateTime(report.completed_at)} />
            )}
          </dl>
        </Card>

        <Card>
          <CardTitle>Update Status</CardTitle>
          <CardDescription className="mb-4">Change workflow status and enter results</CardDescription>
          <form onSubmit={handleUpdate} className="space-y-4">
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={STATUS_OPTIONS}
            />
            <Textarea
              label="Results (JSON)"
              placeholder='{"hemoglobin": "14.2 g/dL"}'
              value={results}
              onChange={(e) => setResults(e.target.value)}
              className="font-mono text-xs"
            />
            <Button type="submit" disabled={saving}>
              {saving ? "Updating..." : "Update Report"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  children,
}: {
  label: string;
  value?: string;
  mono?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-center">
      <dt className="text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className={`text-zinc-900 dark:text-zinc-50 font-medium ${mono ? "font-mono text-xs" : ""}`}>
        {children ?? value}
      </dd>
    </div>
  );
}
