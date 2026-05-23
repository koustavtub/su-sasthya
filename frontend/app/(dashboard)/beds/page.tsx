"use client";

import { useCallback, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { toast } from "sonner";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { LoadingState, EmptyState } from "@/components/ui/Loading";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { patientName } from "@/lib/format";

export default function BedsPage() {
  const fetchData = useCallback(async () => {
    const [beds, summary, patients] = await Promise.all([
      api.beds.list(),
      api.beds.summary(),
      api.patients.list(),
    ]);
    return { beds, summary, patients };
  }, []);

  const { data, loading, error, reload } = useAsync(fetchData, []);
  const [actionError, setActionError] = useState<string | null>(null);
  const [assignBedId, setAssignBedId] = useState<string | null>(null);
  const [patientId, setPatientId] = useState("");
  const [acting, setActing] = useState(false);

  async function handleAssign(bedId: string) {
    if (!patientId) return;
    setActing(true);
    setActionError(null);
    try {
      await api.beds.assign(bedId, patientId);
      toast.success("Bed assigned successfully");
      setAssignBedId(null);
      setPatientId("");
      reload();
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Failed to assign bed");
    } finally {
      setActing(false);
    }
  }

  async function handleDischarge(bedId: string) {
    setActing(true);
    setActionError(null);
    try {
      await api.beds.discharge(bedId);
      toast.success("Patient discharged from bed");
      reload();
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Failed to discharge");
    } finally {
      setActing(false);
    }
  }

  if (loading) return <LoadingState message="Loading bed board..." />;
  if (error) return <ErrorBanner message={error} />;

  const { beds, summary, patients } = data!;

  return (
    <div>
      <PageHeader
        title="Bed Management"
        description="Ward occupancy and bed assignments"
      />

      {actionError && <ErrorBanner message={actionError} />}

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
        <SummaryCard label="Total" value={summary.total_beds} />
        <SummaryCard label="Available" value={summary.available_beds} variant="success" />
        <SummaryCard label="Occupied" value={summary.occupied_beds} variant="info" />
        <SummaryCard label="Maintenance" value={summary.maintenance_beds} variant="warning" />
        <SummaryCard label="Reserved" value={summary.reserved_beds} variant="default" />
      </div>

      {beds.length === 0 ? (
        <EmptyState title="No beds configured" description="Beds must be seeded in the database" />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Ward</TH>
              <TH>Room</TH>
              <TH>Bed</TH>
              <TH>Status</TH>
              <TH>Actions</TH>
            </TR>
          </THead>
          <TBody>
            {beds.map((bed) => (
              <TR key={bed.id}>
                <TD>{bed.ward}</TD>
                <TD>{bed.room_number}</TD>
                <TD>{bed.bed_number}</TD>
                <TD>
                  <Badge variant={statusBadgeVariant(bed.status)}>{bed.status}</Badge>
                </TD>
                <TD>
                  {bed.status === "available" ? (
                    assignBedId === bed.id ? (
                      <div className="flex items-center gap-2">
                        <Select
                          value={patientId}
                          onChange={(e) => setPatientId(e.target.value)}
                          options={[
                            { value: "", label: "Select patient..." },
                            ...patients.map((p) => ({
                              value: p.id,
                              label: patientName(p),
                            })),
                          ]}
                          className="min-w-[160px]"
                        />
                        <Button size="sm" disabled={acting || !patientId} onClick={() => handleAssign(bed.id)}>
                          Assign
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setAssignBedId(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => setAssignBedId(bed.id)}>
                        Assign Patient
                      </Button>
                    )
                  ) : bed.status !== "maintenance" ? (
                    <Button size="sm" variant="ghost" disabled={acting} onClick={() => handleDischarge(bed.id)}>
                      Discharge
                    </Button>
                  ) : (
                    <span className="text-zinc-400 text-sm">—</span>
                  )}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  variant = "default",
}: {
  label: string;
  value: number;
  variant?: "default" | "success" | "info" | "warning";
}) {
  return (
    <Card className="text-center py-4">
      <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{value}</p>
      <Badge variant={variant} className="mt-2">{label}</Badge>
    </Card>
  );
}
