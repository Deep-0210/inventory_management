import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { DialogBody, DialogFooter, DialogHeader } from '@material-tailwind/react';
import { FiArrowDown, FiArrowRight, FiCheckCircle, FiClipboard, FiClock, FiPackage } from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { Link } from 'react-router-dom';
import { API_ENDPOINTS } from '../../constants/apiEndpoints';
import { APP_ROUTES } from '../../constants/routes';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { patchRequest, postRequest } from '../../Service/Service';
import type { EditStockData, StockRequest } from '../../Types/Types';
import ThemedDialog from '../common/ThemedDialog';
import InventoryTable, { requestColumns, stockColumns } from '../UserMainPage/Table';
import IncomingRequestList from './IncomingRequestList';
import { VendorCatalog, VendorRequestHistory } from './VendorStockLists';
import './VendorWorkspace.css';

interface StockSectionProps {
  id: string;
  title: string;
  description: string;
  icon: IconType;
  children: ReactNode;
}

function StockSection({ id, title, description, icon: Icon, children }: StockSectionProps) {
  return (
    <section className="workspace-card" id={id} aria-labelledby={id + '-title'}>
      <div className="workspace-card-header">
        <span className="workspace-card-icon"><Icon aria-hidden="true" /></span>
        <div>
          <h2 id={id + '-title'}>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export default function GetAvailableStock() {
  const { user, isPrivileged, isSuperVendor } = useAuth();
  const { showSuccess, showError } = useToast();
  const [requestData, setRequestData] = useState<EditStockData>();
  const [quantity, setQuantity] = useState('');
  const [requestError, setRequestError] = useState('');
  const [sending, setSending] = useState(false);
  const [responding, setResponding] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const hasParentVendor = Boolean(user?.vendorRef && user.vendorRef !== user._id);
  const isTopLevelSuperVendor = isSuperVendor && !hasParentVendor;

  const handleClose = () => {
    if (!sending) setRequestData(undefined);
  };

  const openRequest = (item: EditStockData) => {
    setQuantity('');
    setRequestError('');
    setRequestData(item);
  };

  const sendStockRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requestData || sending) return;

    const amount = quantity.trim();
    const requestedQuantity = Number(amount);
    if (!/^\d+$/.test(amount) || !Number.isSafeInteger(requestedQuantity) || requestedQuantity < 1) {
      setRequestError('Enter a positive whole quantity.');
      return;
    }

    const availableQuantity = requestData.availableQuantity ?? Number(requestData.productQuantity);
    if (Number.isSafeInteger(availableQuantity) && requestedQuantity > availableQuantity) {
      setRequestError('Enter a quantity within the available stock.');
      return;
    }

    setRequestError('');
    setSending(true);
    try {
      const response = await postRequest(API_ENDPOINTS.SEND_REQUEST_MAIL, {
        stockId: requestData._id,
        productQuantity: amount,
      });
      if (!response.ok) {
        setRequestError(response.message || 'Could not submit the stock request. Please try again.');
        return;
      }

      showSuccess('Stock request submitted');
      setRequestData(undefined);
      setRefresh((value) => value + 1);
    } catch {
      setRequestError('Could not reach the inventory API. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const respondToRequest = async (id: string, status: 'accept' | 'reject') => {
    if (responding) return;
    setResponding(true);
    try {
      const response = await patchRequest(API_ENDPOINTS.STOCK_REQUEST(id), { status });
      if (response.ok) {
        showSuccess('Request status updated');
        setRefresh((value) => value + 1);
      } else {
        showError(response.message || 'Could not update the stock request');
      }
    } catch {
      showError('Could not reach the inventory API');
    } finally {
      setResponding(false);
    }
  };

  return (
    <div className={isPrivileged ? 'workspace-requests management-workspace management-overview' : 'workspace-requests vendor-workspace'}>
      <section className="workspace-hero" aria-labelledby="stock-workspace-title">
        <div>
          <h1 id="stock-workspace-title">{isPrivileged ? 'Stock requests' : 'Request stock'}</h1>
          <p>
            {isPrivileged
              ? 'Review incoming requests and track the decisions you make.'
              : 'Browse your vendor’s catalog and track the stock requests you send.'}
          </p>
          {!isPrivileged && hasParentVendor && (
            <div className="vendor-hero-actions">
              <a className="workspace-hero-link vendor-catalog-link" href="#available-stock">
                Browse stock <FiArrowDown aria-hidden="true" />
              </a>
              <a className="workspace-hero-link vendor-history-link" href="#my-requests">
                <FiClipboard aria-hidden="true" /> My requests
              </a>
            </div>
          )}
        </div>
        {isPrivileged && (
          <div className="management-hero-actions">
            <a className="workspace-hero-link management-primary" href="#pending-stock-requests">
              Review pending <FiArrowDown aria-hidden="true" />
            </a>
            {hasParentVendor && (
              <a className="workspace-hero-link management-secondary" href="#available-stock">
                Browse parent stock
              </a>
            )}
            {isTopLevelSuperVendor && (
              <Link className="workspace-hero-link management-secondary" to={APP_ROUTES.ADD_STOCK}>
                <FiPackage aria-hidden="true" /> Manage inventory
              </Link>
            )}
          </div>
        )}
      </section>

      {isPrivileged && (
        <div className="management-grid">
          <StockSection
            id="pending-stock-requests"
            title="Pending requests"
            description="Accept or reject requests from your vendors."
            icon={FiClock}
          >
            <InventoryTable<StockRequest>
              endpoint={API_ENDPOINTS.GET_PENDING_STOCK_REQUESTS}
              refresh={refresh}
              columns={requestColumns}
              renderRows={(requests) => (
                <IncomingRequestList requests={requests} busy={responding} onDecision={respondToRequest} />
              )}
              emptyState={{ title: 'No pending requests', description: 'New requests from your vendors will appear here.' }}
            />
          </StockSection>
          <StockSection
            id="responded-stock-requests"
            title="Responded requests"
            description="See the requests you’ve accepted or rejected."
            icon={FiCheckCircle}
          >
            <InventoryTable<StockRequest>
              endpoint={API_ENDPOINTS.GET_RESPONDED_STOCK_REQUESTS}
              refresh={refresh}
              columns={requestColumns}
              renderRows={(requests) => <IncomingRequestList requests={requests} />}
              emptyState={{ title: 'No responses yet', description: 'Requests you respond to will appear here.' }}
            />
          </StockSection>
        </div>
      )}

      {(hasParentVendor || !isPrivileged) && (
        <StockSection
          id="available-stock"
          title={isPrivileged ? 'Parent catalog' : 'Available stock'}
          description="Select an item to request it from your vendor."
          icon={FiPackage}
        >
          {hasParentVendor ? (
            <InventoryTable<EditStockData>
              endpoint={API_ENDPOINTS.GET_PARENT_STOCK}
              refresh={refresh}
              columns={stockColumns}
              renderRows={(items) => <VendorCatalog items={items} onRequest={openRequest} />}
              emptyState={{ title: 'No stock available', description: 'Items will appear once your vendor adds them to the catalog.' }}
            />
          ) : (
            <div className="workspace-empty">
              <span className="workspace-empty-icon"><FiPackage aria-hidden="true" /></span>
              <div>
                <strong>No catalog assigned</strong>
                <p>Ask your admin vendor which catalog this account can use.</p>
              </div>
            </div>
          )}
        </StockSection>
      )}

      {hasParentVendor && (
        <StockSection
          id="my-requests"
          title={isPrivileged ? 'Outgoing requests' : 'My requests'}
          description="Check the status of requests you’ve sent."
          icon={FiClipboard}
        >
          <InventoryTable<StockRequest>
            endpoint={API_ENDPOINTS.VENDOR_ALL_REQUESTS}
            refresh={refresh}
            columns={requestColumns}
            renderRows={(requests) => <VendorRequestHistory requests={requests} />}
            emptyState={{
              title: 'No requests yet',
              description: 'Your requests and their statuses will appear here.',
            }}
          />
        </StockSection>
      )}

      {requestData && (
        <ThemedDialog
          open={true}
          handler={handleClose}
          size="sm"
          placeholder=""
          className={isPrivileged ? 'workspace-request-dialog' : 'workspace-request-dialog vendor-request-dialog'}
          aria-labelledby="stock-request-dialog-title"
        >
          <form className="workspace-request-form" onSubmit={sendStockRequest} noValidate>
            <DialogHeader placeholder="" className="workspace-request-heading">
              <h2 id="stock-request-dialog-title">Request stock</h2>
              <p>{!isPrivileged && <FiPackage aria-hidden="true" />}{requestData.productName}</p>
            </DialogHeader>
            <DialogBody placeholder="" className="workspace-request-content">
              <dl className="workspace-request-summary">
                <div><dt>Available quantity</dt><dd>{requestData.productQuantity}</dd></div>
                <div><dt>Unit price</dt><dd>{requestData.productPrice}</dd></div>
              </dl>
              <div className="workspace-request-field">
                <label htmlFor="stock-request-quantity">Requested quantity</label>
                <input
                  id="stock-request-quantity"
                  name="productQuantity"
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter quantity"
                  value={quantity}
                  disabled={sending}
                  required
                  aria-invalid={Boolean(requestError)}
                  aria-describedby={requestError ? 'stock-request-error' : 'stock-request-hint'}
                  onChange={(event) => {
                    setQuantity(event.target.value);
                    setRequestError('');
                  }}
                />
                {requestError ? (
                  <p id="stock-request-error" className="workspace-request-error" role="alert">{requestError}</p>
                ) : (
                  <p id="stock-request-hint" className="workspace-field-hint">
                    Enter the number of units you’d like to request.
                  </p>
                )}
              </div>
            </DialogBody>
            <DialogFooter placeholder="" className="workspace-request-footer">
              <button type="button" className="workspace-button" onClick={handleClose} disabled={sending}>Cancel</button>
              <button type="submit" className="workspace-button workspace-button--primary" disabled={sending}>
                {sending ? 'Sending…' : 'Send request'}
                {!sending && <FiArrowRight aria-hidden="true" />}
              </button>
            </DialogFooter>
          </form>
        </ThemedDialog>
      )}
    </div>
  );
}
