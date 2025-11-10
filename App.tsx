
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header.tsx';
import { InputForm } from './components/InputForm.tsx';
import { AnalysisDisplay } from './components/AnalysisDisplay.tsx';
import { Loader } from './components/Loader.tsx';
import { useGemini } from './hooks/useGemini.ts';
import type { Control, AppState, AppStatus } from './types.ts';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    status: 'idle',
    description: '',
    architectureDiagram: null,
    dataFlowDiagram: null,
    threatModel: null,
    recommendedControls: null,
    attestedControls: new Set(),
    residualRiskReport: null,
    error: null,
  });

  const { generateThreatModelAndControls, generateResidualRiskReport } = useGemini();

  const handleAnalyze = useCallback(async () => {
    const { description, architectureDiagram, dataFlowDiagram } = state;
    if (!description.trim()) {
      setState(prev => ({ ...prev, error: 'Please provide an application description.' }));
      return;
    }

    setState(prev => ({ ...prev, status: 'loading', error: null, loadingMessage: 'Analyzing inputs and generating threat model...' }));

    try {
      const result = await generateThreatModelAndControls(description, architectureDiagram, dataFlowDiagram);
      setState(prev => ({
        ...prev,
        status: 'controls_attestation',
        threatModel: result.threatModel,
        recommendedControls: result.recommendedControls,
      }));
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during analysis.';
      setState(prev => ({ ...prev, status: 'error', error: errorMessage }));
    }
  }, [state.description, state.architectureDiagram, state.dataFlowDiagram, generateThreatModelAndControls]);

  const handleGenerateReport = useCallback(async () => {
    const { threatModel, recommendedControls, attestedControls } = state;
    if (!threatModel || !recommendedControls) {
      setState(prev => ({ ...prev, error: 'Cannot generate report without a threat model and controls.' }));
      return;
    }

    setState(prev => ({ ...prev, status: 'loading', error: null, loadingMessage: 'Calculating residual risk and generating final report...' }));

    try {
      const report = await generateResidualRiskReport(threatModel, recommendedControls, attestedControls);
      setState(prev => ({ ...prev, status: 'report_ready', residualRiskReport: report }));
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while generating the report.';
      setState(prev => ({ ...prev, status: 'error', error: errorMessage }));
    }
  }, [state.threatModel, state.recommendedControls, state.attestedControls, generateResidualRiskReport]);

  const handleControlToggle = (controlId: string) => {
    setState(prev => {
      const newAttestedControls = new Set(prev.attestedControls);
      if (newAttestedControls.has(controlId)) {
        newAttestedControls.delete(controlId);
      } else {
        newAttestedControls.add(controlId);
      }
      return { ...prev, attestedControls: newAttestedControls };
    });
  };

  const handleReset = () => {
    setState({
      status: 'idle',
      description: '',
      architectureDiagram: null,
      dataFlowDiagram: null,
      threatModel: null,
      recommendedControls: null,
      attestedControls: new Set(),
      residualRiskReport: null,
      error: null,
    });
  };

  const setInputData = (data: { description?: string; architectureDiagram?: File | null; dataFlowDiagram?: File | null }) => {
    setState(prev => ({ ...prev, ...data }));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 gap-8">
          {state.status === 'loading' && <Loader message={state.loadingMessage} />}

          {state.status === 'error' && (
            <div className="bg-red-100 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-md shadow-md" role="alert">
              <p className="font-bold">Error</p>
              <p>{state.error}</p>
              <button
                onClick={handleReset}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Start Over
              </button>
            </div>
          )}

          {['idle', 'controls_attestation', 'report_ready'].includes(state.status) && (
            <>
              <InputForm
                description={state.description}
                architectureDiagram={state.architectureDiagram}
                dataFlowDiagram={state.dataFlowDiagram}
                onDataChange={setInputData}
                onAnalyze={handleAnalyze}
                isAnalyzing={state.status !== 'idle'}
              />

              <AnalysisDisplay
                status={state.status}
                threatModel={state.threatModel}
                recommendedControls={state.recommendedControls}
                attestedControls={state.attestedControls}
                residualRiskReport={state.residualRiskReport}
                onControlToggle={handleControlToggle}
                onGenerateReport={handleGenerateReport}
                onReset={handleReset}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
