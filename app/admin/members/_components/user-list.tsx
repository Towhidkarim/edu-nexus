'use client';

import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useListUsersAdmin from '@/hooks/useListUsersAdmin';
import { authClient } from '@/auth/auth-client';
import { ROLES, TRoles } from '@/auth/roles';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/constants';

export default function UserList() {
  const { data, isLoading, refetch } = useListUsersAdmin({ limit: 10 });
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const handleRoleChange = async (userId: string, newRole: TRoles) => {
    setLoadingUserId(userId);
    try {
      await authClient.admin.setRole({
        userId,
        role: newRole,
      });
      // Invalidate and refetch the users list
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.listUsersAdmin],
      });
    } catch (error) {
      console.error('Failed to update role:', error);
    } finally {
      setLoadingUserId(null);
    }
  };
  return (
    <div>
      <Table>
        <TableCaption>A list of users in your system.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className='w-[200px]'>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className='text-right'>Updated At</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.data?.users.map((item, index) => (
            <TableRow key={index}>
              <TableCell className='font-medium'>{item.name}</TableCell>
              <TableCell>{item.email}</TableCell>
              <TableCell>
                <Select
                  value={item.role}
                  onValueChange={(newRole: TRoles) =>
                    handleRoleChange(item.id, newRole)
                  }
                  disabled={loadingUserId === item.id}
                >
                  <SelectTrigger className='w-[120px]'>
                    <SelectValue placeholder='Select role' />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className='text-right'>
                {new Date(item.updatedAt).toLocaleString('en-Us')}
              </TableCell>
              {/* <TableCell className='text-right'>$250.00</TableCell> */}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
