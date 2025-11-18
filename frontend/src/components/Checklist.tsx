import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Facebook, MessageCircle, Music, RefreshCw, Loader2, AlertTriangle, ExternalLink } from 'lucide-react'
import { Button } from './ui/button'
import { IntegrationNotification, Integration } from '../types/api'
import { getIntegrations, updateIntegration } from '../services/api'
import { useIntegrationNotifications } from '../hooks/useIntegrationNotifications'

interface PlatformConfig {
  id: string
  label: string
  provider: string
  icon: React.ReactNode
  color: string
  description: string
}

const REQUIRED_PLATFORMS: PlatformConfig[] = [
  {
    id: 'googleads',
    label: 'Google Ads',
    provider: 'googleads',
    icon: <Search className="h-5 w-5 text-white" />,
    color: 'bg-red-500',
    description: 'Sync campaigns and conversion data from Google Ads.',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    provider: 'facebook',
    icon: <Facebook className="h-5 w-5 text-white" />,
    color: 'bg-blue-600',
    description: 'Connect Meta Ads for real-time performance.',
  },
  {
    id: 'line',
    label: 'LINE OA',
    provider: 'line',
    icon: <MessageCircle className="h-5 w-5 text-white" />,
    color: 'bg-green-500',
    description: 'Pull CRM and messaging KPIs from LINE OA.',
  },
  {
    id: 'tiktok',
    label: 'TikTok Ads',
    provider: 'tiktok',
    icon: <Music className="h-5 w-5 text-white" />,
    color: 'bg-zinc-900',
    description: 'Monitor short-form video campaigns from TikTok.',
  },
]

