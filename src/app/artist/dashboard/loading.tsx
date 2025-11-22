import { Skeleton } from '@/components/ui/skeleton'

export default function ArtistDashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-[250px]" />
        <Skeleton className="h-10 w-[120px]" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border p-6">
          <Skeleton className="h-6 w-[40%] mb-4" />
          <Skeleton className="h-4 w-[60%] mb-2" />
          <Skeleton className="h-4 w-[80%]" />
        </div>
        <div className="rounded-lg border p-6">
          <Skeleton className="h-6 w-[40%] mb-4" />
          <Skeleton className="h-4 w-[60%] mb-2" />
          <Skeleton className="h-4 w-[80%]" />
        </div>
      </div>

      <div className="rounded-lg border p-6">
        <Skeleton className="h-6 w-[30%] mb-4" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-[60%]" />
                <Skeleton className="h-4 w-[40%]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
} 