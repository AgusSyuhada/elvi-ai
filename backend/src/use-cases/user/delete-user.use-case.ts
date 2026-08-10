import { IUserRepository } from '../../core/interfaces/user-repository.interface';

export class DeleteUserUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(userId: string): Promise<void> {
    if (!userId) {
      throw new Error('User ID is required');
    }
    await this.userRepository.deleteUser(userId);
  }
}
