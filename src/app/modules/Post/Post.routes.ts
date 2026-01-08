import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { PostController } from './Post.controller';
import { PostValidation } from './Post.validation';
import { fileUploader } from '../../../helpars/fileUploader';

const router = express.Router();

const processUploads = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const files = (req as any).files as {
      [fieldname: string]: Express.Multer.File[];
    } | undefined;

    const photos = files?.photos ?? [];
    const videos = files?.videos ?? [];

    const uploadedPhotoUrls: string[] = [];
    const uploadedVideoUrls: string[] = [];

    if (photos.length) {
      const photoResults = await Promise.all(
        photos.map((f) => fileUploader.uploadToCloudinary(f))
      );
      photoResults.forEach((r) => uploadedPhotoUrls.push(r.Location));
    }
    if (videos.length) {
      const videoResults = await Promise.all(
        videos.map((f) => fileUploader.uploadToCloudinary(f))
      );
      videoResults.forEach((r) => uploadedVideoUrls.push(r.Location));
    }

    (req as any).body = {
      ...req.body,
      ...(uploadedPhotoUrls.length ? { photos: uploadedPhotoUrls } : {}),
      ...(uploadedVideoUrls.length ? { videos: uploadedVideoUrls } : {}),
    };
    return next();
  } catch (err) {
    return next(err);
  }
};

router.post(
  '/',
  authenticate,
  fileUploader.uploadPost,
  processUploads,
  validateRequest(PostValidation.createSchema),
  PostController.createPost
);

router.get('/', authenticate, PostController.getAllPosts);
router.get('/job', authenticate, PostController.getJobPosts);
router.get('/my', authenticate, PostController.getMyPosts);
router.get('/user/:userId', authenticate, PostController.getPostsByUserId);
router.get('/:id', authenticate, PostController.getPostById);

router.put(
  '/:id',
  authenticate,
  fileUploader.uploadPost,
  processUploads,
  validateRequest(PostValidation.updateSchema),
  PostController.updatePost
);

router.delete('/:id', authenticate, PostController.deletePost);

export const postRoutes = router;


