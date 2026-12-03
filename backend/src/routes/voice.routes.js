import { Router } from 'express';
import { AppError } from '../middleware/errorHandler.js';
import { processVoiceCommand, synthesizeVoiceReply } from '../services/gemini.service.js';

const router = Router();

router.post('/voice-agent', async (req, res, next) => {
  try {
    const { transcript, context } = req.body ?? {};
    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      throw new AppError('Missing voice or text command transcript.', 400);
    }

    const result = await processVoiceCommand(transcript.trim(), context);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/voice-tts', async (req, res, next) => {
  try {
    const { text } = req.body ?? {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      throw new AppError('Missing text for speech synthesis.', 400);
    }

    const result = await synthesizeVoiceReply(text.trim());
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
