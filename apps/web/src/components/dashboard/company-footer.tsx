"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Building2, Check, Plus } from "@/lib/icons";
import { DashMenu } from "./dash-menu";

type Company = { id: string; name: string; slug: string };

export function CompanyFooter({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const activeId = pathname.match(/^\/companies\/([^/]+)/)?.[1] ?? null;

  const { data: companies, isLoading } = useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: async () => {
      const { data } = await api.get<Company[]>("/v1/companies");
      return data;
    },
  });

  const list = companies ?? [];
  const active = list.find((c) => c.id === activeId);
  const title = isLoading
    ? "Loading…"
    : list.length === 0
      ? "No company"
      : (active?.name ?? "All companies");

  function pick(id: string) {
    router.push(`/companies/${id}` as Route);
    setOpen(false);
    onNavigate?.();
  }

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className="dash-footer-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="dash-footer-icon">
          <Building2 size={18} strokeWidth={2} />
        </span>
        <span className="dash-footer-text">
          <span className="dash-footer-title">{title}</span>
          <span className="dash-footer-sub">Switch company</span>
        </span>
      </button>

      <DashMenu
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={btnRef}
        placement="top"
      >
        {list.length === 0 ? (
          <button type="button" className="dash-menu-item" disabled>
            No companies yet
          </button>
        ) : (
          list.map((c) => (
            <button
              key={c.id}
              type="button"
              className="dash-menu-item"
              onClick={() => pick(c.id)}
            >
              <Building2 size={16} />
              <span className="truncate">{c.name}</span>
              {activeId === c.id ? (
                <Check size={16} className="dash-menu-check" />
              ) : null}
            </button>
          ))
        )}
        <div className="dash-menu-sep" />
        <Link
          href="/companies/new"
          className="dash-menu-item"
          onClick={() => {
            setOpen(false);
            onNavigate?.();
          }}
        >
          <Plus size={16} />
          Create company
        </Link>
        <button
          type="button"
          className="dash-menu-item"
          onClick={() => {
            router.push("/companies" as Route);
            setOpen(false);
            onNavigate?.();
          }}
        >
          <Building2 size={16} />
          View all
        </button>
      </DashMenu>
    </>
  );
}
