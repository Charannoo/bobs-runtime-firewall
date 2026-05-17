import { useEffect, useState, useRef } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Play, RotateCcw, ShieldCheck, Terminal, BrainCircuit, Github, Server, AlertTriangle } from 'lucide-react';

const API_URL = 'http://localhost:3001';

function App() {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const logsEndRef = useRef(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API_URL}/status`);
      const data = await res.json();
      setStatus(data);
    } catch (e) {
      console.error('Error fetching status:', e);
    }
  };

  useEffect(() => {
    const sse = new EventSource(`${API_URL}/logs`);
    sse.onmessage = (e) => {
      const log = JSON.parse(e.data);
      setLogs((prev) => [...prev, log]);
      // Also update status to reflect any new AI states
      fetchStatus();
    };
    return () => sse.close();
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateError = async () => {
    try {
      // Simulate calling the vulnerable endpoint
      await fetch('http://localhost:3002/user/2').catch(() => {});
    } catch (e) {
      console.log('Expected error on simulation call', e);
    }
  };

  const handleApplyPatch = async () => {
    try {
      await fetch(`${API_URL}/apply-patch`, { method: 'POST' });
      fetchStatus();
      setDrawerOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReset = async () => {
    try {
      await fetch(`${API_URL}/reset`, { method: 'POST' });
      fetchStatus();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 p-6 flex flex-col items-center">
      
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-8 pb-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <BrainCircuit className="text-blue-500 w-8 h-8" />
          <div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
              Bob's Staging Auto-Remediator
            </h1>
            <p className="text-gray-400 text-sm">Agentic Runtime Firewall & PR Generator</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 text-sm bg-gray-900 px-3 py-1.5 rounded-full border border-gray-800">
            <Server className="w-4 h-4 text-green-400" />
            <span className="text-gray-300">Staging: {status?.active ? 'Online' : 'Offline'}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Controls & Status */}
        <div className="flex flex-col gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-lg">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="text-indigo-400 w-5 h-5" />
              Action Center
            </h2>
            <div className="flex flex-col gap-3">
              <button 
                onClick={handleSimulateError}
                className="w-full flex items-center justify-center gap-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-800 py-2.5 rounded-lg transition-colors"
              >
                <AlertTriangle className="w-4 h-4" /> Simulate Null Pointer Crash
              </button>
              <button 
                onClick={handleApplyPatch}
                disabled={!status?.lastPatch}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white py-2.5 rounded-lg transition-colors font-medium shadow-md shadow-blue-900/20"
              >
                <Play className="w-4 h-4" /> Apply Fix & Generate PR
              </button>
              <button 
                onClick={handleReset}
                className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" /> Reset Environment
              </button>
            </div>
          </div>

          {/* Bob AI Status Card */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-lg flex-1">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BrainCircuit className="text-purple-400 w-5 h-5" />
              IBM Bob Insights
            </h2>
            
            {status?.lastError ? (
              <div className="space-y-4">
                <div className="p-3 bg-red-950/40 border border-red-900 rounded-lg">
                  <p className="text-xs text-red-400 font-mono break-words">{status.lastError.split('\n')[0]}</p>
                </div>
                {status.lastExplanation && (
                  <div className="text-sm text-gray-300 leading-relaxed border-l-2 border-purple-500 pl-3">
                    {status.lastExplanation}
                  </div>
                )}
                {status.lastPatch && (
                  <button 
                    onClick={() => setDrawerOpen(!drawerOpen)}
                    className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-4"
                  >
                    {drawerOpen ? 'Hide Evidence Drawer' : 'View AI Context & PR Draft'}
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-gray-500 text-center space-y-3">
                <ShieldCheck className="w-8 h-8 opacity-50" />
                <p className="text-sm">System is stable.<br/>Monitoring staging environment.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Terminal logs */}
        <div className="lg:col-span-2 bg-black border border-gray-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
          <div className="bg-gray-900 px-4 py-2 border-b border-gray-800 flex items-center gap-2">
            <Terminal className="text-gray-400 w-4 h-4" />
            <span className="text-sm text-gray-400 font-mono">firewall-syslog</span>
          </div>
          <div className="p-4 h-[500px] overflow-y-auto font-mono text-sm space-y-1">
            {logs.length === 0 && <span className="text-gray-600">Waiting for logs...</span>}
            {logs.map((log, i) => (
              <div key={i} className="flex gap-3 hover:bg-white/5 px-1 rounded">
                <span className="text-gray-600 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour12: false })}
                </span>
                <span className={`
                  ${log.type === 'stdout' ? 'text-gray-300' : ''}
                  ${log.type === 'stderr' ? 'text-red-400' : ''}
                  ${log.type === 'system' ? 'text-blue-400 font-semibold' : ''}
                `}>
                  {log.message}
                </span>
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        </div>
      </main>

      {/* Evidence Drawer / AI Details */}
      {drawerOpen && status?.lastPrompt && (
        <div className="w-full max-w-6xl mt-6 bg-gray-900 border border-purple-900/50 rounded-xl overflow-hidden shadow-2xl shadow-purple-900/20">
          <div className="bg-gray-900 px-5 py-3 border-b border-gray-800 flex justify-between items-center">
            <h3 className="text-white font-medium flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-purple-400" />
              IBM Bob Evidence & Output
            </h3>
            <button onClick={() => setDrawerOpen(false)} className="text-gray-500 hover:text-white">✕</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-gray-800">
            {/* Context Provided */}
            <div className="bg-gray-950 p-5">
              <h4 className="text-xs uppercase text-gray-500 font-semibold mb-3 tracking-wider">Prompt & Context sent to Bob</h4>
              <div className="text-[11px]">
                <SyntaxHighlighter language="javascript" style={atomDark} customStyle={{ margin: 0, borderRadius: '0.5rem' }}>
                  {status.lastPrompt}
                </SyntaxHighlighter>
              </div>
            </div>
            
            {/* AI Output */}
            <div className="bg-gray-950 p-5 flex flex-col gap-6">
              <div>
                <h4 className="text-xs uppercase text-blue-400 font-semibold mb-3 tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Generated Hot-Patch
                </h4>
                <div className="text-[11px]">
                  <SyntaxHighlighter language="javascript" style={atomDark} customStyle={{ margin: 0, borderRadius: '0.5rem' }}>
                    {status.lastPatch}
                  </SyntaxHighlighter>
                </div>
              </div>

              {status.lastPRDraft && (
                <div>
                  <h4 className="text-xs uppercase text-green-400 font-semibold mb-3 tracking-wider flex items-center gap-1">
                    <Github className="w-3 h-3" /> Drafted Pull Request
                  </h4>
                  <div className="text-[11px]">
                    <SyntaxHighlighter language="markdown" style={atomDark} customStyle={{ margin: 0, borderRadius: '0.5rem' }}>
                      {status.lastPRDraft}
                    </SyntaxHighlighter>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
}

export default App;
