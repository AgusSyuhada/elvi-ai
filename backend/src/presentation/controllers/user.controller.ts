import { Request, Response } from 'express';
import { ListUsersUseCase } from '../../use-cases/user/list-users.use-case';
import { UpdateUserRoleUseCase } from '../../use-cases/user/update-user-role.use-case';

export class UserController {
  constructor(
    private listUsersUseCase: ListUsersUseCase,
    private updateUserRoleUseCase: UpdateUserRoleUseCase
  ) {}

  async list(req: Request, res: Response): Promise<any> {
    try {
      const users = await this.listUsersUseCase.execute();
      return res.json({ users });
    } catch (error: any) {
      console.error('List users error:', error);
      return res.status(500).json({ error: 'Gagal mengambil daftar pengguna', details: error.message });
    }
  }

  async updateRole(req: Request, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;
      const { role } = req.body;

      if (!role) {
        return res.status(400).json({ error: 'Role is required' });
      }

      const updatedUser = await this.updateUserRoleUseCase.execute(id, role);
      return res.json({ message: 'Role berhasil diperbarui', user: updatedUser });
    } catch (error: any) {
      console.error('Update user role error:', error);
      return res.status(500).json({ error: 'Gagal memperbarui role pengguna', details: error.message });
    }
  }
}
