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
import { formatDate, patientName } from "@/lib/format";

export default function PatientsPage() {
  const [search, setSearch] = useState("");
  const fetchPatients = useCallback(() => api.patients.list(), []);
  const { data, loading, error } = useAsync(fetchPatients, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.toLowerCase();
    if (!q) return data;
    return data.filter(
      (p) =>
        p.mrn.toLowerCase().includes(q) ||
        patientName(p).toLowerCase().includes(q) ||
        p.phone?.includes(q) ||
        p.email?.toLowerCase().includes(q),
    );
  }, [data, search]);

  return (
    <div>
      <PageHeader
        title="Patients"
        description="Search and manage patient records"
        actions={<LinkButton href="/patients/new">Register Patient</LinkButton>}
      />

      {error && <ErrorBanner message={error} />}

      <div className="mb-6">
        <Input
          placeholder="Search by MRN, name, phone, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No patients found"
          description={search ? "Try a different search term" : "Register your first patient to get started"}
          action={!search ? <LinkButton href="/patients/new">Register Patient</LinkButton> : undefined}
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>MRN</TH>
              <TH>Name</TH>
              <TH>Date of Birth</TH>
              <TH>Gender</TH>
              <TH>Phone</TH>
              <TH></TH>
            </TR>
          </THead>
          <TBody>
            {filtered.map((p) => (
              <TR key={p.id}>
                <TD className="font-mono text-xs">{p.mrn}</TD>
                <TD>{patientName(p)}</TD>
                <TD>{formatDate(p.date_of_birth)}</TD>
                <TD className="capitalize">{p.gender}</TD>
                <TD>{p.phone ?? "—"}</TD>
                <TD>
                  <Link
                    href={`/patients/${p.id}`}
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
