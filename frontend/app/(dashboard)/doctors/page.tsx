"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { LoadingState, EmptyState } from "@/components/ui/Loading";
import { Badge } from "@/components/ui/Badge";
import { doctorName } from "@/lib/format";

export default function DoctorsPage() {
  const [search, setSearch] = useState("");
  const fetchDoctors = useCallback(() => api.doctors.list(), []);
  const { data, loading, error } = useAsync(fetchDoctors, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    if (!q) return data;
    return data.filter(
      (d) =>
        d.employee_code.toLowerCase().includes(q) ||
        doctorName(d).toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q),
    );
  }, [data, search]);

  return (
    <div>
      <PageHeader
        title="Doctors"
        description="Manage doctor roster and departments"
        actions={
          <div className="flex gap-2">
            <LinkButton href="/doctors/shifts" variant="ghost">
              OPD Shifts
            </LinkButton>
            <LinkButton href="/doctors/new">Add Doctor</LinkButton>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="mb-6">
        <Input
          placeholder="Search by code, name, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No doctors found"
          action={<LinkButton href="/doctors/new">Add Doctor</LinkButton>}
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Code</TH>
              <TH>Name</TH>
              <TH>Department</TH>
              <TH>Specialization</TH>
              <TH>Status</TH>
              <TH></TH>
            </TR>
          </THead>
          <TBody>
            {filtered.map((d) => (
              <TR key={d.id}>
                <TD className="font-mono text-xs">{d.employee_code}</TD>
                <TD>{doctorName(d)}</TD>
                <TD>{d.department}</TD>
                <TD>{d.specialization ?? "—"}</TD>
                <TD>
                  <Badge variant={d.is_active ? "success" : "default"}>
                    {d.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TD>
                <TD>
                  <Link
                    href={`/doctors/${d.id}`}
                    className="text-primary dark:text-primary-light hover:underline text-sm"
                  >
                    Edit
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
