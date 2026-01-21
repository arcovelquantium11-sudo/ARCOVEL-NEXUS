import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { Notebook } from './components/Notebook';
import { DocumentUploader } from './components/DocumentUploader';
import { generateCanonicalSpec } from './services/geminiService';
import { DocumentData, AppMode, ChatMessage, CanonicalSpec } from './types';

export default function App() {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [canonicalSpec, setCanonicalSpec] = useState<CanonicalSpec | null>(null);
  const [isGeneratingSpec, setIsGeneratingSpec] = useState(false);

  // Derive context for chat from all documents
  const chatContext = documents.map(d => `SOURCE: ${d.filename}\nCONTENT:\n${d.content}\n----------\n`).join('\n');

  const handleDocumentProcessed = (doc: DocumentData) => {
    setDocuments(prev => [...prev, doc]);
  };

  const handleGenerateSpec = async () => {
    if (documents.length === 0) return;
    setIsGeneratingSpec(true);
    const spec = await generateCanonicalSpec(documents);
    setCanonicalSpec(spec);
    setIsGeneratingSpec(false);
    if (spec) setActiveMode(AppMode.SPEC);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-64 bg-slate-950 border-r border-slate-800 flex flex-col flex-shrink-0 transition-all duration-300">
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-800">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl mr-0 lg:mr-3 shadow-lg shadow-blue-500/20">
            A
          </div>
          <span className="hidden lg:block font-bold text-lg tracking-tight text-slate-100">Arcovel</span>
        </div>

        <nav className="flex-1 py-6 space-y-2 px-2">
          <NavItem 
            mode={AppMode.DASHBOARD} 
            active={activeMode} 
            setMode={setActiveMode} 
            icon="fa-chart-pie" 
            label="Dashboard" 
          />
          <NavItem 
            mode={AppMode.DOCUMENTS} 
            active={activeMode} 
            setMode={setActiveMode} 
            icon="fa-folder-open" 
            label="Documents" 
            badge={documents.length}
          />
          <NavItem 
            mode={AppMode.NOTEBOOK} 
            active={activeMode} 
            setMode={setActiveMode} 
            icon="fa-book-open" 
            label="Notebook" 
          />
          <NavItem 
            mode={AppMode.SPEC} 
            active={activeMode} 
            setMode={setActiveMode} 
            icon="fa-file-signature" 
            label="Canonical Spec" 
          />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center space-x-3 text-slate-500">
             <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                <i className="fas fa-user text-xs"></i>
             </div>
             <div className="hidden lg:block text-xs">
                <p className="text-slate-300 font-medium">Researcher</p>
                <p>Standard Plan</p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-8 z-10">
          <h2 className="text-xl font-semibold text-white capitalize">
            {activeMode === AppMode.DOCUMENTS ? 'Document Management' : activeMode.toLowerCase().replace('_', ' ')}
          </h2>
          <div className="flex items-center space-x-4">
            <button className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center transition-colors">
                <i className="fas fa-bell text-slate-400"></i>
            </button>
            <button className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center transition-colors">
                <i className="fas fa-cog text-slate-400"></i>
            </button>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-auto p-6 relative">
            
            {/* Dashboard View */}
            {activeMode === AppMode.DASHBOARD && (
                <Dashboard documents={documents} />
            )}

            {/* Documents View */}
            {activeMode === AppMode.DOCUMENTS && (
                <div className="max-w-4xl mx-auto">
                    <DocumentUploader onDocumentProcessed={handleDocumentProcessed} />
                    
                    <div className="bg-slate-800 rounded-lg border border-slate-700 shadow-sm mt-6">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="font-semibold text-slate-200">Ingested Documents</h3>
                            <span className="text-xs bg-blue-900/30 text-blue-400 px-2 py-1 rounded-full border border-blue-900/50">
                                {documents.length} Files
                            </span>
                        </div>
                        {documents.length === 0 ? (
                            <div className="p-12 text-center text-slate-500">
                                <i className="fas fa-file-invoice text-4xl mb-3 opacity-30"></i>
                                <p>No documents uploaded yet.</p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-slate-700">
                                {documents.map(doc => (
                                    <li key={doc.id} className="p-4 hover:bg-slate-700/30 transition-colors flex items-center justify-between group">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-10 h-10 rounded bg-slate-700 flex items-center justify-center text-slate-300">
                                                <i className="fas fa-file-alt"></i>
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-200">{doc.filename}</p>
                                                <p className="text-xs text-slate-500">
                                                    Processed: {new Date(doc.uploadDate).toLocaleTimeString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-xs bg-purple-900/30 text-purple-400 px-2 py-1 rounded">
                                                {doc.entities.length} Entities
                                            </span>
                                            <span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded">
                                                {doc.claims.length} Claims
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {documents.length > 0 && (
                        <div className="mt-6 flex justify-end">
                            <button 
                                onClick={handleGenerateSpec}
                                disabled={isGeneratingSpec}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-medium shadow-lg shadow-blue-600/20 transition-all flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGeneratingSpec ? (
                                    <>
                                        <i className="fas fa-circle-notch fa-spin mr-2"></i> Synthesizing...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-magic mr-2"></i> Generate Canonical Spec
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Notebook View */}
            {activeMode === AppMode.NOTEBOOK && (
                <div className="h-full">
                    <Notebook history={chatHistory} setHistory={setChatHistory} context={chatContext} />
                </div>
            )}

            {/* Canonical Spec View */}
            {activeMode === AppMode.SPEC && (
                <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-lg shadow-xl overflow-hidden min-h-[800px]">
                    {!canonicalSpec ? (
                         <div className="h-full flex flex-col items-center justify-center p-20 text-slate-400">
                            <i className="fas fa-file-signature text-5xl mb-4 text-slate-300"></i>
                            <p className="text-lg">No specification generated yet.</p>
                            <p className="text-sm mt-2">Go to Documents tab to synthesize one.</p>
                         </div>
                    ) : (
                        <div className="p-12">
                            <div className="border-b-2 border-slate-900 pb-6 mb-8">
                                <h1 className="text-4xl font-bold font-serif mb-2">{canonicalSpec.title}</h1>
                                <div className="flex justify-between text-sm text-slate-500 font-mono uppercase tracking-wider">
                                    <span>Version {canonicalSpec.version}</span>
                                    <span>Generated by Arcovel AI</span>
                                </div>
                            </div>
                            
                            <div className="space-y-8 font-serif leading-relaxed">
                                {canonicalSpec.sections.map((section, idx) => (
                                    <section key={idx}>
                                        <h3 className="text-xl font-bold text-slate-800 mb-3">{section.title}</h3>
                                        <div className="text-slate-700 whitespace-pre-line">
                                            {section.content}
                                        </div>
                                    </section>
                                ))}
                            </div>

                            <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 gap-8">
                                <div className="bg-yellow-50 p-6 rounded border border-yellow-100">
                                    <h4 className="font-bold text-yellow-800 mb-2 text-sm uppercase">Assumptions</h4>
                                    <ul className="list-disc list-inside text-sm text-yellow-900 space-y-1">
                                        {canonicalSpec.assumptions.map((a, i) => <li key={i}>{a}</li>)}
                                    </ul>
                                </div>
                                <div className="bg-red-50 p-6 rounded border border-red-100">
                                    <h4 className="font-bold text-red-800 mb-2 text-sm uppercase">Open Questions</h4>
                                    <ul className="list-disc list-inside text-sm text-red-900 space-y-1">
                                        {canonicalSpec.openQuestions.map((q, i) => <li key={i}>{q}</li>)}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
      </main>
    </div>
  );
}

// Nav Item Helper
const NavItem = ({ mode, active, setMode, icon, label, badge }: any) => (
    <button
        onClick={() => setMode(mode)}
        className={`w-full flex items-center p-3 rounded-lg mb-1 transition-all group ${
            active === mode 
            ? 'bg-blue-600/10 text-blue-400' 
            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
        }`}
    >
        <div className={`w-8 flex justify-center text-lg ${active === mode ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
            <i className={`fas ${icon}`}></i>
        </div>
        <span className="hidden lg:block ml-2 text-sm font-medium flex-1 text-left">{label}</span>
        {badge > 0 && (
            <span className="hidden lg:block bg-slate-700 text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">
                {badge}
            </span>
        )}
    </button>
);
