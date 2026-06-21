"use client";
 
import { toInr } from "@/lib/emissions";
 
interface BudgetRingProps {
  usedKg: number;
  budgetKg: number;
}
 
const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
 
function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount);
}
 
export default function BudgetRing({ usedKg, budgetKg }: BudgetRingProps) {
  const safeBudget = budgetKg > 0 ? budgetKg : 1;
  const fraction = Math.min(usedKg / safeBudget, 1);
  const offset = CIRCUMFERENCE * (1 - fraction);
  const overBudget = usedKg > budgetKg;
  const ringColor = overBudget ? "#993C1D" : fraction > 0.85 ? "#BA7517" : "#639922";
 
  const remaining = Math.max(budgetKg - usedKg, 0);
  const statusText = overBudget
    ? `You are ${(usedKg - budgetKg).toFixed(1)} kilograms, or ₹${formatInr(toInr(usedKg - budgetKg))}, over your weekly budget.`
    : `${remaining.toFixed(1)} kilograms, or ₹${formatInr(toInr(remaining))}, remaining in your weekly budget.`;
 
  return (
    <div className="flex flex-col items-center">
      <div
        className="relative h-[168px] w-[168px]"
        role="img"
        aria-label={`Weekly carbon budget: ${usedKg.toFixed(1)} of ${budgetKg.toFixed(1)} kilograms CO2 equivalent used, equivalent to ₹${formatInr(toInr(usedKg))} of ₹${formatInr(toInr(budgetKg))} carbon cost. ${statusText}`}
      >
        <svg width="168" height="168" viewBox="0 0 168 168" style={{ transform: "rotate(-90deg)" }} aria-hidden="true">
          <circle cx="84" cy="84" r={RADIUS} fill="none" stroke="#E5E2D9" strokeWidth="14" />
          <circle
            cx="84"
            cy="84"
            r={RADIUS}
            fill="none"
            stroke={ringColor}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.4s ease, stroke 0.3s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <span className="text-xs text-muted">this week</span>
          <span className="text-3xl font-bold text-ink">{usedKg.toFixed(0)}</span>
          <span className="text-xs text-muted">of {budgetKg.toFixed(0)} kg CO₂e</span>
          <span className="mt-1 text-xs font-medium text-moss">≈ ₹{formatInr(toInr(usedKg))} of ₹{formatInr(toInr(budgetKg))}</span>
        </div>
      </div>
      <p className="mt-4 text-sm font-medium" style={{ color: ringColor }} aria-hidden="true">
        {statusText}
      </p>
    </div>
  );
}
 