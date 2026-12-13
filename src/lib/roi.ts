// Savings calculator math (does not subtract robot price).
export interface Assumptions {
  hoursPerMonth: number;
  workDays: number;
  cleaning: { manualRate: number; robotShare: number; robotRate: number; robotHoursPerDay: number; supervisionHoursPerRobotDay: number };
  serving: { minutesPerTrip: number; robotShare: number };
}

export const defaultAssumptions: Assumptions = {
  hoursPerMonth: 208,
  workDays: 26,
  cleaning: { manualRate: 250, robotShare: 0.8, robotRate: 700, robotHoursPerDay: 8, supervisionHoursPerRobotDay: 0.5 },
  serving: { minutesPerTrip: 2, robotShare: 0.7 },
};

export interface CleaningInput { area: number; passes: number; wage: number; }
export interface ServingInput { trips: number; shifts: number; wage: number; }
export interface Estimate { hourly: number; manualHours: number; currentCost: number; freedHours: number; savings: number; }
export interface CleaningEstimate extends Estimate { robotHoursPerDay: number; robots: number; }

export function estimateCleaning(input: CleaningInput, a: Assumptions = defaultAssumptions): CleaningEstimate {
  const hourly = input.wage / a.hoursPerMonth;
  const manualHours = ((input.area * input.passes) / a.cleaning.manualRate) * a.workDays;
  const robotHoursPerDay = (input.area * a.cleaning.robotShare * input.passes) / a.cleaning.robotRate;
  const robots = Math.max(1, Math.ceil(robotHoursPerDay / a.cleaning.robotHoursPerDay));
  const freedHours = Math.max(0, manualHours * a.cleaning.robotShare - robots * a.cleaning.supervisionHoursPerRobotDay * a.workDays);
  return { hourly, manualHours, currentCost: manualHours * hourly, robotHoursPerDay, robots, freedHours, savings: freedHours * hourly };
}

export function estimateServing(input: ServingInput, a: Assumptions = defaultAssumptions): Estimate {
  const hourly = input.wage / a.hoursPerMonth;
  const manualHours = ((input.trips * input.shifts * a.serving.minutesPerTrip) / 60) * a.workDays;
  const freedHours = manualHours * a.serving.robotShare;
  return { hourly, manualHours, currentCost: manualHours * hourly, freedHours, savings: freedHours * hourly };
}

export const roundMoney = (value: number): number => Math.round(value / 100) * 100;
