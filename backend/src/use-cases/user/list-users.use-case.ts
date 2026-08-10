import { IUserRepository, UserProfile } from '../../core/interfaces/user-repository.interface';

export class ListUsersUseCase {
  constructor(private userRepository: IUserRepository) {}

  async execute(): Promise<UserProfile[]> {
    return this.userRepository.listUsers();
  }
}
