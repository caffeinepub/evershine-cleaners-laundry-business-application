import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import BookingForm from '../components/BookingForm';
import OrderTracking from '../components/OrderTracking';
import { useGetCustomerOrders } from '../hooks/useQueries';
import { Package, Clock, Truck, CheckCircle } from 'lucide-react';
import { OrderStatus } from '../backend';
import type { OrderStatus as OrderStatusType } from '../backend';

export default function CustomerDashboard() {
  const { data: orders = [], isLoading } = useGetCustomerOrders();
  const [activeTab, setActiveTab] = useState('book');

  const getStatusBadge = (status: OrderStatusType) => {
    const statusConfig = {
      [OrderStatus.received]: { label: 'Received', variant: 'secondary' as const, icon: Package },
      [OrderStatus.inProgress]: { label: 'In Progress', variant: 'default' as const, icon: Clock },
      [OrderStatus.outForDelivery]: { label: 'Out for Delivery', variant: 'default' as const, icon: Truck },
      [OrderStatus.completed]: { label: 'Completed', variant: 'outline' as const, icon: CheckCircle },
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const activeOrders = orders.filter((order) => order.status !== OrderStatus.completed);
  const completedOrders = orders.filter((order) => order.status === OrderStatus.completed);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-white py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-600">Manage your laundry services and track orders</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto">
            <TabsTrigger value="book">Book Service</TabsTrigger>
            <TabsTrigger value="active">
              Active Orders {activeOrders.length > 0 && <span className="ml-1">({activeOrders.length})</span>}
            </TabsTrigger>
            <TabsTrigger value="history">Order History</TabsTrigger>
          </TabsList>

          <TabsContent value="book">
            <BookingForm />
          </TabsContent>

          <TabsContent value="active">
            {isLoading ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                  <p className="text-muted-foreground">Loading orders...</p>
                </CardContent>
              </Card>
            ) : activeOrders.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                  <p className="text-lg font-medium text-gray-900">No active orders</p>
                  <p className="text-muted-foreground">Book a service to get started</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {activeOrders.map((order) => (
                  <OrderTracking key={order.id} order={order} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history">
            {isLoading ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                  <p className="text-muted-foreground">Loading history...</p>
                </CardContent>
              </Card>
            ) : completedOrders.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                  <p className="text-lg font-medium text-gray-900">No completed orders</p>
                  <p className="text-muted-foreground">Your order history will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {completedOrders.map((order) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">Order #{order.id.slice(0, 8)}</CardTitle>
                          <CardDescription>
                            {order.serviceType === 'washAndFold' ? 'Wash & Fold' : 'Dry Cleaning'}
                          </CardDescription>
                        </div>
                        {getStatusBadge(order.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Cost:</span>
                          <span className="font-medium">${(Number(order.totalCost) / 100).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Completed:</span>
                          <span>{new Date(Number(order.updatedAt) / 1000000).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
