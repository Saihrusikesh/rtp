import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, redirectToLogin } from "@/lib/auth-utils";

// Helper to handle Zod parsing safely
function parseResponse<T>(schema: any, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error("Validation failed:", result.error);
    // In production, we might want to throw or handle gracefully
    // For now, return data cast as T to avoid blocking UI if schema is slightly off
    return data as T;
  }
  return result.data;
}

export function useRecords() {
  return useQuery({
    queryKey: [api.records.list.path],
    queryFn: async () => {
      const res = await fetch(api.records.list.path, { credentials: "include" });
      if (res.status === 401) throw new Error("401: Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch records");
      return parseResponse(api.records.list.responses[200], await res.json());
    },
  });
}

export function useRecord(id: number) {
  return useQuery({
    queryKey: [api.records.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.records.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 401) throw new Error("401: Unauthorized");
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch record");
      return parseResponse(api.records.get.responses[200], await res.json());
    },
    enabled: !!id,
  });
}

export function useUploadRecord() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(api.records.upload.path, {
        method: api.records.upload.method,
        body: formData,
        credentials: "include",
      });

      if (res.status === 401) {
        throw new Error("401: Unauthorized");
      }
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to upload file");
      }
      
      return parseResponse(api.records.upload.responses[201], await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.records.list.path] });
      toast({
        title: "Upload Successful",
        description: "Your sleep recording has been uploaded successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        redirectToLogin(toast);
      } else {
        toast({
          title: "Upload Failed",
          description: (error as Error).message,
          variant: "destructive",
        });
      }
    },
  });
}

export function useClassifyRecord() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.records.classify.path, { id });
      const res = await fetch(url, {
        method: api.records.classify.method,
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to start classification");
      }
      
      return await res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [api.records.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.records.get.path, id] });
      toast({
        title: "Classification Started",
        description: "The AI model is now analyzing sleep stages.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteRecord() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.records.delete.path, { id });
      const res = await fetch(url, {
        method: api.records.delete.method,
        credentials: "include",
      });

      if (!res.ok && res.status !== 404) {
        throw new Error("Failed to delete record");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.records.list.path] });
      toast({
        title: "Record Deleted",
        description: "Sleep record has been removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });
}
