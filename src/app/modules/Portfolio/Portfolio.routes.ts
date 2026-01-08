import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { PortfolioController } from './Portfolio.controller';
import { PortfolioValidation } from './Portfolio.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = express.Router();

router.post(
  '/',
  authenticate,
  fileUploader.uploadSingle,
  async (req, res, next) => {
    try {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        const uploaded = await fileUploader.uploadToCloudinary(file);
        (req as any).body = { ...req.body, image: uploaded.Location };
      }
      return next();
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(PortfolioValidation.createSchema),
  PortfolioController.createPortfolio
);

router.get('/', authenticate, PortfolioController.getPortfolioList);

router.get('/my', authenticate, PortfolioController.getMyPortfolioList);

router.get('/user/:userId', authenticate, PortfolioController.getPortfolioListByUserId);

router.get('/:id', authenticate, PortfolioController.getPortfolioById);

router.put(
  '/:id',
  authenticate,
  fileUploader.uploadSingle,
  async (req, res, next) => {
    try {
      const file = (req as any).file as Express.Multer.File | undefined;
      if (file) {
        const uploaded = await fileUploader.uploadToCloudinary(file);
        (req as any).body = { ...req.body, image: uploaded.Location };
      }
      return next();
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(PortfolioValidation.updateSchema),
  PortfolioController.updatePortfolio
);

router.delete('/:id', authenticate, PortfolioController.deletePortfolio);

router.post(
  '/make-bio',
  authenticate,
  validateRequest(PortfolioValidation.makeBioSchema),
  PortfolioController.makeBio
);

export const portfolioRoutes = router;


