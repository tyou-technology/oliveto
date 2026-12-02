"use client";

import { Loader2, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/organisms/data-table/data-table";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";
import type { Partner } from "@/lib/types/partner";
import { usePartners } from "@/features/partners/hooks/usePartners";
import type { PartnerFormValues } from "@/features/partners/schemas/partner.schema";
import { PartnerForm } from "./partner-form/partner-form";
import { PartnerDeleteDialog } from "./partner-delete-dialog";
import { getPartnersColumns } from "./partners-table/partners-columns";

type View = { mode: "list" } | { mode: "create" } | { mode: "edit"; partner: Partner };

const LIST_VIEW: View = { mode: "list" };

export function PartnersAdminView() {
  const { partners, isLoading, createPartner, updatePartner, deletePartner } = usePartners();
  const [view, setView] = useState<View>(LIST_VIEW);
  const [toDelete, setToDelete] = useState<Partner | null>(null);

  const columns = useMemo(
    () =>
      getPartnersColumns({
        onEdit: (partner) => setView({ mode: "edit", partner }),
        onDelete: setToDelete,
        onToggleActive: (partner) =>
          updatePartner.mutate({ id: partner.id, payload: { isActive: !partner.isActive } }),
      }),
    [updatePartner]
  );

  const backToList = () => setView(LIST_VIEW);

  const handleSubmit = (values: PartnerFormValues) => {
    if (view.mode === "edit") {
      updatePartner.mutate({ id: view.partner.id, payload: values }, { onSuccess: backToList });
    } else {
      createPartner.mutate(values, { onSuccess: backToList });
    }
  };

  const handleDelete = () => {
    if (!toDelete) return;
    deletePartner.mutate(toDelete.id, { onSettled: () => setToDelete(null) });
  };

  if (view.mode !== "list") {
    const editing = view.mode === "edit" ? view.partner : undefined;
    return (
      <div className="p-4 lg:p-8">
        <PartnerForm
          key={editing?.id ?? "new"}
          initialData={editing}
          isPending={createPartner.isPending || updatePartner.isPending}
          onSubmit={handleSubmit}
          onCancel={backToList}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">{PARTNERS_ADMIN.TITLE}</h2>
          <p className="text-neutral-400">{PARTNERS_ADMIN.SUBTITLE}</p>
        </div>
        <button
          type="button"
          onClick={() => setView({ mode: "create" })}
          className="flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-medium text-black transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" />
          {PARTNERS_ADMIN.NEW}
        </button>
      </div>

      {isLoading ? (
        <div role="status" className="flex h-64 items-center justify-center gap-3 text-neutral-400">
          <Loader2 className="size-6 animate-spin text-primary" />
          {PARTNERS_ADMIN.LOADING}
        </div>
      ) : partners.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-surface p-10 text-center text-neutral-400">
          {PARTNERS_ADMIN.EMPTY}
        </p>
      ) : (
        <DataTable columns={columns} data={partners} />
      )}

      <PartnerDeleteDialog
        partnerName={toDelete?.name}
        isPending={deletePartner.isPending}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
