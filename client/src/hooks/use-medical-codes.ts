import { useQuery } from "@tanstack/react-query";
import type { CptCode, IcdCode } from "@shared/schema";

export function useCptCodes(query?: string, category?: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  const qs = params.toString();

  return useQuery<CptCode[]>({
    queryKey: ["/api/codes/cpt", query, category],
    queryFn: async () => {
      const res = await fetch(`/api/codes/cpt${qs ? `?${qs}` : ""}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch CPT codes");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useIcdCodes(query?: string, category?: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("category", category);
  const qs = params.toString();

  return useQuery<IcdCode[]>({
    queryKey: ["/api/codes/icd", query, category],
    queryFn: async () => {
      const res = await fetch(`/api/codes/icd${qs ? `?${qs}` : ""}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch ICD codes");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCodePairs(cptCode: string | null) {
  return useQuery<string[]>({
    queryKey: ["/api/codes/pairs", cptCode],
    queryFn: async () => {
      if (!cptCode) return [];
      const res = await fetch(`/api/codes/pairs/${cptCode}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch code pairs");
      return res.json();
    },
    enabled: !!cptCode,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCodeCategories() {
  return useQuery<{ cpt: string[]; icd: string[] }>({
    queryKey: ["/api/codes/categories"],
    queryFn: async () => {
      const res = await fetch("/api/codes/categories", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch categories");
      return res.json();
    },
    staleTime: 10 * 60 * 1000,
  });
}
