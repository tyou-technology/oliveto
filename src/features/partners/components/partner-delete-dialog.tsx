"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/atoms/alert-dialog";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";

const { DELETE_DIALOG } = PARTNERS_ADMIN;

interface PartnerDeleteDialogProps {
  partnerName?: string;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function PartnerDeleteDialog({ partnerName, isPending, onConfirm, onClose }: PartnerDeleteDialogProps) {
  return (
    <AlertDialog open={Boolean(partnerName)} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="border-white/10 bg-surface text-white">
        <AlertDialogHeader>
          <AlertDialogTitle>
            {DELETE_DIALOG.TITLE} {partnerName && <span className="text-primary">{partnerName}</span>}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-neutral-400">{DELETE_DIALOG.DESCRIPTION}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white">
            {DELETE_DIALOG.CANCEL}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
            className="bg-red-500 text-white hover:bg-red-600"
          >
            {DELETE_DIALOG.CONFIRM}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
