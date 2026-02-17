/**
 * Admin Dashboard Page
 * Overview of store statistics and recent activity
 */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Users,
  IndianRupee,
  ArrowRight,
  Clock,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/helpers";

/** Get status badge variant */
function getStatusVariant(status: string) {
  switch (status) {
    case "delivered":
      return "default";
    case "shipped":
      return "secondary";
    case "processing":
    case "confirmed":
      return "outline";
    case "pending":
      return "destructive";
    default:
      return "outline";
  }
}

function formatTimeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

interface DashboardData {
  totalUsers: number;
  totalRevenue: number;
  orderStats: Record<string, number>;
  lowStockCount: number;
}

interface OrderItem {
  id: string;
  userName: string;
  total: number;
  status: string;
  createdAt: string;
}

interface LowStockProduct {
  name: string;
  stock: number;
  categoryName: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<LowStockProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        setLoading(true);
        const { adminApi } = await import("@/lib/api");

        // Fetch all data in parallel
        const [dashRes, ordersRes, lowStockRes] = await Promise.allSettled([
          adminApi.getDashboardStats(),
          adminApi.orders.getOrders(undefined, 1, 5),
          adminApi.products.getProducts(1, 100),
        ]);

        // Dashboard stats
        if (dashRes.status === "fulfilled" && dashRes.value?.data) {
          const d = dashRes.value.data as any;
          setStats({
            totalUsers: d.total_users ?? d.totalUsers ?? 0,
            totalRevenue: d.total_revenue ?? d.totalRevenue ?? 0,
            orderStats: d.order_stats ?? d.orderStats ?? {},
            lowStockCount: d.low_stock_count ?? d.lowStockCount ?? 0,
          });
        }

        // Recent orders
        if (ordersRes.status === "fulfilled" && ordersRes.value?.data) {
          const ordersData = (ordersRes.value.data as any)?.orders ?? [];
          setRecentOrders(
            ordersData.slice(0, 5).map((o: any) => ({
              id: o.id,
              userName: o.userName || o.user_name || `User`,
              total: o.total ?? 0,
              status: o.status ?? "pending",
              createdAt: o.createdAt || o.created_at || "",
            }))
          );
        }

        // Low stock products (filter from all products)
        if (lowStockRes.status === "fulfilled" && lowStockRes.value?.data) {
          const allProducts = (lowStockRes.value.data as any)?.products ?? [];
          const lowStock = allProducts
            .filter((p: any) => p.stock <= 10)
            .sort((a: any, b: any) => a.stock - b.stock)
            .slice(0, 5)
            .map((p: any) => ({
              name: p.name,
              stock: p.stock,
              categoryName: p.categoryName || p.category_name || "",
            }));
          setLowStockProducts(lowStock);
        }
      } catch (err: any) {
        setError(err?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-muted-foreground">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  const totalOrders = stats?.orderStats?.total ?? 0;

  const statCards = [
    {
      title: "Total Revenue",
      value: formatPrice(stats?.totalRevenue ?? 0),
      icon: IndianRupee,
    },
    {
      title: "Total Orders",
      value: String(totalOrders),
      icon: ShoppingCart,
    },
    {
      title: "Pending Orders",
      value: String(stats?.orderStats?.pending ?? 0),
      icon: Clock,
    },
    {
      title: "Total Customers",
      value: String(stats?.totalUsers ?? 0),
      icon: Users,
    },
  ];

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
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <stat.icon className="h-5 w-5 text-primary" />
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
            {recentOrders.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">
                No orders yet
              </p>
            ) : (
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
                        <p className="font-medium text-foreground">
                          #{order.id.slice(0, 8)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {order.userName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium text-foreground">
                          {formatPrice(order.total)}
                        </p>
                        {order.createdAt && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(order.createdAt)}
                          </div>
                        )}
                      </div>
                      <Badge variant={getStatusVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
            {lowStockProducts.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">
                All products are well stocked
              </p>
            ) : (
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
            )}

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
