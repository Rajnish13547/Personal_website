import {
  ArrowLeft,
  Compass,
  Languages,
  LogOut,
  Mountain,
  Sparkles,
  User,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { useAuth } from "../contexts/AuthContext";
import LanguageToggle from "../components/LanguageToggle";
import ThemeToggle from "../components/ThemeToggle";

const items = [
  { to: "/admin", end: true, key: "dashboard", icon: Sparkles },
  { to: "/admin/intro", key: "editIntro", icon: User },
  { to: "/admin/professional", key: "editProfessional", icon: Compass },
  { to: "/admin/hobbies", key: "editHobbies", icon: Mountain },
  { to: "/admin/blog", key: "manageBlog", icon: Compass },
  { to: "/admin/translations", key: "editTranslations", icon: Languages },
];

export default function AdminLayout() {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside
        data-testid="admin-sidebar"
        className="lg:w-64 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-border/60 px-6 py-6 flex lg:flex-col gap-6 lg:gap-8"
      >
        <Link to="/" className="font-black tracking-tighter text-lg">
          rajnish<span className="text-primary">.</span>
          <span className="ml-2 text-xs font-bold uppercase tracking-[0.2em] text-foreground/60">
            admin
          </span>
        </Link>
        <nav className="flex lg:flex-col gap-1 flex-1 overflow-x-auto">
          {items.map(({ to, end, key, icon: Icon }) => (
            <NavLink
              key={key}
              to={to}
              end={end}
              data-testid={`admin-nav-${key}`}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:bg-muted"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {t(`admin.${key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="flex lg:flex-col gap-2 lg:gap-3 items-center lg:items-stretch">
          <LanguageToggle />
          <ThemeToggle />
          <Link
            to="/"
            data-testid="admin-back-to-site"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-semibold px-3 py-2 rounded-md border border-border/60 hover:bg-muted transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Site
          </Link>
          <Button
            variant="outline"
            size="sm"
            data-testid="admin-logout"
            onClick={() => {
              logout();
              nav("/login");
            }}
          >
            <LogOut className="h-4 w-4" /> {t("admin.signOut")}
          </Button>
        </div>
      </aside>

      <main className="flex-1 px-6 lg:px-10 py-8 lg:py-12 max-w-5xl">
        <Outlet />
      </main>
    </div>
  );
}
