import { useState } from 'react';
import { FiUsers } from 'react-icons/fi';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useToast } from '../../hooks/useToast';
import { VendorData } from '../../Types/Types';
import ConfirmationModal from '../ConfirmationModal/ConfirmationModal';
import RegisterUserData from '../UserRegistration/RegisterUserData';
import InventoryTable, { vendorColumns } from './Table';

export default function VendorList() {
    const { showSuccess } = useToast();
    const [vendorToEdit, setVendorToEdit] = useState<VendorData>();
    const [vendorToDelete, setVendorToDelete] = useState<VendorData>();
    const [refresh, setRefresh] = useState(0);

    const refreshList = () => setRefresh((value) => value + 1);

    return (
        <div className="workspace-requests">
            <section className="workspace-hero" aria-labelledby="vendor-workspace-title">
                <div>
                    <h1 id="vendor-workspace-title">Vendors</h1>
                    <p>Manage vendor profiles, assigned roles, and locations across your network.</p>
                </div>
            </section>

            <section className="workspace-card" aria-labelledby="vendor-accounts-title">
                <div className="workspace-card-header">
                    <span className="workspace-card-icon"><FiUsers aria-hidden="true" /></span>
                    <div>
                        <h2 id="vendor-accounts-title">Vendor accounts</h2>
                        <p>Edit account details or remove vendors you manage.</p>
                    </div>
                </div>
                <InventoryTable<VendorData>
                    endpoint={API_ENDPOINTS.GET_VENDOR_LIST}
                    refresh={refresh}
                    columns={vendorColumns}
                    controls={['edit', 'delete']}
                    emptyState={{
                        title: 'No vendors yet',
                        description: 'Use Create user in the header to invite your first vendor.',
                    }}
                    onAction={(vendor, action) => {
                        if (action === 'edit') setVendorToEdit(vendor);
                        if (action === 'delete') setVendorToDelete(vendor);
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
