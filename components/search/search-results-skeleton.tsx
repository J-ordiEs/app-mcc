import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface SearchResultsSkeletonProps {
  count?: number;
}

export function SearchResultsSkeleton({ count = 6 }: SearchResultsSkeletonProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="animate-pulse">
          <CardHeader className="pb-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-3 w-3 rounded" />
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-5 w-8 rounded-full" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-3 w-3 rounded" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
            </div>
            
            <Skeleton className="h-4 w-2/3" />
            
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
            
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <div className="flex gap-1">
                <Skeleton className="h-5 w-8 rounded-full" />
                <Skeleton className="h-5 w-10 rounded-full" />
              </div>
            </div>
            
            <div className="pt-2 border-t">
              <Skeleton className="h-8 w-full rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}