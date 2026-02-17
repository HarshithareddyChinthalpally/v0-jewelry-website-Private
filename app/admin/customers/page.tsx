/**
 * Admin Customers Page
 * List all customers with contact details and order history
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  MoreHorizontal,
  Mail,
  Phone,
  Eye,
  ShoppingBag,
  Users,
  Loader2,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice, formatDate } from "@/lib/helpers";
import { useToast } from "@/hooks/use-toast";

interface CustomerItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  isVerified: boolean;
  isAdmin: boolean;
  createdAt: string;
}

interface CustomerDetail {
  customer: CustomerItem;
  recentOrders: {
    id: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
  totalOrders: number;
}

/** Get order status badge */
function getOrderStatusBadge(status: string) {
  switch (status) {
    case "delivered":
      return { variant: "default" as const, label: "Delivered" };
    case "shipped":
      return { variant: "secondary" as const, label: "Shipped" };
    case "processing":
      return { variant: "outline" as const, label: "Processing" };
    case "confirmed":
      return { variant: "outline" as const, label: "Confirmed" };
    case "pending":
      return { variant: "outline" as const, label: "Pending" };
    case "cancelled":
      return { variant: "destructive" as const, label: "Cancelled" };
    default:
      return { variant: "outline" as const, label: status };
  }
}

export default function AdminCustomersPage() {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedDetail, setSelectedDetail] = useState<CustomerDetail | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const { adminApi } = await import("@/lib/api");
      const res = await adminApi.users.getUsers(1, 100);
      const data = res?.data as any;
      const list = data?.customers ?? data?.users ?? [];
      setCustomers(
        list.map((u: any) => ({
          id: u.id,
          firstName: u.firstName || u.first_name || "",
          lastName: u.lastName || u.last_name || "",
          email: u.email || "",
          phone: u.phone || "",
          isVerified: u.isVerified ?? u.is_verified ?? false,
          isAdmin: u.isAdmin ?? u.is_admin ?? false,
          createdAt: u.createdAt || u.created_at || "",
        }))
      );
      setTotal(data?.total ?? list.length);
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load customers.",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  /** View customer details (fetches orders from detail endpoint) */
  const viewCustomerDetails = async (customer: CustomerItem) => {
    setDetailLoading(true);
    setDetailsOpen(true);
    setSelectedDetail(null);

    try {
      const { adminApi } = await import("@/lib/api");
      const res = await adminApi.users.getUser(customer.id);
      const data = res?.data as any;
      const orders = (data?.recent_orders ?? data?.recentOrders ?? []).map((o: any) => ({
        id: o.id,
        total: o.total ?? 0,
        status: o.status ?? "pending",
        createdAt: o.createdAt || o.created_at || "",
      }));
      setSelectedDetail({
        customer,
        recentOrders: orders,
        totalOrders: data?.total_orders ?? data?.totalOrders ?? orders.length,
      });
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load customer details.",
      });
      setDetailsOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  // Client-side search filter
  const filteredCustomers = customers.filter((c) => {
    const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
    const q = searchQuery.toLowerCase();
    return (
      fullName.includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.includes(searchQuery)
    );
  });

  // Filter out admin users for display
  const nonAdminCustomers = filteredCustomers.filter((c) => !c.isAdmin);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-foreground">
          Customers
        </h1>
        <p className="text-sm text-muted-foreground">
          View and manage your customer base
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{total}</p>
                <p className="text-xs text-muted-foreground">Total Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <ShoppingBag className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {customers.filter((c) => c.isVerified && !c.isAdmin).length}
                </p>
                <p className="text-xs text-muted-foreground">Verified Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Customers table */}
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
                  <TableHead>Customer</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nonAdminCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Users className="h-8 w-8 text-muted-foreground" />
                        <p className="text-muted-foreground">No customers found</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  nonAdminCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {customer.firstName} {customer.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            ID: {customer.id.slice(0, 8)}...
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {customer.email && (
                            <div className="flex items-center gap-1.5 text-sm">
                              <Mail className="h-3 w-3 text-muted-foreground" />
                              <span className="text-muted-foreground">
                                {customer.email}
                              </span>
                            </div>
                          )}
                          {customer.phone && (
                            <div className="flex items-center gap-1.5 text-sm">
                              <Phone className="h-3 w-3 text-muted-foreground" />
                              <span className="text-muted-foreground">
                                {customer.phone}
                              </span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {customer.createdAt && (
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {formatDate(customer.createdAt)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={customer.isVerified ? "default" : "secondary"}>
                          {customer.isVerified ? "Verified" : "Unverified"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => viewCustomerDetails(customer)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            {customer.email && (
                              <DropdownMenuItem asChild>
                                <a href={`mailto:${customer.email}`}>
                                  <Mail className="mr-2 h-4 w-4" />
                                  Send Email
                                </a>
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Customers count */}
      {!loading && (
        <p className="text-sm text-muted-foreground">
          Showing {nonAdminCustomers.length} of {total} customers
        </p>
      )}

      {/* Customer Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">Customer Details</DialogTitle>
            <DialogDescription>
              View customer information and order history
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : selectedDetail ? (
            <div className="space-y-4">
              {/* Customer info */}
              <div className="rounded-lg bg-muted/50 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">
                      {selectedDetail.customer.firstName}{" "}
                      {selectedDetail.customer.lastName}
                    </h3>
                    {selectedDetail.customer.createdAt && (
                      <p className="text-sm text-muted-foreground">
                        Customer since{" "}
                        {formatDate(selectedDetail.customer.createdAt)}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant={
                      selectedDetail.customer.isVerified ? "default" : "secondary"
                    }
                  >
                    {selectedDetail.customer.isVerified ? "Verified" : "Unverified"}
                  </Badge>
                </div>
                <div className="mt-3 space-y-1.5">
                  {selectedDetail.customer.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <a
                        href={`mailto:${selectedDetail.customer.email}`}
                        className="text-primary hover:underline"
                      >
                        {selectedDetail.customer.email}
                      </a>
                    </div>
                  )}
                  {selectedDetail.customer.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a
                        href={`tel:${selectedDetail.customer.phone}`}
                        className="text-primary hover:underline"
                      >
                        {selectedDetail.customer.phone}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-semibold">
                    {selectedDetail.totalOrders}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Orders</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-semibold">
                    {formatPrice(
                      selectedDetail.recentOrders.reduce(
                        (sum, o) => sum + o.total,
                        0
                      )
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">Recent Spend</p>
                </div>
              </div>

              {/* Recent orders */}
              <div>
                <h4 className="mb-2 text-sm font-medium">Recent Orders</h4>
                {selectedDetail.recentOrders.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-4">
                    No orders yet
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedDetail.recentOrders.map((order) => {
                      const orderStatus = getOrderStatusBadge(order.status);
                      return (
                        <div
                          key={order.id}
                          className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <div>
                            <p className="font-medium">
                              #{order.id.slice(0, 8)}
                            </p>
                            {order.createdAt && (
                              <p className="text-xs text-muted-foreground">
                                {formatDate(order.createdAt)}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-medium">
                              {formatPrice(order.total)}
                            </span>
                            <Badge variant={orderStatus.variant}>
                              {orderStatus.label}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
