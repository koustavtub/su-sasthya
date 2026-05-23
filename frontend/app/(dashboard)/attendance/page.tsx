"use client";

import { useCallback, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { toast } from "sonner";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DatePicker } from "@/components/ui/DatePicker";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { LoadingState, EmptyState } from "@/components/ui/Loading";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";

export default function AttendancePage() {
  const fetchAttendance = useCallback(() => api.attendance.list(), []);
  const { data, loading, error, reload } = useAsync(fetchAttendance, []);
  const [actionError, setActionError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ staff_id: "", shift_date: today });

  async function handleCheckIn() {
    setActing(true);
    setActionError(null);
    try {
      await api.attendance.checkIn(form.staff_id, form.shift_date);
      toast.success("Checked in successfully");
      reload();
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Check-in failed");
    } finally {
      setActing(false);
    }
  }

  async function handleCheckOut() {
    setActing(true);
    setActionError(null);
    try {
      await api.attendance.checkOut(form.staff_id, form.shift_date);
      toast.success("Checked out successfully");
      reload();
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Check-out failed");
    } finally {
      setActing(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Staff Attendance"
        description="Check-in and check-out kiosk"
      />

      {(error || actionError) && <ErrorBanner message={error ?? actionError!} />}

      <Card className="max-w-md mb-8">
        <CardTitle>Attendance Kiosk</CardTitle>
        <CardDescription className="mb-4">
          Enter staff UUID and shift date. Staff records must exist in the database.
        </CardDescription>
        <div className="space-y-4">
          <Input
            label="Staff ID (UUID)"
            required
            placeholder="Staff UUID from database"
            value={form.staff_id}
            onChange={(e) => setForm({ ...form, staff_id: e.target.value })}
          />
          <DatePicker
            label="Shift Date"
            required
            value={form.shift_date}
            onChange={(shift_date) => setForm({ ...form, shift_date })}
          />
          <div className="flex gap-2">
            <Button type="button" onClick={handleCheckIn} disabled={acting || !form.staff_id}>
              Check In
            </Button>
            <Button type="button" variant="secondary" onClick={handleCheckOut} disabled={acting || !form.staff_id}>
              Check Out
            </Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <LoadingState />
      ) : !data?.length ? (
        <EmptyState title="No attendance records" />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Staff ID</TH>
              <TH>Shift Date</TH>
              <TH>Check In</TH>
              <TH>Check Out</TH>
              <TH>Status</TH>
            </TR>
          </THead>
          <TBody>
            {data.map((a) => (
              <TR key={a.id}>
                <TD className="font-mono text-xs">{a.staff_id.slice(0, 8)}…</TD>
                <TD>{a.shift_date}</TD>
                <TD>{formatDateTime(a.check_in)}</TD>
                <TD>{a.check_out ? formatDateTime(a.check_out) : "—"}</TD>
                <TD>
                  <Badge variant={statusBadgeVariant(a.status)}>
                    {a.status.replace("_", " ")}
                  </Badge>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}
