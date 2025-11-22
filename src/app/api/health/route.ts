import { NextResponse } from 'next/server'
import { createClientClient } from '@/lib/supabase/index'

export async function GET() {
  try {
    // Simple health check - just verify database connection
    const supabase = createClientClient()
    const { error } = await supabase.from('profiles').select('id').limit(1)
    
    const response = {
      status: error ? 'unhealthy' : 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: error ? 'disconnected' : 'connected'
    }

    const statusCode = error ? 503 : 200
    
    return NextResponse.json(response, { status: statusCode })
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
