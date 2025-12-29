import { createFileRoute } from '@tanstack/react-router'
import { HotelListExample } from '@/components/HotelList'

export const Route = createFileRoute('/hotels')({
  component: HotelsPage,
})

function HotelsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <HotelListExample />
    </div>
  )
}
