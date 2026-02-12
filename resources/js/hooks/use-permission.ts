import { usePage } from '@inertiajs/react';

interface Permission {
  name: string;
  resource: string;
  actions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
  };
}

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  permissions: Permission[];
}

interface PageProps {
  auth: {
    user: AuthUser | null;
  };
}

export function usePermissions() {
  const { auth } = usePage<PageProps>().props;
  const permissions = auth.user?.permissions || [];

  /**
   * Check if user has a specific permission
   */
  const hasPermission = (permissionName: string): boolean => {
    return permissions.some((p) => p.name === permissionName);
  };

  /**
   * Check if user can perform an action on a resource
   */
  const can = (action: 'create' | 'read' | 'update' | 'delete', resource?: string): boolean => {
    if (!resource) {
      return permissions.some((p) => p.actions[action]);
    }

    const permission = permissions.find((p) => p.resource === resource);
    return permission?.actions[action] || false;
  };

  /**
   * Check if user has a specific role
   */
  const hasRole = (roleName: string): boolean => {
    return auth.user?.role === roleName;
  };

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = (roleNames: string[]): boolean => {
    return auth.user ? roleNames.includes(auth.user.role) : false;
  };

  return {
    permissions,
    hasPermission,
    can,
    hasRole,
    hasAnyRole,
    user: auth.user,
  };
}