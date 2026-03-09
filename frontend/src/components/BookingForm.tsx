import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateOrder, useGetAllServices, useCreateCheckoutSession } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import { OrderStatus } from '../backend';
import type { Order, ServiceType, ShoppingItem } from '../backend';

export default function BookingForm() {
  const { identity } = useInternetIdentity();
  const { data: services = [] } = useGetAllServices();
  const createOrder = useCreateOrder();
  const createCheckout = useCreateCheckoutSession();

  const [serviceType, setServiceType] = useState<ServiceType | ''>('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');

  const selectedService = services.find((s) => s.serviceType === serviceType);
  const totalCost = selectedService ? Number(selectedService.price) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!identity || !serviceType || !pickupDate || !pickupTime || !deliveryDate || !deliveryTime) {
      toast.error('Please fill in all fields');
      return;
    }

    const pickupDateTime = new Date(`${pickupDate}T${pickupTime}`).getTime() * 1000000;
    const deliveryDateTime = new Date(`${deliveryDate}T${deliveryTime}`).getTime() * 1000000;

    if (deliveryDateTime <= pickupDateTime) {
      toast.error('Delivery time must be after pickup time');
      return;
    }

    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const order: Order = {
      id: orderId,
      customer: identity.getPrincipal(),
      pickupTime: BigInt(pickupDateTime),
      deliveryTime: BigInt(deliveryDateTime),
      serviceType: serviceType as ServiceType,
      totalCost: BigInt(totalCost),
      status: OrderStatus.received,
      paymentId: undefined,
      photos: [],
      receipt: undefined,
      createdAt: BigInt(Date.now() * 1000000),
      updatedAt: BigInt(Date.now() * 1000000),
    };

    try {
      await createOrder.mutateAsync(order);

      const shoppingItems: ShoppingItem[] = [
        {
          productName: selectedService?.name || 'Laundry Service',
          productDescription: selectedService?.description || 'Professional laundry service',
          priceInCents: BigInt(totalCost),
          quantity: BigInt(1),
          currency: 'usd',
        },
      ];

      const session = await createCheckout.mutateAsync(shoppingItems);
      window.location.href = session.url;
    } catch (error) {
      toast.error('Failed to create order. Please try again.');
      console.error(error);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  return (
    <Card className="border-sky-200 bg-white shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Book a Service</CardTitle>
        <CardDescription>Schedule your laundry pickup and delivery</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="service">Service Type *</Label>
            <Select value={serviceType} onValueChange={(value) => setServiceType(value as ServiceType)}>
              <SelectTrigger id="service">
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                {services.map((service) => (
                  <SelectItem key={service.id} value={service.serviceType}>
                    {service.name} - ${(Number(service.price) / 100).toFixed(2)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="pickupDate">Pickup Date *</Label>
              <Input
                id="pickupDate"
                type="date"
                min={minDate}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pickupTime">Pickup Time *</Label>
              <Input
                id="pickupTime"
                type="time"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deliveryDate">Delivery Date *</Label>
              <Input
                id="deliveryDate"
                type="date"
                min={pickupDate || minDate}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deliveryTime">Delivery Time *</Label>
              <Input
                id="deliveryTime"
                type="time"
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                required
              />
            </div>
          </div>

          {selectedService && (
            <div className="rounded-lg bg-sky-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Estimated Cost</p>
                  <p className="text-sm text-gray-600">{selectedService.description}</p>
                </div>
                <p className="text-2xl font-bold text-sky-600">${(totalCost / 100).toFixed(2)}</p>
              </div>
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-sky-600 hover:bg-sky-700"
            disabled={createOrder.isPending || createCheckout.isPending}
          >
            {createOrder.isPending || createCheckout.isPending ? 'Processing...' : 'Proceed to Payment'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
