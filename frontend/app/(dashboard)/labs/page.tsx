"use client";

import { useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { LoadingState, EmptyState } from "@/components/ui/Loading";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";

export default function LabsPage() {
  const fetchLabs = useCallback(() => api.labReports.list(), []);
  const { data, loading, error } = useAsync(fetchLabs, []);

  return (
    <div>
      <PageHeader
        title="Lab Reports"
        description="View and manage laboratory orders"
        actions={<LinkButton href="/labs/new">New Lab Order</LinkButton>}
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <LoadingState />
      ) : !data?.length ? (
        <EmptyState
          title="No lab reports"
          action={<LinkButton href="/labs/new">New Lab Order</LinkButton>}
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Test Code</TH>
              <TH>Patient ID</TH>
              <TH>Status</TH>
              <TH>Ordered At</TH>
              <TH></TH>
            </TR>
          </THead>
          <TBody>
            {data.map((r) => (
              <TR key={r.id}>
                <TD className="font-mono text-xs">{r.test_code}</TD>
                <TD className="font-mono text-xs">{r.patient_id.slice(0, 8)}…</TD>
                <TD>
                  <Badge variant={statusBadgeVariant(r.status)}>
                    {r.status.replace("_", " ")}
                  </Badge>
                </TD>
                <TD>{formatDateTime(r.ordered_at)}</TD>
                <TD>
                  <Link
                    href={`/labs/${r.id}`}
                    className="text-primary dark:text-primary-light hover:underline text-sm"
                  >
                    View
                  </Link>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}
