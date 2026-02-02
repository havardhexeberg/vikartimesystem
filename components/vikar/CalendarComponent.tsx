"use client"

import { useState } from "react"

export function CalendarComponent() {
  const [currentDate] = useState(new Date())

  // Get days in current month
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startingDayOfWeek = firstDay.getDay()

  const monthNames = [
    "Januar",
    "Februar",
    "Mars",
    "April",
    "Mai",
    "Juni",
    "Juli",
    "August",
    "September",
    "Oktober",
    "November",
    "Desember",
  ]

  const dayNames = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"]

  // Generate calendar days
  const calendarDays: (number | null)[] = []
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">
          {monthNames[month]} {year}
        </h2>
        <div className="text-sm text-gray-600">
          Kalenderfunksjon kommer snart...
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {dayNames.map((day) => (
          <div
            key={day}
            className="text-center font-semibold text-gray-700 py-2"
          >
            {day}
          </div>
        ))}
        {calendarDays.map((day, index) => (
          <div
            key={index}
            className={`aspect-square flex items-center justify-center rounded-lg border ${
              day
                ? "border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition"
                : "border-transparent"
            }`}
          >
            {day && (
              <span className="text-gray-900 font-medium">{day}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
