import { supabase } from '../../config/supabase';
import { IUserRepository, UserProfile } from '../../core/interfaces/user-repository.interface';

export class SupabaseUserRepository implements IUserRepository {
  async listUsers(): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as UserProfile[];
  }

  async updateUserRole(userId: string, role: string): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as UserProfile;
  }
}
