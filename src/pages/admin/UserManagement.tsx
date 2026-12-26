import LayoutPage from '@/layoutPage';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@components/ui/card';
import { Button } from '@components/ui/button';
import { Search } from 'lucide-react';
import { useCallback, useEffect, useState, useMemo } from 'react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@components/ui/input-group';
import DataTable from '@components/common/DataTable';
import userColumns from '@components/tableColumns/UserColumns';
import { getAllUsers } from '@/api/user/user.actions';
import { useAppSelector, useAppDispatch } from '@api/hooks';
import type { UserType } from '@/types/user';
import { ROLES } from '@/constants/roles';
import { useDebounce } from 'use-debounce';
import DeleteUserDialog from '@components/admin/DeleteUserDialog';
import { DropdownMenuItem } from '@components/ui/dropdown-menu';
import PageTitle from '@components/common/PageTitle';

const AdminUsersPage = () => {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedRole, setSelectedRole] = useState('all');
  const [deleting, setDeleting] = useState<UserType | null>(null);
  const [debouncedSearch] = useDebounce(search.trim(), 400);

  const {
    user: me,
    users,
    loading,
    meta,
  } = useAppSelector(state => state.users);

  const roleFilters = [
    'all',
    ...Object.values(ROLES).filter(role => role !== ROLES.GUEST),
  ];
  const filteredUsers = useMemo(
    () =>
      selectedRole === 'all'
        ? users
        : users.filter(user => user.role === selectedRole),
    [users, selectedRole]
  );

  const loadUsers = useCallback(
    () =>
      dispatch(
        getAllUsers({ page, take: 20, search: debouncedSearch || undefined })
      ),
    [dispatch, page, debouncedSearch]
  );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const userRowActions = (user: UserType) => (
    <DropdownMenuItem
      variant="destructive"
      disabled={user.id === me?.id}
      onSelect={() => setDeleting(user)}
    >
      {user.id === me?.id ? "You can't delete yourself" : 'Delete User'}
    </DropdownMenuItem>
  );

  return (
    <LayoutPage>
      <PageTitle title="Users" />
      <div className="space-y-block">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              User Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage and monitor all users on the platform
            </p>
          </div>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Users</CardTitle>
            <CardDescription>Search and filter users</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <InputGroup>
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput
                    placeholder="Search by email, name, or phone number..."
                    value={search}
                    onChange={e => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="pl-10"
                  />
                  <InputGroupAddon align="inline-end">
                    {selectedRole === 'all'
                      ? (meta?.itemCount ?? users.length)
                      : filteredUsers.length}{' '}
                    results
                  </InputGroupAddon>
                </InputGroup>
              </div>
              <div className="flex gap-2">
                {roleFilters.map(role => (
                  <Button
                    key={role}
                    variant={selectedRole === role ? 'default' : 'outline'}
                    onClick={() => setSelectedRole(role)}
                    size="sm"
                  >
                    {role}
                  </Button>
                ))}
              </div>
            </div>
            <DataTable
              data={filteredUsers}
              loading={loading}
              emptyMessage="No users found"
              columns={userColumns}
              rowActions={userRowActions}
              pagination={{
                page: meta?.page ?? 1,
                hasNextPage: meta?.hasNextPage ?? false,
                hasPreviousPage: meta?.hasPreviousPage ?? false,
                pageCount: meta?.pageCount ?? 0,
                onPageChange: setPage,
              }}
            />
          </CardContent>
        </Card>
      </div>
      <DeleteUserDialog
        user={deleting}
        onOpenChange={open => !open && setDeleting(null)}
        onDeleted={() => {
          setDeleting(null);
          loadUsers();
        }}
      />
    </LayoutPage>
  );
};

export default AdminUsersPage;
