import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, AppMode } from '../types';
import { chatWithNotebook } from '../services/geminiService';

interface NotebookProps {
  history: ChatMessage[];
  setHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  context: string;
}

export const Notebook: React.FC<NotebookProps> = ({ history, setHistory, context }) => {
  const [mode, setMode] = useState<'CHAT' | 'CODE'>('CHAT');
  const [input, setInput] = useState('');
  const [code, setCode] = useState('import numpy as np\n\n# Calculate energy\ndef energy(mass):\n    c = 3e8\n    return mass * c**2\n\nprint(f"E = {energy(1)} Joules")');
  const [codeOutput, setCodeOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    const updatedHistory = [...history, newMessage];
    setHistory(updatedHistory);
    setInput('');
    setLoading(true);

    const responseText = await chatWithNotebook(updatedHistory, context);

    const botMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: responseText,
      timestamp: Date.now()
    };

    setHistory([...updatedHistory, botMessage]);
    setLoading(false);
  };

  const executeCode = () => {
    // Simulated Pyodide execution
    setLoading(true);
    setTimeout(() => {
      // Very basic mock output parser
      let output = "> Execution started...\n";
      if (code.includes('print')) {
        const match = code.match(/print\((?:f")?([^")]+)(?:"\))?/);
        if (match) {
            // Mock evaluation of energy function if present
            if (code.includes('energy(1)')) {
                output += "E = 90000000000000000.0 Joules\n";
            } else {
                output += match[1] + "\n";
            }
        }
      }
      output += "> Process finished with exit code 0";
      setCodeOutput(output);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
      {/* Notebook Toolbar */}
      <div className="flex border-b border-slate-700 bg-slate-800">
        <button
          onClick={() => setMode('CHAT')}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            mode === 'CHAT' ? 'bg-slate-700 text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-white'
          }`}
        >
          <i className="fas fa-robot mr-2"></i> AI Assistant
        </button>
        <button
          onClick={() => setMode('CODE')}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            mode === 'CODE' ? 'bg-slate-700 text-white border-b-2 border-green-500' : 'text-slate-400 hover:text-white'
          }`}
        >
          <i className="fas fa-code mr-2"></i> Python Kernel
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {mode === 'CHAT' ? (
          <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {history.length === 0 && (
                <div className="text-center text-slate-500 mt-10">
                  <i className="fas fa-comments text-4xl mb-3 opacity-50"></i>
                  <p>Ask questions about your documents.</p>
                </div>
              )}
              {history.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-200 border border-slate-600'
                    }`}
                  >
                    {msg.role === 'model' && (
                        <div className="text-xs text-blue-300 mb-1 font-bold">Arcovel AI</div>
                    )}
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-700 text-slate-200 border border-slate-600 rounded-lg p-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 bg-slate-800 border-t border-slate-700">
              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                      if(e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                      }
                  }}
                  placeholder="Ask a research question..."
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-4 pr-12 py-3 text-slate-200 focus:outline-none focus:border-blue-500 resize-none h-14"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={loading || !input.trim()}
                  className="absolute right-2 top-2 p-2 text-blue-400 hover:text-blue-300 disabled:opacity-50"
                >
                  <i className="fas fa-paper-plane text-lg"></i>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex-1 bg-[#1e1e1e] p-4 font-mono text-sm overflow-auto">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-full bg-transparent text-green-400 focus:outline-none resize-none font-mono"
                spellCheck={false}
              />
            </div>
            <div className="h-1/3 bg-black border-t border-slate-700 p-4 font-mono text-xs text-slate-300 overflow-auto">
                <div className="flex justify-between items-center mb-2">
                    <span className="uppercase text-slate-500 font-bold">Console Output</span>
                    <button 
                        onClick={executeCode}
                        className="bg-green-700 hover:bg-green-600 text-white px-3 py-1 rounded text-xs font-bold transition-colors flex items-center"
                    >
                       {loading ? <i className="fas fa-spinner fa-spin mr-1"></i> : <i className="fas fa-play mr-1"></i>} 
                       RUN
                    </button>
                </div>
                <pre>{codeOutput || "Ready to execute."}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
