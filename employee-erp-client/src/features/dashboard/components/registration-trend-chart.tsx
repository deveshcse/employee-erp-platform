import { useMemo } from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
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

export const description = "Registration trend chart for Super Admin"

const chartConfig = {
  count: {
    label: "Registrations",
    color: "var(--primary)",
  },
} satisfies ChartConfig

interface RegistrationTrendChartProps {
  data: { _id: { year: number; month: number }; count: number }[];
}

export function RegistrationTrendChart({ data }: RegistrationTrendChartProps) {
  const formattedData = useMemo(() => {
    return data.map((item) => ({
      date: `${item._id.year}-${String(item._id.month).padStart(2, '0')}-01`,
      count: item.count,
    })).sort((a, b) => a.date.localeCompare(b.date));
  }, [data]);

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>User Registration Trend</CardTitle>
        <CardDescription>
          Monthly registration statistics for companies and users.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4 pt-4 lg:px-6 lg:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[350px] w-full"
        >
          <AreaChart data={formattedData}>
            <defs>
              <linearGradient id="fillCount" x1="0" y1="0" x2="0" y2="1">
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
              dataKey="count"
              type="natural"
              fill="url(#fillCount)"
              stroke="var(--primary)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
