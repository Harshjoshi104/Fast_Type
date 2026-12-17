import { Link } from 'react-router-dom';
import SystemStatus from './SystemStatus';

export default function Footer() {
  return (
    <footer className="ft-footer">
      <div className="ft-footer-inner">
        <p className="m-0">
          <Link to="/" className="ft-footer-brand">
            fasttype
          </Link>{' '}
          <span className="ft-muted">— an MCA typing platform.</span>
        </p>
        <SystemStatus />
      </div>
    </footer>
  );
}
