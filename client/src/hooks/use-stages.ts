import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// Helper to handle Zod parsing
function parseResponse<T>(schema: any, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error("Validation failed for stages:", result.error);
    return data as T;
  }
  return result.data;
}

export function useRecordStages(recordId: number) {
  return useQuery({
    queryKey: [api.stages.list.path, recordId],
    queryFn: async () => {
      const url = buildUrl(api.stages.list.path, { id: recordId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return [];
      if (!res.ok) throw new Error("Failed to fetch stages");
      return parseResponse(api.stages.list.responses[200], await res.json());
    },
    enabled: !!recordId,
  });
}
