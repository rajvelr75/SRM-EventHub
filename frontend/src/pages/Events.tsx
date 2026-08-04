import { useState, useMemo } from 'react';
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
import { FaEdit, FaTrash, FaPlus, FaSpinner, FaSearch } from 'react-icons/fa';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import EditEventModal from '../components/events/EditEventModal';
import AddEventModal from '../components/events/AddEventModal';
import ConfirmModal from '../components/common/ConfirmModal';

const StatusBadge = ({ status }: { status: string }) => {
  const colors: Record<string, string> = {
    'Planned': 'bg-blue-100 text-blue-700',
    'Happening': 'bg-emerald-100 text-emerald-700',
    'Completed': 'bg-indigo-100 text-indigo-700',
    'Cancelled': 'bg-red-100 text-red-700',
    'Postponed': 'bg-amber-100 text-amber-700',
  };

  const badgeClass = colors[status] || 'bg-gray-100 text-gray-700';

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeClass}`}>
      {status}
    </span>
  );
};

const columnHelper = createColumnHelper<any>();

const Events = () => {
  const { user } = useAuth();
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = useState({});

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await api.get('/events');
      return res.data.data;
    }
  });

  const queryClient = useQueryClient();
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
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
    mutationFn: async (newEvent: any) => {
      const res = await api.post('/events', newEvent);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setIsAddModalOpen(false);
    }
  });

  const updateMutation = useMutation({
    mutationFn: async (updatedEvent: any) => {
      const { id, ...data } = updatedEvent;
      const res = await api.put(`/events/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setEditingEvent(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/events/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    }
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await api.post(`/events/bulk-delete`, { ids });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setRowSelection({});
    }
  });

  const handleDeleteSelected = () => {
    const selectedIds = Object.keys(rowSelection);
    if (selectedIds.length === 0) return;
    
    setConfirmModalData({
      isOpen: true,
      title: 'Bulk Delete Events',
      message: `Are you sure you want to delete ${selectedIds.length} event(s)? This action cannot be undone.`,
      onConfirm: () => {
        bulkDeleteMutation.mutate(selectedIds);
        setConfirmModalData(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const columns = [
    columnHelper.display({
      id: 'select',
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() ? undefined : false)}
          ref={input => {
            if (input) {
              input.indeterminate = table.getIsSomeRowsSelected();
            }
          }}
          onChange={table.getToggleAllRowsSelectedHandler()}
          className="rounded border-gray-300 text-srm-primary focus:ring-srm-primary cursor-pointer w-4 h-4"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          className="rounded border-gray-300 text-srm-primary focus:ring-srm-primary cursor-pointer w-4 h-4"
        />
      ),
    }),
    columnHelper.accessor('name', {
      header: 'Event Name',
      cell: info => <span className="font-semibold text-gray-800">{info.getValue()}</span>,
    }),
    columnHelper.accessor('college', {
      header: 'College',
    }),
    columnHelper.accessor('department', {
      header: 'Department',
    }),
    columnHelper.accessor('date', {
      header: 'Date',
      filterFn: (row, columnId, filterValue) => {
        if (!filterValue) return true;
        const cellValue = row.getValue(columnId) as string;
        if (!cellValue) return false;
        
        // Handle date ranges safely by splitting on ' - ' (with spaces) or ' to '
        let startDateStr = cellValue.split(' - ')[0].trim();
        if (startDateStr.includes(' to ')) {
          startDateStr = startDateStr.split(' to ')[0].trim();
        }
        
        let parsedDate = new Date(startDateStr);
        // Handle DD/MM/YYYY or DD-MM-YYYY
        const parts = startDateStr.split(/[\/\-]/);
        if (parts.length >= 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          parsedDate = new Date(year, month, day);
        }
        
        if (isNaN(parsedDate.getTime())) return false;

        const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
        const yyyy = parsedDate.getFullYear();
        const rowMonthYear = `${yyyy}-${mm}`;
        
        return rowMonthYear === filterValue;
      }
    }),
    columnHelper.accessor('link', {
      header: 'Link',
      cell: info => {
        const val = info.getValue();
        return val ? (
          <a href={val} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline truncate block max-w-[150px]">
            Open Link
          </a>
        ) : (
          <span className="text-gray-400 text-sm">-</span>
        );
      }
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: info => {
        const row = info.row.original;
        const currentStatus = info.getValue();

        if (user?.role !== 'ADMIN') {
          return <StatusBadge status={currentStatus || 'Planned'} />;
        }

        return (
          <select 
            value={currentStatus || 'Planned'} 
            onChange={e => {
              updateMutation.mutate({ id: row.id, status: e.target.value });
            }}
            className="border border-gray-300 rounded-md p-1.5 text-sm outline-none focus:border-srm-primary bg-white cursor-pointer"
          >
            <option value="Planned">Planned</option>
            <option value="Happening">Happening</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        );
      }
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: info => {
        const row = info.row.original;

        return (
          <div className="flex space-x-3 items-center">
            {user?.role === 'ADMIN' && (
              <>
                <button 
                  onClick={() => setEditingEvent(row)}
                  className="text-gray-400 hover:text-srm-primary transition-colors p-1"
                  title="Edit Event"
                >
                  <FaEdit />
                </button>
                <button 
                  onClick={() => {
                    setConfirmModalData({
                      isOpen: true,
                      title: 'Delete Event',
                      message: `Are you sure you want to delete "${row.name}"? This action cannot be undone.`,
                      onConfirm: () => {
                        deleteMutation.mutate(row.id);
                        setConfirmModalData(prev => ({ ...prev, isOpen: false }));
                      }
                    });
                  }}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1"
                  title="Delete"
                >
                  {deleteMutation.isPending && deleteMutation.variables === row.id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                </button>
              </>
            )}
          </div>
        );
      }
    })
  ];

  const filteredColumns = columns.filter(col => {
    if (user?.role !== 'ADMIN') {
      return col.id !== 'select' && col.id !== 'actions';
    }
    return true;
  });

  const availableMonths = useMemo(() => {
    if (!events) return [];
    const monthsSet = new Set<string>();
    
    events.forEach((e: any) => {
      if (!e.date) return;
      let startDateStr = e.date.split(' - ')[0].trim();
      if (startDateStr.includes(' to ')) {
        startDateStr = startDateStr.split(' to ')[0].trim();
      }
      
      let parsedDate = new Date(startDateStr);
      const parts = startDateStr.split(/[\/\-]/);
      if (parts.length >= 3) {
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);
        parsedDate = new Date(year, month, day);
      }
      
      if (!isNaN(parsedDate.getTime())) {
        const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
        const yyyy = parsedDate.getFullYear();
        monthsSet.add(`${yyyy}-${mm}`);
      }
    });

    return Array.from(monthsSet).sort();
  }, [events]);

  const table = useReactTable({
    data: events || [],
    columns: filteredColumns,
    state: {
      globalFilter,
      columnFilters,
      rowSelection,
    },
    getRowId: row => row.id,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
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
        <h1 className="text-2xl font-bold text-gray-800">Events Management</h1>
        {user?.role === 'ADMIN' && (
          <div className="flex gap-3">
            {Object.keys(rowSelection).length > 0 && (
              <button 
                onClick={handleDeleteSelected}
                className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 shadow-sm hover:bg-red-100 transition-colors border border-red-200"
              >
                {bulkDeleteMutation.isPending ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                <span>Delete Selected ({Object.keys(rowSelection).length})</span>
              </button>
            )}
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="bg-srm-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2 shadow-sm hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <FaPlus />
              <span>Add Event</span>
            </button>
          </div>
        )}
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
              placeholder="Search all columns..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-srm-primary focus:ring-1 focus:ring-srm-primary transition-colors bg-white"
            />
          </div>
          
          <div className="grid grid-cols-2 md:flex md:flex-wrap gap-3 w-full lg:w-auto lg:justify-end">
            <select
              className="w-full md:w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-srm-primary bg-white truncate"
              value={(table.getColumn('college')?.getFilterValue() as string) ?? ''}
              onChange={e => {
                table.getColumn('college')?.setFilterValue(e.target.value || undefined);
                table.getColumn('department')?.setFilterValue(undefined);
              }}
              title={(table.getColumn('college')?.getFilterValue() as string) || 'All Colleges'}
            >
              <option value="">All Colleges</option>
              {Array.from(new Set(events?.map((e: any) => e.college).filter(Boolean))).map((c: any) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              className="w-full md:w-44 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-srm-primary bg-white truncate"
              value={(table.getColumn('department')?.getFilterValue() as string) ?? ''}
              onChange={e => table.getColumn('department')?.setFilterValue(e.target.value || undefined)}
              title={(table.getColumn('department')?.getFilterValue() as string) || 'All Departments'}
            >
              <option value="">All Departments</option>
              {Array.from(new Set(
                events
                  ?.filter((e: any) => {
                    const selectedCollege = table.getColumn('college')?.getFilterValue() as string;
                    return !selectedCollege || e.college === selectedCollege;
                  })
                  ?.map((e: any) => e.department)
                  .filter(Boolean)
              )).map((d: any) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              className="w-full md:w-36 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-srm-primary bg-white truncate"
              value={(table.getColumn('status')?.getFilterValue() as string) ?? ''}
              onChange={e => table.getColumn('status')?.setFilterValue(e.target.value || undefined)}
            >
              <option value="">All Statuses</option>
              {['Planned', 'Happening', 'Completed', 'Cancelled'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              className="w-full md:w-44 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-srm-primary bg-white truncate"
              value={(table.getColumn('date')?.getFilterValue() as string) ?? ''}
              onChange={e => table.getColumn('date')?.setFilterValue(e.target.value || undefined)}
            >
              <option value="">All Months</option>
              {availableMonths.map(my => {
                const [year, month] = my.split('-');
                const monthName = new Date(parseInt(year), parseInt(month) - 1, 1).toLocaleString('default', { month: 'long' });
                return (
                  <option key={my} value={my}>{`${monthName} ${year}`}</option>
                );
              })}
            </select>

            <select
              className="w-full md:w-44 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-srm-primary bg-white font-medium col-span-2 md:col-span-1 truncate"
              value={
                table.getState().sorting[0] 
                  ? `${table.getState().sorting[0].id}_${table.getState().sorting[0].desc ? 'desc' : 'asc'}`
                  : ''
              }
              onChange={e => {
                if (e.target.value) {
                  const [id, descStr] = e.target.value.split('_');
                  table.setSorting([{ id, desc: descStr === 'desc' }]);
                } else {
                  table.setSorting([]);
                }
              }}
            >
              <option value="">Sort By...</option>
              <option value="name_asc">Event Name (A-Z)</option>
              <option value="name_desc">Event Name (Z-A)</option>
              <option value="date_asc">Date (Oldest)</option>
              <option value="date_desc">Date (Newest)</option>
              <option value="college_asc">College (A-Z)</option>
              <option value="department_asc">Department (A-Z)</option>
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
                      className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider select-none bg-gray-50"
                    >
                      <div className="flex items-center space-x-1">
                        <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors group">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 text-sm text-gray-700 whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                    No events found matching your search.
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
              onChange={e => {
                table.setPageSize(Number(e.target.value))
              }}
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
      <EditEventModal 
        event={editingEvent}
        isOpen={!!editingEvent}
        onClose={() => setEditingEvent(null)}
        onSave={(updated) => updateMutation.mutate(updated)}
        isSaving={updateMutation.isPending}
      />

      {/* Add Modal */}
      <AddEventModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={(newEvent) => createMutation.mutate(newEvent)}
        isAdding={createMutation.isPending}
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

export default Events;
