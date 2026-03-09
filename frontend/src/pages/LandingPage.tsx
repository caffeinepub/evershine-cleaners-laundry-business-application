import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Sparkles, Clock, Shield, Truck } from 'lucide-react';

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sky-50 via-blue-50 to-white py-20 lg:py-32">
        <div className="container relative z-10 mx-auto px-4">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-6 flex items-center gap-3">
                <img src="/assets/generated/evershine-logo.dim_200x200.png" alt="Evershine Cleaners" className="h-16 w-16" />
                <h1 className="text-4xl font-bold text-gray-900 lg:text-5xl">Evershine Cleaners</h1>
              </div>
              <p className="mb-8 text-xl text-gray-600 lg:text-2xl">
                Premium laundry services delivered to your doorstep. Experience the shine of professional care.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" onClick={login} disabled={isLoggingIn} className="bg-sky-600 hover:bg-sky-700">
                  {isLoggingIn ? 'Logging in...' : 'Get Started'}
                </Button>
                <Button size="lg" variant="outline" onClick={login} disabled={isLoggingIn}>
                  Login
                </Button>
              </div>
            </div>
            <div className="relative">
              <img
                src="/assets/generated/hero-laundry.dim_1200x600.jpg"
                alt="Professional laundry service"
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 lg:text-4xl">Why Choose Evershine?</h2>
            <p className="text-lg text-gray-600">Professional care for your garments with unmatched convenience</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-sky-100 bg-gradient-to-br from-sky-50 to-white">
              <CardHeader>
                <Sparkles className="mb-2 h-10 w-10 text-sky-600" />
                <CardTitle>Premium Quality</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Expert cleaning with eco-friendly products for spotless results</CardDescription>
              </CardContent>
            </Card>
            <Card className="border-sky-100 bg-gradient-to-br from-blue-50 to-white">
              <CardHeader>
                <Clock className="mb-2 h-10 w-10 text-blue-600" />
                <CardTitle>Fast Turnaround</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Quick service with flexible pickup and delivery scheduling</CardDescription>
              </CardContent>
            </Card>
            <Card className="border-sky-100 bg-gradient-to-br from-sky-50 to-white">
              <CardHeader>
                <Shield className="mb-2 h-10 w-10 text-sky-600" />
                <CardTitle>Secure & Safe</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Your garments are handled with care and tracked throughout</CardDescription>
              </CardContent>
            </Card>
            <Card className="border-sky-100 bg-gradient-to-br from-blue-50 to-white">
              <CardHeader>
                <Truck className="mb-2 h-10 w-10 text-blue-600" />
                <CardTitle>Free Delivery</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Convenient doorstep pickup and delivery at no extra cost</CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="bg-gradient-to-br from-sky-50 to-blue-50 py-20">
        <div className="container mx-auto px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 lg:text-4xl">Our Services</h2>
            <p className="text-lg text-gray-600">Comprehensive laundry solutions for all your needs</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <Card className="overflow-hidden border-sky-200 bg-white shadow-lg">
              <div className="flex items-center gap-6 p-6">
                <img src="/assets/generated/wash-fold-icon.dim_64x64.png" alt="Wash & Fold" className="h-16 w-16" />
                <div className="flex-1">
                  <CardTitle className="mb-2 text-2xl">Wash & Fold</CardTitle>
                  <CardDescription className="text-base">
                    Professional washing, drying, and folding service. Perfect for everyday clothing and linens.
                  </CardDescription>
                  <p className="mt-3 text-2xl font-bold text-sky-600">$20.00 per load</p>
                </div>
              </div>
            </Card>
            <Card className="overflow-hidden border-sky-200 bg-white shadow-lg">
              <div className="flex items-center gap-6 p-6">
                <img src="/assets/generated/dry-cleaning-icon.dim_64x64.png" alt="Dry Cleaning" className="h-16 w-16" />
                <div className="flex-1">
                  <CardTitle className="mb-2 text-2xl">Dry Cleaning</CardTitle>
                  <CardDescription className="text-base">
                    Expert dry cleaning for delicate fabrics and formal wear. Gentle care for your finest garments.
                  </CardDescription>
                  <p className="mt-3 text-2xl font-bold text-sky-600">$20.00 per item</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-sky-600 to-blue-600 py-20 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold lg:text-4xl">Ready to Experience the Evershine Difference?</h2>
          <p className="mb-8 text-xl">Join thousands of satisfied customers who trust us with their laundry</p>
          <Button size="lg" variant="secondary" onClick={login} disabled={isLoggingIn} className="bg-white text-sky-600 hover:bg-gray-100">
            {isLoggingIn ? 'Logging in...' : 'Book Your First Service'}
          </Button>
        </div>
      </section>
    </div>
  );
}
