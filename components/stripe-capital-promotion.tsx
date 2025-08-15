'use client'

import React, { useEffect, useState } from 'react'
import { loadConnectAndInitialize } from '@stripe/connect-js/pure'
import {
  ConnectComponentsProvider,
  ConnectCapitalFinancingPromotion,
  ConnectCapitalFinancingApplication,
  ConnectCapitalFinancing,
} from '@stripe/react-connect-js'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { X, AlertCircle, ArrowLeft, ExternalLink } from 'lucide-react'

interface StripeCapitalPromotionProps {
  onClose: () => void
  stripePublishableKey?: string
  connectedAccountId?: string
  capitalAccountId?: string
}

type CapitalStep = 'promotion' | 'application' | 'financing' | 'reporting'


export function StripeCapitalPromotion({ 
  onClose, 
  stripePublishableKey,
  connectedAccountId,
  capitalAccountId 
}: StripeCapitalPromotionProps) {
  const [stripeConnectInstance, setStripeConnectInstance] = useState<any>(null)
  const [capitalConnectInstance, setCapitalConnectInstance] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState<CapitalStep>('promotion')
  const [generatingAccountLink, setGeneratingAccountLink] = useState(false)
  const [hasFinancingInProgress, setHasFinancingInProgress] = useState(false)

  useEffect(() => {
    if (!stripePublishableKey || !connectedAccountId || !capitalAccountId) {
      setError('Missing required Stripe configuration. Please provide your Stripe publishable key, connected account ID, and capital account ID.')
      setLoading(false)
      return
    }

    const initializeStripe = async () => {
      try {
        // Create account session for the main connected account (financing & reporting)
        const accountSessionResponse = await fetch('/api/stripe/create-account-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            account: connectedAccountId,
            components: {
              capital_financing_promotion: {
                enabled: true,
              },
            },
          }),
        })

        if (!accountSessionResponse.ok) {
          throw new Error('Failed to create account session')
        }

        const { client_secret } = await accountSessionResponse.json()

        // Initialize Connect instance for main account
        const connectInstance = loadConnectAndInitialize({
          publishableKey: stripePublishableKey,
          fetchClientSecret: async () => client_secret,
          appearance: {
            theme: 'stripe',
            variables: {
              fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
              fontSizeBase: '14px',
              fontWeightNormal: '400',
              fontWeightMedium: '500',
              fontWeightBold: '600',
            },
          },
        })

        setStripeConnectInstance(connectInstance)

        // Create account session for the capital account (promotion & application)
        const capitalAccountSessionResponse = await fetch('/api/stripe/create-capital-account-session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            account: capitalAccountId,
            components: {
              capital_financing_promotion: {
                enabled: true,
              },
              capital_financing_application: {
                enabled: true,
              },
            },
          }),
        })

        if (!capitalAccountSessionResponse.ok) {
          throw new Error('Failed to create capital account session')
        }

        const { client_secret: capital_client_secret } = await capitalAccountSessionResponse.json()

        // Initialize Connect instance for capital account
        const capitalConnectInstance = loadConnectAndInitialize({
          publishableKey: stripePublishableKey,
          fetchClientSecret: async () => capital_client_secret,
          appearance: {
            theme: 'stripe',
            variables: {
              fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
              fontSizeBase: '14px',
              fontWeightNormal: '400',
              fontWeightMedium: '500',
              fontWeightBold: '600',
            },
          },
        })

        setCapitalConnectInstance(capitalConnectInstance)
        
        // Check for existing financing (this would normally come from your backend)
        // For demo purposes, you can set this to true to test the UI
        // setHasFinancingInProgress(true)
        
        setLoading(false)
      } catch (err) {
        console.error('Error initializing Stripe:', err)
        setError(err instanceof Error ? err.message : 'Failed to initialize Stripe Connect')
        setLoading(false)
      }
    }

    initializeStripe()
  }, [stripePublishableKey, connectedAccountId, capitalAccountId])

  if (!stripePublishableKey || !connectedAccountId || !capitalAccountId) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Stripe Configuration Required
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              To display Stripe Capital financing options, please provide your Stripe configuration:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-gray-600">
              <li>Stripe publishable key (starts with pk_)</li>
              <li>Connected account ID (starts with acct_)</li>
              <li>Capital account ID (starts with acct_)</li>
            </ul>
            <p className="text-sm text-blue-600">
              Contact your administrator to configure these settings.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Stripe Capital</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3">Loading Stripe Capital options...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            Error Loading Stripe Capital
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-red-600">{error}</p>
            <p className="text-sm text-gray-600">
              Please check your Stripe configuration and try again. You may need to:
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li>Verify your Stripe publishable key</li>
              <li>Ensure the connected account ID is valid</li>
              <li>Set up the backend API endpoint for account sessions</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    )
  }

  const stepTitles = {
    promotion: 'Capital Offers',
    application: 'Apply for Capital',
    financing: 'Financing Options',
    reporting: 'Capital Reports'
  }

  const stepDescriptions = {
    promotion: 'Discover financing options tailored to your property business',
    application: 'Complete your application for business capital',
    financing: 'Review personalized financing offers and terms',
    reporting: 'Track capital repayments and transaction history'
  }

  const renderPromotion = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#003580] to-[#0071c2] text-white rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-3">💰 Grow Your Property Business</h3>
        <p className="text-blue-100 leading-relaxed">
          Access capital to fund property improvements, marketing campaigns, or seasonal inventory. 
          Repayment is made through your booking commissions with flexible terms that adapt to your business.
        </p>
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold">€25K+</div>
            <div className="text-sm text-blue-200">Available funding</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">1-2</div>
            <div className="text-sm text-blue-200">Days to funding</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">0%</div>
            <div className="text-sm text-blue-200">Traditional interest</div>
          </div>
        </div>
      </div>
      
      {hasFinancingInProgress ? (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
              <div className="text-white text-sm">⏳</div>
            </div>
            <div>
              <h4 className="font-semibold text-amber-900">Financing in Progress</h4>
              <p className="text-amber-800 text-sm mt-1">
                You have an active capital advance. You can apply for a new offer once your current financing has been repaid.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm min-h-[600px]">
          {capitalConnectInstance && (
            <ConnectComponentsProvider connectInstance={capitalConnectInstance}>
              <ConnectCapitalFinancingPromotion 
                onContinue={() => setCurrentStep('application')}
              />
            </ConnectComponentsProvider>
          )}
        </div>
      )}
    </div>
  )

  const renderApplication = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#003580] to-[#0071c2] text-white rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-3">📋 Streamlined Application</h3>
        <p className="text-blue-100 leading-relaxed">
          Your property information is pre-filled based on booking history and performance metrics. 
          Complete the application to receive personalized financing offers tailored to your business.
        </p>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold">Pre-filled</div>
            <div className="text-sm text-blue-200">Property data</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">Fast</div>
            <div className="text-sm text-blue-200">Qualification</div>
          </div>
        </div>
      </div>
      
      {hasFinancingInProgress ? (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
              <div className="text-white text-sm">⏳</div>
            </div>
            <div>
              <h4 className="font-semibold text-amber-900">Financing in Progress</h4>
              <p className="text-amber-800 text-sm mt-1">
                You cannot apply for additional capital while you have an active advance.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm min-h-[600px]">
          {capitalConnectInstance && (
            <ConnectComponentsProvider connectInstance={capitalConnectInstance}>
              <ConnectCapitalFinancingApplication 
                onApplicationComplete={() => setCurrentStep('financing')}
              />
            </ConnectComponentsProvider>
          )}
        </div>
      )}
    </div>
  )

  const renderFinancing = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#003580] to-[#0071c2] text-white rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-3">💼 Personalized Offers</h3>
        <p className="text-blue-100 leading-relaxed">
          Review financing offers customized for your accommodation business. 
          Terms are tailored to seasonal booking patterns and cash flow to maximize your success.
        </p>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold">€5K-€50K</div>
            <div className="text-sm text-blue-200">Offer range</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">Flexible</div>
            <div className="text-sm text-blue-200">Commission terms</div>
          </div>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm min-h-[600px]">
        {stripeConnectInstance && (
          <ConnectComponentsProvider connectInstance={stripeConnectInstance}>
            <ConnectCapitalFinancing 
              onFinancingAccepted={() => setCurrentStep('reporting')}
            />
          </ConnectComponentsProvider>
        )}
      </div>
    </div>
  )

  const renderReporting = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#003580] to-[#0071c2] text-white rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-3">📊 Capital Management</h3>
        <p className="text-blue-100 leading-relaxed">
          Track your capital repayments through booking commissions. All transactions are tagged 
          as 'financing_payout' or 'financing_paydown' for easy reconciliation in your reports.
        </p>
        
        <div className="space-y-3 mt-4">
          <div className="text-sm text-blue-200 font-medium">Sample Capital Report Data:</div>
          <div className="bg-white/20 backdrop-blur rounded-lg p-4">
            <div className="text-white font-medium">💰 financing_payout</div>
            <div className="text-sm text-blue-200 mt-1">Initial advance disbursement</div>
            <div className="text-lg font-bold text-white mt-2">+$25,000.00</div>
          </div>
          <div className="bg-white/20 backdrop-blur rounded-lg p-4">
            <div className="text-white font-medium">📉 financing_paydown</div>
            <div className="text-sm text-blue-200 mt-1">Withheld funds from booking commissions</div>
            <div className="text-lg font-bold text-white mt-2">-$45.00</div>
          </div>
          <div className="bg-white/20 backdrop-blur rounded-lg p-4">
            <div className="text-white font-medium">💳 payout</div>
            <div className="text-sm text-blue-200 mt-1">Net payout to your bank account</div>
            <div className="text-lg font-bold text-white mt-2">$144.20</div>
          </div>
        </div>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-lg p-8 shadow-sm">
        <div className="text-center space-y-6">
          <button
            onClick={async () => {
              setGeneratingAccountLink(true)
              try {
                const response = await fetch('/api/stripe/create-account-link', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    accountId: connectedAccountId
                  }),
                })
                
                if (!response.ok) {
                  throw new Error('Failed to create account link')
                }
                
                const { url } = await response.json()
                window.open(url, '_blank')
              } catch (error) {
                console.error('Error generating account link:', error)
                alert('Failed to create account link. Please try again.')
              } finally {
                setGeneratingAccountLink(false)
              }
            }}
            disabled={generatingAccountLink}
            className="w-16 h-16 bg-[#0071c2] hover:bg-[#005bb5] rounded-full flex items-center justify-center mx-auto transition-colors cursor-pointer disabled:opacity-50"
          >
            {generatingAccountLink ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            ) : (
              <ExternalLink className="h-8 w-8 text-white" />
            )}
          </button>
          <div>
            <h4 className="text-xl font-semibold text-gray-900 mb-2">Access Capital Reports</h4>
            <p className="text-gray-600 max-w-md mx-auto">
              Generate detailed reports showing capital disbursements and repayments through your booking revenue. 
              Perfect for accounting and financial planning.
            </p>
          </div>
        </div>
      </div>
    </div>
  )

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'promotion':
        return renderPromotion()
      case 'application':
        return renderApplication()
      case 'financing':
        return renderFinancing()
      case 'reporting':
        return renderReporting()
      default:
        return renderPromotion()
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Simple header with back button and close */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          {currentStep !== 'promotion' && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                const steps: CapitalStep[] = ['promotion', 'application', 'financing', 'reporting']
                const currentIndex = steps.indexOf(currentStep)
                if (currentIndex > 0) {
                  setCurrentStep(steps[currentIndex - 1])
                }
              }}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <h1 className="text-2xl font-bold text-gray-900">
            {stepTitles[currentStep]}
          </h1>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="text-gray-600 hover:text-gray-900">
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Step Navigation */}
      <div className="mb-6">
        <div className="flex space-x-0 bg-gray-50 rounded-lg p-1 border">
          {(['promotion', 'application', 'financing', 'reporting'] as CapitalStep[]).map((step, index) => {
            const isActive = currentStep === step
            const isCompleted = ['promotion', 'application', 'financing', 'reporting'].indexOf(step) < ['promotion', 'application', 'financing', 'reporting'].indexOf(currentStep)
            
            return (
              <button
                key={step}
                onClick={() => setCurrentStep(step)}
                className={`flex-1 px-4 py-3 text-sm font-medium rounded-md transition-all duration-200 relative ${
                  isActive
                    ? 'bg-[#0071c2] text-white shadow-md transform scale-105'
                    : isCompleted
                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isActive 
                      ? 'bg-white text-[#0071c2]' 
                      : isCompleted 
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}>
                    {isCompleted ? '✓' : index + 1}
                  </span>
                  <span className="hidden sm:inline">{stepTitles[step]}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="text-center">
          <p className="text-lg text-gray-700 font-medium">
            {stepDescriptions[currentStep]}
          </p>
        </div>
        
        {stripeConnectInstance && (
          <ConnectComponentsProvider connectInstance={stripeConnectInstance}>
            {renderCurrentStep()}
          </ConnectComponentsProvider>
        )}
      </div>
    </div>
  )
} 