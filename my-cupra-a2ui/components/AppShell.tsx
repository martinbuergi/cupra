"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useVehicle } from "@/lib/vehicle";
import Icon from "./Icon";

const tabs = [
  { href: "/", label: "Vehicle", icon: "car" },
  { href: "/map", label: "Map", icon: "map" },
  { href: "/trips", label: "Trips", icon: "route" },
  { href: "/tribe", label: "Tribe", icon: "star" },
  { href: "/profile", label: "Profile", icon: "user" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { pending, toast } = useVehicle();

  return (
    <div className="device">
      <div className="status-bar">
        <span>9:41</span>
        <span className="status-icons">
          <i className="sig" />
          <i className="bat" />
        </span>
      </div>
      <main className="screen">{children}</main>
      {pending && (
        <div className="pending" role="status">
          <span className="spinner" /> {pending}… communicating with vehicle
        </div>
      )}
      {toast && !pending && (
        <div className="toast" role="status">
          <Icon name="check" size={18} /> {toast}
        </div>
      )}
      <nav className="tabbar" aria-label="Main">
        {tabs.map((t) => {
          const active = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
              <Icon name={t.icon} />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
