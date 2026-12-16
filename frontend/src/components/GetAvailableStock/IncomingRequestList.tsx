import { FiCheck, FiPackage, FiX } from 'react-icons/fi';
import type { StockRequest } from '../../Types/Types';
import { RequestStatus } from '../UserMainPage/Table';

type Decision = 'accept' | 'reject';

interface IncomingRequestListProps {
  requests: readonly StockRequest[];
  onDecision?: (requestId: string, decision: Decision) => void;
  busy?: boolean;
}

export default function IncomingRequestList({ requests, onDecision, busy }: IncomingRequestListProps) {
  return (
    <ul className="management-records">
      {requests.map(({ _id, productName, productQuantity, productPrice, requester, status }) => {
        const requesterName = requester && [requester.firstName, requester.lastName].filter(Boolean).join(' ');

        return (
          <li className="management-record" key={_id}>
            <div className="management-record-heading">
              <span className="workspace-card-icon" aria-hidden="true"><FiPackage /></span>
              <div>
                <h3>{productName}</h3>
                <p>{requesterName || 'Vendor details unavailable'}</p>
              </div>
              <RequestStatus value={status} />
            </div>
            <div className="management-record-footer">
              <dl className="management-record-details">
                <div><dt>Requested</dt><dd>{productQuantity}</dd></div>
                <div><dt>Unit price</dt><dd>{productPrice}</dd></div>
              </dl>
              {onDecision && (
                <div className="management-actions">
                  <button type="button" className="workspace-table-button" data-action="accept"
                    aria-label={`Accept request for ${productName}`} disabled={busy}
                    onClick={() => onDecision(_id, 'accept')}>
                    <FiCheck aria-hidden="true" /> Accept
                  </button>
                  <button type="button" className="workspace-table-button" data-action="reject"
                    aria-label={`Reject request for ${productName}`} disabled={busy}
                    onClick={() => onDecision(_id, 'reject')}>
                    <FiX aria-hidden="true" /> Reject
                  </button>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
