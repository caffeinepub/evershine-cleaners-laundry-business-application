import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';

export default function PaymentFailure() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-br from-sky-50 via-blue-50 to-white px-4">
      <Card className="w-full max-w-md border-red-200 bg-white shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
          <CardTitle className="text-2xl text-red-700">Payment Failed</CardTitle>
          <CardDescription className="text-base">Your payment could not be processed</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-red-50 p-4">
            <p className="text-sm text-red-800">
              Your order was not completed. Please try again or contact support if the problem persists.
            </p>
          </div>
          <div className="space-y-2">
            <Button onClick={() => navigate({ to: '/' })} className="w-full bg-sky-600 hover:bg-sky-700">
              Try Again
            </Button>
            <Button onClick={() => navigate({ to: '/' })} variant="outline" className="w-full">
              Return to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
