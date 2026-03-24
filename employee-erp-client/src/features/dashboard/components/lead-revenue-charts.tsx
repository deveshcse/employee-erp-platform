import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, Area, AreaChart } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const leadChartConfig = {
  count: {
    label: "Leads",
    color: "var(--primary)",
  },
} satisfies ChartConfig

const revenueChartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--primary)",
  },
} satisfies ChartConfig

interface LeadAndRevenueChartsProps {
  leadStats: { _id: string; count: number }[];
  revenueTrend: { _id: { year: number; month: number }; revenue: number }[];
}

export function LeadAndRevenueCharts({ leadStats, revenueTrend }: LeadAndRevenueChartsProps) {
  const formattedRevenueData = useMemo(() => {
    return revenueTrend.map((item) => ({
      date: `${item._id.year}-${String(item._id.month).padStart(2, '0')}-01`,
      revenue: item.revenue,
    })).sort((a, b) => a.date.localeCompare(b.date));
  }, [revenueTrend]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Lead Statistics</CardTitle>
          <CardDescription>
            Leads distribution by status.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-4 lg:px-6 lg:pt-6">
          <ChartContainer config={leadChartConfig} className="aspect-auto h-[250px] w-full">
            <BarChart data={leadStats}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="_id"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar dataKey="count" fill="var(--primary)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
          <CardDescription>
            Monthly revenue performance.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-4 lg:px-6 lg:pt-6">
          <ChartContainer config={revenueChartConfig} className="aspect-auto h-[250px] w-full">
            <AreaChart data={formattedRevenueData}>
              <defs>
                <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--primary)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--primary)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    year: "2-digit",
                  })
                }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => {
                      return new Date(value).toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })
                    }}
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="revenue"
                type="natural"
                fill="url(#fillRevenue)"
                stroke="var(--primary)"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
