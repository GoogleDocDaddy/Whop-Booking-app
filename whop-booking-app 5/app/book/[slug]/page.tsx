import { notFound } from 'next/navigation'
import { getBookingSettingsBySlug } from '@/lib/database'
import BookingWidget from '@/components/BookingWidget'

interface BookPageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: BookPageProps) {
  const settings = await getBookingSettingsBySlug(params.slug)
  
  if (!settings) {
    return {
      title: 'Booking Not Found',
    }
  }

  return {
    title: `Book ${settings.name} | Powered by Whop`,
    description: settings.description,
    openGraph: {
      title: `Book ${settings.name}`,
      description: settings.description,
      type: 'website',
    },
  }
}

export default async function BookPage({ params }: BookPageProps) {
  const settings = await getBookingSettingsBySlug(params.slug)

  if (!settings) {
    notFound()
  }

  return <BookingWidget settings={settings} />
}
