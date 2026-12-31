"use client";

import { supabase } from "@/lib/supabase/client";

const SKILLS_TIMEOUT_MS = 10_000;

export interface TechSkill {
  id: string;
  name: string;
  started_at: string;
  created_at: string;
  modified_at: string;
}

export async function getSkills(orderBy?: {
  column: string;
  ascending: boolean;
}): Promise<TechSkill[]> {
  // A request that never answers must still reach the error state.
  let query = supabase
    .from("skills")
    .select("id, name, started_at, created_at, modified_at")
    .abortSignal(AbortSignal.timeout(SKILLS_TIMEOUT_MS));

  if (orderBy) {
    query = query.order(orderBy.column, { ascending: orderBy.ascending });
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}
