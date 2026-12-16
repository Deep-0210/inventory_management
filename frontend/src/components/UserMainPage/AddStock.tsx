import { useRef, useState } from 'react';
import { FiCheck, FiEdit2, FiPackage, FiPlus, FiX } from 'react-icons/fi';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { useToast } from '../../hooks/useToast';
import { patchRequest, postRequest } from '../../Service/Service';
import { EditStockData, UserStock } from '../../Types/Types';
import ConfirmationModal from '../ConfirmationModal/ConfirmationModal';
import InventoryTable, { stockColumns } from './Table';

const emptyStock: UserStock = { productName: '', productQuantity: '', productPrice: '' };
const stockSchema = yup.object({
    productName: yup.string().trim().max(120, 'Use 120 characters or fewer').required('Enter a product name'),
    productQuantity: yup.number().typeError('Enter a whole quantity')
        .integer('Enter a whole quantity')
        .positive('Enter a positive whole quantity')
        .max(Number.MAX_SAFE_INTEGER, 'Quantity is too large')
        .required('Enter a quantity'),
    productPrice: yup.string().required('Enter a price')
        .matches(/^\d+(\.\d{1,2})?$/, 'Enter a price with up to two decimal places')
        .test('positive', 'Enter a price greater than zero', (price) => Number(price) > 0),
});

