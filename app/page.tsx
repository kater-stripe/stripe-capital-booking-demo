'use client'

import { useState } from "react"
import { Search, Home, Calendar, List, MapPin, Rocket, Mail, Star, BarChart3, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { StripeCapitalPromotion } from "@/components/stripe-capital-promotion"

export default function BookingDashboard() {
  const [showStripeCapital, setShowStripeCapital] = useState(false)

  const handleFinanceClick = () => {
    setShowStripeCapital(true)
  }

  const handleCloseStripeCapital = () => {
    setShowStripeCapital(false)
  }

  const handleHomeClick = () => {
    setShowStripeCapital(false)
  }
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#003580] text-white">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Logo */}
          <div className="flex items-center">
            <span className="text-2xl font-bold">Booking</span>
            <span className="text-2xl font-bold text-[#0071c2]">.com</span>
          </div>

          {/* Search and Account */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Input
                placeholder="Search"
                className="w-48 bg-white/20 border-white/30 text-white placeholder:text-white/70"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/70" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-[#003580]" />
              </div>
              <span className="text-sm">Account</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="bg-[#004494] px-4">
          <div className="flex items-center">
            <div className="flex items-center gap-8">
              <div 
                className={`flex flex-col items-center py-3 px-2 cursor-pointer transition-colors ${
                  !showStripeCapital 
                    ? 'bg-[#0071c2] text-white' 
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
                onClick={handleHomeClick}
              >
                <Home className="h-5 w-5 mb-1" />
                <span className="text-xs">Home</span>
              </div>
              <div className="flex flex-col items-center py-3 px-2 text-white/80 hover:text-white">
                <Calendar className="h-5 w-5 mb-1" />
                <span className="text-xs">Rates & Availability</span>
              </div>
              <div className="flex flex-col items-center py-3 px-2 text-white/80 hover:text-white">
                <List className="h-5 w-5 mb-1" />
                <span className="text-xs">Reservations</span>
              </div>
              <div className="flex flex-col items-center py-3 px-2 text-white/80 hover:text-white relative">
                <MapPin className="h-5 w-5 mb-1" />
                <span className="text-xs">Property</span>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-[10px] text-white">1</span>
                </div>
              </div>
              <div className="flex flex-col items-center py-3 px-2 text-white/80 hover:text-white">
                <Rocket className="h-5 w-5 mb-1" />
                <span className="text-xs">Opportunities</span>
              </div>
              <div className="flex flex-col items-center py-3 px-2 text-white/80 hover:text-white">
                <Mail className="h-5 w-5 mb-1" />
                <span className="text-xs">Inbox</span>
              </div>
              <div className="flex flex-col items-center py-3 px-2 text-white/80 hover:text-white">
                <Star className="h-5 w-5 mb-1" />
                <span className="text-xs">Guest Reviews</span>
              </div>
              <div 
                className={`flex flex-col items-center py-3 px-2 cursor-pointer transition-colors ${
                  showStripeCapital 
                    ? 'bg-[#0071c2] text-white' 
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
                onClick={handleFinanceClick}
              >
                <BarChart3 className="h-5 w-5 mb-1" />
                <span className="text-xs">Finance</span>
              </div>
              <div className="flex flex-col items-center py-3 px-2 text-white/80 hover:text-white">
                <BarChart3 className="h-5 w-5 mb-1" />
                <span className="text-xs">Analytics</span>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {showStripeCapital ? (
          /* Stripe Capital Content */
          <div className="max-w-6xl mx-auto">
            <StripeCapitalPromotion 
              onClose={handleCloseStripeCapital}
              stripePublishableKey={process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}
              connectedAccountId={process.env.NEXT_PUBLIC_STRIPE_CONNECTED_ACCOUNT_ID}
              capitalAccountId={process.env.NEXT_PUBLIC_STRIPE_CAPITAL_ACCOUNT_ID}
            />
          </div>
        ) : (
          /* Default Dashboard Content */
          <div className="max-w-6xl mx-auto">
            {/* Capital Offer Qualification Banner */}
            <div 
              onClick={handleFinanceClick}
              className="bg-gradient-to-r from-[#003580] to-[#0071c2] text-white rounded-lg p-6 mb-6 cursor-pointer hover:from-[#002860] hover:to-[#005bb5] transition-all duration-200 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold mb-1">🎉 You are qualified for a capital offer!</h2>
                    <p className="text-blue-100">
                      Based on your booking performance, you're eligible for up to €25,000 in business funding. Click here to see details.
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">€25K+</div>
                  <div className="text-sm text-blue-200">Available funding</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Welcome Section */}
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-gray-400" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Welcome!</h1>
                    <p className="text-gray-600">
                      We're happy to have <span className="text-[#0071c2]">Flat in Kallithea</span> as a partner.
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Section */}
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  Guests can't make bookings at your property yet.
                </h2>
                <p className="text-gray-600">To start receiving guests, just follow the steps below.</p>
              </div>
            </div>

            {/* Steps Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              {/* Step 1 */}
              <Card className="bg-white shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-center w-10 h-10 bg-red-500 text-white rounded-lg mb-4 font-bold text-lg">
                    1
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Take our guided tour</h3>
                  <p className="text-gray-600 text-sm mb-6">
                    Follow us as we guide you through the most important features of your Extranet.
                  </p>
                  <Button variant="outline" className="w-full bg-transparent">
                    Start guided tour
                  </Button>
                </CardContent>
              </Card>

              {/* Step 2 */}
              <Card className="bg-white shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-center w-10 h-10 bg-red-500 text-white rounded-lg mb-4 font-bold text-lg">
                    2
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Update your calendar</h3>
                  <p className="text-gray-600 text-sm mb-6">
                    Bookings you receive are instant. Avoid overbookings by updating your calendar.
                  </p>
                  <Button variant="outline" className="w-full bg-transparent">
                    Update calendar
                  </Button>
                </CardContent>
              </Card>

              {/* Step 3 */}
              <Card className="bg-white shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-center w-10 h-10 bg-red-500 text-white rounded-lg mb-4 font-bold text-lg">
                    3
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Get online and bookable</h3>
                  <p className="text-gray-600 text-sm mb-6">and start getting reservations</p>
                  <Button className="w-full bg-[#0071c2] hover:bg-[#005bb5] text-white">
                    Go online and bookable now!
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Property Details Section */}
            <div className="bg-white rounded-lg p-6 shadow-sm mt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Property Details</h2>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-[#0071c2] rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-sm text-gray-600">
                  <span className="text-[#0071c2] underline cursor-pointer">Add more photos</span> Quality photos showcase
                  all your space has to offer, plus they attract potential guests!
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
