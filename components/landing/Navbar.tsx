"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Menu, X, Home, LayoutDashboard, Users, GitBranch } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/", icon: Home },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Patients", href: "/patients", icon: Users },
  { label: "Matching Engine", href: "/match", icon: GitBranch },
];

function Logo() {
  return (
    <svg width="114" height="38" viewBox="0 0 228 75" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M88.9091 74.6685V45.5473H96.8098V68.2983H108.576V74.6685H88.9091Z" fill="black"/>
      <path d="M119.329 74.6685H110.803L120.409 45.5473H131.209L140.815 74.6685H132.289L125.923 53.567H125.695L119.329 74.6685ZM117.738 63.1793H133.766V69.0945H117.738V63.1793Z" fill="black"/>
      <path d="M143.618 74.6685V45.5473H156.236C158.453 45.5473 160.314 45.8459 161.821 46.4432C163.336 47.0404 164.478 47.884 165.245 48.9742C166.022 50.0643 166.41 51.3488 166.41 52.8276C166.41 53.8988 166.174 54.8752 165.7 55.7568C165.236 56.6384 164.582 57.3778 163.739 57.975C162.896 58.5628 161.911 58.9704 160.783 59.1979V59.4823C162.034 59.5297 163.17 59.8472 164.194 60.435C165.217 61.0132 166.031 61.8142 166.638 62.838C167.244 63.8523 167.547 65.0468 167.547 66.4213C167.547 68.0139 167.13 69.4311 166.297 70.6729C165.472 71.9147 164.298 72.8911 162.773 73.6021C161.247 74.313 159.428 74.6685 157.316 74.6685H143.618ZM151.518 68.3551H155.213C156.539 68.3551 157.534 68.1087 158.197 67.6157C158.86 67.1133 159.192 66.3739 159.192 65.3975C159.192 64.715 159.035 64.1367 158.723 63.6628C158.41 63.1888 157.965 62.8286 157.387 62.5821C156.819 62.3356 156.132 62.2124 155.327 62.2124H151.518V68.3551ZM151.518 57.3209H154.758C155.45 57.3209 156.061 57.2119 156.591 56.9939C157.122 56.7759 157.534 56.463 157.828 56.0554C158.131 55.6383 158.282 55.1312 158.282 54.5339C158.282 53.6334 157.96 52.9461 157.316 52.4721C156.672 51.9887 155.857 51.747 154.872 51.747H151.518V57.3209Z" fill="black"/>
      <path d="M186.034 54.6477C185.959 53.6997 185.603 52.9603 184.969 52.4295C184.343 51.8986 183.391 51.6332 182.112 51.6332C181.298 51.6332 180.63 51.7327 180.109 51.9318C179.597 52.1214 179.218 52.3821 178.972 52.7139C178.726 53.0457 178.598 53.4248 178.588 53.8514C178.569 54.2022 178.631 54.5197 178.773 54.8041C178.925 55.079 179.161 55.3302 179.484 55.5577C179.806 55.7758 180.218 55.9748 180.72 56.155C181.222 56.3351 181.819 56.4962 182.51 56.6384L184.898 57.1503C186.508 57.4916 187.886 57.9418 189.033 58.5011C190.179 59.0604 191.117 59.7193 191.846 60.4776C192.576 61.2265 193.111 62.0702 193.452 63.0087C193.802 63.9471 193.982 64.9709 193.992 66.08C193.982 67.9949 193.504 69.6159 192.557 70.943C191.609 72.2702 190.255 73.2798 188.493 73.9718C186.74 74.6638 184.632 75.0098 182.169 75.0098C179.64 75.0098 177.433 74.6353 175.547 73.8864C173.672 73.1376 172.213 71.9858 171.171 70.4312C170.138 68.867 169.617 66.8668 169.608 64.4306H177.11C177.158 65.3217 177.38 66.0706 177.778 66.6773C178.176 67.2839 178.735 67.7437 179.455 68.0565C180.185 68.3693 181.051 68.5258 182.056 68.5258C182.899 68.5258 183.604 68.4215 184.173 68.2129C184.741 68.0044 185.172 67.7153 185.466 67.3456C185.76 66.9759 185.911 66.554 185.921 66.08C185.911 65.6345 185.764 65.2458 185.48 64.9141C185.205 64.5728 184.751 64.2694 184.116 64.004C183.481 63.7291 182.624 63.4732 181.544 63.2362L178.645 62.6105C176.068 62.0512 174.036 61.1175 172.549 59.8093C171.071 58.4917 170.337 56.6953 170.347 54.4202C170.337 52.5717 170.83 50.9554 171.824 49.5714C172.829 48.1779 174.216 47.0925 175.988 46.3152C177.769 45.5379 179.81 45.1492 182.112 45.1492C184.462 45.1492 186.494 45.5426 188.208 46.3294C189.923 47.1162 191.245 48.2253 192.173 49.6567C193.111 51.0787 193.585 52.7423 193.594 54.6477H186.034Z" fill="black"/>
      <path d="M0.293006 50.186C0.105398 49.9982 0 49.7436 0 49.4781V3.59464C0 3.04179 0.447887 2.59361 1.00038 2.59361H24.0092C24.5617 2.59361 25.0096 3.04179 25.0096 3.59465V72.502C25.0096 73.3939 23.932 73.8405 23.3018 73.2099L0.293006 50.186Z" fill="black"/>
      <path d="M27.4247 49.8928C26.5335 49.8928 26.0871 50.971 26.7173 51.6016L49.7262 74.6256C49.9138 74.8133 50.1682 74.9188 50.4335 74.9188L74.0284 74.9188C74.5809 74.9188 75.0287 74.4706 75.0287 73.9177V50.8938C75.0287 50.3409 74.5809 49.8928 74.0284 49.8928H27.4247Z" fill="black"/>
      <path d="M88.9091 29.1212V0H96.8098V22.7509H108.576V29.1212H88.9091Z" fill="black"/>
      <path d="M128.992 0H136.893V18.6558C136.893 20.874 136.362 22.7936 135.301 24.4146C134.25 26.0261 132.781 27.2727 130.896 28.1543C129.011 29.0264 126.822 29.4624 124.331 29.4624C121.821 29.4624 119.623 29.0264 117.738 28.1543C115.852 27.2727 114.384 26.0261 113.332 24.4146C112.29 22.7936 111.769 20.874 111.769 18.6558V0H119.67V17.9732C119.67 18.8738 119.869 19.6795 120.267 20.3905C120.665 21.092 121.214 21.6418 121.915 22.04C122.626 22.4381 123.431 22.6372 124.331 22.6372C125.24 22.6372 126.046 22.4381 126.747 22.04C127.448 21.6418 127.997 21.092 128.395 20.3905C128.793 19.6795 128.992 18.8738 128.992 17.9732V0Z" fill="black"/>
      <path d="M140.648 0H150.481L157.245 16.4944H157.586L164.35 0H174.183V29.1212H166.453V12.2855H166.226L159.746 28.8937H155.085L148.605 12.1717H148.378V29.1212H140.648V0Z" fill="black"/>
      <path d="M177.928 29.1212V0H198.901V6.37026H185.828V11.3755H197.822V17.7457H185.828V22.7509H198.845V29.1212H177.928Z" fill="black"/>
      <path d="M228 0V29.1212H221.407L210.891 13.8212H210.721V29.1212H202.82V0H209.527L219.872 15.2431H220.099V0H228Z" fill="black"/>
    </svg>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="absolute top-0 left-0 right-0 z-50 flex justify-center pt-8 md:pt-16 px-4 md:px-6">
      {/* Transparent floating bar — no background, no border */}
      <div className="w-full max-w-7xl flex items-center justify-between px-0 py-0">

        {/* ── Logo ── */}
        <Link href="/" className="flex items-center select-none">
          <Logo />
        </Link>

        {/* ── Nav pills — each is its own white capsule (desktop) ── */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex items-center gap-2.5
                         bg-[#d8dae4] border border-[#cbced8] rounded-full
                         pl-2 pr-5 py-2
                         text-[13px] font-medium text-slate-700
                         hover:bg-[#cfd2dc] hover:text-slate-900
                         transition-colors duration-150 shadow-sm"
            >
              <span className="w-7 h-7 rounded-full bg-white flex-shrink-0 flex items-center justify-center">
                <Icon className="w-3.5 h-3.5 text-slate-600" />
              </span>
              {label}
            </Link>
          ))}
        </nav>

        {/* ── Mobile hamburger + CTA ── */}
        <div className="flex items-center gap-2">
          {/* CTA button */}
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5
                       bg-slate-900 text-white
                       rounded-full pl-2 pr-5 py-2
                       text-[13px] font-semibold
                       hover:bg-slate-700 transition-colors shadow-md"
          >
            {/* Dark arrow circle */}
            <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
            <span className="hidden sm:inline">Start Now &gt; &gt; &gt;</span>
            <span className="sm:hidden">Start</span>
          </Link>

          {/* Hamburger — mobile only */}
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-white border border-[#dde0ea] shadow-sm"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5 text-slate-700" />
          </button>
        </div>
      </div>

      {/* ── Mobile drawer overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-[60] bg-black/40 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="fixed top-0 right-0 z-[70] w-72 h-full bg-white shadow-xl flex flex-col md:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <div className="flex items-center justify-between p-5 border-b border-slate-100">
                <span className="font-bold text-slate-900 text-sm">Menu</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5 text-slate-600" />
                </button>
              </div>
              <nav className="flex flex-col p-4 gap-1">
                {navLinks.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#d8dae4] flex-shrink-0 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-slate-600" />
                    </span>
                    {label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto p-4 border-t border-slate-100">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white rounded-xl py-3 text-sm font-semibold hover:bg-slate-700 transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                  Start Now
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
