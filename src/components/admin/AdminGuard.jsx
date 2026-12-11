import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import * as authApi from "@/lib/authApi";
import { isStaffRole } from "@/lib/permissions";

export default function AdminGuard() {
  const [status, setStatus] = useState("loading"); // loading | authed | unauthed

  useEffect(() => {
    authApi.me()
      .then(({ user }) => {
        if (user && isStaffRole(user.role)) setStatus("authed");
        else setStatus("unauthed");
      })
      .catch(() => setStatus("unauthed")); // fail-closed : toute erreur = accès refusé
  }, []);

  if (status === "loading") {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-synapse-deep rounded-full animate-spin" />
      </div>
    );
  }

  if (status === "unauthed") return <Navigate to="/admin/login" replace />;

  return <Outlet />;
}
