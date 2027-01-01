import Skeleton from "@/components/skeletons/Skeleton";

export interface SectionSkeletonProps {
  label?: string;
}

const SectionSkeleton = ({ label }: SectionSkeletonProps) => {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex w-full max-w-4xl flex-col items-center gap-4 px-4 py-10"
    >
      <Skeleton className="h-9 w-56 md:h-10 md:w-72" />
      <div className="w-full max-w-2xl space-y-2">
        <Skeleton className="mx-auto h-4 w-5/6" />
        <Skeleton className="mx-auto h-4 w-2/3" />
        <Skeleton className="mx-auto h-4 w-3/4" />
      </div>
      <div className="mt-4 grid w-full grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton
            key={i}
            className="surface-3d-chip mx-auto h-20 w-full max-w-[140px] rounded-2xl"
          />
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default SectionSkeleton;
