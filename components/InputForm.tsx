
import React from 'react';
import { UploadIcon } from './icons/UploadIcon.tsx';

interface FileInputProps {
  id: string;
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  disabled: boolean;
}

const FileInput: React.FC<FileInputProps> = ({ id, label, file, onChange, disabled }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
      {label}
    </label>
    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
      <div className="space-y-1 text-center">
        <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
        <div className="flex text-sm text-gray-600 dark:text-gray-400">
          <label
            htmlFor={id}
            className={`relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span>Upload a file</span>
            <input
              id={id}
              name={id}
              type="file"
              className="sr-only"
              accept="image/png, image/jpeg, image/webp, image/svg+xml"
              onChange={(e) => onChange(e.target.files ? e.target.files[0] : null)}
              disabled={disabled}
            />
          </label>
          <p className="pl-1">or drag and drop</p>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-500">PNG, JPG, WEBP, SVG up to 10MB</p>
        {file && <p className="text-sm text-green-600 dark:text-green-400 mt-2">{file.name}</p>}
      </div>
    </div>
  </div>
);

interface InputFormProps {
  description: string;
  architectureDiagram: File | null;
  dataFlowDiagram: File | null;
  onDataChange: (data: { description?: string; architectureDiagram?: File | null; dataFlowDiagram?: File | null }) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({
  description,
  architectureDiagram,
  dataFlowDiagram,
  onDataChange,
  onAnalyze,
  isAnalyzing,
}) => {
  const canAnalyze = description.trim() !== '';

  return (
    <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-lg shadow-lg">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">1. Provide System Information</h2>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FileInput
            id="architecture-diagram"
            label="System Architecture Diagram (Optional)"
            file={architectureDiagram}
            onChange={(file) => onDataChange({ architectureDiagram: file })}
            disabled={isAnalyzing}
          />
          <FileInput
            id="data-flow-diagram"
            label="NPI Data Flow Diagram (Optional)"
            file={dataFlowDiagram}
            onChange={(file) => onDataChange({ dataFlowDiagram: file })}
            disabled={isAnalyzing}
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Application Description (Required)
          </label>
          <textarea
            id="description"
            rows={6}
            className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500"
            value={description}
            onChange={(e) => onDataChange({ description: e.target.value })}
            placeholder="Describe the application's purpose, key features, user roles, and technologies used."
            disabled={isAnalyzing}
            required
          />
        </div>
        <div className="text-right">
          <button
            onClick={onAnalyze}
            disabled={!canAnalyze || isAnalyzing}
            className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-600"
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze System'}
          </button>
        </div>
      </div>
    </div>
  );
};
