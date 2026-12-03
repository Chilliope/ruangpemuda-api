import { User } from '../models/user.js';
import { ApiError } from '../utils/api-error.js';
import { asyncHandler } from '../utils/async-handler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  if (!req.isAuthenticated?.() || !req.user) {
    throw new ApiError(401, 'Authentication is required.');
  }

  const user = req.user;
  if (user.get('status') !== 'active') {
    throw new ApiError(401, 'Account is unavailable.');
  }

  req.user = {
    id: Number(user.get('id')),
    name: user.get('name'),
    email: user.get('email'),
    avatarUrl: user.get('avatar_url') ?? null,
    bio: user.get('bio') ?? null,
    platformRole: user.get('platform_role'),
    platform_role: user.get('platform_role'),
    status: user.get('status'),
  };
  next();
});

export function requirePlatformRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.platformRole)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    next();
  };
}
