import { NextRequest, NextResponse } from 'next/server'
import { getBookingSettings, updateBookingSettings } from '@/lib/database'

export async function GET(
  request: NextRequest,
  { params }: { params: { settingsId: string } }
) {
  try {
    const settings = await getBookingSettings(params.settingsId)
    
    if (!settings) {
      return NextResponse.json(
        { success: false, error: 'Settings not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: settings })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { settingsId: string } }
) {
  try {
    const body = await request.json()
    
    // Remove fields that shouldn't be updated directly
    const { id, companyId, createdAt, ...updateData } = body

    const updated = await updateBookingSettings(params.settingsId, updateData)
    
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Settings not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: updated })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
