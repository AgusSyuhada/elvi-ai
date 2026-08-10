import { IUserRepository, UserProfile } from '../../core/interfaces/user-repository.interface';

export class UpdateUserRoleUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(userId: string, role: string): Promise<UserProfile> {
    const validRoles = ['admin', 'guru', 'siswa', 'guest'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    }
    return this.userRepository.updateUserRole(userId, role);
  }
}
