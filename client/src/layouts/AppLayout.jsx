import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen, CalendarDays, HeartHandshake, LayoutDashboard, LineChart, LogOut, Menu, Salad, ShieldCheck,
  Sparkles, Stethoscope, UserCog, Users, Activity, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Brand } from './PublicLayout';

const nav = [
  ['/app', 'Overview', LayoutDashboard, true],
  ['/app/cycles', 'Cycle Tracker', CalendarDays],
  ['/app/symptoms', 'Symptom Tracker', Activity],
  ['/app/insights', 'Insights & Trends', LineChart],
  ['/app/lifestyle', 'Diet & Lifestyle', Salad],
  ['/app/recommendations', 'Recommendations', Sparkles],
  ['/app/learn', 'Learn', BookOpen],
  ['/app/community', 'Community', Users],
  ['/app/telehealth', 'Telehealth', Stethoscope],
  ['/app/profile', 'Profile & Settings', UserCog],
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const items = [...nav];
  if (['moderator', 'admin'].includes(user?.role)) items.splice(8, 0, ['/app/moderation', 'Moderation', ShieldCheck]);

  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${isActive ? 'bg-lavender-100 font-medium text-lavender-700' : 'text-ink-soft hover:bg-lavender-50 hover:text-ink'}`;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-4 py-5"><Brand to="/app" /></div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="App">
        {items.map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} className={linkCls} onClick={() => setOpen(false)}>
            <Icon size={18} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-ink/10 p-3">
        <div className="mb-2 flex items-center gap-2 px-2 text-xs text-ink-soft">
          <HeartHandshake size={14} aria-hidden /> Signed in as <span className="truncate font-medium text-ink">{user?.displayName}</span>
        </div>
        <button
          className="btn-ghost w-full justify-start"
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
        >
          <LogOut size={18} aria-hidden /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <a href="#app-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:p-2">
        Skip to content
      </a>
      <aside className="hidden w-64 shrink-0 border-r border-ink/10 bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-canvas/95 px-4 py-3 backdrop-blur lg:hidden">
        <Brand to="/app" />
        <button className="btn-ghost" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
          <Menu size={22} />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button className="btn-ghost absolute right-2 top-2" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={20} />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      <main id="app-main" className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
          <p className="mt-10 border-t border-ink/10 pt-4 text-xs text-ink-faint">
            For information and self-management only — not medical advice. Speak to a qualified healthcare professional about diagnosis and treatment.
          </p>
        </div>
      </main>
    </div>
  );
}
