import { create } from 'zustand';
import { Role, Permission } from '@/types/api';

interface RoleState {
  roles: Role[];
  permissions: Permission[];
  selectedRole: Role | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setRoles: (roles: Role[]) => void;
  addRole: (role: Role) => void;
  updateRole: (id: number, role: Partial<Role>) => void;
  removeRole: (id: number) => void;
  setPermissions: (permissions: Permission[]) => void;
  setSelectedRole: (role: Role | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  roles: [],
  permissions: [],
  selectedRole: null,
  isLoading: false,
  error: null,
};

export const useRoleStore = create<RoleState>((set) => ({
  ...initialState,

  setRoles: (roles) => set({ roles }),
  
  addRole: (role) => set((state) => ({ 
    roles: [...state.roles, role] 
  })),
  
  updateRole: (id, updatedRole) => set((state) => ({
    roles: state.roles.map((role) => 
      role.id === id ? { ...role, ...updatedRole } : role
    ),
  })),
  
  removeRole: (id) => set((state) => ({
    roles: state.roles.filter((role) => role.id !== id),
  })),
  
  setPermissions: (permissions) => set({ permissions }),
  setSelectedRole: (selectedRole) => set({ selectedRole }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
