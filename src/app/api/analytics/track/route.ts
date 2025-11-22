import { NextResponse } from 'next/server'
import { createClientClient } from '@/lib/supabase/index'

export async function POST(request: Request) {
  try {
    const data = await request.json()
    
    const supabase = createClientClient()
    
    // Store analytics event
    const { error } = await supabase
      .from('analytics_events')
      .insert({
        event_name: data.name,
        event_category: data.category,
        event_action: data.action,
        event_label: data.label,
        event_value: data.value,
        properties: data.properties,
        user_id: data.userId,
        session_id: data.sessionId,
        page: data.page,
        referrer: data.referrer,
        timestamp: data.timestamp
      })

    if (error) {
      console.error('Failed to store analytics event:', error.message)
      return NextResponse.json({ error: 'Failed to store event' }, { status: 500 })
    }

    console.log('Analytics event stored:', data.name, data.category)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Analytics tracking API error:', (error as Error).message)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
