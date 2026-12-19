import { type ReactNode, useLayoutEffect } from 'react';
import { FiArrowDown, FiArrowLeft, FiBox, FiGrid, FiShield } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../constants/routes';
import ThemeToggle from '../common/ThemeToggle';
import warehouse from '../Images/inventory-warehouse.webp';
import './AccountLayout.css';

const roles = [
  {
    name: 'Vendor',
    icon: FiBox,
    description: 'Browse your parent vendor’s catalog, request stock, and track the status of your requests.',
  },
  {
    name: 'Admin vendor',
    icon: FiGrid,
    description: 'Manage your catalog, respond to incoming stock requests, and invite vendors or other admin vendors.',
  },
  {
    name: 'Super vendor',
    icon: FiShield,
    description: 'Manage a catalog and vendor accounts, with permission to assign all three roles.',
  },
];

interface AccountLayoutProps {
  children: ReactNode;
  showAccessGuide?: boolean;
}

export default function AccountLayout({ children, showAccessGuide = true }: AccountLayoutProps) {
  useLayoutEffect(() => {
    if (window.scrollY) window.scrollTo(0, 0);
  }, []);

  return (
    <div className="account-page">
      <header className="account-container account-header">
        <Link className="account-brand" to={APP_ROUTES.ROOT}>
          <span className="account-brand-icon"><FiBox aria-hidden="true" /></span>
          <span>
            <strong>Deep Inventory</strong>
            <small>Inventory Management Portal</small>
          </span>
        </Link>

        <div className="account-header-actions">
          <ThemeToggle />
          {showAccessGuide ? (
            <a className="account-header-link" href="#access-guide">
              Access guide <FiArrowDown aria-hidden="true" />
            </a>
          ) : (
            <Link className="account-header-link" to={APP_ROUTES.LOGIN}>
              <FiArrowLeft aria-hidden="true" /> Back to sign in
            </Link>
          )}
        </div>
      </header>

      <main className="account-container account-main">
        <div className="account-grid">
          <div className="account-hero">
            <img className="account-hero-image" src={warehouse} alt="" />
            <div className="account-hero-copy">
              <p className="account-hero-title">Inventory for your<br className="account-hero-break" /> vendor network.</p>
              <p>Manage your catalog, request stock, and keep track of every request.</p>
            </div>
          </div>

          <section className="account-panel" aria-labelledby="account-title">
            <div className="account-panel-content">{children}</div>
          </section>
        </div>

        {showAccessGuide && (
          <section className="account-guide" id="access-guide" aria-labelledby="access-guide-title">
            <div className="account-guide-heading">
              <h2 id="access-guide-title">Know your account role</h2>
              <p>Everyone signs in here. Your assigned role determines what you can access.</p>
            </div>
            <ul className="account-role-list">
              {roles.map(({ name, icon: Icon, description }) => (
                <li className="account-role" key={name}>
                  <span className="account-role-icon"><Icon aria-hidden="true" /></span>
                  <div>
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
