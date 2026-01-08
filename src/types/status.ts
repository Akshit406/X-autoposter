export interface AutomationStatus {
  isRunning: boolean;
  totalQueued: number;
  completed: number;
  failed: number;
}
