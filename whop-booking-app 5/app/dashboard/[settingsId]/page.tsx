'use client'

import { useState, useEffect } from 'react'
import { Settings, Calendar, Clock, Users, Save, Plus, Trash2, Check, Loader2, FileText, DollarSign, Copy, ChevronRight, Plug, Eye, EyeOff, HelpCircle, CheckCircle2, XCircle, Zap, ExternalLink } from 'lucide-react'

export default function DashboardPage({ params }: { params: { settingsId: string } }) {
  const [settings, setSettings] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('general')
  const [message, setMessage] = useState<any>(null)

  useEffect(() => { fetchSettings() }, [params.settingsId])
  useEffect(() => { if (message) { const t = setTimeout(() => setMessage(null), 5000); return () => clearTimeout(t) } }, [message])

  const fetchSettings = async () => {
    try {
      const response = await fetch(`/api/admin/settings/${params.settingsId}`)
      const data = await response.json()
      if (data.success) setSettings(data.data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const saveSettings = async () => {
    if (!settings) return
    setSaving(true)
    try {
      const response = await fetch(`/api/admin/settings/${params.settingsId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) })
      const data = await response.json()
      if (data.success) { setMessage({ type: 'success', text: 'Settings saved!' }); setSettings(data.data) }
      else setMessage({ type: 'error', text: data.error || 'Failed to save' })
    } catch (e) { setMessage({ type: 'error', text: 'Failed to save' }) }
    setSaving(false)
  }

  const copyLink = () => { navigator.clipboard.writeText(`${window.location.origin}/book/${settings?.customLinkSlug}`); setMessage({ type: 'success', text: 'Link copied!' }) }

  if (loading) return <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center"><Loader2 className="w-10 h-10 text-purple-500 animate-spin" /></div>
  if (!settings) return <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center text-white">Settings not found</div>

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center"><Zap className="w-5 h-5 text-white" /></div>
            <div><h1 className="text-xl font-bold text-white">{settings.name}</h1><p className="text-sm text-zinc-500">Settings Dashboard</p></div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={copyLink} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-white text-sm hover:bg-zinc-700"><Copy className="w-4 h-4" /> Copy Link</button>
            <a href={`/book/${settings.customLinkSlug}`} target="_blank" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-white text-sm hover:bg-zinc-700"><Eye className="w-4 h-4" /> Preview</a>
            <button onClick={saveSettings} disabled={saving} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold disabled:opacity-50 hover:bg-purple-700">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save</button>
          </div>
        </div>
      </header>

      {message && <div className={`fixed top-20 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl text-sm font-medium z-50 flex items-center gap-2 ${message.type === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>{message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}{message.text}</div>}

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {[{ id: 'general', label: 'General', icon: Settings }, { id: 'availability', label: 'Availability', icon: Clock }, { id: 'integrations', label: 'Integrations', icon: Plug }, { id: 'team', label: 'Round Robin', icon: Users }].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)} className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === id ? 'bg-purple-600 text-white' : 'bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white'}`}><Icon className="w-5 h-5" /> {label}</button>
          ))}
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          {activeTab === 'general' && <GeneralSettings settings={settings} setSettings={setSettings} />}
          {activeTab === 'availability' && <AvailabilitySettings settings={settings} setSettings={setSettings} />}
          {activeTab === 'integrations' && <IntegrationSettings settings={settings} setSettings={setSettings} setMessage={setMessage} />}
          {activeTab === 'team' && <TeamSettings settings={settings} setSettings={setSettings} />}
        </div>
      </div>
    </div>
  )
}

function GeneralSettings({ settings, setSettings }: any) {
  const timezones = [{ value: 'America/New_York', label: 'Eastern' }, { value: 'America/Chicago', label: 'Central' }, { value: 'America/Denver', label: 'Mountain' }, { value: 'America/Los_Angeles', label: 'Pacific' }]
  return (
    <div className="space-y-6">
      <div><label className="block text-sm font-medium text-white mb-2">Booking Name</label><input type="text" value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white" placeholder="Strategy Call" /></div>
      <div><label className="block text-sm font-medium text-white mb-2">Description</label><textarea value={settings.description} onChange={(e) => setSettings({ ...settings, description: e.target.value })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white min-h-[100px]" /></div>
      <div className="grid grid-cols-2 gap-6">
        <div><label className="block text-sm font-medium text-white mb-2">Duration</label><select value={settings.duration} onChange={(e) => setSettings({ ...settings, duration: parseInt(e.target.value) })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white"><option value={15}>15 min</option><option value={30}>30 min</option><option value={45}>45 min</option><option value={60}>60 min</option></select></div>
        <div><label className="block text-sm font-medium text-white mb-2">Price (cents, 0=free)</label><input type="number" value={settings.price} onChange={(e) => setSettings({ ...settings, price: parseInt(e.target.value) || 0 })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white" /></div>
        <div><label className="block text-sm font-medium text-white mb-2">Timezone</label><select value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white">{timezones.map(tz => <option key={tz.value} value={tz.value}>{tz.label}</option>)}</select></div>
        <div><label className="block text-sm font-medium text-white mb-2">Custom Link</label><input type="text" value={settings.customLinkSlug || ''} onChange={(e) => setSettings({ ...settings, customLinkSlug: e.target.value })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white" placeholder="strategy-call" /></div>
        <div><label className="block text-sm font-medium text-white mb-2">Min Notice (hours)</label><input type="number" value={settings.minimumNotice} onChange={(e) => setSettings({ ...settings, minimumNotice: parseInt(e.target.value) || 0 })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white" /></div>
        <div><label className="block text-sm font-medium text-white mb-2">Max Days Ahead</label><input type="number" value={settings.maxDaysInAdvance} onChange={(e) => setSettings({ ...settings, maxDaysInAdvance: parseInt(e.target.value) || 60 })} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-3 px-4 text-white" /></div>
      </div>
    </div>
  )
}

function AvailabilitySettings({ settings, setSettings }: any) {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  const toggleDay = (day: string) => {
    const newHours = { ...settings.availableHours }
    newHours[day] = { ...newHours[day], enabled: !newHours[day].enabled }
    if (newHours[day].enabled && (!newHours[day].slots || newHours[day].slots.length === 0)) newHours[day].slots = [{ start: '09:00', end: '17:00' }]
    setSettings({ ...settings, availableHours: newHours })
  }
  const updateSlot = (day: string, idx: number, field: string, value: string) => {
    const newHours = { ...settings.availableHours }
    newHours[day].slots[idx][field] = value
    setSettings({ ...settings, availableHours: newHours })
  }
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white">Weekly Schedule</h3>
      {days.map(day => (
        <div key={day} className={`p-4 rounded-xl border ${settings.availableHours?.[day]?.enabled ? 'bg-zinc-800 border-zinc-700' : 'bg-zinc-900 border-zinc-800'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => toggleDay(day)} className={`w-12 h-7 rounded-full ${settings.availableHours?.[day]?.enabled ? 'bg-purple-600' : 'bg-zinc-700'}`}><div className={`w-5 h-5 rounded-full bg-white transition-transform ${settings.availableHours?.[day]?.enabled ? 'translate-x-6' : 'translate-x-1'}`} /></button>
              <span className="font-medium text-white capitalize">{day}</span>
            </div>
          </div>
          {settings.availableHours?.[day]?.enabled && settings.availableHours[day].slots?.map((slot: any, idx: number) => (
            <div key={idx} className="flex items-center gap-2 mt-3 ml-16">
              <input type="time" value={slot.start} onChange={(e) => updateSlot(day, idx, 'start', e.target.value)} className="bg-zinc-700 border border-zinc-600 rounded-lg py-2 px-3 text-white text-sm" />
              <span className="text-zinc-500">to</span>
              <input type="time" value={slot.end} onChange={(e) => updateSlot(day, idx, 'end', e.target.value)} className="bg-zinc-700 border border-zinc-600 rounded-lg py-2 px-3 text-white text-sm" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function IntegrationSettings({ settings, setSettings, setMessage }: any) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [showKey, setShowKey] = useState<any>({})
  const [testing, setTesting] = useState<any>({})

  const testGHL = async () => {
    if (!settings.ghlApiKey || !settings.ghlLocationId) { setMessage({ type: 'error', text: 'Enter API key and Location ID first' }); return }
    setTesting({ ...testing, ghl: true })
    try {
      const res = await fetch('/api/integrations/ghl/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ apiKey: settings.ghlApiKey, locationId: settings.ghlLocationId }) })
      const data = await res.json()
      if (data.success) { setSettings({ ...settings, ghlConnected: true }); setMessage({ type: 'success', text: 'GHL connected!' }) }
      else setMessage({ type: 'error', text: data.error })
    } catch { setMessage({ type: 'error', text: 'Connection failed' }) }
    setTesting({ ...testing, ghl: false })
  }

  const testTypeform = async () => {
    if (!settings.typeformAccessToken) { setMessage({ type: 'error', text: 'Enter access token first' }); return }
    setTesting({ ...testing, typeform: true })
    try {
      const res = await fetch('/api/integrations/typeform/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessToken: settings.typeformAccessToken }) })
      const data = await res.json()
      if (data.success) { setSettings({ ...settings, typeformConnected: true, typeformForms: data.forms }); setMessage({ type: 'success', text: `Found ${data.forms.length} forms!` }) }
      else setMessage({ type: 'error', text: data.error })
    } catch { setMessage({ type: 'error', text: 'Connection failed' }) }
    setTesting({ ...testing, typeform: false })
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Connect Your Apps</h3>

      {/* Google Calendar */}
      <div className="rounded-2xl border border-zinc-700 overflow-hidden">
        <button onClick={() => setExpanded(expanded === 'google' ? null : 'google')} className="w-full p-5 flex items-center justify-between hover:bg-zinc-800/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center"><Calendar className="w-6 h-6 text-blue-500" /></div>
            <div className="text-left"><div className="flex items-center gap-2"><span className="font-semibold text-white">Google Calendar</span>{settings.googleCalendarConnected && <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">✓ Connected</span>}</div><p className="text-sm text-zinc-500">Sync availability & create events</p></div>
          </div>
          <ChevronRight className={`w-5 h-5 text-zinc-500 transition-transform ${expanded === 'google' ? 'rotate-90' : ''}`} />
        </button>
        {expanded === 'google' && (
          <div className="p-5 border-t border-zinc-700 bg-zinc-800/30">
            {!settings.googleCalendarConnected ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"><h5 className="font-medium text-white mb-2 flex items-center gap-2"><HelpCircle className="w-4 h-4 text-blue-400" /> How to Connect</h5><ol className="text-sm text-zinc-400 ml-6 list-decimal space-y-1"><li>Click Connect below</li><li>Sign in with Google</li><li>Allow calendar access</li></ol></div>
                <a href={`/api/auth/google?settingsId=${settings.id}`} className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white text-gray-800 font-semibold hover:bg-gray-100"><Calendar className="w-5 h-5" /> Connect Google Calendar</a>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-400" /><span className="text-green-400 font-medium">Connected!</span></div>
                <div><label className="block text-sm text-white mb-2">Calendar to Use</label><select value={settings.googleCalendarId || 'primary'} onChange={(e) => setSettings({ ...settings, googleCalendarId: e.target.value })} className="w-full bg-zinc-700 border border-zinc-600 rounded-xl py-3 px-4 text-white"><option value="primary">Primary</option>{settings.googleCalendars?.map((c: any) => <option key={c.id} value={c.id}>{c.summary}</option>)}</select></div>
                <button onClick={() => setSettings({ ...settings, googleCalendarConnected: false })} className="text-sm text-red-400">Disconnect</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* GoHighLevel */}
      <div className="rounded-2xl border border-zinc-700 overflow-hidden">
        <button onClick={() => setExpanded(expanded === 'ghl' ? null : 'ghl')} className="w-full p-5 flex items-center justify-between hover:bg-zinc-800/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center"><span className="text-white font-bold">GHL</span></div>
            <div className="text-left"><div className="flex items-center gap-2"><span className="font-semibold text-white">GoHighLevel</span>{settings.ghlConnected && <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">✓ Connected</span>}</div><p className="text-sm text-zinc-500">Auto-create contacts & trigger workflows</p></div>
          </div>
          <ChevronRight className={`w-5 h-5 text-zinc-500 transition-transform ${expanded === 'ghl' ? 'rotate-90' : ''}`} />
        </button>
        {expanded === 'ghl' && (
          <div className="p-5 border-t border-zinc-700 bg-zinc-800/30 space-y-4">
            <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20"><h5 className="font-medium text-white mb-2"><HelpCircle className="w-4 h-4 inline text-orange-400 mr-2" />Where to Find Your API Key</h5><ol className="text-sm text-zinc-400 ml-6 list-decimal space-y-1"><li>GHL Dashboard → Settings → API Keys</li><li>Create or copy your key</li><li>Copy Location ID from URL</li></ol><a href="https://help.gohighlevel.com/support/solutions/articles/48001060529-highlevel-api" target="_blank" className="text-xs text-orange-400 inline-flex items-center gap-1 mt-2">View Docs <ExternalLink className="w-3 h-3" /></a></div>
            <div><label className="block text-sm text-white mb-2">API Key</label><div className="relative"><input type={showKey.ghl ? 'text' : 'password'} value={settings.ghlApiKey || ''} onChange={(e) => setSettings({ ...settings, ghlApiKey: e.target.value, ghlConnected: false })} className="w-full bg-zinc-700 border border-zinc-600 rounded-xl py-3 px-4 pr-10 text-white" placeholder="pit-xxxxxxxx" /><button onClick={() => setShowKey({ ...showKey, ghl: !showKey.ghl })} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">{showKey.ghl ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
            <div><label className="block text-sm text-white mb-2">Location ID</label><input type="text" value={settings.ghlLocationId || ''} onChange={(e) => setSettings({ ...settings, ghlLocationId: e.target.value, ghlConnected: false })} className="w-full bg-zinc-700 border border-zinc-600 rounded-xl py-3 px-4 text-white" placeholder="xxxxx" /></div>
            <div><label className="block text-sm text-white mb-2">Tags (comma separated)</label><input type="text" value={settings.ghlTags || ''} onChange={(e) => setSettings({ ...settings, ghlTags: e.target.value })} className="w-full bg-zinc-700 border border-zinc-600 rounded-xl py-3 px-4 text-white" placeholder="booking-lead, strategy-call" /></div>
            <button onClick={testGHL} disabled={testing.ghl} className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold disabled:opacity-50">{testing.ghl ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : settings.ghlConnected ? '✓ Connected!' : 'Test & Connect'}</button>
          </div>
        )}
      </div>

      {/* Typeform */}
      <div className="rounded-2xl border border-zinc-700 overflow-hidden">
        <button onClick={() => setExpanded(expanded === 'typeform' ? null : 'typeform')} className="w-full p-5 flex items-center justify-between hover:bg-zinc-800/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center"><FileText className="w-6 h-6 text-white" /></div>
            <div className="text-left"><div className="flex items-center gap-2"><span className="font-semibold text-white">Typeform</span>{settings.typeformEnabled && settings.typeformConnected && <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">✓ Active</span>}</div><p className="text-sm text-zinc-500">Add questions before booking</p></div>
          </div>
          <ChevronRight className={`w-5 h-5 text-zinc-500 transition-transform ${expanded === 'typeform' ? 'rotate-90' : ''}`} />
        </button>
        {expanded === 'typeform' && (
          <div className="p-5 border-t border-zinc-700 bg-zinc-800/30 space-y-4">
            <div className="flex items-center justify-between"><span className="text-white">Enable Typeform</span><button onClick={() => setSettings({ ...settings, typeformEnabled: !settings.typeformEnabled })} className={`w-12 h-7 rounded-full ${settings.typeformEnabled ? 'bg-purple-600' : 'bg-zinc-700'}`}><div className={`w-5 h-5 rounded-full bg-white transition-transform ${settings.typeformEnabled ? 'translate-x-6' : 'translate-x-1'}`} /></button></div>
            {settings.typeformEnabled && (
              <>
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20"><h5 className="font-medium text-white mb-2"><HelpCircle className="w-4 h-4 inline text-purple-400 mr-2" />Get Your Token</h5><ol className="text-sm text-zinc-400 ml-6 list-decimal space-y-1"><li>Go to <a href="https://admin.typeform.com/user/tokens" target="_blank" className="text-purple-400 underline">Typeform Developer Portal</a></li><li>Generate a token</li><li>Paste below</li></ol></div>
                <div><label className="block text-sm text-white mb-2">Access Token</label><div className="relative"><input type={showKey.tf ? 'text' : 'password'} value={settings.typeformAccessToken || ''} onChange={(e) => setSettings({ ...settings, typeformAccessToken: e.target.value, typeformConnected: false })} className="w-full bg-zinc-700 border border-zinc-600 rounded-xl py-3 px-4 pr-10 text-white" placeholder="tfp_xxxxxxx" /><button onClick={() => setShowKey({ ...showKey, tf: !showKey.tf })} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500">{showKey.tf ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
                {!settings.typeformConnected ? (
                  <button onClick={testTypeform} disabled={testing.typeform} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold disabled:opacity-50">{testing.typeform ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Connect & Fetch Forms'}</button>
                ) : (
                  <>
                    <div><label className="block text-sm text-white mb-2">Select Form</label><select value={settings.typeformId || ''} onChange={(e) => setSettings({ ...settings, typeformId: e.target.value })} className="w-full bg-zinc-700 border border-zinc-600 rounded-xl py-3 px-4 text-white"><option value="">Select...</option>{settings.typeformForms?.map((f: any) => <option key={f.id} value={f.id}>{f.title}</option>)}</select></div>
                    <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-400" /><span className="text-green-400">{settings.typeformForms?.length || 0} forms found</span></div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function TeamSettings({ settings, setSettings }: any) {
  const addMember = () => setSettings({ ...settings, roundRobinMembers: [...(settings.roundRobinMembers || []), { id: `m_${Date.now()}`, name: '', email: '', weight: 1 }] })
  const updateMember = (idx: number, field: string, value: any) => { const m = [...(settings.roundRobinMembers || [])]; m[idx] = { ...m[idx], [field]: value }; setSettings({ ...settings, roundRobinMembers: m }) }
  const removeMember = (idx: number) => setSettings({ ...settings, roundRobinMembers: settings.roundRobinMembers.filter((_: any, i: number) => i !== idx) })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h3 className="text-lg font-semibold text-white">Round Robin</h3><p className="text-sm text-zinc-500">Distribute bookings among team</p></div>
        <button onClick={() => setSettings({ ...settings, roundRobinEnabled: !settings.roundRobinEnabled })} className={`w-14 h-8 rounded-full ${settings.roundRobinEnabled ? 'bg-purple-600' : 'bg-zinc-700'}`}><div className={`w-5 h-5 rounded-full bg-white transition-transform ${settings.roundRobinEnabled ? 'translate-x-8' : 'translate-x-1.5'}`} /></button>
      </div>
      {settings.roundRobinEnabled && (
        <>
          <div className="flex items-center justify-between"><span className="text-sm font-medium text-white">Team Members</span><button onClick={addMember} className="text-sm text-purple-400 flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button></div>
          {(!settings.roundRobinMembers || settings.roundRobinMembers.length === 0) ? (
            <div className="text-center py-12 border-2 border-dashed border-zinc-700 rounded-xl"><Users className="w-12 h-12 mx-auto mb-3 text-zinc-600" /><p className="text-zinc-500">No members yet</p><button onClick={addMember} className="text-purple-400 mt-2">Add first member</button></div>
          ) : (
            <div className="space-y-4">{settings.roundRobinMembers.map((m: any, i: number) => (
              <div key={m.id} className="p-5 rounded-xl bg-zinc-800 border border-zinc-700">
                <div className="flex justify-between mb-4">
                  <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold">{m.name?.[0]?.toUpperCase() || (i+1)}</div><div><div className="text-white font-medium">{m.name || `Member ${i+1}`}</div><div className="text-xs text-zinc-500">{m.email || 'No email'}</div></div></div>
                  <button onClick={() => removeMember(i)} className="text-red-400 p-2 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-xs text-zinc-500 mb-1 block">Name</label><input type="text" value={m.name} onChange={(e) => updateMember(i, 'name', e.target.value)} className="w-full bg-zinc-700 border border-zinc-600 rounded-lg py-2 px-3 text-white text-sm" /></div>
                  <div><label className="text-xs text-zinc-500 mb-1 block">Email</label><input type="email" value={m.email} onChange={(e) => updateMember(i, 'email', e.target.value)} className="w-full bg-zinc-700 border border-zinc-600 rounded-lg py-2 px-3 text-white text-sm" /></div>
                  <div><label className="text-xs text-zinc-500 mb-1 block">Calendar ID</label><input type="text" value={m.googleCalendarId || ''} onChange={(e) => updateMember(i, 'googleCalendarId', e.target.value)} className="w-full bg-zinc-700 border border-zinc-600 rounded-lg py-2 px-3 text-white text-sm" placeholder="primary" /></div>
                  <div><label className="text-xs text-zinc-500 mb-1 block">Weight: {m.weight}</label><input type="range" min={1} max={10} value={m.weight} onChange={(e) => updateMember(i, 'weight', parseInt(e.target.value))} className="w-full accent-purple-500" /></div>
                </div>
              </div>
            ))}</div>
          )}
        </>
      )}
    </div>
  )
}
