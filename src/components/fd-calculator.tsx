
"use client"

import { useState, useEffect, useTransition } from "react"
import { adjustInterestRate } from "@/ai/flows/adjust-interest-rate"
import { formatCurrency } from "@/lib/utils"
import { InvestmentChart } from "./investment-chart"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { CircleDollarSign, CalendarClock, Users, Percent, PiggyBank, Landmark, RefreshCw, Sparkles } from "lucide-react"

const BASE_INTEREST_RATE = 6.8;

export default function FDCalculator() {
  const [principal, setPrincipal] = useState(100000)
  const [tenure, setTenure] = useState([5])
  const [category, setCategory] = useState("general")

  const [interestRate, setInterestRate] = useState(BASE_INTEREST_RATE)
  const [maturityValue, setMaturityValue] = useState(0)
  const [totalInterest, setTotalInterest] = useState(0)
  
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  useEffect(() => {
    if (principal <= 0 || tenure[0] <= 0) {
      setMaturityValue(principal);
      setTotalInterest(0);
      return;
    };

    startTransition(async () => {
      try {
        const adjustedRateResponse = await adjustInterestRate({
          investorCategory: category,
          baseInterestRate: BASE_INTEREST_RATE,
        })
        const newRate = adjustedRateResponse.adjustedInterestRate
        setInterestRate(newRate)

        const rateDecimal = newRate / 100
        // Assuming annual compounding
        const maturity = principal * Math.pow(1 + rateDecimal, tenure[0])
        const interest = maturity - principal
        
        setMaturityValue(maturity)
        setTotalInterest(interest)
      } catch (error) {
        console.error("Error calculating FD:", error)
        toast({
          variant: "destructive",
          title: "Calculation Error",
          description: "Using base rate as AI service is unavailable.",
        })
        const rateDecimal = BASE_INTEREST_RATE / 100
        const maturity = principal * Math.pow(1 + rateDecimal, tenure[0])
        const interest = maturity - principal
        setInterestRate(BASE_INTEREST_RATE)
        setMaturityValue(maturity)
        setTotalInterest(interest)
      }
    })
  }, [principal, tenure, category, toast])

  const handleReset = () => {
    setPrincipal(100000)
    setTenure([5])
    setCategory("general")
  }

  const SummaryItem = ({ icon, label, value, isLoading }: { icon: React.ReactNode, label: string, value: string, isLoading: boolean }) => (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {icon}
        <p className="text-muted-foreground">{label}</p>
      </div>
      {isLoading ? <Skeleton className="h-6 w-24" /> : <p className="font-bold text-lg">{value}</p>}
    </div>
  )

  return (
    <Card className="w-full max-w-5xl shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="p-8 space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold font-headline">FD Clarity</h1>
            <p className="text-muted-foreground">Calculate your Fixed Deposit returns with AI-powered interest rate adjustments.</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="principal" className="flex items-center gap-2"><CircleDollarSign className="w-4 h-4"/>Investment Amount</Label>
              <Input 
                id="principal" 
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(Math.max(0, parseInt(e.target.value) || 0))}
                className="text-lg"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="tenure" className="flex items-center gap-2"><CalendarClock className="w-4 h-4"/>Tenure (Years)</Label>
                <span className="font-bold text-primary">{tenure[0]} years</span>
              </div>
              <Slider
                id="tenure"
                min={1}
                max={20}
                step={1}
                value={tenure}
                onValueChange={setTenure}
              />
            </div>
            
            <div className="space-y-3">
              <Label className="flex items-center gap-2"><Users className="w-4 h-4"/>Investor Category</Label>
              <RadioGroup value={category} onValueChange={setCategory} className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="general" id="general" />
                  <Label htmlFor="general" className="font-normal">General</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="woman" id="woman" />
                  <Label htmlFor="woman" className="font-normal">Woman</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="senior citizen" id="senior" />
                  <Label htmlFor="senior" className="font-normal">Senior Citizen</Label>
                </div>
              </RadioGroup>
            </div>
          </div>

          <Button onClick={handleReset} variant="outline" className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" /> Reset Calculator
          </Button>

        </div>
        <div className="bg-muted/30 rounded-r-lg p-8 flex flex-col justify-center">
            <Card className="bg-transparent shadow-none border-none">
              <CardHeader>
                <CardTitle className="text-2xl font-headline">Investment Summary</CardTitle>
                <CardDescription>Your estimated returns upon maturity.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <SummaryItem icon={<Landmark className="text-primary"/>} label="Invested Amount" value={formatCurrency(principal)} isLoading={isPending} />
                  <SummaryItem icon={<Sparkles className="text-primary"/>} label="AI Adjusted Interest" value={`${interestRate.toFixed(2)}% p.a.`} isLoading={isPending} />
                  <SummaryItem icon={<PiggyBank className="text-primary"/>} label="Maturity Value" value={formatCurrency(maturityValue)} isLoading={isPending} />
                  <SummaryItem icon={<Percent className="text-primary"/>} label="Total Interest" value={formatCurrency(totalInterest)} isLoading={isPending} />
                </div>
                <div className="pt-4">
                  <InvestmentChart principal={principal} interest={totalInterest} />
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    </Card>
  )
}
