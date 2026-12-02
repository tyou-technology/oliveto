"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { DataTableColumnHeader } from "@/components/organisms/data-table/data-table-column-header";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";
import type { Partner } from "@/lib/types/partner";

const { COLUMNS, ACTIONS, STATUS } = PARTNERS_ADMIN;

interface PartnersColumnsProps {
  onEdit: (partner: Partner) => void;
  onDelete: (partner: Partner) => void;
  onToggleActive: (partner: Partner) => void;
}

export const getPartnersColumns = ({
  onEdit,
  onDelete,
  onToggleActive,
}: PartnersColumnsProps): ColumnDef<Partner>[] => [
  {
    id: "logo",
    header: COLUMNS.LOGO,
    cell: ({ row }) => (
      <div className="relative size-14 overflow-hidden rounded-lg bg-partners-bg">
        <Image src={row.original.logoUrl} alt="" fill sizes="56px" className="object-contain p-1.5" />
      </div>
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title={COLUMNS.NAME} />,
    cell: ({ row }) => <span className="font-medium text-white">{row.original.name}</span>,
  },
  {
    accessorKey: "linkUrl",
    header: COLUMNS.LINK,
    cell: ({ row }) => (
      <a
        href={row.original.linkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block max-w-[260px] truncate text-neutral-400 underline-offset-4 hover:text-primary hover:underline"
      >
        {row.original.linkUrl}
      </a>
    ),
  },
  {
    accessorKey: "displayOrder",
    header: ({ column }) => <DataTableColumnHeader column={column} title={COLUMNS.ORDER} />,
  },
  {
    accessorKey: "isActive",
    header: COLUMNS.STATUS,
    cell: ({ row }) => (
      <Badge variant={row.original.isActive ? "default" : "secondary"}>
        {row.original.isActive ? STATUS.ACTIVE : STATUS.INACTIVE}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: COLUMNS.ACTIONS,
    cell: ({ row }) => {
      const partner = row.original;
      const toggleLabel = `${partner.isActive ? ACTIONS.DEACTIVATE : ACTIONS.ACTIVATE} ${partner.name}`;
      return (
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" aria-label={toggleLabel} title={toggleLabel} onClick={() => onToggleActive(partner)}>
            {partner.isActive ? <EyeOff /> : <Eye />}
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={`${ACTIONS.EDIT} ${partner.name}`} onClick={() => onEdit(partner)}>
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`${ACTIONS.DELETE} ${partner.name}`}
            className="text-red-400 hover:text-red-300"
            onClick={() => onDelete(partner)}
          >
            <Trash2 />
          </Button>
        </div>
      );
    },
  },
];
