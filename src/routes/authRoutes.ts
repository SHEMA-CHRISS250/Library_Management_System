import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validate } from '../middleware/validationMiddleware';
import { AuthMiddleware } from '../middleware/authMiddleware';

const router = Router();
const authController = new AuthController();

router.post('/register', AuthController.validationRules, validate, authController.register);
router.post('/login', AuthController.validationRules.slice(0, 2), validate, authController.login);
router.post('/register-librarian', AuthMiddleware.protect('LIBRARIAN'), authController.registerLibrarian) // how it's works internally// only logged in librarians can register new librarians do reseach about it later 

export default router;