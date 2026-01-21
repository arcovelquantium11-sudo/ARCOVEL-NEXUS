import React, { useRef, useState } from 'react';
import { parseFile } from '../services/fileParsingService';
import { analyzeDocument } from '../services/geminiService';
import { DocumentData } from '../types';

interface DocumentUploaderProps {
  onDocumentProcessed: (doc: DocumentData) => void;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({ onDocumentProcessed }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    try {
      // 1. Parse File
      const text = await parseFile(file);

      // 2. Analyze with Gemini
      const analysis = await analyzeDocument(text);

      // 3. Create Document Object
      const newDoc: DocumentData = {
        id: Date.now().toString(),
        filename: file.name,
        content: text,
        uploadDate: Date.now(),
        status: 'analyzed',
        entities: analysis.entities,
        claims: analysis.claims,
        conflicts: analysis.conflicts,
        summary: analysis.summary
      };

      onDocumentProcessed(newDoc);
    } catch (err) {
      console.error(err);
      setError("Failed to process document. Please try again.");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mb-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".txt,.md,.json,.csv,.py"
      />
      <div 
        onClick={() => !isProcessing && fileInputRef.current?.click()}
        className={`
            border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all
            ${isProcessing 
                ? 'border-blue-500 bg-blue-900/20 cursor-wait' 
                : 'border-slate-600 hover:border-blue-400 hover:bg-slate-800'
            }
        `}
      >
        {isProcessing ? (
          <div className="flex flex-col items-center">
            <i className="fas fa-circle-notch fa-spin text-3xl text-blue-400 mb-2"></i>
            <p className="text-slate-300 font-medium">Analyzing document with Gemini...</p>
            <p className="text-xs text-slate-500 mt-1">Extracting entities, claims, and conflicts</p>
          </div>
        ) : (
          <div className="flex flex-col items-center group">
            <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center mb-3 group-hover:bg-blue-600 transition-colors">
                <i className="fas fa-cloud-upload-alt text-xl text-slate-300 group-hover:text-white"></i>
            </div>
            <p className="text-slate-200 font-medium">Click to upload document</p>
            <p className="text-xs text-slate-500 mt-1">Supports TXT, MD, CSV, Code</p>
          </div>
        )}
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
      </div>
    </div>
  );
};
