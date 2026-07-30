import type { ReactNode } from 'react';
import AdminActionButton from './AdminActionButton';

export type AdminTableColumn<T> = {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
};

type AdminTableProps<T> = {
  columns: AdminTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  minWidthClass?: string;
  onRowClick?: (row: T) => void;
  page: number;
  totalPages: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export default function AdminTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyMessage = 'Nenhum registro encontrado',
  minWidthClass = 'min-w-[720px]',
  onRowClick,
  page,
  totalPages,
  pageSize,
  pageSizeOptions = [5, 10, 20],
  onPageChange,
  onPageSizeChange,
}: AdminTableProps<T>) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Carregando tabela">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-[#1A1625]" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-lilac/20 bg-[#110E1B] shadow-xl">
        <div className="overflow-x-auto">
          <table className={`inter w-full ${minWidthClass}`}>
            <thead>
              <tr className="border-b border-lilac/20 bg-[#1A1625]">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-lilac sm:text-sm ${col.className || ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`border-b border-lilac/10 transition-colors last:border-b-0 ${
                    onRowClick ? 'cursor-pointer' : ''
                  } ${idx % 2 === 0 ? 'bg-[#110E1B]' : 'bg-[#0D0B14]/60'} hover:bg-[#1A1625]`}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3.5 align-middle ${col.className || ''}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 ? (
            <p className="inter py-10 text-center text-sm text-gray-400">{emptyMessage}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="inter flex items-center gap-2 text-sm text-lilac">
          Itens por página
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="rounded-md border border-lilac/30 bg-[#0D0B14] px-2 py-1.5 text-soft-white focus:border-gold focus:outline-none"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <AdminActionButton
            variant="ghost"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
          >
            Anterior
          </AdminActionButton>
          <span className="inter text-sm font-medium text-soft-white">
            {page}/{Math.max(totalPages, 1)}
          </span>
          <AdminActionButton
            variant="ghost"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          >
            Próxima
          </AdminActionButton>
        </div>
      </div>
    </>
  );
}
