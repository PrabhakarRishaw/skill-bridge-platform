'use client'

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { AdminStats } from '@/types'

const growthConfig = {
  students: { label: 'Registered', color: 'var(--chart-1)' },
  active: { label: 'Active', color: 'var(--chart-2)' },
} satisfies ChartConfig

const categoryConfig = { count: { label: 'Skills', color: 'var(--chart-1)' } } satisfies ChartConfig

const pieColors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']

export function UserGrowthChart({ data }: { data: AdminStats['userGrowth'] }) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>User growth</CardTitle>
        <CardDescription>Registered vs. monthly active students</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={growthConfig} className="aspect-auto h-64 w-full">
          <LineChart data={data} margin={{ left: -8, right: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line dataKey="students" stroke="var(--color-students)" strokeWidth={2} dot={false} />
            <Line dataKey="active" stroke="var(--color-active)" strokeWidth={2} dot={false} />
            <ChartLegend content={<ChartLegendContent />} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function MentorshipStatusChart({ data }: { data: AdminStats['mentorshipStatus'] }) {
  const config = Object.fromEntries(
    data.map((d, i) => [d.status, { label: d.status, color: pieColors[i % pieColors.length] }]),
  ) satisfies ChartConfig
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mentorship analytics</CardTitle>
        <CardDescription>Requests by status</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="mx-auto aspect-square h-64">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
            <Pie data={data} dataKey="value" nameKey="status" innerRadius={55} strokeWidth={4}>
              {data.map((d, i) => (
                <Cell key={d.status} fill={pieColors[i % pieColors.length]} />
              ))}
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="status" />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function SkillsByCategoryChart({ data }: { data: AdminStats['skillsByCategory'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills statistics</CardTitle>
        <CardDescription>Listed skills by category</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={categoryConfig} className="aspect-auto h-72 w-full">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" hide />
            <YAxis dataKey="category" type="category" tickLine={false} axisLine={false} width={120} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={6} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
