import { useState } from 'react';
import { FiEdit2, FiMapPin, FiSearch, FiTrash2, FiUser, FiUserPlus, FiUsers } from 'react-icons/fi';
import { useOutletContext } from 'react-router-dom';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { getUserRoleLabel, USER_ROLES } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { VendorData } from '../../Types/Types';
import ConfirmationModal from '../ConfirmationModal/ConfirmationModal';
import type { WorkspaceContext } from '../layout/MainLayout';
import RegisterUserData from '../UserRegistration/RegisterUserData';
import InventoryTable, { vendorColumns } from './Table';

export default function VendorList() {
    const { openInvitation, invitationRevision } = useOutletContext<WorkspaceContext>();
    const { isSuperVendor } = useAuth();
    const { showSuccess } = useToast();
    const [vendorToEdit, setVendorToEdit] = useState<VendorData>();
    const [vendorToDelete, setVendorToDelete] = useState<VendorData>();
    const [refresh, setRefresh] = useState(0);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const query = search.trim().toLowerCase();

    const refreshList = () => setRefresh((value) => value + 1);

    return (
        <div className="workspace-requests management-workspace">
            <section className="workspace-hero" aria-labelledby="vendor-workspace-title">
                <div>
                    <h1 id="vendor-workspace-title">Vendors</h1>
                    <p>{isSuperVendor
                        ? 'Manage the accounts that report directly to you. You can invite vendors, admin vendors, or super vendors.'
                        : 'Manage vendor profiles, assigned roles, and locations across your network.'}
                    </p>
                </div>
                <button type="button" className="workspace-hero-link management-primary" onClick={openInvitation}>
                    <FiUserPlus aria-hidden="true" /> Invite vendor
                </button>
            </section>

            <section className="workspace-card" aria-labelledby="vendor-accounts-title">
                <div className="workspace-card-header">
                    <span className="workspace-card-icon"><FiUsers aria-hidden="true" /></span>
                    <div>
                        <h2 id="vendor-accounts-title">{isSuperVendor ? 'Direct vendor accounts' : 'Vendor accounts'}</h2>
                        <p>{isSuperVendor ? 'Find an account to update its details or role.' : 'Edit account details or remove vendors you manage.'}</p>
                    </div>
                </div>
                {isSuperVendor && (
                    <div className="vendor-directory-filters" role="group" aria-label="Filter vendor accounts">
                        <div className="workspace-request-field">
                            <label htmlFor="vendor-directory-search">Search accounts</label>
                            <div className="vendor-directory-search">
                                <FiSearch aria-hidden="true" />
                                <input id="vendor-directory-search" type="search" value={search}
                                    onChange={(event) => setSearch(event.target.value)} placeholder="Name, email, or location" />
                            </div>
                        </div>
                        <div className="workspace-request-field">
                            <label htmlFor="vendor-directory-role">Filter by role</label>
                            <select id="vendor-directory-role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                                <option value="">All roles</option>
                                {Object.values(USER_ROLES).map((role) => (
                                    <option value={role} key={role}>{getUserRoleLabel(role)}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}
                <InventoryTable<VendorData>
                    endpoint={API_ENDPOINTS.GET_VENDOR_LIST}
                    refresh={refresh + invitationRevision}
                    columns={vendorColumns}
                    emptyState={{
                        title: 'No vendors yet',
                        description: 'Invite a vendor to let them access your catalog.',
                    }}
                    renderRows={(vendors) => {
                        const visibleVendors = isSuperVendor ? vendors.filter((vendor) =>
                            (!roleFilter || vendor.role === roleFilter) &&
                            [vendor.firstName, vendor.lastName, vendor.email, vendor.city, vendor.country]
                                .filter(Boolean).join(' ').toLowerCase().includes(query)
                        ) : vendors;
                        if (!visibleVendors.length) {
                            return (
                                <div className="workspace-empty">
                                    <span className="workspace-empty-icon"><FiSearch aria-hidden="true" /></span>
                                    <div>
                                        <strong role="status">No matching accounts</strong>
                                        <button type="button" className="workspace-button" onClick={() => {
                                            setSearch('');
                                            setRoleFilter('');
                                        }}>Clear filters</button>
                                    </div>
                                </div>
                            );
                        }
                        return (
                            <ul className="management-records vendor-directory">
                                {visibleVendors.map((vendor) => {
                                    const name = [vendor.firstName, vendor.lastName].filter(Boolean).join(' ') || vendor.email;
                                    const location = [vendor.city, vendor.country].filter(Boolean).join(', ');
                                    return (
                                        <li key={vendor._id} className="management-record vendor-directory-entry">
                                            <div className="management-record-heading">
                                                <span className="workspace-card-icon" aria-hidden="true"><FiUser /></span>
                                                <div>
                                                    <h3>{name}</h3>
                                                    <p>{vendor.email}</p>
                                                </div>
                                            </div>
                                            <div className="vendor-directory-meta">
                                                <span className="vendor-directory-role">{getUserRoleLabel(vendor.role)}</span>
                                                {location && <p><FiMapPin aria-hidden="true" /> {location}</p>}
                                            </div>
                                            <div className="management-actions">
                                                <button type="button" className="workspace-table-button"
                                                    aria-label={`Edit ${name}`} onClick={() => setVendorToEdit(vendor)}>
                                                    <FiEdit2 aria-hidden="true" /> Edit
                                                </button>
                                                <button type="button" className="workspace-table-button" data-action="delete"
                                                    aria-label={`Remove ${name}`} onClick={() => setVendorToDelete(vendor)}>
                                                    <FiTrash2 aria-hidden="true" /> Remove
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        );
                    }}
                />
            </section>

            {vendorToEdit && (
                <RegisterUserData
                    targetUser={vendorToEdit}
                    open
                    onClose={() => setVendorToEdit(undefined)}
                    onSaved={() => {
                        showSuccess('Vendor updated successfully');
                        setVendorToEdit(undefined);
                        refreshList();
                    }}
                />
            )}

            {vendorToDelete && (
                <ConfirmationModal
                    endpoint={API_ENDPOINTS.USER(vendorToDelete._id)}
                    title="Remove vendor"
                    message={`Remove ${vendorToDelete.firstName} ${vendorToDelete.lastName} from your vendor list?`}
                    onClose={() => setVendorToDelete(undefined)}
                    onDeleted={() => {
                        showSuccess('Vendor removed successfully');
                        setVendorToDelete(undefined);
                        refreshList();
                    }}
                />
            )}
        </div>
    );
}
