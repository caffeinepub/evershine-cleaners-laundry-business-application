import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export default function PaymentSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate({ to: '/' });
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-white px-4">
      <Card className="w-full max-w-md border-green-200 bg-white shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <CardTitle className="text-2xl text-green-700">Payment Successful!</CardTitle>
          <CardDescription className="text-base">Your order has been confirmed and payment processed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-green-50 p-4 text-center">
            <p className="text-sm text-green-800">
              Thank you for choosing Evershine Cleaners. We'll pick up your laundry at the scheduled time.
            </p>
          </div>
          <Button onClick={() => navigate({ to: '/' })} className="w-full bg-sky-600 hover:bg-sky-700">
            Return to Dashboard
          </Button>
          <p className="text-center text-xs text-muted-foreground">Redirecting automatically in 5 seconds...</p>
        </CardContent>
      </Card>
    </div>
  );
}
