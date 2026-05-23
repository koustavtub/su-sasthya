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

export default function OtPage() {
  const fetchCases = useCallback(() => api.ot.list(), []);
  const { data, loading, error } = useAsync(fetchCases, []);

  return (
    <div>
      <PageHeader
        title="Operating Theater"
        description="Surgery schedule and case management"
        actions={<LinkButton href="/ot/new">Schedule Surgery</LinkButton>}
      />

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <LoadingState />
      ) : !data?.length ? (
        <EmptyState
          title="No OT cases scheduled"
          action={<LinkButton href="/ot/new">Schedule Surgery</LinkButton>}
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Procedure</TH>
              <TH>OT Room</TH>
              <TH>Scheduled</TH>
              <TH>Status</TH>
              <TH></TH>
            </TR>
          </THead>
          <TBody>
            {data.map((c) => (
              <TR key={c.id}>
                <TD>{c.procedure_name}</TD>
                <TD>{c.ot_room}</TD>
                <TD>
                  {formatDateTime(c.scheduled_start)} –{" "}
                  {formatDateTime(c.scheduled_end).split(", ").pop()}
                </TD>
                <TD>
                  <Badge variant={statusBadgeVariant(c.status)}>{c.status}</Badge>
                </TD>
                <TD>
                  <Link
                    href={`/ot/${c.id}`}
                    className="text-primary dark:text-primary-light hover:underline text-sm"
                  >
                    Manage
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
