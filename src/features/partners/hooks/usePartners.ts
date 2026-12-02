import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";
import { QUERY_CONFIG } from "@/lib/config/query";
import { QUERY_KEYS } from "@/lib/config/query-keys";
import { PARTNERS_ADMIN } from "@/lib/constants/partners";
import type { Partner, PartnerWritePayload } from "@/lib/types/partner";
import { getFriendlyErrorMessage } from "@/lib/utils/error-handler";
import { partnersService } from "@/services/partners.service";

const EMPTY_PARTNERS: Partner[] = [];

interface UpdatePartnerVariables {
  id: string;
  payload: PartnerWritePayload;
}

const showError = (error: unknown): void => {
  toast.error(getFriendlyErrorMessage(error));
};

/** Admin list of partners plus create/update/delete mutations. */
export function usePartners() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PARTNERS.ALL });

  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.PARTNERS.LIST,
    queryFn: partnersService.list,
    staleTime: QUERY_CONFIG.DEFAULT_STALE_TIME,
  });

  const createPartner = useMutation({
    mutationFn: (payload: PartnerWritePayload) => partnersService.create(payload),
    onSuccess: () => {
      invalidate();
      toast.success(PARTNERS_ADMIN.TOASTS.CREATED);
    },
    onError: showError,
  });

  const updatePartner = useMutation({
    mutationFn: ({ id, payload }: UpdatePartnerVariables) => partnersService.update(id, payload),
    onSuccess: () => {
      invalidate();
      toast.success(PARTNERS_ADMIN.TOASTS.UPDATED);
    },
    onError: showError,
  });

  const deletePartner = useMutation({
    mutationFn: (id: string) => partnersService.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success(PARTNERS_ADMIN.TOASTS.DELETED);
    },
    onError: showError,
  });

  return useMemo(
    () => ({
      partners: data ?? EMPTY_PARTNERS,
      isLoading,
      isError,
      createPartner,
      updatePartner,
      deletePartner,
    }),
    [data, isLoading, isError, createPartner, updatePartner, deletePartner]
  );
}
