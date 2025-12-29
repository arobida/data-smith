import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { generateHotels } from '@/lib/server/generate-hotels'
import { generateHotelsFallback } from '@/lib/server/generate-hotels-fallback'
import { HotelList } from '@/components/HotelList'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [fallbackHotels, setFallbackHotels] = useState<Array<any> | null>(null)
  const queryClient = useQueryClient()

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!searchQuery.trim()) {
      setError('Please enter a search query')
      return
    }

    setError(null)
    setIsGenerating(true)
    setShowResults(false)
    setFallbackHotels(null) // Clear previous fallback hotels

    try {
      const result = await generateHotels({ data: { query: searchQuery } })

      if (!result.success) {
        throw new Error(result.message)
      }

      // Server started the generation process
      // Poll for new hotels every 5 seconds for up to 120 seconds (increased timeout)
      const maxAttempts = 24 // 120 seconds total (2 minutes)
      const pollInterval = 5000 // 5 seconds

      const initialData = queryClient.getQueryData<Array<any>>([
        'hotels',
        'file-sync',
      ])
      const initialCount = initialData?.length || 0

      let attempt = 0
      let newHotelsFound = false

      while (attempt < maxAttempts && !newHotelsFound) {
        await new Promise((resolve) => setTimeout(resolve, pollInterval))

        await queryClient.invalidateQueries({
          queryKey: ['hotels', 'file-sync'],
        })

        // Wait a bit for the refetch to complete
        await new Promise((resolve) => setTimeout(resolve, 500))

        const currentData = queryClient.getQueryData<Array<any>>([
          'hotels',
          'file-sync',
        ])
        const currentCount = currentData?.length || 0

        if (currentCount > initialCount) {
          newHotelsFound = true
          break
        }

        attempt++
      }

      if (!newHotelsFound) {
        console.log('Main method failed, trying fallback...')

        const fallbackResult = await generateHotelsFallback({
          data: { query: searchQuery },
        })

        if (!fallbackResult.success) {
          throw new Error(
            `Generation failed. Main method: timeout, Fallback method: ${fallbackResult.message || 'unknown error'}`,
          )
        }

        // Store the fallback hotels for immediate display
        if (fallbackResult.hotels) {
          setFallbackHotels(fallbackResult.hotels)
        }

        // Also invalidate cache so file-based sync picks them up eventually
        await queryClient.invalidateQueries({
          queryKey: ['hotels', 'file-sync'],
        })
      }

      setShowResults(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate hotels. Please try again.',
      )
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FFF8DC] via-[#FFE4B5] to-[#FFDAB9]">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Topographic Lines */}
        <svg
          className="absolute top-0 left-0 w-full h-full opacity-10"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="topo"
              x="0"
              y="0"
              width="200"
              height="200"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M10 50 Q 50 30, 90 50 T 170 50"
                stroke="#1B3A52"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                d="M10 100 Q 50 80, 90 100 T 170 100"
                stroke="#1B3A52"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                d="M10 150 Q 50 130, 90 150 T 170 150"
                stroke="#1B3A52"
                strokeWidth="1.5"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo)" />
        </svg>

        {/* Floating Compass */}
        <div className="absolute top-20 right-[10%] w-32 h-32 opacity-20 animate-compass-spin">
          <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <circle
              cx="50"
              cy="50"
              r="45"
              stroke="#1B3A52"
              strokeWidth="2"
              fill="none"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="#D4AF37"
              strokeWidth="1"
              fill="none"
            />
            <polygon points="50,10 55,50 50,45 45,50" fill="#FF6B35" />
            <polygon points="50,90 55,50 50,55 45,50" fill="#1B3A52" />
            <polygon points="10,50 50,45 45,50 50,55" fill="#1B3A52" />
            <polygon points="90,50 50,45 55,50 50,55" fill="#1B3A52" />
            <text
              x="50"
              y="20"
              textAnchor="middle"
              fontSize="12"
              fill="#1B3A52"
              fontWeight="bold"
            >
              N
            </text>
          </svg>
        </div>

        {/* Floating Destination Markers */}
        <div
          className="absolute top-[15%] left-[15%] animate-float"
          style={{ animationDelay: '0s' }}
        >
          <div className="w-8 h-8 relative">
            <div className="absolute inset-0 bg-[#FF6B35] rounded-full opacity-20 animate-ping"></div>
            <svg viewBox="0 0 24 24" fill="#FF6B35" className="relative z-10">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
        </div>

        <div
          className="absolute top-[60%] right-[20%] animate-float"
          style={{ animationDelay: '2s' }}
        >
          <div className="w-6 h-6 relative">
            <div
              className="absolute inset-0 bg-[#D4AF37] rounded-full opacity-20 animate-ping"
              style={{ animationDelay: '2s' }}
            ></div>
            <svg viewBox="0 0 24 24" fill="#D4AF37" className="relative z-10">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
        </div>

        <div
          className="absolute top-[35%] left-[70%] animate-float"
          style={{ animationDelay: '4s' }}
        >
          <div className="w-7 h-7 relative">
            <div
              className="absolute inset-0 bg-[#1B3A52] rounded-full opacity-20 animate-ping"
              style={{ animationDelay: '4s' }}
            ></div>
            <svg viewBox="0 0 24 24" fill="#1B3A52" className="relative z-10">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
          </div>
        </div>

        {/* Decorative Sun/Sky Gradient */}
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-radial from-[#F7931E]/30 to-transparent rounded-full blur-3xl animate-pulse-glow"></div>
        <div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-radial from-[#1B3A52]/20 to-transparent rounded-full blur-3xl animate-pulse-glow"
          style={{ animationDelay: '1.5s' }}
        ></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-12">
        {/* Hero Section */}
        <div className="max-w-5xl w-full text-center space-y-8">
          {/* Small Badge */}
          <div
            className="animate-fade-in-up opacity-0"
            style={{ animationDelay: '0.1s' }}
          >
            <span className="inline-block px-4 py-2 bg-[#1B3A52]/10 backdrop-blur-sm rounded-full border border-[#1B3A52]/20 text-[#1B3A52] text-sm font-medium tracking-wide">
              ✈️ Your Next Adventure Starts Here
            </span>
          </div>

          {/* Main Headline */}
          <div
            className="animate-fade-in-up opacity-0"
            style={{ animationDelay: '0.3s' }}
          >
            <h1
              className="text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight leading-none mb-4"
              style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            >
              <span className="bg-gradient-to-r from-[#FF6B35] via-[#F7931E] to-[#D4AF37] bg-clip-text text-transparent">
                WHERE TO
              </span>
              <br />
              <span className="text-[#1B3A52]">NEXT?</span>
            </h1>
          </div>

          {/* Subtitle */}
          <div
            className="animate-fade-in-up opacity-0"
            style={{ animationDelay: '0.5s' }}
          >
            <p
              className="text-xl md:text-2xl text-[#1B3A52]/80 max-w-2xl mx-auto leading-relaxed"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Tell us your dream destination in your own words.
              <br />
              <span className="italic">
                We'll find the perfect place to stay.
              </span>
            </p>
          </div>

          {/* Search Form */}
          <div
            className="animate-fade-in-up opacity-0 pt-8"
            style={{ animationDelay: '0.7s' }}
          >
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
              <div className="relative group">
                {/* Glow Effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-[#FF6B35] via-[#F7931E] to-[#D4AF37] rounded-2xl opacity-30 blur-xl group-hover:opacity-50 transition-opacity duration-500"></div>

                {/* Search Container */}
                <div className="relative bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl border-2 border-[#1B3A52]/10 overflow-hidden transition-all duration-300 group-hover:shadow-[#FF6B35]/20 group-hover:shadow-3xl">
                  <div className="flex items-center gap-4 p-4 md:p-6">
                    {/* Search Icon */}
                    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#FF6B35] to-[#F7931E] rounded-xl flex items-center justify-center shadow-lg">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>

                    {/* Input */}
                    <Input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="A cozy beach resort in Bali for a week in March..."
                      className="flex-1 border-0 bg-transparent text-lg md:text-xl placeholder:text-[#1B3A52]/40 focus-visible:ring-0 focus-visible:ring-offset-0 px-0"
                      style={{ fontFamily: "'DM Sans', sans-serif" }}
                    />

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isGenerating}
                      className="bg-gradient-to-r from-[#FF6B35] to-[#F7931E] hover:from-[#F7931E] hover:to-[#FF6B35] text-white font-bold px-8 py-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                      style={{
                        fontFamily: "'Bebas Neue', sans-serif",
                        letterSpacing: '0.5px',
                      }}
                    >
                      {isGenerating ? 'GENERATING...' : 'EXPLORE'}
                    </Button>
                  </div>

                  {/* Decorative Bottom Border */}
                  <div className="h-1 bg-gradient-to-r from-[#FF6B35] via-[#F7931E] to-[#D4AF37] opacity-50"></div>
                </div>
              </div>
            </form>
          </div>

          {/* Example Searches */}
          <div
            className="animate-fade-in-up opacity-0"
            style={{ animationDelay: '0.9s' }}
          >
            <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto pt-6">
              <span
                className="text-sm text-[#1B3A52]/60"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Try:
              </span>
              {[
                'Romantic getaway in Paris',
                'Family resort with a pool',
                'Mountain cabin with a view',
                'Budget-friendly Tokyo hotels',
              ].map((example, index) => (
                <button
                  key={index}
                  onClick={() => setSearchQuery(example)}
                  className="px-4 py-2 bg-white/60 backdrop-blur-sm hover:bg-white/80 rounded-full border border-[#1B3A52]/20 text-[#1B3A52]/70 hover:text-[#FF6B35] text-sm transition-all duration-300 hover:border-[#FF6B35]/40 hover:shadow-md"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* Loading State */}
          {isGenerating && (
            <div
              className="animate-fade-in-up opacity-0 pt-12"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="max-w-2xl mx-auto bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border-2 border-[#FF6B35]/20 p-8">
                {/* Spinner */}
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-[#FF6B35]/20 border-t-[#FF6B35] rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#FF6B35] to-[#F7931E] rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>

                {/* Loading Message */}
                <div className="text-center">
                  <h3
                    className="text-2xl font-bold text-[#1B3A52] mb-2"
                    style={{ fontFamily: "'Bebas Neue', sans-serif" }}
                  >
                    CRAFTING YOUR PERFECT STAYS
                  </h3>
                  <p
                    className="text-lg text-[#1B3A52]/70"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Generating personalized hotels for:{' '}
                    <span className="italic font-semibold">
                      "{searchQuery}"
                    </span>
                  </p>
                  <p className="text-sm text-[#1B3A52]/50 mt-4">
                    This may take a few moments...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div
              className="animate-fade-in-up opacity-0 pt-12"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="max-w-2xl mx-auto bg-red-50/90 backdrop-blur-lg rounded-2xl shadow-lg border-2 border-red-200 p-8">
                <div className="text-center">
                  <div className="text-5xl mb-4">⚠️</div>
                  <h3
                    className="text-xl font-bold text-red-800 mb-2"
                    style={{ fontFamily: "'Bebas Neue', sans-serif" }}
                  >
                    OOPS! SOMETHING WENT WRONG
                  </h3>
                  <p className="text-red-700 mb-4">{error}</p>
                  <button
                    onClick={() => setError(null)}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Results Section */}
          {showResults && !isGenerating && (
            <div className="pt-16 w-full max-w-7xl">
              <div
                className="text-center mb-8 animate-fade-in-up"
                style={{ animationDelay: '0.1s' }}
              >
                <h2
                  className="text-4xl md:text-5xl font-bold text-[#1B3A52] mb-4"
                  style={{ fontFamily: "'Bebas Neue', sans-serif" }}
                >
                  YOUR PERSONALIZED STAYS
                </h2>
                <p
                  className="text-lg text-[#1B3A52]/70"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {fallbackHotels
                    ? '✨ Instantly generated hotels for you'
                    : 'Fresh hotels generated just for you'}
                </p>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-3xl shadow-xl p-6 md:p-8 border border-[#1B3A52]/10">
                <HotelList
                  searchQuery={searchQuery}
                  fallbackHotels={fallbackHotels}
                />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Decorative Text */}
        <div
          className="absolute bottom-8 left-0 right-0 text-center animate-fade-in-up opacity-0"
          style={{ animationDelay: '1.1s' }}
        >
          <p
            className="text-[#1B3A52]/40 text-sm tracking-widest"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            THE WORLD IS WAITING
          </p>
        </div>
      </div>
    </div>
  )
}
