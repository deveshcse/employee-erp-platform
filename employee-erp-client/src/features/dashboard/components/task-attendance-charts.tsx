import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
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

const taskChartConfig = {
  count: {
    label: "Tasks",
    color: "var(--primary)",
  },
} satisfies ChartConfig

const attendanceChartConfig = {
  count: {
    label: "Attendance",
    color: "var(--primary)",
  },
} satisfies ChartConfig

interface TaskAndAttendanceChartsProps {
  taskStats: { _id: string; count: number }[];
  attendanceStats: { _id: string; count: number }[];
}

export function TaskAndAttendanceCharts({ taskStats, attendanceStats }: TaskAndAttendanceChartsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="@container/card">
        <CardHeader>
          <CardTitle>My Task Stats</CardTitle>
          <CardDescription>
            Overview of assigned tasks by status.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-4 lg:px-6 lg:pt-6">
          <ChartContainer config={taskChartConfig} className="aspect-auto h-[250px] w-full">
            <BarChart data={taskStats}>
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
          <CardTitle>Attendance Stats</CardTitle>
          <CardDescription>
            Summary of attendance records.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 pt-4 lg:px-6 lg:pt-6">
          <ChartContainer config={attendanceChartConfig} className="aspect-auto h-[250px] w-full">
            <BarChart data={attendanceStats}>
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
    </div>
  )
}
