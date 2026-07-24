import { UserRole } from './common.js';
export interface UserProfile {
    id: string;
    name: string;
    role: UserRole;
    title: string;
    company: string;
    avatarUrl?: string;
    bio: string;
    location: string;
    linkedinUrl?: string;
    twitterUrl?: string;
    website?: string;
    skillsOrFocus: string[];
    isVerified: boolean;
    createdAt: string;
    updatedAt?: string;
}
