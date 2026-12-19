'use client'

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import type { DashboardStats } from '@/types'

const weeklyConfig = {
  learning: { label: 'Learning hrs', color: 'var(--chart-1)' },
  teaching: { label: 'Teaching hrs', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function WeeklyProgressChart({ data }: { data: DashboardStats['weeklyProgress'] }) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Learning progress</CardTitle>
        <CardDescription>Hours spent learning vs. teaching over the last 8 weeks</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={weeklyConfig} className="aspect-auto h-64 w-full">
          <AreaChart data={data} margin={{ left: -16, right: 8 }}>
            <defs>
              <linearGradient id="fillLearning" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-learning)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-learning)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillTeaching" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-teaching)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-teaching)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
            <Area dataKey="learning" type="monotone" fill="url(#fillLearning)" stroke="var(--color-learning)" strokeWidth={2} />
            <Area dataKey="teaching" type="monotone" fill="url(#fillTeaching)" stroke="var(--color-teaching)" strokeWidth={2} />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function SkillProgressCard({ data }: { data: DashboardStats['skillProgress'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills in progress</CardTitle>
        <CardDescription>Completion across your active learning tracks</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {data.map((item) => (
          <div key={item.skill} className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{item.skill}</span>
              <span className="text-muted-foreground">{item.progress}%</span>
            </div>
            <Progress value={item.progress} aria-label={`${item.skill} progress`} />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
