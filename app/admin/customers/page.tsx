/**
 * Admin Customers Page
 * List all customers with order history and contact details
 * Useful for customer support and marketing
 */

"use client";

import { useState } from "react";
import {
  Search,
  MoreHorizontal,
  Mail,
  Phone,
  Eye,
  ShoppingBag,
  Calendar,
  Users,
  UserCheck,
  TrendingUp,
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
  DropdownMenuSeparator,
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

/** Customer type */
interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  joinedDate: string;
  status: "active" | "inactive";
  recentOrders: {
    id: string;
    date: string;
    total: number;
    status: string;
  }[];
}

/** Mock customers data */
const mockCustomers: Customer[] = [
  {
    id: "CUST001",
    name: "Priya Sharma",
    email: "priya@example.com",
    phone: "9876543210",
    totalOrders: 8,
    totalSpent: 24999,
    lastOrderDate: "2024-01-28T10:30:00Z",
    joinedDate: "2023-06-15T00:00:00Z",
    status: "active",
    recentOrders: [
      {
        id: "VJ12345",
        date: "2024-01-28T10:30:00Z",
        total: 2999,
        status: "delivered",
      },
      {
        id: "VJ12300",
        date: "2024-01-15T14:20:00Z",
        total: 4599,
        status: "delivered",
      },
      {
        id: "VJ12250",
        date: "2024-01-02T09:15:00Z",
        total: 1499,
        status: "delivered",
      },
    ],
  },
  {
    id: "CUST002",
    name: "Anita Patel",
    email: "anita@example.com",
    phone: "9876543211",
    totalOrders: 5,
    totalSpent: 15499,
    lastOrderDate: "2024-01-27T15:45:00Z",
    joinedDate: "2023-08-20T00:00:00Z",
    status: "active",
    recentOrders: [
      {
        id: "VJ12344",
        date: "2024-01-27T15:45:00Z",
        total: 1499,
        status: "shipped",
      },
      {
        id: "VJ12290",
        date: "2024-01-10T11:30:00Z",
        total: 3999,
        status: "delivered",
      },
    ],
  },
  {
    id: "CUST003",
    name: "Meera Singh",
    email: "meera@example.com",
    phone: "9876543212",
    totalOrders: 12,
    totalSpent: 45999,
    lastOrderDate: "2024-01-27T09:20:00Z",
    joinedDate: "2023-03-10T00:00:00Z",
    status: "active",
    recentOrders: [
      {
        id: "VJ12343",
        date: "2024-01-27T09:20:00Z",
        total: 4599,
        status: "processing",
      },
      {
        id: "VJ12280",
        date: "2024-01-08T16:45:00Z",
        total: 2999,
        status: "delivered",
      },
      {
        id: "VJ12220",
        date: "2023-12-25T10:00:00Z",
        total: 5999,
        status: "delivered",
      },
    ],
  },
  {
    id: "CUST004",
    name: "Kavita Reddy",
    email: "kavita@example.com",
    phone: "9876543213",
    totalOrders: 2,
    totalSpent: 2499,
    lastOrderDate: "2024-01-26T18:00:00Z",
    joinedDate: "2024-01-15T00:00:00Z",
    status: "active",
    recentOrders: [
      {
        id: "VJ12342",
        date: "2024-01-26T18:00:00Z",
        total: 899,
        status: "pending",
      },
      {
        id: "VJ12320",
        date: "2024-01-18T12:30:00Z",
        total: 1600,
        status: "delivered",
      },
    ],
  },
  {
    id: "CUST005",
    name: "Sunita Gupta",
    email: "sunita@example.com",
    phone: "9876543214",
    totalOrders: 6,
    totalSpent: 18999,
    lastOrderDate: "2024-01-25T12:15:00Z",
    joinedDate: "2023-09-05T00:00:00Z",
    status: "active",
    recentOrders: [
      {
        id: "VJ12341",
        date: "2024-01-25T12:15:00Z",
        total: 3299,
        status: "delivered",
      },
      {
        id: "VJ12270",
        date: "2024-01-05T08:45:00Z",
        total: 2199,
        status: "delivered",
      },
    ],
  },
  {
    id: "CUST006",
    name: "Neha Verma",
    email: "neha@example.com",
    phone: "9876543215",
    totalOrders: 3,
    totalSpent: 5299,
    lastOrderDate: "2024-01-24T08:30:00Z",
    joinedDate: "2023-11-20T00:00:00Z",
    status: "inactive",
    recentOrders: [
      {
        id: "VJ12340",
        date: "2024-01-24T08:30:00Z",
        total: 1799,
        status: "cancelled",
      },
      {
        id: "VJ12260",
        date: "2024-01-03T14:00:00Z",
        total: 2500,
        status: "delivered",
      },
    ],
  },
  {
    id: "CUST007",
    name: "Deepika Nair",
    email: "deepika@example.com",
    phone: "9876543216",
    totalOrders: 15,
    totalSpent: 62999,
    lastOrderDate: "2024-01-20T11:00:00Z",
    joinedDate: "2023-01-08T00:00:00Z",
    status: "active",
    recentOrders: [
      {
        id: "VJ12330",
        date: "2024-01-20T11:00:00Z",
        total: 7999,
        status: "delivered",
      },
      {
        id: "VJ12240",
        date: "2023-12-28T09:30:00Z",
        total: 4599,
        status: "delivered",
      },
      {
        id: "VJ12180",
        date: "2023-12-15T15:20:00Z",
        total: 3299,
        status: "delivered",
      },
    ],
  },
];

