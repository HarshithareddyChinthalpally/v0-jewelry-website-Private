/**
 * Admin Orders Page
 * List and manage all customer orders
 * Includes tracking ID management for shipped orders
 */

"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  MoreHorizontal,
  Eye,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  MapPin,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { formatPrice, formatDate } from "@/lib/helpers";

/** Order type with tracking info */
interface Order {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  phone: string;
  items: number;
  total: number;
  status: string;
  paymentStatus: string;
  date: string;
  trackingId?: string;
  courier?: string;
  shippingAddress: string;
}

/** Available courier services */
const COURIER_SERVICES = [
  { id: "bluedart", name: "Blue Dart" },
  { id: "delhivery", name: "Delhivery" },
  { id: "dtdc", name: "DTDC" },
  { id: "ecom-express", name: "Ecom Express" },
  { id: "india-post", name: "India Post" },
  { id: "xpressbees", name: "XpressBees" },
  { id: "shadowfax", name: "Shadowfax" },
];

/** Order status configuration */
const statusConfig: Record<
  string,
  {
    label: string;
    variant: "default" | "secondary" | "outline" | "destructive";
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  pending: { label: "Pending", variant: "outline", icon: Clock },
  confirmed: { label: "Confirmed", variant: "secondary", icon: CheckCircle },
  processing: { label: "Processing", variant: "secondary", icon: Package },
  shipped: { label: "Shipped", variant: "default", icon: Truck },
  delivered: { label: "Delivered", variant: "default", icon: CheckCircle },
  cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
};

/** Payment status configuration */
const paymentStatusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  pending: { label: "Pending", variant: "outline" },
  paid: { label: "Paid", variant: "default" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "secondary" },
};

