import React, { useState } from "react";
import { Bell, Check, Mail, AlertTriangle, Info } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function NotificationCenter() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-600 hover:text-slate-900 focus:outline-none rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
        id="notification-bell-btn"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-transparent"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-100 py-2 z-50 overflow-hidden transform origin-top-right transition-all">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
              <span className="font-display font-semibold text-sm text-slate-800 flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-indigo-600" /> Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                  <Mail className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs text-slate-500 font-medium">All caught up!</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">No notifications right now.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3.5 flex gap-3 transition-colors ${
                        notif.isRead ? "bg-white" : "bg-indigo-50/40"
                      }`}
                    >
                      <div className="mt-0.5">
                        {notif.title.includes("Critical") || notif.title.includes("Alert") ? (
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        ) : (
                          <Info className="w-4 h-4 text-indigo-500" />
                        )}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className={`text-xs ${notif.isRead ? "font-normal text-slate-700" : "font-semibold text-slate-950"}`}>
                            {notif.title}
                          </p>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal font-sans break-words bg-slate-50/50 p-1.5 rounded border border-slate-100 font-mono">
                          {notif.message}
                        </p>
                        {!notif.isRead && (
                          <button
                            onClick={() => markNotificationRead(notif.id)}
                            className="flex items-center gap-0.5 text-[10px] text-indigo-600 hover:text-indigo-800 font-medium pt-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Mark read
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
