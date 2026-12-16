import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { FiAlertCircle, FiArrowRight, FiInbox, FiPackage } from 'react-icons/fi';
import { getUserRoleLabel } from '../../constants/roles';
import { getRequest } from '../../Service/Service';

export type TableAction = 'edit' | 'delete' | 'request' | 'accept' | 'reject';

const columnLabels = {
    productName: 'Product',
    productQuantity: 'Quantity',
    productPrice: 'Unit price',
    email: 'Email',
    firstName: 'First name',
    lastName: 'Last name',
    country: 'Country',
    city: 'City',
    role: 'Role',
    status: 'Status',
};

export const stockColumns = ['productName', 'productQuantity', 'productPrice'] as const;
export const requestColumns = [...stockColumns, 'status'] as const;
export const vendorColumns = ['firstName', 'lastName', 'email', 'role', 'country', 'city'] as const;

const actionLabels: Record<TableAction, string> = {
    edit: 'Edit',
    delete: 'Delete',
    request: 'Request',
    accept: 'Accept',
    reject: 'Reject',
};

type Column = keyof typeof columnLabels;

interface InventoryTableProps<T> {
    endpoint: string;
    refresh: number;
    columns: readonly (keyof T & Column)[];
    controls?: readonly TableAction[];
    onAction?: (row: T, action: TableAction) => void;
    busy?: boolean;
    emptyState?: { title: string; description?: string };
    renderRows?: (rows: readonly T[]) => ReactNode;
}

const isNumericColumn = (column: Column) => column === 'productQuantity' || column === 'productPrice';

export function RequestStatus({ value }: { value: string }) {
    const status = value.toLowerCase();
    return <span className="workspace-badge" data-status={status}>{status[0]?.toUpperCase()}{status.slice(1)}</span>;
}

function renderCell(column: Column, value: string) {
    if (column === 'status' && value) return <RequestStatus value={value} />;
    return column === 'role' && value ? getUserRoleLabel(value) : value;
}

export default function InventoryTable<T extends { _id: string }>({
    endpoint, refresh, columns, controls = [], onAction, busy = false,
    emptyState = { title: 'No records to display' }, renderRows,
}: InventoryTableProps<T>) {
    const [rows, setRows] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const loadRows = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await getRequest<T[]>(endpoint, { signal: controller.signal });
                if (controller.signal.aborted) return;
                if (response.ok && Array.isArray(response.data)) {
                    setRows(response.data);
                } else {
                    setError(response.message || 'Could not load this table.');
                }
            } catch {
                if (!controller.signal.aborted) setError('Could not reach the inventory API.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        void loadRows();
        return () => controller.abort();
    }, [endpoint, refresh, retry]);

    if (loading) {
        return (
            <div className="workspace-empty" role="status">
                <span className="workspace-empty-icon"><FiPackage aria-hidden="true" /></span>
                <strong>Loading records…</strong>
            </div>
        );
    }
    if (error) {
        return (
            <div className="workspace-empty">
                <span className="workspace-empty-icon"><FiAlertCircle aria-hidden="true" /></span>
                <div>
                    <p role="alert">{error}</p>
                    <button type="button" className="workspace-button" onClick={() => setRetry((value) => value + 1)}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }
    if (!rows.length) {
        return (
            <div className="workspace-empty">
                <span className="workspace-empty-icon"><FiInbox aria-hidden="true" /></span>
                <div>
                    <strong>{emptyState.title}</strong>
                    {emptyState.description && <p>{emptyState.description}</p>}
                </div>
            </div>
        );
    }

    if (renderRows) return <>{renderRows(rows)}</>;

    const stockTable = columns.some(column => column === 'productName');

    return (
        <div className="workspace-table-frame">
            <table className={stockTable ? 'workspace-table workspace-table--stock' : 'workspace-table'}>
                <thead>
                    <tr>
                        {columns.map(column => (
                            <th key={column} scope="col" className={isNumericColumn(column) ? 'workspace-cell-number' : undefined}>
                                {columnLabels[column]}
                            </th>
                        ))}
                        {controls.length > 0 && <th scope="col" className="workspace-action-column">Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(row => (
                        <tr key={row._id}>
                            {columns.map(column => {
                                const value = String(row[column] ?? '');
                                return column === 'productName' ? (
                                    <th key={column} scope="row">
                                        <span className="workspace-table-item">
                                            <span className="workspace-item-icon"><FiPackage aria-hidden="true" /></span>
                                            {value}
                                        </span>
                                    </th>
                                ) : (
                                    <td key={column} className={isNumericColumn(column) ? 'workspace-cell-number' : undefined}>
                                        {renderCell(column, value)}
                                    </td>
                                );
                            })}
                            {controls.length > 0 && (
                                <td>
                                    <div className="workspace-table-actions">
                                        {controls.map(action => (
                                            <button
                                                key={action}
                                                type="button"
                                                className="workspace-table-button"
                                                data-action={action}
                                                onClick={() => onAction?.(row, action)}
                                                disabled={busy}
                                            >
                                                {actionLabels[action]}
                                                {action === 'request' && <FiArrowRight aria-hidden="true" />}
                                            </button>
                                        ))}
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
