import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useGetAllOrders, useUpdateOrderStatus } from '../hooks/useQueries';
import { toast } from 'sonner';
import { OrderStatus } from '../backend';
import type { OrderStatus as OrderStatusType } from '../backend';

export default function OrderManagement() {
  const { data: orders = [], isLoading } = useGetAllOrders();
  const updateStatus = useUpdateOrderStatus();
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredOrders =
    filterStatus === 'all' ? orders : orders.filter((order) => order.status === filterStatus);

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatusType) => {
    try {
      await updateStatus.mutateAsync({ orderId, newStatus });
      toast.success('Order status updated successfully');
    } catch (error) {
      toast.error('Failed to update order status');
      console.error(error);
    }
  };

  const getStatusBadge = (status: OrderStatusType) => {
    const variants = {
      [OrderStatus.received]: 'secondary',
      [OrderStatus.inProgress]: 'default',
      [OrderStatus.outForDelivery]: 'default',
      [OrderStatus.completed]: 'outline',
    };
    const labels = {
      [OrderStatus.received]: 'Received',
      [OrderStatus.inProgress]: 'In Progress',
      [OrderStatus.outForDelivery]: 'Out for Delivery',
      [OrderStatus.completed]: 'Completed',
    };
    return <Badge variant={variants[status] as any}>{labels[status]}</Badge>;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-muted-foreground">Loading orders...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Order Management</CardTitle>
            <CardDescription>View and update customer orders</CardDescription>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value={OrderStatus.received}>Received</SelectItem>
              <SelectItem value={OrderStatus.inProgress}>In Progress</SelectItem>
              <SelectItem value={OrderStatus.outForDelivery}>Out for Delivery</SelectItem>
              <SelectItem value={OrderStatus.completed}>Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">No orders found</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Pickup</TableHead>
                  <TableHead>Delivery</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs">{order.id.slice(0, 8)}</TableCell>
                    <TableCell>{order.serviceType === 'washAndFold' ? 'Wash & Fold' : 'Dry Cleaning'}</TableCell>
                    <TableCell className="text-sm">
                      {new Date(Number(order.pickupTime) / 1000000).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-sm">
                      {new Date(Number(order.deliveryTime) / 1000000).toLocaleDateString()}
                    </TableCell>
                    <TableCell>${(Number(order.totalCost) / 100).toFixed(2)}</TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>
                      <Select
                        value={order.status}
                        onValueChange={(value) => handleStatusUpdate(order.id, value as OrderStatusType)}
                        disabled={updateStatus.isPending}
                      >
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={OrderStatus.received}>Received</SelectItem>
                          <SelectItem value={OrderStatus.inProgress}>In Progress</SelectItem>
                          <SelectItem value={OrderStatus.outForDelivery}>Out for Delivery</SelectItem>
                          <SelectItem value={OrderStatus.completed}>Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
