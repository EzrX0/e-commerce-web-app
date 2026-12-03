import React from 'react';
import LoadingSkeleton from '../common/LoadingSkeleton';
import EmptyState from '../common/EmptyState';
import ErrorState from '../common/ErrorState';

export default function DataTable({
    columns = [],
    rows = [],
    loading = false,
    error = null,
    onRetry,
    emptyTitle = 'No records found',
    emptyDescription = 'There are no items to display.',
    pagination = null,
    onPageChange,
    onRowClick,
}) {
    if (loading) {
        return (
            <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl p-6">
                <LoadingSkeleton lines={6} />
            </div>
        );
    }

    if (error) {
        return <ErrorState message={error} onRetry={onRetry} />;
    }

    if (rows.length === 0) {
        return <EmptyState title={emptyTitle} description={emptyDescription} />;
    }

    return (
        <div className="space-y-4">
            <div className="bg-[#FFFFFF] border border-[#EAE8E2] rounded-2xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-[#EAE8E2] bg-[#F7F7F5]/70">
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-[#777777] whitespace-nowrap ${
                                        col.align === 'right' ? 'text-right' : ''
                                    }`}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE8E2]">
                        {rows.map((row) => (
                            <tr
                                key={row.id}
                                onClick={onRowClick ? () => onRowClick(row) : undefined}
                                className={`${
                                    onRowClick ? 'cursor-pointer hover:bg-[#F7F7F5]/70' : ''
                                } transition-colors`}
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`px-4 py-3.5 text-sm text-[#171717] align-middle ${
                                            col.align === 'right' ? 'text-right' : ''
                                        }`}
                                    >
                                        {col.render ? col.render(row) : row[col.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {pagination && pagination.last_page > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#777777]">
                    <span>
                        Page <strong className="text-[#171717]">{pagination.current_page}</strong> of{' '}
                        <strong className="text-[#171717]">{pagination.last_page}</strong>
                        {typeof pagination.total === 'number' && ` (${pagination.total} total)`}
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={pagination.current_page <= 1}
                            onClick={() => onPageChange(pagination.current_page - 1)}
                            className="px-3.5 py-1.5 border border-[#EAE8E2] bg-[#FFFFFF] text-[#171717] disabled:opacity-40 hover:border-[#171717] transition-colors"
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={pagination.current_page >= pagination.last_page}
                            onClick={() => onPageChange(pagination.current_page + 1)}
                            className="px-3.5 py-1.5 border border-[#EAE8E2] bg-[#FFFFFF] text-[#171717] disabled:opacity-40 hover:border-[#171717] transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