/** Get status badge variant */
function getStatusBadge(status: Customer["status"]) {
  switch (status) {
    case "active":
      return { variant: "default" as const, label: "Active" };
    case "inactive":
      return { variant: "secondary" as const, label: "Inactive" };
    default:
      return { variant: "outline" as const, label: status };
  }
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
    case "pending":
      return { variant: "outline" as const, label: "Pending" };
    case "cancelled":
      return { variant: "destructive" as const, label: "Cancelled" };
    default:
      return { variant: "outline" as const, label: status };
  }
}

export default function AdminCustomersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Filter customers
  const filteredCustomers = mockCustomers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone.includes(searchQuery);
    return matchesSearch;
  });

  // Calculate stats
  const totalCustomers = mockCustomers.length;
  const activeCustomers = mockCustomers.filter(
    (c) => c.status === "active",
  ).length;
  const totalRevenue = mockCustomers.reduce((sum, c) => sum + c.totalSpent, 0);
  const avgOrderValue =
    totalRevenue / mockCustomers.reduce((sum, c) => sum + c.totalOrders, 0);

  /** View customer details */
  const viewCustomerDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDetailsOpen(true);
  };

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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{totalCustomers}</p>
                <p className="text-xs text-muted-foreground">Total Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <UserCheck className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{activeCustomers}</p>
                <p className="text-xs text-muted-foreground">
                  Active Customers
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {formatPrice(totalRevenue)}
                </p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                <ShoppingBag className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">
                  {formatPrice(Math.round(avgOrderValue))}
                </p>
                <p className="text-xs text-muted-foreground">Avg Order Value</p>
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
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-center">Orders</TableHead>
                <TableHead className="text-right">Total Spent</TableHead>
                <TableHead>Last Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[70px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No customers found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer) => {
                  const status = getStatusBadge(customer.status);
                  return (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Since {formatDate(customer.joinedDate)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-sm">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {customer.email}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-sm">
                            <Phone className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {customer.phone}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="font-medium">
                          {customer.totalOrders}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatPrice(customer.totalSpent)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(customer.lastOrderDate)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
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
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Mail className="mr-2 h-4 w-4" />
                              Send Email
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <ShoppingBag className="mr-2 h-4 w-4" />
                              View Orders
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
        </CardContent>
      </Card>

      {/* Customers count */}
      <p className="text-sm text-muted-foreground">
        Showing {filteredCustomers.length} of {mockCustomers.length} customers
      </p>

      {/* Customer Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">Customer Details</DialogTitle>
            <DialogDescription>
              View customer information and order history
            </DialogDescription>
          </DialogHeader>

          {selectedCustomer && (
            <div className="space-y-4">
              {/* Customer info */}
              <div className="rounded-lg bg-muted/50 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">{selectedCustomer.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Customer since {formatDate(selectedCustomer.joinedDate)}
                    </p>
                  </div>
                  <Badge
                    variant={getStatusBadge(selectedCustomer.status).variant}
                  >
                    {getStatusBadge(selectedCustomer.status).label}
                  </Badge>
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <a
                      href={`mailto:${selectedCustomer.email}`}
                      className="text-primary hover:underline"
                    >
                      {selectedCustomer.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <a
                      href={`tel:${selectedCustomer.phone}`}
                      className="text-primary hover:underline"
                    >
                      {selectedCustomer.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-semibold">
                    {selectedCustomer.totalOrders}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Orders</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-semibold">
                    {formatPrice(selectedCustomer.totalSpent)}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Spent</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-semibold">
                    {formatPrice(
                      Math.round(
                        selectedCustomer.totalSpent /
                          selectedCustomer.totalOrders,
                      ),
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">Avg Order</p>
                </div>
              </div>

              {/* Recent orders */}
              <div>
                <h4 className="mb-2 text-sm font-medium">Recent Orders</h4>
                <div className="space-y-2">
                  {selectedCustomer.recentOrders.map((order) => {
                    const orderStatus = getOrderStatusBadge(order.status);
                    return (
                      <div
                        key={order.id}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div>
                          <p className="font-medium">#{order.id}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(order.date)}
                          </p>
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
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
