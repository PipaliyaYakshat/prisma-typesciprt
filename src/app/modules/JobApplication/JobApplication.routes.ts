import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { JobApplicationController } from './JobApplication.controller';
import { JobApplicationValidation } from './JobApplication.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = express.Router();

const processResumeUpload = async (req: express.Request, _res: express.Response, next: express.NextFunction) => {
	try {
		const file = (req as any).file as Express.Multer.File | undefined;
		if (file) {
			const uploaded = await fileUploader.uploadToCloudinary(file);
			(req as any).body = { ...req.body, resume: uploaded.Location };
		}
		return next();
	} catch (err) {
		return next(err as any);
	}
};

router.get('/', authenticate, JobApplicationController.getAllApplications);

router.post(
	'/',
	authenticate,
	fileUploader.uploadFile,
	processResumeUpload,
	validateRequest(JobApplicationValidation.createSchema),
	JobApplicationController.createApplication
);

router.get('/my', authenticate, JobApplicationController.getMyApplications);
router.get('/post/:postId', authenticate, JobApplicationController.getApplicationsByPost);
router.get('/:id', authenticate, JobApplicationController.getApplicationById);

router.put(
	'/:id',
	authenticate,
	fileUploader.uploadFile,
	processResumeUpload,
	validateRequest(JobApplicationValidation.updateSchema),
	JobApplicationController.updateApplication
);

router.delete('/:id', authenticate, JobApplicationController.deleteApplication);

export const jobApplicationRoutes = router;


