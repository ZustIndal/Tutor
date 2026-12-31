"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  Download,
  GraduationCap,
  IndianRupee,
  ListChecks,
  UserCheck,
} from "lucide-react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import {
  DailySessionResource,
  listDailySessionResources,
  subscribeDailySessionResources,
} from "@/modules/classroom/session-archive";
import { buildUnifiedAttendanceRecords } from "@/lib/attendance";
import { AttendanceRecordsView } from "@/modules/attendance/AttendanceRecordsView";
import {
  loadPayoutOverrides,
  PayoutOverrideMap,
  subscribePayoutOverrides,
} from "@/modules/admin/attendance-overrides";
import { cn, exportToCsv } from "@/lib/utils";

type PayrollSubTab = "teachers" | "students" | "ledger";

const RATES_STORAGE_KEY = "mentorarc:billing-rates:v1";

interface BillingRates {
  tutorRatePerClass: number;
  studentRatePerClass: number;
  countLateAsBillable: boolean;
}

const DEFAULT_RATES: BillingRates = {
  tutorRatePerClass: 500,
  studentRatePerClass: 800,
  countLateAsBillable: true,
};

const formatINR = (amount: number) =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;

export function AdminAttendancePayroll() {
  const { accounts, lectures } = usePlatformData();
  const [liveArchives, setLiveArchives] = useState<DailySessionResource[]>([]);
  const [payoutOverrides, setPayoutOverrides] = useState<PayoutOverrideMap>({});
  const [subTab, setSubTab] = useState<PayrollSubTab>("teachers");
  const [rates, setRates] = useState<BillingRates>(DEFAULT_RATES);

  useEffect(() => {
    const sync = () => setLiveArchives(listDailySessionResources());
    sync();
    return subscribeDailySessionResources(sync);
  }, []);

  useEffect(() => {
    const sync = () => setPayoutOverrides(loadPayoutOverrides());
    sync();
    return subscribePayoutOverrides(sync);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BillingRates>;
        setRates({
          tutorRatePerClass:
            typeof parsed.tutorRatePerClass === "number" &&
            parsed.tutorRatePerClass >= 0
              ? parsed.tutorRatePerClass
              : DEFAULT_RATES.tutorRatePerClass,
          studentRatePerClass:
            typeof parsed.studentRatePerClass === "number" &&
            parsed.studentRatePerClass >= 0
              ? parsed.studentRatePerClass
              : DEFAULT_RATES.studentRatePerClass,
          countLateAsBillable:
            typeof parsed.countLateAsBillable === "boolean"
              ? parsed.countLateAsBillable
              : DEFAULT_RATES.countLateAsBillable,
        });
      }
    } catch {
      // Ignore storage errors safely
    }
  }, []);

  const updateRates = (patch: Partial<BillingRates>) => {
    setRates((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const allRecords = useMemo(
    () =>
      buildUnifiedAttendanceRecords({
        role: "admin",
        lectures,
        liveArchives,
        accounts,
      }),
    [lectures, liveArchives, accounts]
  );

  // ALL appointed (active) teachers — even those with 0 logged classes yet
  const teacherRows = useMemo(() => {
    const appointed = accounts.filter(
      (a) => a.role === "tutor" && a.status === "active"
    );
    const byName = new Map(
      appointed.map((t) => [
        t.name.trim().toLowerCase(),
        {
          id: t.id,
          name: t.name,
          email: t.email,
          subjects: t.subjects?.join(", ") || "General",
          assignedCount: accounts.filter(
            (s) =>
              s.role === "student" &&
              (s.assignedTutorId === t.id ||
                s.assignedTutorName?.trim().toLowerCase() ===
                  t.name.trim().toLowerCase())
          ).length,
          present: 0,
          late: 0,
          absent: 0,
          absentPayable: 0,
          studentNames: new Set<string>(),
        },
      ])
    );

    // Include any historical tutor names found in records so no billable class is missed
    for (const rec of allRecords) {
      const key = rec.tutorName.trim().toLowerCase();
      const row = byName.get(key) ?? {
        id: "EXT",
        name: rec.tutorName,
        email: "Record only",
        subjects: rec.subject,
        assignedCount: 0,
        present: 0,
        late: 0,
        absent: 0,
        absentPayable: 0,
        studentNames: new Set<string>(),
      };
      if (rec.status === "Present") row.present += 1;
      else if (rec.status === "Late") row.late += 1;
      else {
        row.absent += 1;
        if (payoutOverrides[rec.id]) row.absentPayable += 1;
      }
      row.studentNames.add(rec.studentName);
      byName.set(key, row);
    }

    return Array.from(byName.values())
      .map((r) => {
        const total = r.present + r.late + r.absent;
        const billable =
          r.present + (rates.countLateAsBillable ? r.late : 0) + r.absentPayable;
        return {
          ...r,
          total,
          billable,
          payout: billable * rates.tutorRatePerClass,
          studentsList: Array.from(r.studentNames).sort(),
        };
      })
      .sort((a, b) => b.billable - a.billable || a.name.localeCompare(b.name));
  }, [accounts, allRecords, rates, payoutOverrides]);

  // ALL registered students — even those with 0 logged classes yet
  const studentRows = useMemo(() => {
    const registered = accounts.filter((a) => a.role === "student");
    const byName = new Map(
      registered.map((s) => [
        s.name.trim().toLowerCase(),
        {
          id: s.id,
          name: s.name,
          email: s.email,
          grade: s.grade ?? "Enrolled",
          assignedTutor: s.assignedTutorName ?? "Unassigned",
          present: 0,
          late: 0,
          absent: 0,
        },
      ])
    );

    for (const rec of allRecords) {
      const key = rec.studentName.trim().toLowerCase();
      const row = byName.get(key) ?? {
        id: rec.studentId ?? "EXT",
        name: rec.studentName,
        email: "Record only",
        grade: rec.subject,
        assignedTutor: rec.tutorName,
        present: 0,
        late: 0,
        absent: 0,
      };
      if (rec.status === "Present") row.present += 1;
      else if (rec.status === "Late") row.late += 1;
      else row.absent += 1;
      byName.set(key, row);
    }

    return Array.from(byName.values())
      .map((r) => {
        const total = r.present + r.late + r.absent;
        const billable =
          r.present + (rates.countLateAsBillable ? r.late : 0);
        const ratePercent =
          total > 0 ? Math.round(((r.present + r.late) / total) * 100) : null;
        return {
          ...r,
          total,
          billable,
          ratePercent,
          billing: billable * rates.studentRatePerClass,
        };
      })
      .sort((a, b) => b.billable - a.billable || a.name.localeCompare(b.name));
  }, [accounts, allRecords, rates]);

  const totals = useMemo(() => {
    const totalBillable = teacherRows.reduce((sum, r) => sum + r.billable, 0);
    const totalPayout = teacherRows.reduce((sum, r) => sum + r.payout, 0);
    const totalBilling = studentRows.reduce((sum, r) => sum + r.billing, 0);
    return {
      appointedTeachers: accounts.filter(
        (a) => a.role === "tutor" && a.status === "active"
      ).length,
      registeredStudents: accounts.filter((a) => a.role === "student").length,
      totalBillable,
      totalPayout,
      totalBilling,
      margin: totalBilling - totalPayout,
    };
  }, [accounts, teacherRows, studentRows]);

  const handleExportTeachers = () => {
    exportToCsv(
      "mentorarc-teacher-payout-attendance.csv",
      [
        "Tutor ID",
        "Teacher Name",
        "Email",
        "Subjects",
        "Assigned Students",
        "Present",
        "Late",
        "Absent",
        "Absent Payable (Override)",
        "Total Logged",
        "Billable Classes",
        "Rate/Class (INR)",
        "Est. Payout (INR)",
      ],
      teacherRows.map((r) => [
        r.id,
        r.name,
        r.email,
        r.subjects,
        r.assignedCount,
        r.present,
        r.late,
        r.absent,
        r.absentPayable,
        r.total,
        r.billable,
        rates.tutorRatePerClass,
        r.payout,
      ])
    );
  };

  const handleExportStudents = () => {
    exportToCsv(
      "mentorarc-student-billing-attendance.csv",
      [
        "Student ID",
        "Student Name",
        "Grade",
        "Assigned Teacher",
        "Present",
        "Late",
        "Absent",
        "Total Logged",
        "Attendance %",
        "Billable Classes",
        "Fee/Class (INR)",
        "Est. Billing (INR)",
      ],
      studentRows.map((r) => [
        r.id,
        r.name,
        r.grade,
        r.assignedTutor,
        r.present,
        r.late,
        r.absent,
        r.total,
        r.ratePercent !== null ? `${r.ratePercent}%` : "0%",
        r.billable,
        rates.studentRatePerClass,
        r.billing,
      ])
    );
  };

  return (
    <div className="space-y-5">
      {/* 1. Billing / Cost Rate Settings + Totals */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141226]">
              <Calculator className="h-4 w-4 text-[#4F46E5]" />
              Attendance &amp; Cost Calculation Ledger
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Shows <strong>every appointed teacher</strong> and{" "}
              <strong>every registered student</strong> (even with 0 classes)
              for accurate payout &amp; billing calculation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700">
              <span>Tutor ₹/class</span>
              <input
                type="number"
                min={0}
                value={rates.tutorRatePerClass}
                onChange={(e) =>
                  updateRates({
                    tutorRatePerClass: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-right font-bold tabular-nums outline-none focus:border-[#4F46E5]"
              />
            </label>

            <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700">
              <span>Student ₹/class</span>
              <input
                type="number"
                min={0}
                value={rates.studentRatePerClass}
                onChange={(e) =>
                  updateRates({
                    studentRatePerClass: Math.max(
                      0,
                      Number(e.target.value) || 0
                    ),
                  })
                }
                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-right font-bold tabular-nums outline-none focus:border-[#4F46E5]"
              />
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={rates.countLateAsBillable}
                onChange={(e) =>
                  updateRates({ countLateAsBillable: e.target.checked })
                }
                className="h-3.5 w-3.5 accent-[#4F46E5]"
              />
              <span>Bill Late</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#4338CA]">
              <span>Appointed Teachers</span>
              <UserCheck className="h-4 w-4" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#141226] tabular-nums">
              {totals.appointedTeachers}
            </p>
            <p className="text-[11px] text-slate-600 tabular-nums">
              {totals.totalBillable} billable classes total
            </p>
          </div>

          <div className="rounded-xl border border-sky-200/80 bg-sky-50/50 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#0369A1]">
              <span>Registered Students</span>
              <GraduationCap className="h-4 w-4" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#141226] tabular-nums">
              {totals.registeredStudents}
            </p>
            <p className="text-[11px] text-slate-600 tabular-nums">
              {allRecords.length} logged attendance rows
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-800">
              <span>Total Teacher Payout</span>
              <IndianRupee className="h-4 w-4" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#141226] tabular-nums">
              {formatINR(totals.totalPayout)}
            </p>
            <p className="text-[11px] text-slate-600 tabular-nums">
              @ {formatINR(rates.tutorRatePerClass)} / billable class
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
              <span>Total Student Billing</span>
              <IndianRupee className="h-4 w-4" />
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-[#141226] tabular-nums">
              {formatINR(totals.totalBilling)}
            </p>
            <p className="text-[11px] font-semibold text-emerald-700 tabular-nums">
              Est. Margin: {formatINR(totals.margin)}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Sub-tabs: All Teachers | All Students | Session Ledger */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("teachers")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              subTab === "teachers"
                ? "bg-[#141226] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Appointed Teachers ({teacherRows.length})
          </button>

          <button
            type="button"
            onClick={() => setSubTab("students")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              subTab === "students"
                ? "bg-[#141226] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Registered Students ({studentRows.length})
          </button>

          <button
            type="button"
            onClick={() => setSubTab("ledger")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors",
              subTab === "ledger"
                ? "bg-[#141226] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Session Ledger ({allRecords.length})
          </button>
        </div>

        {subTab === "teachers" && (
          <button
            type="button"
            onClick={handleExportTeachers}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Export Teacher Payout CSV
          </button>
        )}

        {subTab === "students" && (
          <button
            type="button"
            onClick={handleExportStudents}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-[#0EA5E9]" />
            Export Student Billing CSV
          </button>
        )}
      </div>

      {/* 3. Active Sub-View */}
      {subTab === "teachers" && (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Teacher</th>
                  <th className="px-4 py-3">Assigned</th>
                  <th className="px-4 py-3 text-center">Present</th>
                  <th className="px-4 py-3 text-center">Late</th>
                  <th className="px-4 py-3 text-center">Absent</th>
                  <th className="px-4 py-3 text-center">Billable</th>
                  <th className="px-4 py-3 text-right">Est. Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teacherRows.map((r) => (
                  <tr key={`${r.id}-${r.name}`} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{r.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {r.subjects} · {r.id}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700 tabular-nums">
                      {r.assignedCount} student
                      {r.assignedCount === 1 ? "" : "s"}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-emerald-700 tabular-nums">
                      {r.present}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-amber-700 tabular-nums">
                      {r.late}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-[#F05232] tabular-nums">
                      {r.absent}
                    </td>
                    <td className="px-4 py-3 text-center font-extrabold text-[#4F46E5] tabular-nums">
                      {r.billable}
                      {r.absentPayable > 0 && (
                        <span className="ml-1 rounded bg-emerald-100 px-1 py-0.5 text-[9.5px] font-bold text-emerald-700">
                          +{r.absentPayable} paid
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-slate-900 tabular-nums">
                      {formatINR(r.payout)}
                    </td>
                  </tr>
                ))}
                {teacherRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-xs text-slate-500"
                    >
                      No appointed teachers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === "students" && (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Assigned Teacher</th>
                  <th className="px-4 py-3 text-center">Present</th>
                  <th className="px-4 py-3 text-center">Late</th>
                  <th className="px-4 py-3 text-center">Absent</th>
                  <th className="px-4 py-3 text-center">Rate</th>
                  <th className="px-4 py-3 text-center">Billable</th>
                  <th className="px-4 py-3 text-right">Est. Billing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentRows.map((r) => (
                  <tr key={`${r.id}-${r.name}`} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{r.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {r.grade} · {r.id}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "font-semibold",
                          r.assignedTutor === "Unassigned"
                            ? "text-amber-700"
                            : "text-[#4338CA]"
                        )}
                      >
                        {r.assignedTutor}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-emerald-700 tabular-nums">
                      {r.present}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-amber-700 tabular-nums">
                      {r.late}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-[#F05232] tabular-nums">
                      {r.absent}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-slate-700 tabular-nums">
                      {r.ratePercent !== null ? `${r.ratePercent}%` : "—"}
                    </td>
                    <td className="px-4 py-3 text-center font-extrabold text-[#0284C7] tabular-nums">
                      {r.billable}
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-slate-900 tabular-nums">
                      {formatINR(r.billing)}
                    </td>
                  </tr>
                ))}
                {studentRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-xs text-slate-500"
                    >
                      No registered students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {subTab === "ledger" && <AttendanceRecordsView role="admin" />}
    </div>
  );
}
