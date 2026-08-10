export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  created_at: string;
}

export interface IUserRepository {
  listUsers(): Promise<UserProfile[]>;
  updateUserRole(userId: string, role: string): Promise<UserProfile>;
  deleteUser(userId: string): Promise<void>;
  countUsers(): Promise<number>;
}
