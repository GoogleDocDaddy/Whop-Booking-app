import { WhopCheckoutSession, WhopPayment, WhopWebhookPayload } from './types'

const WHOP_API_BASE = 'https://api.whop.com/api/v1'

class WhopClient {
  private apiKey: string
  private companyId: string

  constructor() {
    this.apiKey = process.env.WHOP_API_KEY || ''
    this.companyId = process.env.WHOP_COMPANY_ID || ''
    
    if (!this.apiKey) {
      console.warn('WHOP_API_KEY is not set')
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${WHOP_API_BASE}${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Whop API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  // ===========================================
  // CHECKOUT SESSIONS
  // ===========================================

  /**
   * Create a checkout session for booking payment
   */
  async createCheckoutSession(params: {
    planId: string
    redirectUrl: string
    metadata?: Record<string, any>
  }): Promise<WhopCheckoutSession> {
    return this.request<WhopCheckoutSession>('/checkout-sessions', {
      method: 'POST',
      body: JSON.stringify({
        plan_id: params.planId,
        redirect_url: params.redirectUrl,
        metadata: params.metadata,
      }),
    })
  }

  /**
   * Get a checkout session by ID
   */
  async getCheckoutSession(sessionId: string): Promise<WhopCheckoutSession> {
    return this.request<WhopCheckoutSession>(`/checkout-sessions/${sessionId}`)
  }

  // ===========================================
  // PAYMENTS
  // ===========================================

  /**
   * List payments for the company
   */
  async listPayments(params?: {
    limit?: number
    cursor?: string
  }): Promise<{ data: WhopPayment[]; next_cursor?: string }> {
    const queryParams = new URLSearchParams({
      company_id: this.companyId,
      ...(params?.limit && { limit: params.limit.toString() }),
      ...(params?.cursor && { cursor: params.cursor }),
    })

    return this.request(`/payments?${queryParams}`)
  }

  /**
   * Get a specific payment
   */
  async getPayment(paymentId: string): Promise<WhopPayment> {
    return this.request<WhopPayment>(`/payments/${paymentId}`)
  }

  // ===========================================
  // MEMBERSHIPS
  // ===========================================

  /**
   * Validate a membership
   */
  async validateMembership(membershipId: string): Promise<{
    valid: boolean
    membership?: any
  }> {
    try {
      const membership = await this.request(`/memberships/${membershipId}`)
      return { valid: true, membership }
    } catch (error) {
      return { valid: false }
    }
  }

  // ===========================================
  // WEBHOOK VALIDATION
  // ===========================================

  /**
   * Validate webhook signature
   */
  validateWebhookSignature(
    payload: string,
    signature: string,
    secret: string
  ): boolean {
    const crypto = require('crypto')
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex')
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    )
  }

  /**
   * Parse webhook payload
   */
  parseWebhookPayload(payload: string): WhopWebhookPayload {
    return JSON.parse(payload)
  }
}

// Export singleton instance
export const whopClient = new WhopClient()

// Export class for testing
export { WhopClient }
