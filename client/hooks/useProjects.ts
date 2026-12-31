import { useQuery } from "@tanstack/react-query";
import { getProjects } from "@/lib/api/projects";

export function useProjects() {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
    // Keep a failed lookup stale so the next visit asks GitHub again.
    staleTime: (query) => (query.state.data?.hasFetchError ? 0 : 5 * 60_000),
    refetchOnWindowFocus: false,
  });

  const hasFetchError = data?.hasFetchError ?? false;

  return {
    projects: data?.projects ?? [],
    hasFetchError,
    isLoading: isLoading || (hasFetchError && isFetching),
    retry: () => {
      refetch();
    },
  };
}
