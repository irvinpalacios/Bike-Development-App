import { NavLink } from 'react-router-dom';

// ── SVG icon set ───────────────────────────────────────────────────────────────

const Icons = {
  Hub: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  Activity: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 0V3m0 0L9 6m3-3l3 3" />
    </svg>
  ),
  Plus: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.25}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  ),
  Progress: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l4-8 4 4 4-6 4 10" />
    </svg>
  ),
  Gear: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  Bell: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  ),
  User: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
};

// ── Nav definitions ────────────────────────────────────────────────────────────

interface BottomNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
  isAction?: boolean;
}

const BOTTOM_NAV: BottomNavItem[] = [
  { to: '/',          label: 'Hub',      icon: Icons.Hub,      end: true },
  { to: '/rides',     label: 'Activity', icon: Icons.Activity },
  { to: '/rides',     label: 'Record',   icon: Icons.Plus,     isAction: true },
  { to: '/weight',    label: 'Progress', icon: Icons.Progress },
  { to: '/settings',  label: 'Gear',     icon: Icons.Gear },
];

// ── Layout ────────────────────────────────────────────────────────────────────

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex h-screen flex-col overflow-hidden bg-surface-dim">

      {/* ── Top header bar ───────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-surface-low px-5">
        {/* Brand wordmark */}
        <span className="font-lexend text-sm font-bold italic tracking-[0.2em] text-secondary">
          KINETIC
        </span>

        {/* Right-side icon cluster */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Notifications"
            className="flex h-8 w-8 items-center justify-center rounded-full text-on-muted transition-colors hover:bg-surface-mid hover:text-on-surface"
          >
            {Icons.Bell}
          </button>
          <NavLink
            to="/settings"
            aria-label="Profile & settings"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-mid text-on-muted transition-colors hover:bg-surface-bright hover:text-on-surface"
          >
            {Icons.User}
          </NavLink>
        </div>
      </header>

      {/* ── Page content ─────────────────────────────────────────────────── */}
      {/* On mobile: main scrolls normally. On xl: main is locked, pages manage their own overflow. */}
      <main className="min-h-0 flex-1 overflow-y-auto xl:overflow-hidden">
        {children}
      </main>

      {/* ── Bottom navigation bar ────────────────────────────────────────── */}
      {/* Part of the flex column — not fixed-positioned — so it never overlaps content */}
      <nav className="shrink-0 z-40 bg-surface-low">
        {/* 1px separator — bg shift only, no visible border needed */}
        <div className="h-px bg-surface-mid" />

        <div className="mx-auto flex max-w-lg items-end justify-around px-2 py-2.5">
          {BOTTOM_NAV.map((item) => {

            // ── Center "Record" action button — larger, lime circle ──────
            if (item.isAction) {
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className="flex flex-col items-center gap-1"
                  aria-label={item.label}
                >
                  {/* Elevated lime circle — the dominant CTA */}
                  <span className="flex h-12 w-12 -translate-y-3 items-center justify-center rounded-full bg-secondary text-black shadow-glow-secondary">
                    {item.icon}
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-widest text-on-muted">
                    {item.label}
                  </span>
                </NavLink>
              );
            }

            // ── Standard nav items ───────────────────────────────────────
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                aria-label={item.label}
                className={({ isActive }) =>
                  [
                    'flex flex-col items-center gap-1 px-3 py-1 transition-all duration-200',
                    isActive ? 'text-secondary' : 'text-on-muted hover:text-on-surface',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Icon — background highlight when active */}
                    <span
                      className={[
                        'flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200',
                        isActive ? 'bg-secondary/15' : '',
                      ].join(' ')}
                    >
                      {item.icon}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-widest">
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

    </div>
  );
}
