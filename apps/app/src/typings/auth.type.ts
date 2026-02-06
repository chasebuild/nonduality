import { User } from 'firebase/auth';

export type FirebaseAuthData = User & {
  refreshToken: string;
  token: string;
  lastAccessedAt: number;
};
