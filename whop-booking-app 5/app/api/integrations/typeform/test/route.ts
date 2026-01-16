import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { accessToken } = await request.json()

    if (!accessToken) {
      return NextResponse.json(
        { success: false, error: 'Access token is required' },
        { status: 400 }
      )
    }

    // Test the Typeform connection by fetching user's forms
    const response = await fetch('https://api.typeform.com/forms?page_size=50', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Typeform API error:', response.status, errorText)
      
      if (response.status === 401 || response.status === 403) {
        return NextResponse.json(
          { success: false, error: 'Invalid access token. Please check your credentials.' },
          { status: 401 }
        )
      }
      
      return NextResponse.json(
        { success: false, error: 'Failed to connect to Typeform. Please check your token.' },
        { status: response.status }
      )
    }

    const data = await response.json()
    
    // Extract form list for the dropdown
    const forms = (data.items || []).map((form: any) => ({
      id: form.id,
      title: form.title,
      lastUpdated: form.last_updated_at,
    }))

    return NextResponse.json({
      success: true,
      message: 'Successfully connected to Typeform!',
      forms,
      totalForms: data.total_items || forms.length,
    })
  } catch (error) {
    console.error('Typeform connection test error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to connect. Please check your network and try again.' },
      { status: 500 }
    )
  }
}