export default function AddStock() {
    const { showSuccess, showError } = useToast();
    const [refresh, setRefresh] = useState(0);
    const [editingId, setEditingId] = useState<string>();
    const [stockToDelete, setStockToDelete] = useState<EditStockData>();
    const productNameInput = useRef<HTMLInputElement>(null);
    const isEditMode = Boolean(editingId);

    const { handleSubmit, handleBlur, handleChange, errors, touched, values, resetForm, isSubmitting } =
        useFormik<UserStock>({
            initialValues: emptyStock,
            validationSchema: stockSchema,
            onSubmit: async (values) => {
                const stock = { ...values, productName: values.productName.trim() };
                try {
                    const response = editingId
                        ? await patchRequest(API_ENDPOINTS.STOCK_ITEM(editingId), stock)
                        : await postRequest(API_ENDPOINTS.ADD_STOCK, stock);
                    if (!response.ok) {
                        showError(response.message || 'Could not save the stock item');
                        return;
                    }

                    showSuccess(editingId ? 'Stock updated successfully' : 'Stock added successfully');
                    setEditingId(undefined);
                    resetForm({ values: emptyStock });
                    setRefresh((value) => value + 1);
                } catch {
                    showError('Could not reach the inventory API');
                }
            },
        });

    const handleCancelEdit = () => {
        setEditingId(undefined);
        resetForm({ values: emptyStock });
    };

    const nameError = touched.productName && errors.productName;
    const quantityError = touched.productQuantity && errors.productQuantity;
    const priceError = touched.productPrice && errors.productPrice;

    return (
        <div className="workspace-requests management-workspace management-inventory">
            <section className="workspace-hero" aria-labelledby="inventory-workspace-title">
                <div>
                    <h1 id="inventory-workspace-title">Inventory</h1>
                    <p>Manage the products and prices your vendors see in their catalog.</p>
                </div>
                <a className="workspace-hero-link management-primary" href="#productName" onClick={() => productNameInput.current?.focus()}>
                    <FiPlus aria-hidden="true" /> {isEditMode ? 'Edit stock item' : 'Add stock item'}
                </a>
            </section>

            {/* Inventory Table */}
            <section className="workspace-card" aria-labelledby="current-inventory-title">
                <div className="workspace-card-header">
                    <span className="workspace-card-icon"><FiPackage aria-hidden="true" /></span>
                    <div>
                        <h2 id="current-inventory-title">Current inventory</h2>
                        <p>Review your catalog, edit item details, or remove products.</p>
                    </div>
                </div>
                <InventoryTable<EditStockData>
                    endpoint={API_ENDPOINTS.GET_STOCK_DATA}
                    refresh={refresh}
                    columns={stockColumns}
                    controls={['edit', 'delete']}
                    busy={isSubmitting}
                    emptyState={{
                        title: 'No inventory items yet',
                        description: 'Use Add stock item to publish your first product.',
                    }}
                    onAction={({ _id, productName, productPrice, productQuantity }, action) => {
                        if (action === 'edit') {
                            setEditingId(_id);
                            resetForm({ values: { productName, productPrice, productQuantity } });
                            productNameInput.current?.focus();
                        }
                        if (action === 'delete') setStockToDelete({ _id, productName, productPrice, productQuantity });
                    }}
                />
            </section>

            {/* Stock Form Card */}
            <section className="workspace-card management-stock-editor" aria-labelledby="stock-form-title">
                <div className="workspace-card-header">
                    <span className="workspace-card-icon">
                        {isEditMode ? <FiEdit2 aria-hidden="true" /> : <FiPlus aria-hidden="true" />}
                    </span>
                    <div>
                        <h2 id="stock-form-title">{isEditMode ? 'Update stock item' : 'Add stock item'}</h2>
                        <p>
                            {isEditMode
                                ? 'Adjust the product name, quantity, or unit price and save your changes.'
                                : 'Create a new product entry so your vendors can request it.'}
                        </p>
                    </div>
                </div>

                <form className="workspace-stock-form" onSubmit={handleSubmit} noValidate>
                    <div className="workspace-form-grid">
                        <div className="workspace-request-field">
                            <label htmlFor="productName">Product name</label>
                            <input
                                type="text"
                                id="productName"
                                ref={productNameInput}
                                name="productName"
                                value={values.productName}
                                placeholder="e.g. Wireless Mouse"
                                disabled={isSubmitting}
                                aria-invalid={Boolean(nameError)}
                                aria-describedby={nameError ? 'product-name-error' : undefined}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                required
                            />
                            {nameError && (
                                <p id="product-name-error" className="workspace-request-error" role="alert">
                                    {errors.productName}
                                </p>
                            )}
                        </div>

                        <div className="workspace-request-field">
                            <label htmlFor="productQuantity">Quantity</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                id="productQuantity"
                                name="productQuantity"
                                value={values.productQuantity}
                                placeholder="e.g. 100"
                                disabled={isSubmitting}
                                aria-invalid={Boolean(quantityError)}
                                aria-describedby={quantityError ? 'product-quantity-error' : undefined}
                                onBlur={handleBlur}
                                onChange={handleChange}
                                required
                            />
                            {quantityError && (
                                <p id="product-quantity-error" className="workspace-request-error" role="alert">
                                    {errors.productQuantity}
                                </p>
                            )}
                        </div>

                        <div className="workspace-request-field">
                            <label htmlFor="productPrice">Unit price</label>
                            <input
                                type="text"
                                inputMode="decimal"
                                id="productPrice"
                                name="productPrice"
                                value={values.productPrice}
                                placeholder="e.g. 29.99"
                                disabled={isSubmitting}
                                aria-invalid={Boolean(priceError)}
                                aria-describedby={priceError ? 'product-price-error' : undefined}
                                onBlur={handleBlur}
                                onChange={handleChange}
                                required
                            />
                            {priceError && (
                                <p id="product-price-error" className="workspace-request-error" role="alert">
                                    {errors.productPrice}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="workspace-form-actions">
                        {isEditMode && (
                            <button
                                type="button"
                                className="workspace-button"
                                onClick={handleCancelEdit}
                                disabled={isSubmitting}
                            >
                                <FiX aria-hidden="true" /> Cancel
                            </button>
                        )}
                        <button
                            type="submit"
                            className="workspace-button workspace-button--primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                'Saving…'
                            ) : isEditMode ? (
                                <>
                                    <FiCheck aria-hidden="true" /> Update stock
                                </>
                            ) : (
                                <>
                                    <FiPlus aria-hidden="true" /> Add stock
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </section>

            {stockToDelete && (
                <ConfirmationModal
                    endpoint={API_ENDPOINTS.STOCK_ITEM(stockToDelete._id)}
                    title="Delete stock item"
                    message={`Remove "${stockToDelete.productName}" from your inventory catalog?`}
                    onClose={() => setStockToDelete(undefined)}
                    onDeleted={() => {
                        if (editingId === stockToDelete._id) handleCancelEdit();
                        showSuccess('Stock deleted successfully');
                        setStockToDelete(undefined);
                        setRefresh((value) => value + 1);
                    }}
                />
            )}
        </div>
    );
}
