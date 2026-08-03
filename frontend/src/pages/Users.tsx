import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  createColumnHelper, 
  flexRender, 
  getCoreRowModel, 
  useReactTable, 
  getSortedRowModel, 
  getFilteredRowModel,
  getPaginationRowModel
} from '@tanstack/react-table';
import type { ColumnFiltersState } from '@tanstack/react-table';
import { FaEdit, FaTrash, FaPlus, FaSpinner, FaSearch, FaUserShield, FaUserCheck, FaUserTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import AddEditUserModal from '../components/users/AddEditUserModal';
import ConfirmModal from '../components/common/ConfirmModal';

const columnHelper = createColumnHelper<any>();

const Users = () => {
  const { user: currentUser } = useAuth();
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users');
      return res.data.data;
    }
  });

  const queryClient = useQueryClient();
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [confirmModalData, setConfirmModalData] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const createMutation = useMutation({
    mutationFn: async (newUser: any) => {
      const res = await api.post('/users', newUser);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsAddModalOpen(false);
      toast.success('User created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create user');
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (updatedUser: any) => {
      const { id, ...data } = updatedUser;
      const res = await api.put(`/users/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setEditingUser(null);
      toast.success('User updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update user');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/users/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete user');
    }
  });

  const columns = [
    columnHelper.accessor('fullName', {
      header: 'Full Name',
      cell: info => <span className="font-semibold text-gray-800">{info.getValue()}</span>,
    }),
    columnHelper.accessor('username', {
      header: 'Username',
      cell: info => <span className="text-gray-600">@{info.getValue()}</span>,
    }),
    columnHelper.accessor('role', {
      header: 'Role',
      cell: info => {
        const role = info.getValue();
        let colors = 'bg-gray-100 text-gray-700';
        if (role === 'SuperAdmin') colors = 'bg-purple-100 text-purple-700 font-bold';
        if (role === 'ADMIN') colors = 'bg-blue-100 text-blue-700';
        if (role === 'VIEWER') colors = 'bg-green-100 text-green-700';
        
        return (
          <span className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center space-x-1.5 w-max ${colors}`}>
            {role === 'SuperAdmin' && <FaUserShield />}
            <span>{role}</span>
          </span>
        );
      },
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: info => {
        const status = info.getValue();
        const isActive = status === 'Active';
        return (
          <span className={`flex items-center space-x-1.5 text-sm font-medium ${isActive ? 'text-green-600' : 'text-red-500'}`}>
            {isActive ? <FaUserCheck /> : <FaUserTimes />}
            <span>{status}</span>
          </span>
        );
      }
    }),
    columnHelper.accessor('lastLogin', {
      header: 'Last Login',
      cell: info => {
        const val = info.getValue();
        if (!val) return <span className="text-gray-400 text-sm">Never</span>;
        return <span className="text-sm text-gray-600">{new Date(val).toLocaleString()}</span>;
      }
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: info => {
        const row = info.row.original;

        return (
          <div className="flex space-x-3 items-center">
            <button 
              onClick={() => setEditingUser(row)}
              className="text-gray-400 hover:text-srm-primary transition-colors p-1"
              title="Edit User"
            >
              <FaEdit />
            </button>
            <button 
              onClick={() => {
                if (row.id === currentUser?.id) {
                  toast.error('You cannot delete your own account');
                  return;
                }
                setConfirmModalData({
                  isOpen: true,
                  title: 'Delete User',
                  message: `Are you sure you want to delete "${row.fullName}"? This action cannot be undone.`,
                  onConfirm: () => {
                    deleteMutation.mutate(row.id);
                    setConfirmModalData(prev => ({ ...prev, isOpen: false }));
                  }
                });
              }}
              className={`p-1 transition-colors ${row.id === currentUser?.id ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400 hover:text-red-500'}`}
              title={row.id === currentUser?.id ? 'Cannot delete yourself' : 'Delete User'}
              disabled={row.id === currentUser?.id}
            >
              {deleteMutation.isPending && deleteMutation.variables === row.id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
            </button>
          </div>
        );
      }
    })
  ];

  const table = useReactTable({
    data: users || [],
    columns,
    state: {
      globalFilter,
      columnFilters,
    },
    getRowId: row => row.id,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <FaSpinner className="animate-spin text-4xl text-srm-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
            <FaUserShield className="text-srm-primary" />
            <span>Manage Users</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Add, edit, and control system access for all users.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-srm-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 shadow-sm hover:bg-blue-800 transition-colors cursor-pointer"
        >
          <FaPlus />
          <span>Add User</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
        {/* Table Header Controls */}
        <div className="p-4 border-b border-gray-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-gray-50/50">
          <div className="relative w-full lg:w-64 shrink-0">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <FaSearch />
            </span>
            <input 
              type="text" 
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value)}
              placeholder="Search users..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-srm-primary focus:ring-1 focus:ring-srm-primary transition-colors bg-white"
            />
          </div>
          
          <div className="flex space-x-3 w-full lg:w-auto">
            <select
              className="w-full lg:w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-srm-primary bg-white"
              value={(table.getColumn('role')?.getFilterValue() as string) ?? ''}
              onChange={e => table.getColumn('role')?.setFilterValue(e.target.value || undefined)}
            >
              <option value="">All Roles</option>
              <option value="SuperAdmin">SuperAdmin</option>
              <option value="ADMIN">Admin</option>
              <option value="VIEWER">Viewer</option>
            </select>

            <select
              className="w-full lg:w-36 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-srm-primary bg-white"
              value={(table.getColumn('status')?.getFilterValue() as string) ?? ''}
              onChange={e => table.getColumn('status')?.setFilterValue(e.target.value || undefined)}
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id} className="bg-gray-50 border-b border-gray-200">
                  {headerGroup.headers.map(header => (
                    <th 
                      key={header.id} 
                      className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider select-none"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors group">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 text-sm whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                    No users found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-white text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <span>Show</span>
            <select
              value={table.getState().pagination.pageSize}
              onChange={e => table.setPageSize(Number(e.target.value))}
              className="border border-gray-300 rounded px-2 py-1 outline-none focus:border-srm-primary"
            >
              {[10, 20, 30, 40, 50].map(pageSize => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
            <span>entries</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            <span className="font-medium">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
            </span>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
      
      {/* Edit Modal */}
      <AddEditUserModal 
        user={editingUser}
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        onSave={(updated) => updateMutation.mutate({ ...updated, id: editingUser.id })}
        isSaving={updateMutation.isPending}
      />

      {/* Add Modal */}
      <AddEditUserModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={(newUser) => createMutation.mutate(newUser)}
        isSaving={createMutation.isPending}
      />

      <ConfirmModal
        isOpen={confirmModalData.isOpen}
        title={confirmModalData.title}
        message={confirmModalData.message}
        onConfirm={confirmModalData.onConfirm}
        onCancel={() => setConfirmModalData(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default Users;
