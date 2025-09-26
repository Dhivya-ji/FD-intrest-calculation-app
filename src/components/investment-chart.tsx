
"use client"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import * as React from "react"
import { Label, Pie, PieChart } from "recharts"
import { formatCurrency } from "@/lib/utils"

interface InvestmentChartProps {
  principal: number
  interest: number
}

const chartConfig = {
  principal: {
    label: "Principal",
    color: "hsl(var(--chart-2))",
  },
  interest: {
    label: "Interest",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

export function InvestmentChart({ principal, interest }: InvestmentChartProps) {
  const totalValue = principal + interest
  const chartData = [
    { type: "principal", value: principal, fill: "var(--color-principal)" },
    { type: "interest", value: interest, fill: "var(--color-interest)" },
  ]

  if (totalValue <= 0 || principal <= 0) {
    return (
      <div className="flex h-full min-h-[300px] w-full items-center justify-center rounded-lg border-2 border-dashed bg-card/50 p-4">
        <p className="text-center text-sm text-muted-foreground">
          Investment breakdown will appear here.
        </p>
      </div>
    )
  }

  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square max-h-[350px] w-full"
    >
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent nameKey="type" indicator="dot" formatter={(value) => formatCurrency(value as number)}/>}
        />
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="type"
          innerRadius={70}
          strokeWidth={5}
          outerRadius={100}
        >
          <Label
            content={({ viewBox }) => {
              if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                return (
                  <text
                    x={viewBox.cx}
                    y={viewBox.cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    <tspan
                      x={viewBox.cx}
                      y={viewBox.cy - 10}
                      className="fill-foreground text-2xl font-bold"
                    >
                      {formatCurrency(totalValue)}
                    </tspan>
                    <tspan
                      x={viewBox.cx}
                      y={(viewBox.cy || 0) + 15}
                      className="fill-muted-foreground text-xs"
                    >
                      Maturity Value
                    </tspan>
                  </text>
                )
              }
            }}
          />
        </Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey="type" className="!gap-4"/>}
          className="!p-0 !mt-2 justify-center"
        />
      </PieChart>
    </ChartContainer>
  )
}