function mapOrder(o: any): Order {
  const addr = o.shippingAddress || o.shipping_address;
  let addressStr = "";
  if (addr && typeof addr === "object") {
    addressStr = [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(", ");
  } else if (typeof addr === "string") {
    addressStr = addr;
  }

  return {
    id: o.id,
    orderNumber: o.orderNumber || o.order_number || o.id?.slice(0, 8),
    customer: o.userName || o.user_name || "Customer",
    email: o.userEmail || o.user_email || "",
    phone: o.userPhone || o.user_phone || "",
    items: o.items?.length ?? 0,
    total: o.total ?? 0,
    status: o.status ?? "pending",
    paymentStatus: o.paymentStatus || o.payment_status || "pending",
    date: o.createdAt || o.created_at || "",
    trackingId: o.trackingId || o.tracking_id || undefined,
    courier: o.courier || undefined,
    shippingAddress: addressStr,
  };
}

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Tracking dialog state
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingId, setTrackingId] = useState("");
  const [courier, setCourier] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const { adminApi } = await import("@/lib/api");
      const res = await adminApi.orders.getOrders(
        statusFilter === "all" ? undefined : statusFilter,
        1,
        100
      );
      const data = res?.data as any;
      const orderList = data?.orders ?? [];
      setOrders(orderList.map(mapOrder));
      setTotal(data?.total ?? orderList.length);
      if (data?.stats) setStats(data.stats);
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load orders.",
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, toast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  /** Open tracking dialog for an order */
  const openTrackingDialog = (order: Order) => {
    setSelectedOrder(order);
    setTrackingId(order.trackingId || "");
    setCourier(order.courier || "");
    setTrackingDialogOpen(true);
  };

  /** Save tracking information */
  const handleSaveTracking = async () => {
    if (!selectedOrder) return;
    if (!trackingId.trim()) {
      toast({
        variant: "destructive",
        title: "Tracking ID Required",
        description: "Please enter a tracking ID.",
      });
      return;
    }
    if (!courier) {
      toast({
        variant: "destructive",
        title: "Courier Required",
        description: "Please select a courier service.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { adminApi } = await import("@/lib/api");
      await adminApi.orders.updateStatus(selectedOrder.id, "shipped", trackingId, courier);

      toast({
        title: "Tracking Updated",
        description: `Tracking ID ${trackingId} added to order #${selectedOrder.orderNumber}.`,
      });

      setTrackingDialogOpen(false);
      fetchOrders(); // refresh from API
    } catch {
      toast({
        variant: "destructive",
        title: "Failed to Update",
        description: "Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Copy tracking ID to clipboard */
  const copyTrackingId = (orderId: string, trackingIdToCopy: string) => {
    navigator.clipboard.writeText(trackingIdToCopy);
    setCopiedId(orderId);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copied",
      description: "Tracking ID copied to clipboard.",
    });
  };

  /** Update order status via API */
  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { adminApi } = await import("@/lib/api");
      await adminApi.orders.updateStatus(orderId, newStatus);
      toast({
        title: "Status Updated",
        description: `Order marked as ${newStatus}.`,
      });
      fetchOrders();
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update order status.",
      });
    }
  };

  // Client-side search filter
  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-foreground">
          Orders
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage and track customer orders
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
              <Clock className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.pending ?? 0}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Package className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.processing ?? 0}</p>
              <p className="text-sm text-muted-foreground">Processing</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Truck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.shipped ?? 0}</p>
              <p className="text-sm text-muted-foreground">Shipped</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.delivered ?? 0}</p>
              <p className="text-sm text-muted-foreground">Delivered</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by order ID, customer name, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-center">Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tracking</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Package className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">No orders found</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => {
                    const status = statusConfig[order.status] || statusConfig.pending;
                    const StatusIcon = status.icon;
                    const payment = paymentStatusConfig[order.paymentStatus] || paymentStatusConfig.pending;

                    return (
                      <TableRow key={order.id}>
                        <TableCell>
                          <p className="font-medium text-foreground">
                            #{order.orderNumber}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium text-foreground">
                            {order.customer}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.email}
                          </p>
                        </TableCell>
                        <TableCell className="text-center">
                          {order.items}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatPrice(order.total)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.variant} className="gap-1">
                            <StatusIcon className="h-3 w-3" />
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {order.trackingId ? (
                            <div className="flex items-center gap-1">
                              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                                {order.trackingId}
                              </code>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() =>
                                  copyTrackingId(order.id, order.trackingId!)
                                }
                              >
                                {copiedId === order.id ? (
                                  <Check className="h-3 w-3 text-green-600" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1 bg-transparent text-xs"
                              onClick={() => openTrackingDialog(order)}
                            >
                              <MapPin className="h-3 w-3" />
                              Add Tracking
                            </Button>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={payment.variant}>{payment.label}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {order.date ? formatDate(order.date) : "—"}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openTrackingDialog(order)}
                              >
                                <MapPin className="mr-2 h-4 w-4" />
                                {order.trackingId
                                  ? "Update Tracking"
                                  : "Add Tracking"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() =>
                                  updateOrderStatus(order.id, "processing")
                                }
                                disabled={order.status === "processing"}
                              >
                                <Package className="mr-2 h-4 w-4" />
                                Mark as Processing
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  updateOrderStatus(order.id, "shipped")
                                }
                                disabled={
                                  order.status === "shipped" || !order.trackingId
                                }
                              >
                                <Truck className="mr-2 h-4 w-4" />
                                Mark as Shipped
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  updateOrderStatus(order.id, "delivered")
                                }
                                disabled={order.status === "delivered"}
                              >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Mark as Delivered
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() =>
                                  updateOrderStatus(order.id, "cancelled")
                                }
                                disabled={
                                  order.status === "cancelled" ||
                                  order.status === "delivered"
                                }
                              >
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancel Order
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Orders count */}
      {!loading && (
        <p className="text-sm text-muted-foreground">
          Showing {filteredOrders.length} of {total} orders
        </p>
      )}

      {/* Tracking ID Dialog */}
      <Dialog open={trackingDialogOpen} onOpenChange={setTrackingDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {selectedOrder?.trackingId
                ? "Update Tracking"
                : "Add Tracking ID"}
            </DialogTitle>
            <DialogDescription>
              Enter the shipping tracking details for order #{selectedOrder?.orderNumber}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              {/* Order summary */}
              <div className="rounded-lg bg-muted/50 p-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{selectedOrder.customer}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedOrder.phone || selectedOrder.email}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {formatPrice(selectedOrder.total)}
                  </Badge>
                </div>
                {selectedOrder.shippingAddress && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {selectedOrder.shippingAddress}
                  </p>
                )}
              </div>

              {/* Courier selection */}
              <div className="space-y-2">
                <Label htmlFor="courier">Courier Service</Label>
                <Select value={courier} onValueChange={setCourier}>
                  <SelectTrigger id="courier">
                    <SelectValue placeholder="Select courier" />
                  </SelectTrigger>
                  <SelectContent>
                    {COURIER_SERVICES.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tracking ID input */}
              <div className="space-y-2">
                <Label htmlFor="trackingId">Tracking ID / AWB Number</Label>
                <Input
                  id="trackingId"
                  placeholder="e.g., BD123456789"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setTrackingDialogOpen(false)}
              className="bg-transparent"
            >
              Cancel
            </Button>
            <Button onClick={handleSaveTracking} disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save & Notify Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
