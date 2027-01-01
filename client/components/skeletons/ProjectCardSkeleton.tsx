import { motion } from "framer-motion";
import Skeleton from "@/components/skeletons/Skeleton";

export interface ProjectCardSkeletonProps {
  index?: number;
}

const ProjectCardSkeleton = ({ index = 0 }: ProjectCardSkeletonProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.05,
        ease: "easeOut",
      }}
      className="h-full w-full"
    >
      <div className="relative flex h-full flex-col overflow-visible rounded-xl surface-3d bg-white/95 p-4 dark:bg-primary-900/70 sm:p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-3 w-6" />
        </div>

        <div className="mb-3 flex items-center gap-2">
          <Skeleton className="h-3 w-3 rounded-full" />
          <Skeleton className="h-3 w-24" />
        </div>

        <div className="mb-4 space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </div>

        <div className="mt-auto space-y-3">
          <div className="space-y-2">
            <Skeleton className="h-3 w-20" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="surface-3d-chip h-5 w-14 rounded-full" />
              <Skeleton className="surface-3d-chip h-5 w-16 rounded-full" />
              <Skeleton className="surface-3d-chip h-5 w-12 rounded-full" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="surface-3d-chip h-5 w-12 rounded-full" />
              <Skeleton className="surface-3d-chip h-5 w-16 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-0.5 w-full" />
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectCardSkeleton;
