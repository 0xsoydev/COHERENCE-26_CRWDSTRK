"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAlertsStore } from "@/lib/alertsStore";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, CheckCheck, ChevronRight } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function AlertsBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { lastSeenAt, dismissedIds, markAllSeen, dismissAlert } = useAlertsStore();

  const alerts = useQuery(api.matching.getRecentAlerts, { limit: 30 });

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const visible = (alerts ?? []).filter(
    (a) => !dismissedIds.includes(a._id)
  );

  const unseen = visible.filter((a) => a._creationTime > lastSeenAt);
  const unseenCount = unseen.length;

  function handleOpen() {
    setOpen((v) => !v);
    if (!open) markAllSeen();
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={handleOpen}
        className="relative flex items-center justify-center rounded-lg p-2 text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-150 cursor-pointer"
        aria-label="Match alerts"
      >
        <Bell className="h-4 w-4" />
        <AnimatePresence>
          {unseenCount > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground"
            >
              {unseenCount > 9 ? "9+" : unseenCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-0 mb-2 w-80 rounded-xl border border-border bg-card shadow-2xl z-[200]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Bell className="h-3.5 w-3.5 text-primary" />
                <span className="text-sm font-semibold text-foreground">
                  Match Alerts
                </span>
                {visible.length > 0 && (
                  <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                    {visible.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {visible.length > 0 && (
                  <button
                    onClick={() => visible.forEach((a) => dismissAlert(a._id))}
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                  >
                    <CheckCheck className="h-3 w-3" />
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto">
              {!alerts ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
              ) : visible.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                  <div className="rounded-full bg-secondary p-3 mb-2">
                    <Bell className="h-5 w-5 text-muted-foreground/30" />
                  </div>
                  <p className="text-sm font-medium text-foreground">No alerts</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    New eligible or potential matches will appear here
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {visible.map((alert) => (
                    <li key={alert._id} className="group relative">
                      <Link
                        href={`/match/${alert.patientId}/${alert.trialId}`}
                        onClick={() => setOpen(false)}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-secondary/60 transition-colors"
                      >
                        {/* Status dot */}
                        <div
                          className={cn(
                            "mt-1 h-2 w-2 shrink-0 rounded-full",
                            alert.status === "ELIGIBLE"
                              ? "bg-emerald-500"
                              : "bg-amber-400"
                          )}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {alert.patientCode}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">
                            {alert.trialTitle}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className={cn(
                                "text-[10px] font-medium rounded-full px-1.5 py-0.5",
                                alert.status === "ELIGIBLE"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              )}
                            >
                              {alert.status}
                            </span>
                            <span className="text-[10px] text-muted-foreground/50">
                              {Math.round(alert.overallScore)}% match
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 shrink-0 mt-1 group-hover:text-muted-foreground transition-colors" />
                      </Link>

                      {/* Dismiss X */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          dismissAlert(alert._id);
                        }}
                        className="absolute top-2.5 right-8 hidden group-hover:flex items-center justify-center rounded p-0.5 hover:bg-secondary transition-colors cursor-pointer"
                      >
                        <X className="h-3 w-3 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {visible.length > 0 && (
              <div className="border-t border-border px-4 py-2.5">
                <Link
                  href="/match"
                  onClick={() => setOpen(false)}
                  className="text-xs text-primary hover:underline"
                >
                  View all matches →
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
