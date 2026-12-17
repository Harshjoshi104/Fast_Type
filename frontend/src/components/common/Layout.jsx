import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

/** Root layout: navigation, page outlet and footer. */
export default function Layout() {
  return (
    <div className="ft-app">
      <Navbar />
      <main className="ft-app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
