import express from 'express';
import path from 'path';
import { exec } from 'child_process';
import { logger } from './phase0';

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static dashboard
app.use(express.static(path.join(process.cwd(), 'dashboard')));

// Refresh API
app.post('/api/refresh', (req, res) => {
    logger.info('🚀 Manual refresh triggered from Dashboard...');
    
    // In production, we run the compiled JS. In dev, we can use npm run start:agent
    const agentCommand = process.env.NODE_ENV === 'production' 
        ? 'node dist/phase7/index.js run' 
        : 'npm run start:agent';

    exec(agentCommand, (error, stdout, stderr) => {
        if (error) {
            logger.error(`❌ Refresh failed: ${error.message}`);
            return res.status(500).json({ error: error.message });
        }
        logger.info('✅ Dashboard refresh complete!');
        res.json({ success: true });
    });
});

app.listen(PORT, () => {
    logger.info(`🌐 Dashboard Backend running at http://localhost:${PORT}`);
    logger.info('Click "Refresh Data" on the dashboard to trigger a new agent run.');
});
