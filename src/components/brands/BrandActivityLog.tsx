import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

interface ActivityLog {
  id: string
  user_id: string
  action: string
  details: {
    old?: any
    new?: any
  }
  created_at: string
  user: {
    full_name: string
    avatar_url: string
  }
}

interface BrandActivityLogProps {
  activities: ActivityLog[]
}

export function BrandActivityLog({ activities }: BrandActivityLogProps) {
  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'insert':
        return 'bg-green-500'
      case 'update':
        return 'bg-blue-500'
      case 'delete':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  const formatDetails = (details: any) => {
    if (!details) return 'No details available'
    
    if (details.old && details.new) {
      return 'Updated brand information'
    }
    
    if (details.new) {
      return 'Created new brand'
    }
    
    if (details.old) {
      return 'Deleted brand'
    }
    
    return JSON.stringify(details, null, 2)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Log</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge className={getActionColor(activity.action)}>
                      {activity.action}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      by {activity.user.full_name}
                    </span>
                  </div>
                  <p className="text-sm mt-1">{formatDetails(activity.details)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(activity.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
} 