import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { apiKey, locationId } = await request.json()

    if (!apiKey || !locationId) {
      return NextResponse.json(
        { success: false, error: 'API key and Location ID are required' },
        { status: 400 }
      )
    }

    // Test the GHL connection by making a simple API call
    const response = await fetch(
      `https://services.leadconnectorhq.com/contacts/?locationId=${locationId}&limit=1`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Version': '2021-07-28',
        },
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('GHL API error:', response.status, errorText)
      
      if (response.status === 401) {
        return NextResponse.json(
          { success: false, error: 'Invalid API key. Please check your credentials.' },
          { status: 401 }
        )
      }
      if (response.status === 403) {
        return NextResponse.json(
          { success: false, error: 'API key does not have permission for this location.' },
          { status: 403 }
        )
      }
      
      return NextResponse.json(
        { success: false, error: 'Failed to connect to GoHighLevel. Please check your credentials.' },
        { status: response.status }
      )
    }

    const data = await response.json()
    
    return NextResponse.json({
      success: true,
      message: 'Successfully connected to GoHighLevel!',
      contactCount: data.contacts?.length || 0,
    })
  } catch (error) {
    console.error('GHL connection test error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to connect. Please check your network and try again.' },
      { status: 500 }
    )
  }
}
