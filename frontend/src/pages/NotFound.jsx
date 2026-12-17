import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="ft-notfound container-xl">
      <p className="ft-eyebrow">error 404</p>
      <h1 className="ft-404">404</h1>
      <p className="ft-muted">This page does not exist, or the address has a typo.</p>
      <Link to="/" className="ft-btn ft-btn-primary">
        Back to practice
      </Link>
    </div>
  );
}
