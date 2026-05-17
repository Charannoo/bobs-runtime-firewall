# Bob's Staging Auto-Remediator & PR Agent (Powered by IBM Bob)

An Agentic Development hackathon project demonstrating runtime auto-remediation and automated PR generation using IBM Bob's full repository context.

## The Problem
When a bug crashes the Staging or QA environment, testing pipelines are blocked until a developer context-switches, investigates the logs, writes a fix, and deploys it. This kills productivity.

## The Solution
This tool acts as an active runtime guardian for staging environments:
1. **The Tactical Fix (Hot-Patching):** It monitors the live application, detects fatal runtime crashes (like null pointer exceptions), automatically uses IBM Bob to generate a safe hot-patch, and injects the fix back into the running process—keeping the QA team unblocked immediately.
2. **The Developer Workflow (Agentic PR):** Simultaneously, IBM Bob analyzes the full repository context to generate a permanent code fix along with regression tests, automatically opening a Pull Request for the developer to review in the morning.

## Project Structure
- **/target-app**: A buggy Express server simulating a staging environment that crashes when fetching certain users.
- **/firewall-server**: The orchestrator that spawns the target app, monitors its stdout/stderr, and interfaces with the IBM Bob AI layer to generate hot-patches and simulate PR creation.
- **/dashboard**: A sleek, dark-themed React UI to visualize the live console feed, view Bob's generated patches, and trigger the remediations.

## Hackathon Submission Artifacts
- **IBM Bob Task Session Report:** See `ibm-bob-session-report.md` at the root of this repository. This report was exported directly from the IBM Bob IDE extension and documents the prompts and code generation tasks used to build this architecture.

## How to Run

1. Install all dependencies from the root directory:
   ```bash
   npm run install:all
   ```

2. Start the entire stack:
   ```bash
   npm start
   ```

3. Open the Dashboard at **http://localhost:5173**

## Demo Flow
1. Click **Simulate Error**. This hits the target app with a null user ID, intentionally crashing the route.
2. The **Firewall Server** detects the `TypeError` in the console logs.
3. The Firewall sends the full source code context and the error trace to the IBM Bob AI layer.
4. Bob generates a safe hot-patch function AND drafts a simulated PR with tests.
5. In the Dashboard, open the **Bob Evidence Drawer** to see the exact prompt and AI response.
6. Click **Apply Patch & Generate PR**. The fix is dynamically injected into the running Node.js memory.
7. Click **Simulate Error** again. It now gracefully returns a fallback user without crashing!
8. Click **Reset App** to restore the bug for the next demo.
