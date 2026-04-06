export interface Campaign {
  id: string;
  name: string | null;
  status: string;
  platform: string;
  budget: number | null;
  startDate: string;
  endDate: string;
}
