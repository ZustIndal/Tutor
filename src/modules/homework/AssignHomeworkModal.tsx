"use client";

import React, { useMemo, useState } from "react";
import { usePlatformData } from "@/components/providers/PlatformProvider";
import { ModalDialog } from "@/components/ui/ModalDialog";

interface AssignHomeworkModalProps {
  open: boolean;
  onClose: () => void;
}

export function AssignHomeworkModal({ open, onClose }: AssignHomeworkModalProps) {
  const { lectures, addHomework } = usePlatformData();

  const [selectedStudentId, setSelectedStudentId] = useState("STU-8841");
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("2026-12-28");
  const [attachmentLabel, setAttachmentLabel] = useState("problem-set.pdf");
  const [instructions, setInstructions] = useState("");

  const studentOptions = useMemo(
    () =>
      lectures.map((l) => ({
        studentId: l.studentId,
        studentName: l.studentName,
        courseName: l.courseName,
        subject: l.subject,
      })),
    [lectures]
  );

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const stu =
      studentOptions.find((s) => s.studentId === selectedStudentId) ?? studentOptions[0];
    addHomework({
      studentId: stu.studentId,
      studentName: stu.studentName,
      courseName: stu.courseName,
      subject: stu.subject,
      title: title.trim(),
      dueDate,
      attachmentLabel: attachmentLabel.trim() || "assignment.pdf",
      instructions:
        instructions.trim() || "Complete all sections and upload clear work steps.",
    });
    setTitle("");
    setInstructions("");
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Assign Homework"
      subtitle="Deliver a new assignment directly to a student's workspace"
      closeLabel="Close assign homework modal"
    >
      <form onSubmit={handleAssignSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700">
            Student &amp; Course
          </label>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            {studentOptions.map((s) => (
              <option key={s.studentId} value={s.studentId}>
                {s.studentName} — {s.courseName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">
            Assignment Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Improper Integrals & Divergence Check"
            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">Due Date</label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Attachment Label
            </label>
            <input
              type="text"
              value={attachmentLabel}
              onChange={(e) => setAttachmentLabel(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Instructions</label>
          <textarea
            rows={3}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Specify question numbers, rubric expectations, or submission tips..."
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[#4F46E5] px-5 py-2 text-xs font-bold text-white hover:bg-[#4338CA]"
          >
            Assign Homework
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
