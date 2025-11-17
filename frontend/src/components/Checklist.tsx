import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Facebook, MessageCircle, Music, RefreshCw } from 'lucide-react'
import { Button } from './ui/button'

interface IntegrationStep {
  id: string
  name: string
  platform: string
  status: 'connected' | 'disconnected'
  icon: React.ReactNode
  color: string
}

const Checklist: React.FC = () => {
  const navigate = useNavigate()
  const [steps, setSteps] = useState<IntegrationStep[]>([
    {
      id: 'google',
      name: 'Google',
      platform: 'googleads',
      status: 'disconnected',
      icon: <Search className="h-5 w-5 text-white" />,
      color: 'bg-red-500',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      platform: 'facebook',
      status: 'disconnected',
      icon: <Facebook className="h-5 w-5 text-white" />,
      color: 'bg-blue-600',
    },
    {
      id: 'line',
      name: 'Line',
      platform: 'line',
      status: 'disconnected',
      icon: <MessageCircle className="h-5 w-5 text-white" />,
      color: 'bg-green-500',
    },
    {
      id: 'tiktok',
      name: 'Tiktok',
      platform: 'tiktok',
      status: 'disconnected',
      icon: <Music className="h-5 w-5 text-white" />,
      color: 'bg-zinc-900',
    },
  ])

  const completedSteps = steps.filter((step) => step.status === 'connected').length
  const completionPercent = useMemo(() => {
    if (!steps.length) return 0
    return Math.round((completedSteps / steps.length) * 100)
  }, [completedSteps, steps.length])

  const handleConnect = (id: string) => {
    setSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, status: step.status === 'connected' ? 'disconnected' : 'connected' } : step
      )
    )
  }

  const handleSkip = () => {
    localStorage.setItem('hasCompletedChecklist', 'true')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#e7e3de] flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-gradient-to-br from-[#ff8c1a] to-[#ff4d00] rounded-[32px] shadow-[0_30px_60px_rgba(0,0,0,0.25)] p-10 text-white space-y-10">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold">Checklist</h1>
          <p className="text-lg font-light">Get started with RGA Dashboard in minutes</p>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-xl text-gray-900">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Welcome to RGA Dashboard! 🎉</h2>
                <p className="text-sm text-gray-500">
                  You're {completedSteps} out of {steps.length} steps complete
                </p>
              </div>
              <div className="text-sm font-semibold text-gray-600">{completionPercent}% Complete</div>
            </div>
            <div className="mt-4 h-6 bg-gray-200 rounded-full p-1">
              <div className="h-full bg-gray-900 rounded-full transition-all" style={{ width: `${completionPercent}%` }} />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-2xl text-gray-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">API Integration</h3>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setSteps((prev) => [...prev])}>
                <RefreshCw className="h-4 w-4" /> Refresh
              </Button>
            </div>

            <div className="space-y-4">
              {steps.map((step) => (
                <div
                  key={step.id}
                  className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-2xl border border-gray-200 p-4 shadow-sm"
                >
                  <div className="flex items-center gap-4">
                    <div className={`${step.color} p-3 rounded-2xl`}>{step.icon}</div>
                    <div>
                      <p className="text-lg font-semibold">{step.name}</p>
                      <p className="text-sm text-gray-500 capitalize">{step.platform}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium border ${
                        step.status === 'connected'
                          ? 'border-green-200 text-green-700 bg-green-50'
                          : 'border-gray-200 text-gray-600 bg-gray-50'
                      }`}
                    >
                      {step.status === 'connected' ? 'Connected' : 'Disconnected'}
                    </span>
                    <Button
                      variant="outline"
                      className={`min-w-[110px] ${
                        step.status === 'connected'
                          ? 'border-green-500 text-green-600'
                          : 'border-gray-300 text-gray-700'
                      }`}
                      onClick={() => handleConnect(step.id)}
                    >
                      {step.status === 'connected' ? 'Disconnect' : 'Connect'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-8">
              <Button variant="outline" className="px-6 py-3 text-lg" onClick={handleSkip}>
                Skip
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checklist
