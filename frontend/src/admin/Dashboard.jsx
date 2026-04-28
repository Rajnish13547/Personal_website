import { Compass, Mountain, Sparkles, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const cards = [
    {
      key: "editIntro",
      to: "/admin/intro",
      icon: User,
      desc: "Bio, profile photo, social links.",
    },
    {
      key: "editProfessional",
      to: "/admin/professional",
      icon: Compass,
      desc: "Career timeline & projects.",
    },
    {
      key: "editHobbies",
      to: "/admin/hobbies",
      icon: Mountain,
      desc: "Hobby descriptions & galleries.",
    },
    {
      key: "manageBlog",
      to: "/admin/blog",
      icon: Sparkles,
      desc: "Destinations, posts, images.",
    },
  ];

  return (
    <div data-testid="admin-dashboard">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary mb-3">
        {t("admin.dashboard")}
      </p>
      <h1 className="text-4xl font-black tracking-tighter">
        Welcome back, {user?.username}.
      </h1>
      <p className="mt-3 text-foreground/70">
        Pick a section below to edit. Changes go live immediately.
      </p>

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map(({ key, to, icon: Icon, desc }) => (
          <Link
            key={key}
            to={to}
            data-testid={`dashboard-card-${key}`}
            className="group block p-6 rounded-md border border-border/60 hover:-translate-y-1 hover:border-primary/60 transition-all duration-300"
          >
            <Icon className="h-6 w-6 text-primary mb-4" />
            <h3 className="text-lg font-bold tracking-tight">
              {t(`admin.${key}`)}
            </h3>
            <p className="mt-1 text-sm text-foreground/70">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
