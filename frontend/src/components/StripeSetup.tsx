import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSetStripeConfiguration } from '../hooks/useQueries';
import { toast } from 'sonner';
import { CreditCard } from 'lucide-react';
import type { StripeConfiguration } from '../backend';

export default function StripeSetup() {
  const [secretKey, setSecretKey] = useState('');
  const [countries, setCountries] = useState('US,CA,GB');
  const setStripeConfig = useSetStripeConfiguration();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!secretKey) {
      toast.error('Please enter your Stripe secret key');
      return;
    }

    const config: StripeConfiguration = {
      secretKey,
      allowedCountries: countries.split(',').map((c) => c.trim()),
    };

    try {
      await setStripeConfig.mutateAsync(config);
      toast.success('Stripe configured successfully!');
    } catch (error) {
      toast.error('Failed to configure Stripe. Please check your credentials.');
      console.error(error);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-white px-4 py-12">
      <Card className="w-full max-w-lg border-sky-200 bg-white shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-100">
            <CreditCard className="h-8 w-8 text-sky-600" />
          </div>
          <CardTitle className="text-2xl">Configure Payment Processing</CardTitle>
          <CardDescription>Set up Stripe to accept payments from customers</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="secretKey">Stripe Secret Key *</Label>
              <Input
                id="secretKey"
                type="password"
                placeholder="sk_test_..."
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Get your secret key from the{' '}
                <a
                  href="https://dashboard.stripe.com/apikeys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-600 hover:underline"
                >
                  Stripe Dashboard
                </a>
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="countries">Allowed Countries (comma-separated)</Label>
              <Input
                id="countries"
                placeholder="US,CA,GB"
                value={countries}
                onChange={(e) => setCountries(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">Use ISO 3166-1 alpha-2 country codes</p>
            </div>
            <Button type="submit" className="w-full bg-sky-600 hover:bg-sky-700" disabled={setStripeConfig.isPending}>
              {setStripeConfig.isPending ? 'Configuring...' : 'Configure Stripe'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
