import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/format";
import { orderStatusLabel, paymentStatusLabel } from "@/lib/order-labels";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { requireAdminPage } from "@/lib/require-session";

const PAGE_SIZE = 50;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ sida?: string }>;
}) {
  await requireAdminPage();
  const { sida } = await searchParams;
  const requestedPage = Number(sida);
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.order.count(),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl text-foreground">Beställningar</h1>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Kund</TableHead>
            <TableHead>Betalning</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Summa</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <Link
                  href={`/admin/bestallningar/${order.id}`}
                  className="text-primary hover:text-accent"
                >
                  {order.orderNumber}
                </Link>
              </TableCell>
              <TableCell>{order.customerName}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    order.paymentStatus === "PAID" ? "default" : "outline"
                  }
                >
                  {paymentStatusLabel[order.paymentStatus]}
                </Badge>
              </TableCell>
              <TableCell>{orderStatusLabel[order.status]}</TableCell>
              <TableCell>{formatPrice(order.totalOre)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Sida {page} av {totalPages} ({total} beställningar)
          </span>
          <div className="flex gap-2">
            <Link
              href={`/admin/bestallningar?sida=${page - 1}`}
              aria-disabled={page <= 1}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                page <= 1 && "pointer-events-none opacity-50",
              )}
            >
              Föregående
            </Link>
            <Link
              href={`/admin/bestallningar?sida=${page + 1}`}
              aria-disabled={page >= totalPages}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                page >= totalPages && "pointer-events-none opacity-50",
              )}
            >
              Nästa
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