const Checklist: React.FC = () => {
  const navigate = useNavigate()
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionTarget, setActionTarget] = useState<string | null>(null)
  const { notifications, loading: loadingNotifications, error: notificationError, refetch } = useIntegrationNotifications('open')
  const [platformAlert, setPlatformAlert] = useState<{ title: string; description: string; timestamp: string } | null>(null)

  const loadIntegrations = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getIntegrations()
      setIntegrations(data || [])
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load integration status from the API')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadIntegrations()
    refetch()
  }, [loadIntegrations])

  const integrationMap = useMemo(() => {
    return integrations.reduce<Record<string, Integration>>((acc, integration) => {
      acc[integration.provider] = integration
      return acc
    }, {})
  }, [integrations])

  const steps = useMemo(() => {
    return REQUIRED_PLATFORMS.map((platform) => {
      const integration = integrationMap[platform.provider]
      const isConnected = Boolean(integration?.isActive)
      return {
        ...platform,
        status: isConnected ? 'connected' : 'disconnected',
        integration,
      }
    })
  }, [integrationMap])

  const completedSteps = steps.filter((step) => step.status === 'connected').length
  const completionPercent = useMemo(() => {
    if (!steps.length) return 0
    return Math.round((completedSteps / steps.length) * 100)
  }, [completedSteps, steps.length])

  const handleToggle = async (provider: string) => {
    const integration = integrationMap[provider]
    if (!integration) {
      setError('Integration record not found. Configure it first via Integrations > Add Integration.')
      return
    }

    try {
      setActionTarget(provider)
      await updateIntegration(integration.id, { isActive: !integration.isActive })
      await loadIntegrations()
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to update integration status')
    } finally {
      setActionTarget(null)
    }
  }

  const handleConfigure = (provider: string, label: string) => {
    const timestamp = new Date().toLocaleString()
    setPlatformAlert({
      title: `${label} integration ยังไม่พร้อมเชื่อมต่อ`,
      description:
        'ขณะนี้ระบบกำลังเตรียมเชื่อมต่อ API จากแพลตฟอร์มดังกล่าว โปรดตรวจสอบสิทธิ์การเข้าถึงและรอให้ผู้ดูแลทำการเชื่อมต่อ เมื่อพร้อมแล้วคุณจะได้รับการแจ้งเตือนอัตโนมัติในหน้านี้',
      timestamp,
    })
  }

  const handleResetAll = async () => {
    const activeIntegrations = integrations.filter((integration) => integration.isActive)
    if (!activeIntegrations.length) {
      return
    }

    try {
      setActionTarget('reset-all')
      await Promise.all(activeIntegrations.map((integration) => updateIntegration(integration.id, { isActive: false })))
      await loadIntegrations()
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to reset integrations')
    } finally {
      setActionTarget(null)
    }
  }

  const handleSkip = () => {
    localStorage.setItem('hasCompletedChecklist', 'true')
    navigate('/dashboard')
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center p-8 overflow-hidden bg-gradient-to-b from-[#222222] via-[#2f2f2f] to-[#3a3a3a]">
      <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "url('/image/—Pngtree—black and orange glitter background_1233513.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.25),_transparent_65%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(0,0,0,0.75),rgba(0,0,0,0.35))]" />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-x-10 top-6 h-64 rounded-full bg-white/8 blur-3xl" />
        <div className="absolute inset-x-20 bottom-6 h-80 rounded-full bg-black/30 blur-[160px]" />
      </div>
      <div className="relative w-full max-w-5xl rounded-[40px] border border-white/10 bg-white/97 p-10 shadow-[0_60px_120px_rgba(0,0,0,0.45)] space-y-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 text-gray-900">
            <p className="text-xs uppercase tracking-[0.6em] text-[#f18e49]">Onboarding flow</p>
            <h1 className="text-4xl font-semibold text-gray-900">Checklist</h1>
            <p className="text-base text-gray-600 max-w-xl">Link every data source to unlock the full real-time dashboard experience before entering the live RGA workspace.</p>
          </div>
          <div className="flex items-center gap-4 rounded-3xl border border-orange-200 bg-gradient-to-br from-[#1b1b1b] via-[#0f0f0f] to-[#050505] px-6 py-4 shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-orange-400 to-amber-200 text-2xl font-black tracking-tight text-black shadow-[0_0_40px_rgba(249,115,22,0.45)]">
              RGA
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.42em] text-orange-200">Rise Group Asia</p>
              <p className="text-lg font-semibold text-white">Intelligence Operations Suite</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-white/5 bg-gradient-to-br from-[#101010] via-[#070707] to-[#050505] p-6 text-white shadow-[0_20px_40px_rgba(0,0,0,0.35)]">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.4em] text-white/60">Progress</p>
                <h2 className="text-2xl font-semibold text-white">Welcome to RGA Dashboard</h2>
                <p className="text-sm text-white/60">
                  You're {completedSteps} out of {steps.length} integrations online
                </p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-black text-orange-300">{completionPercent}%</p>
                <p className="text-xs uppercase tracking-[0.3em] text-white/40">Complete</p>
              </div>
            </div>
            <div className="mt-6 h-4 rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 via-orange-500 to-amber-300 shadow-[0_0_12px_rgba(249,115,22,0.7)] transition-all"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          <div className="rounded-3xl border border-white/5 bg-gradient-to-b from-[#111] via-[#090909] to-[#040404] p-6 text-white shadow-[0_25px_60px_rgba(0,0,0,0.35)]">
            {notificationError && (
              <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                {notificationError}
              </div>
            )}
            {platformAlert && (
              <div className="mb-4 rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4 text-sm text-orange-50">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4" />
                  <div>
                    <p className="font-semibold text-white">{platformAlert.title}</p>
                    <p className="text-sm text-white/80">{platformAlert.description}</p>
                    <p className="text-xs text-white/50 mt-1">อัปเดตเมื่อ {platformAlert.timestamp}</p>
                  </div>
                </div>
              </div>
            )}
            {!loadingNotifications && notifications.length > 0 && (
              <div className="mb-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-orange-300">Alerts</p>
                    <h3 className="text-xl font-semibold text-white">Action required</h3>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white/80 hover:bg-white/10"
                    onClick={refetch}
                  >
                    <RefreshCw className="mr-2 h-4 w-4" /> Refresh alerts
                  </Button>
                </div>

                <div className="space-y-3">
                  {notifications.map((alert: IntegrationNotification) => (
                    <div
                      key={alert.id}
                      className="flex flex-col gap-3 rounded-2xl border border-orange-500/20 bg-orange-500/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-orange-300" />
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {alert.title}
                            {alert.integration?.name ? ` · ${alert.integration.name}` : ''}
                          </p>
                          {alert.reason && <p className="text-xs text-white/80">{alert.reason}</p>}
                          <p className="text-xs text-white/50">
                            {new Date(alert.createdAt).toLocaleString()} · {alert.platform.toUpperCase()}
                          </p>
                        </div>
                      </div>
                      {alert.actionUrl && (
                        <Button
                          variant="outline"
                          className="w-full border-white/25 text-white hover:bg-white/10 sm:w-auto"
                          onClick={() => window.open(alert.actionUrl!, '_blank')}
                        >
                          <ExternalLink className="mr-2 h-4 w-4" /> Go to setup
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-white/50">Integrations</p>
                <h3 className="text-xl font-semibold">Connect external APIs</h3>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 border-white/30 bg-white/5 text-white hover:bg-white/10"
                  onClick={() => navigate('/integrations')}
                >
                  Open workspace
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 border-white/30 bg-white/5 text-white hover:bg-white/10"
                  onClick={loadIntegrations}
                  disabled={loading || actionTarget === 'reset-all'}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Refresh
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 border-white/30 bg-white/5 text-white hover:bg-white/10"
                  onClick={handleResetAll}
                  disabled={!integrations.some((integration) => integration.isActive) || actionTarget === 'reset-all'}
                >
                  {actionTarget === 'reset-all' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Reset all
                </Button>
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-12 text-white/60">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Fetching integrations from the API...
              </div>
            ) : (
              <div className="space-y-4">
                {steps.map((step) => (
                  <div
                    key={step.id}
                    className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0b0b0b]/80 p-5 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`${step.color} p-3 rounded-2xl shadow-lg shadow-black/40`}>{step.icon}</div>
                      <div>
                        <p className="text-lg font-semibold text-white">{step.label}</p>
                        <p className="text-sm text-white/70">{step.description}</p>
                        {step.integration?.lastSyncAt && (
                          <p className="text-xs text-white/40">
                            Last sync · {new Date(step.integration.lastSyncAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium border ${
                          step.status === 'connected'
                            ? 'border-emerald-400/30 text-emerald-200 bg-emerald-500/10'
                            : 'border-white/20 text-white/70'
                        }`}
                      >
                        {step.status === 'connected' ? 'Connected' : 'Disconnected'}
                      </span>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        {step.integration ? (
                          <Button
                            variant="outline"
                            className={`min-w-[150px] border transition ${
                              step.status === 'connected'
                                ? 'border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/10'
                                : 'border-orange-400/60 text-orange-200 hover:bg-orange-500/10'
                            }`}
                            onClick={() => handleToggle(step.provider)}
                            disabled={actionTarget === step.provider}
                          >
                            {actionTarget === step.provider ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : step.status === 'connected' ? (
                              'Disconnect'
                            ) : (
                              'Activate'
                            )}
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            className="min-w-[150px] border border-orange-400/60 text-orange-200 hover:bg-orange-500/10"
                            onClick={() => handleConfigure(step.provider, step.label)}
                          >
                            Configure
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          className="min-w-[150px] border-white/25 text-white/80 hover:bg-white/10"
                          onClick={() => handleConfigure(step.provider, step.label)}
                        >
                          Open data setup
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end mt-8">
            <Button
              variant="outline"
              className="px-6 py-3 text-lg border-white/30 text-white hover:bg-white/10"
              onClick={handleSkip}
            >
              Skip for now
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checklist
