
export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface Control {
  id: string;
  description: string;
  priority: Priority;
  category: string;
}

export type AppStatus = 'idle' | 'loading' | 'controls_attestation' | 'report_ready' | 'error';

export interface AppState {
  status: AppStatus;
  description: string;
  architectureDiagram: File | null;
  dataFlowDiagram: File | null;
  threatModel: string | null;
  recommendedControls: Control[] | null;
  attestedControls: Set<string>;
  residualRiskReport: string | null;
  error: string | null;
  loadingMessage?: string;
}
