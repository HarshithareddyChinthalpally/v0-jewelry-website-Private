/**
 * Admin Dashboard Page
 * Overview of store statistics and recent activity
 */

import Link from "next/link";
import {
  Package,
  ShoppingCart,
  Users,
  IndianRupee,
  TrendingUp,
  ArrowRight,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/helpers";

/** Mock stats data */
const stats = [
  {
    title: "Total Revenue",
    value: formatPrice(245680),
    change: "+12.5%",
    trend: "up",
    icon: IndianRupee,
  },
  {
    title: "Total Orders",
    value: "156",
    change: "+8.2%",
    trend: "up",
    icon: ShoppingCart,
  },
  {
    title: "Total Products",
    value: "48",
    change: "+3",
    trend: "up",
    icon: Package,
  },
  {
    title: "Total Customers",
    value: "892",
    change: "+24",
    trend: "up",
    icon: Users,
  },
];

/** Mock recent orders */
const recentOrders = [
  {
    id: "VJ12345",
    customer: "Priya Sharma",
    total: 2999,
    status: "delivered",
    date: "2 hours ago",
  },
  {
    id: "VJ12344",
    customer: "Anita Patel",
    total: 1499,
    status: "shipped",
    date: "5 hours ago",
  },
  {
    id: "VJ12343",
    customer: "Meera Singh",
    total: 4599,
    status: "processing",
    date: "8 hours ago",
  },
  {
    id: "VJ12342",
    customer: "Kavita Reddy",
    total: 899,
    status: "pending",
    date: "1 day ago",
  },
  {
    id: "VJ12341",
    customer: "Sunita Gupta",
    total: 3299,
    status: "delivered",
    date: "1 day ago",
  },
];

/** Mock low stock products */
const lowStockProducts = [
  { name: "Gold Plated Jhumka Earrings", stock: 3, category: "Earrings" },
  { name: "Kundan Choker Necklace", stock: 2, category: "Necklaces" },
  { name: "Pearl Drop Earrings", stock: 5, category: "Earrings" },
];

/** Get status badge variant */
function getStatusVariant(status: string) {
  switch (status) {
    case "delivered":
      return "default";
    case "shipped":
      return "secondary";
    case "processing":
      return "outline";
    case "pending":
      return "destructive";
    default:
      return "outline";
  }
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-foreground">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Welcome back! Here&apos;s what&apos;s happening with your store.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex items-center gap-1 text-sm text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  {stat.change}
                </div>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-foreground">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-serif text-lg">Recent Orders</CardTitle>
            <Link href="/admin/orders">
              <Button variant="ghost" size="sm" className="gap-1">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-lg border border-border p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                      <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">#{order.id}</p>
                      <p className="text-sm text-muted-foreground">
                        {order.customer}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-medium text-foreground">
                        {formatPrice(order.total)}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {order.date}
                      </div>
                    </div>
                    <Badge variant={getStatusVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Low stock alert */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-serif text-lg">
              Low Stock Alert
            </CardTitle>
            <Link href="/admin/products">
              <Button variant="ghost" size="sm" className="gap-1">
                Manage
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStockProducts.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground line-clamp-1">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.categoryName}
                    </p>
                  </div>
                  <Badge variant="destructive">{product.stock} left</Badge>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <Link href="/admin/products/new">
                <Button className="w-full">Add New Product</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
