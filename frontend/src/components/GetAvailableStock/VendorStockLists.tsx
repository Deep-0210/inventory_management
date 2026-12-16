import { FiArrowRight, FiPackage } from 'react-icons/fi';
import type { EditStockData, StockRequest } from '../../Types/Types';
import { RequestStatus } from '../UserMainPage/Table';

export function VendorCatalog({ items, onRequest }: {
  items: readonly EditStockData[];
  onRequest: (item: EditStockData) => void;
}) {
  return (
    <ul className="vendor-catalog">
      {items.map((item) => (
        <li className="vendor-catalog-item" key={item._id}>
          <div className="vendor-item-heading">
            <span className="workspace-card-icon" aria-hidden="true"><FiPackage /></span>
            <h3>{item.productName}</h3>
          </div>
          <dl className="vendor-item-details">
            <div><dt>Available</dt><dd>{item.productQuantity}</dd></div>
            <div><dt>Unit price</dt><dd>{item.productPrice}</dd></div>
          </dl>
          <button
            type="button"
            className="vendor-request-button"
            aria-label={`Request ${item.productName}`}
            onClick={() => onRequest(item)}
          >
            Request <FiArrowRight aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function VendorRequestHistory({ requests }: { requests: readonly StockRequest[] }) {
  return (
    <ul className="vendor-request-history">
      {requests.map((request) => (
        <li key={request._id}>
          <div className="vendor-history-heading">
            <h3>{request.productName}</h3>
            {request.status && <RequestStatus value={request.status} />}
          </div>
          <dl className="vendor-item-details">
            <div><dt>Requested</dt><dd>{request.productQuantity}</dd></div>
            <div><dt>Unit price</dt><dd>{request.productPrice}</dd></div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
