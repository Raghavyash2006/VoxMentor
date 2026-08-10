import { Router } from 'express';
import { startInterview, submitAnswer, endInterview, getInterview } from '../controllers/interviewController.js';

const router = Router();

router.post('/start', startInterview);
router.post('/answer', submitAnswer);
router.post('/end', endInterview);
router.get('/:sessionId', getInterview);

export default router;
