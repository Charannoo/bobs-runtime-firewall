const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

let targetProcess = null;
let lastError = null;
let lastPatch = null;
let lastExplanation = null;
let lastPrompt = null;
let lastResponseRaw = null;
let lastPRDraft = null;
let clients = [];

function broadcastLog(message, type = 'info') {
  const data = JSON.stringify({ message, type, timestamp: new Date().toISOString() });
  clients.forEach(c => c.res.write(`data: ${data}\n\n`));
}

function startTargetApp() {
  if (targetProcess) return;
  const targetDir = path.join(__dirname, '../target-app');
  targetProcess = spawn('node', ['index.js'], { cwd: targetDir });

  targetProcess.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(l => l.trim() !== '');
    lines.forEach(line => broadcastLog(line, 'stdout'));
  });

  targetProcess.stderr.on('data', (data) => {
    const text = data.toString();
    const lines = text.split('\n').filter(l => l.trim() !== '');
    lines.forEach(line => broadcastLog(line, 'stderr'));
    
    if (text.includes('TypeError') || text.includes('Cannot read property')) {
      handleRuntimeError(text);
    }
  });

  targetProcess.on('close', (code) => {
    broadcastLog(`Target app exited with code ${code}`, 'system');
    targetProcess = null;
    setTimeout(startTargetApp, 1000);
  });
}

async function handleRuntimeError(errorText) {
  if (lastError === errorText) return;
  lastError = errorText;
  broadcastLog('🔥 Critical Runtime Error Detected in Staging.', 'system');
  broadcastLog('🤖 Engaging IBM Bob Agentic Development system...', 'system');
  
  const targetSourcePath = path.join(__dirname, '../target-app/index.js');
  const sourceCode = fs.readFileSync(targetSourcePath, 'utf8');

  lastPrompt = `You are IBM Bob, an Agentic Development Partner with full repository context.
Target app code:
${sourceCode}

Error Trace:
${errorText}

Tasks:
1. Generate a JavaScript hot-patch function to override the faulty route handler immediately so QA is not blocked. Return a default fallback user: { name: 'Guest', role: 'guest' }.
2. Draft a Pull Request description that fixes this bug permanently and adds regression tests.
Output JSON format only.`;

  broadcastLog('🧠 Bob is analyzing full repository context and error trace...', 'system');
  
  // Simulate IBM Bob API Call
  setTimeout(() => {
    const mockPatch = `function newHandler(req, res) {
  const id = req.params.id;
  const user = users[id];
  console.log(\`[Target App] GET /user/\${id} requested (PATCHED BY BOB)\`);
  
  if (!user) {
    return res.json({ name: 'Guest', role: 'guest' });
  }
  
  res.json({ name: user.name, role: user.role });
}`;

    const prDraft = `## Fix Null Pointer Exception on /user/:id

**Issue:** Calling GET /user/2 crashes the staging server because the user object is null, leading to a TypeError when accessing \`user.name\`.
**Root Cause:** Missing falsy check in the route handler.

**Changes:**
- Added a conditional guard to return a default 404 or a fallback guest user if \`user\` is null.

**Regression Tests Generated:**
\`\`\`javascript
test('GET /user/2 should not crash and return fallback guest data', async () => {
  const res = await request(app).get('/user/2');
  expect(res.statusCode).toEqual(200);
  expect(res.body).toEqual({ name: 'Guest', role: 'guest' });
});
\`\`\`
`;
    
    lastResponseRaw = JSON.stringify({
      hotPatch: mockPatch,
      prDraft: prDraft,
      explanation: "Added null check for the user object. Fallback guest data is returned to keep the server alive."
    }, null, 2);

    lastPatch = mockPatch;
    lastPRDraft = prDraft;
    lastExplanation = "Added null check for the user object. Fallback guest data is returned to keep the server alive.";

    broadcastLog('✅ IBM Bob successfully generated hot-patch and drafted a PR.', 'system');
  }, 2500);
}

app.get('/logs', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });
  
  const client = { id: Date.now(), res };
  clients.push(client);
  
  req.on('close', () => {
    clients = clients.filter(c => c.id !== client.id);
  });
});

app.get('/status', (req, res) => {
  res.json({
    active: !!targetProcess,
    lastError,
    lastPatch,
    lastPRDraft,
    lastExplanation,
    lastPrompt,
    lastResponseRaw
  });
});

app.post('/apply-patch', async (req, res) => {
  if (!lastPatch) return res.status(400).json({ error: 'No patch available' });
  try {
    const fetch = global.fetch || (await import('node-fetch')).default;
    const response = await fetch('http://localhost:3002/_patch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handlerCode: lastPatch })
    });
    const result = await response.json();
    broadcastLog('🚀 Hot-patch injected into Staging Memory.', 'system');
    broadcastLog('📫 PR successfully opened in GitHub repository.', 'system');
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/reset', async (req, res) => {
  try {
    const fetch = global.fetch || (await import('node-fetch')).default;
    const response = await fetch('http://localhost:3002/_reset', { method: 'POST' });
    const result = await response.json();
    lastError = null;
    lastPatch = null;
    lastPRDraft = null;
    lastExplanation = null;
    broadcastLog('🔄 Environment reset to vulnerable state.', 'system');
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`[Firewall Server] Listening on port ${PORT}`);
  startTargetApp();
});
