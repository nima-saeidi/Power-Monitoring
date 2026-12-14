import { Skeleton } from "@heroui/skeleton"
import type { ISkeletonLoaderProps } from "./interface"

const SkeletonLoader = ({ className, children }: ISkeletonLoaderProps) => {
  return <Skeleton className={className}>{children}</Skeleton>
}

export { SkeletonLoader }
