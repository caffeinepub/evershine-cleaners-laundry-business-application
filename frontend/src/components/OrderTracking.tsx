import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Package, Clock, Truck, CheckCircle } from 'lucide-react';
import { OrderStatus } from '../backend';
import type { Order } from '../backend';

interface OrderTrackingProps {
  order: Order;
}

export default function OrderTracking({ order }: OrderTrackingProps) {
  const statusSteps = [
    { key: OrderStatus.received, label: 'Received', icon: Package },
    { key: OrderStatus.inProgress, label: 'In Progress', icon: Clock },
    { key: OrderStatus.outForDelivery, label: 'Out for Delivery', icon: Truck },
    { key: OrderStatus.completed, label: 'Completed', icon: CheckCircle },
  ];

  const currentStepIndex = statusSteps.findIndex((step) => step.key === order.status);
  const progress = ((currentStepIndex + 1) / statusSteps.length) * 100;

  const getStepColor = (index: number) => {
    if (index < currentStepIndex) return 'text-green-600';
    if (index === currentStepIndex) return 'text-sky-600';
    return 'text-gray-400';
  };

  return (
    <Card className="border-sky-200 bg-white shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">Order #{order.id.slice(0, 8)}</CardTitle>
            <CardDescription>{order.serviceType === 'washAndFold' ? 'Wash & Fold' : 'Dry Cleaning'}</CardDescription>
          </div>
          <Badge className="bg-sky-600">${(Number(order.totalCost) / 100).toFixed(2)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="grid grid-cols-4 gap-2">
          {statusSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.key} className="flex flex-col items-center text-center">
                <div
                  className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full ${
                    index <= currentStepIndex ? 'bg-sky-100' : 'bg-gray-100'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${getStepColor(index)}`} />
                </div>
                <p className={`text-xs font-medium ${index <= currentStepIndex ? 'text-gray-900' : 'text-gray-400'}`}>
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-2 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Pickup:</span>
            <span className="font-medium">{new Date(Number(order.pickupTime) / 1000000).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery:</span>
            <span className="font-medium">{new Date(Number(order.deliveryTime) / 1000000).toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
