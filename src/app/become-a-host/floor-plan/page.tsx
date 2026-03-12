
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bird, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CounterProps {
  label: string
  value: number
  onChange: (val: number) => void
}

function Counter({ label, value, onChange }: CounterProps) {
  return (
    <div className="flex items-center justify-between py-6">
      <span className="text-lg font-medium text-foreground">{label}</span>
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value === 0}
          className="h-8 w-8 rounded-full border border-border flex items-center justify-center hover:border-foreground transition-colors disabled:opacity-20 disabled:cursor-not-allowed text-muted-foreground hover:text-foreground"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-6 text-center font-medium tabular-nums">{value}</span>
        <button 
          onClick={() => onChange(value + 1)}
          className="h-8 w-8 rounded-full border border-border flex items-center justify-center hover:border-foreground transition-colors text-muted-foreground hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default function FloorPlanPage() {
  const [totalStudents, setTotalStudents] = React.useState(4)
  const [studentRooms, setStudentRooms] = React.useState(2)
  const [individualBeds, setIndividualBeds] = React.useState(4)
  const [bathrooms, setBathrooms] = React.useState(1)
  const router = useRouter()

  const handleNext = () => {
    sessionStorage.setItem('pending_listing_capacity', JSON.stringify({
        totalStudents,
        studentRooms,
        individualBeds,
        bathrooms
    }))
    router.push("/become-a-host/amenities")
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      {/* Fixed Top Header */}
      <header className="h-24 flex items-center justify-between px-6 lg:px-12 fixed top-0 w-full bg-white z-50">
        <Link href="/" className="text-primary hover:opacity-80 transition-opacity">
          <Bird className="h-8 w-8 stroke-[3px]" />
        </Link>
        <div className="flex items-center gap-4">
          <button className="rounded-full px-6 py-2.5 font-bold text-xs hover:bg-muted border border-border transition-colors">
            Questions?
          </button>
          <Link href="/dashboard/owner">
            <button className="rounded-full px-6 py-2.5 font-bold text-xs hover:bg-muted border border-border transition-colors">
              Save & exit
            </button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center pt-32 pb-32 px-6 lg:px-12">
        <div className="max-w-[640px] w-full space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-3 text-left">
            <h1 className="text-3xl font-black tracking-tight text-foreground">
              Capacity details for students
            </h1>
            <p className="text-muted-foreground font-medium">
              You’ll add amenity details like study tables and lockers in the next step.
            </p>
          </div>

          <div className="divide-y divide-border">
            <Counter label="Total Students" value={totalStudents} onChange={setTotalStudents} />
            <Counter label="Student Rooms" value={studentRooms} onChange={setStudentRooms} />
            <Counter label="Individual Beds" value={individualBeds} onChange={setIndividualBeds} />
            <Counter label="Bathrooms (Shared/Private)" value={bathrooms} onChange={setBathrooms} />
          </div>
        </div>
      </main>

      {/* Fixed Bottom Footer */}
      <footer className="h-24 fixed bottom-0 w-full bg-white flex flex-col z-50 border-t border-border">
        {/* Progress Bar Segments */}
        <div className="grid grid-cols-3 h-1 w-full gap-2 px-6 lg:px-12">
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-foreground rounded-full h-full" />
          <div className="bg-muted rounded-full h-full opacity-30" />
        </div>
        
        <div className="flex-grow flex items-center px-6 lg:px-12">
          <div className="container max-w-[1120px] mx-auto flex items-center justify-between">
            <Link href="/become-a-host/location" className="text-sm font-bold text-foreground underline hover:bg-muted px-4 py-2 rounded-lg transition-colors">
              Back
            </Link>
            <Button 
              onClick={handleNext}
              className="bg-foreground hover:bg-foreground/90 text-background font-black h-12 px-10 rounded-xl shadow-lg transition-all active:scale-[0.98]"
            >
              Next
            </Button>
          </div>
        </div>
      </footer>
    </div>
  )
}
