import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { FollowController } from './Follow.controller';
import { FollowValidation } from './Follow.validation';

const router = express.Router();

router.post(
  '/send-request',
  authenticate,
  validateRequest(FollowValidation.sendRequestSchema),
  FollowController.sendRequest
);

router.put(
  '/accept-request/:id',
  authenticate,
  FollowController.acceptRequest
);

router.delete(
  '/reject-request/:id',
  authenticate,
  FollowController.rejectRequest
);

router.get('/pending-requests', authenticate, FollowController.getAllPendingRequests);

router.get('/followerslist/:userId', authenticate, FollowController.getFollowersListByUserId);

router.get('/followinglist/:userId', authenticate, FollowController.getFollowingListByUserId);

router.get('/pending-requests/count', authenticate, FollowController.getAllPendingRequestsCount);

router.get('/followers/count/:userId', authenticate, FollowController.getAllFollowersCount);

router.get('/followers', authenticate, FollowController.getFollowersList);

router.get('/following', authenticate, FollowController.getFollowingList);

router.delete('/request/:id', authenticate, FollowController.deleteFollowRequest);

export const followRoutes = router;

