"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Database, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { ResourceItem } from "@/types";
import {
  usePlatformData,
  usePreferences,
} from "@/components/providers/PlatformProvider";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResourcesTable } from "./ResourcesTable";
import { ResourceMobileCards } from "./ResourceMobileCards";

const RequestResourceModal = dynamic(
  () => import("./RequestResourceModal").then((m) => m.RequestResourceModal),
  { ssr: false }
);
const ResourcePreviewModal = dynamic(
  () => import("./ResourcePreviewModal").then((m) => m.ResourcePreviewModal),
  { ssr: false }
);

export function ResourcesModule() {
  const searchParams = useSearchParams();
  const {
    resources,
    deleteResource,
    advanceResourceStatus,
    setResourcesEmpty,
    loadSampleResources,
  } = usePlatformData();
  const { density } = usePreferences();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(null);

  useEffect(() => {
    if (searchParams.get("action") === "new") setIsModalOpen(true);
  }, [searchParams]);

  const counts = useMemo(
    () => ({
      total: resources.length,
      ready: resources.filter((r) => r.status === "Ready").length,
    }),
    [resources]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        section="Teacher Activity"
        title="Resource Management"
        subtitle={
          <span className="tabular-nums">
            {counts.total} total resources · {counts.ready} Ready for delivery
          </span>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() =>
                resources.length > 0 ? setResourcesEmpty() : loadSampleResources()
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Database className="h-3.5 w-3.5 text-[#0D94B0]" />
              <span>{resources.length > 0 ? "Show Empty State" : "Show Sample Data"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#4338CA]"
            >
              <Plus className="h-4 w-4" />
              <span>Request Resource</span>
            </button>
          </>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        {resources.length === 0 ? (
          <div className="bg-[#0D94B0] px-6 py-12 text-center text-white">
            <p className="text-lg font-extrabold tracking-tight">No data found</p>
            <p className="mx-auto mt-1 max-w-md text-xs text-cyan-50">
              No curriculum packets or resource requests are currently listed. Request a new resource or restore sample records.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#0D94B0] shadow-xs hover:bg-cyan-50"
              >
                + Request Resource
              </button>
              <button
                type="button"
                onClick={loadSampleResources}
                className="rounded-xl border border-white/40 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                Load Sample Data
              </button>
            </div>
          </div>
        ) : (
          <>
            <ResourcesTable
              items={resources}
              density={density}
              onAdvanceStatus={advanceResourceStatus}
              onPreview={setPreviewItem}
              onDelete={deleteResource}
            />
            <ResourceMobileCards
              items={resources}
              onAdvanceStatus={advanceResourceStatus}
              onPreview={setPreviewItem}
              onDelete={deleteResource}
            />
          </>
        )}
      </div>

      {isModalOpen && (
        <RequestResourceModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
      )}
      {previewItem && (
        <ResourcePreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
      )}
    </div>
  );
}
