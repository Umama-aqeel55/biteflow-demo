import { Router } from 'express';
import { isGeminiConfigured } from '../services/gemini.service.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'biteflow-burgers-backend',
    geminiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
