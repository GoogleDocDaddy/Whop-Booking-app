import { GHLContact, GHLContactCreatePayload } from './types'

const GHL_API_BASE = 'https://services.leadconnectorhq.com'

class GHLClient {
  private apiKey: string
  private locationId: string

  constructor() {
    this.apiKey = process.env.GHL_API_KEY || ''
    this.locationId = process.env.GHL_LOCATION_ID || ''
    
    if (!this.apiKey) {
      console.warn('GHL_API_KEY is not set')
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${GHL_API_BASE}${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Version': '2021-07-28',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`GHL API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  // ===========================================
  // CONTACTS
  // ===========================================

  /**
   * Create a new contact in GoHighLevel
   */
  async createContact(data: {
    email: string
    firstName?: string
    lastName?: string
    phone?: string
    tags?: string[]
    source?: string
    customFields?: { id: string; value: string }[]
  }): Promise<GHLContact> {
    const payload: GHLContactCreatePayload = {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      locationId: this.locationId,
      tags: data.tags || ['booking-lead'],
      source: data.source || 'Whop Booking App',
      customFields: data.customFields,
    }

    const response = await this.request<{ contact: GHLContact }>('/contacts/', {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    return response.contact
  }

  /**
   * Upsert a contact (create or update if exists)
   */
  async upsertContact(data: {
    email: string
    firstName?: string
    lastName?: string
    phone?: string
    tags?: string[]
    source?: string
    customFields?: { id: string; value: string }[]
  }): Promise<GHLContact> {
    const payload = {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      locationId: this.locationId,
      tags: data.tags || ['booking-lead'],
      source: data.source || 'Whop Booking App',
      customFields: data.customFields,
    }

    const response = await this.request<{ contact: GHLContact }>('/contacts/upsert', {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    return response.contact
  }

  /**
   * Get a contact by ID
   */
  async getContact(contactId: string): Promise<GHLContact> {
    const response = await this.request<{ contact: GHLContact }>(
      `/contacts/${contactId}`
    )
    return response.contact
  }

  /**
   * Search contacts by email
   */
  async searchContactByEmail(email: string): Promise<GHLContact | null> {
    try {
      const response = await this.request<{ contacts: GHLContact[] }>(
        `/contacts/search/duplicate?email=${encodeURIComponent(email)}&locationId=${this.locationId}`
      )
      return response.contacts?.[0] || null
    } catch (error) {
      return null
    }
  }

  /**
   * Add tags to a contact
   */
  async addTags(contactId: string, tags: string[]): Promise<void> {
    await this.request(`/contacts/${contactId}/tags`, {
      method: 'POST',
      body: JSON.stringify({ tags }),
    })
  }

  /**
   * Update contact custom fields
   */
  async updateCustomFields(
    contactId: string,
    customFields: { id: string; value: string }[]
  ): Promise<void> {
    await this.request(`/contacts/${contactId}`, {
      method: 'PUT',
      body: JSON.stringify({ customFields }),
    })
  }

  // ===========================================
  // OPPORTUNITIES (for pipeline)
  // ===========================================

  /**
   * Create an opportunity for a contact
   * Note: You can trigger a GHL workflow instead via webhook
   * which handles pipeline/opportunity creation
   */
  async createOpportunity(data: {
    contactId: string
    pipelineId: string
    stageId: string
    name: string
    monetaryValue?: number
  }): Promise<any> {
    const response = await this.request('/opportunities/', {
      method: 'POST',
      body: JSON.stringify({
        contactId: data.contactId,
        pipelineId: data.pipelineId,
        pipelineStageId: data.stageId,
        name: data.name,
        monetaryValue: data.monetaryValue,
        locationId: this.locationId,
      }),
    })

    return response
  }

  // ===========================================
  // WORKFLOWS / TRIGGERS
  // ===========================================

  /**
   * Trigger a workflow webhook
   * Note: Set up a webhook trigger in your GHL workflow
   * and call it from your app
   */
  async triggerWorkflow(
    webhookUrl: string,
    data: Record<string, any>
  ): Promise<void> {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
  }
}

// Export singleton instance
export const ghlClient = new GHLClient()

// Export class for testing
export { GHLClient }
