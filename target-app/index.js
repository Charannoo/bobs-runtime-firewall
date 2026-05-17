const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const users = {
  1: { name: "Alice", role: "admin" },
  2: null // Intentionally null to cause a crash
};

// Global reference so it can be hot-patched in memory by the firewall
global.userRouteHandler = function(req, res) {
  const id = req.params.id;
  const user = users[id];
  console.log(`[Target App] GET /user/${id} requested`);
  
  // INTENTIONAL BUG: will crash (TypeError) if user is null (e.g. id=2)
  res.json({ name: user.name, role: user.role });
};

// Backup of original handler for resetting the demo
global.originalUserRouteHandler = global.userRouteHandler;

app.get('/user/:id', (req, res) => {
  // Call the global handler
  global.userRouteHandler(req, res);
});

// Patching endpoint used by the Firewall Server
app.post('/_patch', (req, res) => {
  try {
    const { handlerCode } = req.body;
    console.log(`[Target App] Applying hot-patch from Firewall...`);
    // Safe for this specific demo/staging environment context
    const newHandler = eval(`(${handlerCode})`);
    global.userRouteHandler = newHandler;
    console.log(`[Target App] Hot-patch applied successfully in memory.`);
    res.json({ success: true });
  } catch (err) {
    console.error(`[Target App] Failed to apply patch:`, err);
    res.status(500).json({ error: err.message });
  }
});

// Reset endpoint for the demo
app.post('/_reset', (req, res) => {
  console.log(`[Target App] Resetting to original vulnerable handler...`);
  global.userRouteHandler = global.originalUserRouteHandler;
  res.json({ success: true });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`[Target App] Listening on port ${PORT}`);
});
