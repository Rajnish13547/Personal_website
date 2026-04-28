import { LogIn, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";
import LanguageToggle from "./LanguageToggle";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { to: "/", key: "intro", end: true },
  { to: "/professional", key: "professional" },
  { to: "/hobbies", key: "hobbies" },
  { to: "/travel", key: "travel" },
  { to: "/contact", key: "contact" },
];

export default function Navbar() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <header
      data-testid="site-navbar"
      className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border/60"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link
          to="/"
          data-testid="navbar-logo"
          className="font-black tracking-tighter text-lg hover:text-primary transition-colors duration-300"
        >
          rajnish<span className="text-primary">.</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.end}
              data-testid={`nav-link-${item.key}`}
              className={({ isActive }) =>
                `px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-300 ${
                  isActive
                    ? "text-primary"
                    : "text-foreground/70 hover:text-foreground hover:bg-muted"
                }`
              }
            >
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          {user ? (
            <Link
              to="/admin"
              data-testid="navbar-admin-link"
              aria-label={t("nav.admin")}
              className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-primary/40 text-primary hover:bg-primary/10 transition-all duration-300"
            >
              <ShieldCheck className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              to="/login"
              data-testid="navbar-login-link"
              aria-label={t("nav.login")}
              className="inline-flex items-center justify-center h-8 w-8 rounded-md text-foreground/40 hover:text-foreground hover:bg-muted transition-all duration-300"
            >
              <LogIn className="h-4 w-4" />
            </Link>
          )}
          <button
            data-testid="navbar-mobile-menu-toggle"
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
            className="md:hidden inline-flex items-center justify-center h-8 w-8 rounded-md border border-border/60 hover:bg-muted transition-all"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border/60 px-6 py-4">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.key}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                data-testid={`mobile-nav-link-${item.key}`}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-medium rounded-md transition-all ${
                    isActive
                      ? "text-primary bg-muted"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted"
                  }`
                }
              >
                {t(`nav.${item.key}`)}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
