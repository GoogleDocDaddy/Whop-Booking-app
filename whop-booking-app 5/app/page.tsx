import Link from 'next/link'
import { ArrowRight, Calendar, CreditCard, Users, Zap, Link as LinkIcon, CheckCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-glow-gradient opacity-30" />
        
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-whop-accent/10 border border-whop-accent/20 text-whop-accent text-sm font-medium mb-8">
            <Zap className="w-4 h-4" />
            Powered by Whop Payments
          </div>
          
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Book Calls.
            <br />
            <span className="bg-gradient-to-r from-whop-accent to-purple-400 bg-clip-text text-transparent">
              Get Paid.
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl text-whop-muted max-w-2xl mx-auto mb-10">
            The Calendly alternative built for Whop. Accept payments, sync with Google Calendar, 
            integrate with GoHighLevel, and look absolutely stunning doing it.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/book/strategy-call"
              className="glow-button inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-whop-accent to-purple-600 text-white font-semibold text-lg hover:shadow-glow transition-all"
            >
              View Demo
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/dashboard/demo"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-whop-card border border-whop-border text-white font-semibold text-lg hover:bg-whop-border transition-colors"
            >
              Admin Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-whop-dark/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-whop-muted max-w-2xl mx-auto">
              Built specifically for Whop founders who want professional booking + payments
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: CreditCard,
                title: 'Whop Payments',
                description: 'Native Whop checkout integration. Customers pay, you get paid instantly.',
                gradient: 'from-purple-500 to-pink-500',
              },
              {
                icon: Calendar,
                title: 'Google Calendar Sync',
                description: 'Real-time availability checking. Never double-book again.',
                gradient: 'from-blue-500 to-cyan-500',
              },
              {
                icon: Users,
                title: 'GoHighLevel Integration',
                description: 'Auto-create contacts and trigger workflows when bookings happen.',
                gradient: 'from-green-500 to-emerald-500',
              },
              {
                icon: LinkIcon,
                title: 'Custom Booking Links',
                description: 'Beautiful, branded booking pages. Share anywhere.',
                gradient: 'from-orange-500 to-yellow-500',
              },
              {
                icon: Users,
                title: 'Round Robin',
                description: 'Distribute bookings across your team automatically.',
                gradient: 'from-indigo-500 to-violet-500',
              },
              {
                icon: CheckCircle,
                title: 'Typeform Integration',
                description: 'Add qualification questions before the booking.',
                gradient: 'from-rose-500 to-pink-500',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="group p-6 rounded-2xl bg-whop-card border border-whop-border hover:border-whop-accent/30 transition-all duration-300"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-whop-muted">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Simple Setup
            </h2>
            <p className="text-whop-muted">
              Get up and running in minutes
            </p>
          </div>

          <div className="space-y-8">
            {[
              {
                step: '01',
                title: 'Connect Your Accounts',
                description: 'Link your Whop, Google Calendar, and GoHighLevel accounts.',
              },
              {
                step: '02',
                title: 'Set Your Availability',
                description: 'Define when you\'re free to take calls. We handle the rest.',
              },
              {
                step: '03',
                title: 'Share Your Link',
                description: 'Give customers your booking link. They pay, you get notified.',
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex gap-6 items-start p-6 rounded-2xl bg-whop-card border border-whop-border"
              >
                <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-whop-accent/10 flex items-center justify-center">
                  <span className="text-2xl font-bold text-whop-accent">
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-whop-muted">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="p-8 sm:p-12 rounded-3xl glass-card relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-whop-accent/20 to-purple-600/20" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-whop-muted mb-8">
                Deploy this to Vercel and connect it to your Whop in minutes.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="https://vercel.com/new/clone?repository-url=https://github.com/yourusername/whop-booking-app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glow-button inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-black font-semibold"
                >
                  <svg className="w-5 h-5" viewBox="0 0 76 65" fill="currentColor">
                    <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
                  </svg>
                  Deploy on Vercel
                </a>
                <a
                  href="https://docs.whop.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-whop-card border border-whop-border text-white font-semibold hover:bg-whop-border transition-colors"
                >
                  Read Whop Docs
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-whop-border">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-whop-muted">
            Built with 💜 for the Whop community
          </p>
          <div className="flex items-center gap-6">
            <a
              href="https://whop.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-whop-muted hover:text-white transition-colors"
            >
              Whop
            </a>
            <a
              href="https://docs.whop.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-whop-muted hover:text-white transition-colors"
            >
              Docs
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-whop-muted hover:text-white transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
