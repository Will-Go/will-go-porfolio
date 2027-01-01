import Skeleton from "@/components/skeletons/Skeleton";
import ProjectCardSkeleton from "@/components/skeletons/ProjectCardSkeleton";

export interface ProjectsSectionSkeletonProps {
  label?: string;
}

const ProjectsSectionSkeleton = ({ label }: ProjectsSectionSkeletonProps) => {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex w-full max-w-none flex-col items-center px-4 md:px-8 md:pt-10"
    >
      <div className="relative z-10 flex w-full shrink-0 flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-9 w-48 md:h-10 md:w-64" />
        </div>
        <div className="mx-auto w-full max-w-2xl space-y-2">
          <Skeleton className="mx-auto h-4 w-5/6" />
          <Skeleton className="mx-auto h-4 w-2/3" />
        </div>
        <Skeleton className="surface-3d-chip h-9 w-52 rounded-full" />
      </div>

      <div className="mt-8 w-full md:mt-10">
        <div
          aria-hidden="true"
          className="relative mx-auto w-full max-w-4xl"
          style={{ height: 380 }}
        >
          <div className="absolute left-1/2 top-0 h-full w-[240px] max-w-[45vw] -translate-x-1/2 sm:w-[300px]">
            <ProjectCardSkeleton index={0} />
          </div>
          <div className="absolute left-1/2 top-0 hidden h-full w-[240px] max-w-[45vw] -translate-x-[160%] scale-90 opacity-60 blur-[1px] sm:block sm:w-[300px] md:-translate-x-[175%]">
            <ProjectCardSkeleton index={1} />
          </div>
          <div className="absolute left-1/2 top-0 hidden h-full w-[240px] max-w-[45vw] -translate-x-[60%] scale-90 opacity-60 blur-[1px] sm:block sm:w-[300px] md:translate-x-[75%]">
            <ProjectCardSkeleton index={2} />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2.5">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-1.5 w-5 rounded-full" />
            <Skeleton className="h-1.5 w-1.5 rounded-full" />
            <Skeleton className="h-1.5 w-1.5 rounded-full" />
            <Skeleton className="h-1.5 w-1.5 rounded-full" />
          </div>
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
};

export default ProjectsSectionSkeleton;
