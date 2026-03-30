export interface EnergyDataPoint {
  date: string;
  generation: number;
  consumption: number;
}

export interface MonthlyOverview {
  month: string;
  totalGeneration: number;
  totalConsumption: number;
  exportToGrid: number;
}

export interface EnergyResponse {
  dataPoints: EnergyDataPoint[];
  totalGeneration: number;
  totalConsumption: number;
  exportToGrid: number;
  minDailyGeneration: number;
  maxDailyGeneration: number;
  minDailyConsumption: number;
  maxDailyConsumption: number;
  monthlyOverview: MonthlyOverview;
}
