import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "./auth";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/lessons", label: "Lessons" },
  { to: "/playground", label: "Playground" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <div className="grid-glow" />
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-mark">{"</>"}</span>
          <span>
            CODE<span>ACADEMY</span>
          </span>
        </Link>
        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>
        <nav className={`nav ${menuOpen ? "open" : ""}`}>
          {publicLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <button className="button ghost small-button" onClick={() => void signOut()}>
                Log out
              </button>
            </>
          ) : (
            <Link className="nav-login" to="/login">
              Account ↗
            </Link>
          )}
        </nav>
      </header>
      {children}
      <footer className="footer wrap">
        <Link className="brand" to="/">
          <span className="brand-mark">{"</>"}</span>
          <span>
            CODE<span>ACADEMY</span>
          </span>
        </Link>
        <p>Curiosity is the first line of code.</p>
        <span>© {new Date().getFullYear()} Code Academy</span>
      </footer>
    </>
  );
}
