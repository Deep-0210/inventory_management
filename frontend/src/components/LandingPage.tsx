import { Link } from 'react-router-dom';
import { FiArrowRight, FiBox, FiLayers, FiRepeat, FiUsers } from 'react-icons/fi';
import { APP_ROUTES } from '../constants/routes';
import ThemeToggle from './common/ThemeToggle';
import './LandingPage.css';

const features = [
  { icon: FiLayers, title: 'Product catalog', text: 'Check prices and available quantities before you request stock.' },
  { icon: FiRepeat, title: 'Stock requests', text: 'Send a request to your supplier and follow it through approval or rejection.' },
  { icon: FiUsers, title: 'Vendor access', text: 'Invite vendors and choose who can manage products, requests, and accounts.' },
];

export default function LandingPage() {
  return (
    <div className="account-page landing">
      <header>
        <div className="landing-wrap landing-bar">
          <Link className="account-brand" to={APP_ROUTES.ROOT}>
            <span className="account-brand-icon"><FiBox aria-hidden="true" /></span>
            <strong>Deep Inventory</strong>
          </Link>
          <nav aria-label="Main">
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="account-header-actions">
            <ThemeToggle />
            <Link className="landing-action" to={APP_ROUTES.LOGIN}>Sign in <FiArrowRight aria-hidden="true" /></Link>
          </div>
        </div>
      </header>
      <main>
        <section className="landing-hero">
          <div className="landing-wrap">
            <p className="landing-label">Vendor inventory management</p>
            <h1>Know what’s in stock.<br /><span>See what’s next.</span></h1>
            <p>Share your catalog with vendors, review stock requests, and see which orders still need a decision.</p>
            <Link className="landing-action" to={APP_ROUTES.LOGIN}>Sign in to dashboard <FiArrowRight aria-hidden="true" /></Link>
          </div>
        </section>
        <div className="landing-wrap">
          <section id="features" aria-label="Features">
            {features.map(({ icon: Icon, title, text }) => (
              <article key={title}>
                <Icon aria-hidden="true" />
                <h2>{title}</h2>
                <p>{text}</p>
              </article>
            ))}
          </section>
          <section id="about">
            <h2>About Deep Inventory</h2>
            <p>Deep Inventory connects suppliers with the vendors they serve. Suppliers maintain a shared catalog. Each vendor can check availability, request a quantity, and see the decision in their own account.</p>
          </section>
          <section id="faq">
            <h2>Frequently asked questions</h2>
            <div>
              <details>
                <summary>How do I get an account?</summary>
                <p>Ask your admin vendor or super vendor to create an account using your email address.</p>
              </details>
              <details>
                <summary>Who reviews my stock request?</summary>
                <p>The vendor who supplies your catalog reviews your request. Check its status in your dashboard.</p>
              </details>
              <details>
                <summary>What if I forgot my password?</summary>
                <p><Link to={APP_ROUTES.FORGOT_PASSWORD}>Reset your password</Link> using the email address associated with your account.</p>
              </details>
            </div>
          </section>
        </div>
      </main>
      <footer className="landing-wrap">
        <strong>Deep Inventory</strong>
        <Link to={APP_ROUTES.LOGIN}>Sign in <FiArrowRight aria-hidden="true" /></Link>
      </footer>
    </div>
  );
}
