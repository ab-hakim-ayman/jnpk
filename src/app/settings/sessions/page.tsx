"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/shared/hooks/useAuth";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Monitor, 
  Smartphone, 
  Globe, 
  MapPin, 
  Clock, 
  Trash2,
  LogOut,
  RefreshCw,
  Laptop,
  Tablet,
  ChevronLeft,
  CheckCircle,
  XCircle,
  Shield
} from "lucide-react";
import * as authApi from "@/shared/lib/api/auth";

interface Session {
  id: string;
  device?: string;
  ip?: string;
  location?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export default function UserSessionsPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout, isAuthenticated } = useAuth();
  const t = useTranslations("Settings.security");
  const tCommon = useTranslations("Common");

  const [sessions, setSessions] = useState<Session[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const dataLoaded = useRef(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth/login");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (authLoading || !user || dataLoaded.current) return;
    
    dataLoaded.current = true;
    loadSessions();
  }, [authLoading, user]);

  const loadSessions = async () => {
    setSessionsLoading(true);
    setError(null);
    try {
      const data = await authApi.getAllSessions();
      setSessions(data.sessions || []);
    } catch (err: any) {
      setError(err.message || t("sessionLoadError") || "Failed to load sessions");
    } finally {
      setSessionsLoading(false);
    }
  };

  const handleLogoutCurrent = async () => {
    setActionLoading("logout-current");
    setError(null);
    setSuccess(null);
    try {
      await authApi.logout();
      setSuccess(t("loggedOut") || "Logged out successfully");
      router.push("/auth/login");
    } catch (err: any) {
      setError(err.message || t("logoutError") || "Failed to logout");
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogoutAll = async () => {
    setActionLoading("logout-all");
    setError(null);
    setSuccess(null);
    try {
      await authApi.logoutAllSessions({ keepCurrent: false });
      setSuccess(t("allLoggedOut") || "All devices logged out");
      router.push("/auth/login");
    } catch (err: any) {
      setError(err.message || t("logoutAllError") || "Failed to logout all devices");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setActionLoading(sessionId);
    setError(null);
    setSuccess(null);
    try {
      await authApi.revokeSession(sessionId);
      setSuccess(t("sessionRevoked") || "Session revoked successfully");
      setSessions(sessions.filter(s => s.id !== sessionId));
    } catch (err: any) {
      setError(err.message || t("revokeError") || "Failed to revoke session");
    } finally {
      setActionLoading(null);
    }
  };

  const getDeviceIcon = (device?: string) => {
    if (!device) return <Laptop className="w-5 h-5" />;
    const d = device.toLowerCase();
    if (d.includes("mobile") || d.includes("phone")) return <Smartphone className="w-5 h-5" />;
    if (d.includes("tablet")) return <Tablet className="w-5 h-5" />;
    return <Laptop className="w-5 h-5" />;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString();
  };

  if (authLoading || sessionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/settings/security">
          <Button variant="ghost" size="sm">
            <ChevronLeft className="w-4 h-4 mr-1" />
            {tCommon("back") || "Back"}
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{t("sessions") || "Sessions"}</h1>
          <p className="text-sm text-gray-500">
            {sessions.length} {t("activeSessions") || "active sessions"}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-500 bg-green-50 dark:bg-green-900/20">
          <AlertDescription className="text-green-600 dark:text-green-400">
            {success}
          </AlertDescription>
        </Alert>
      )}

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("quickActions") || "Quick Actions"}</CardTitle>
          <CardDescription>
            {t("quickActionsDesc") || "Manage your sessions from here"}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={loadSessions}
            disabled={!!actionLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${sessionsLoading ? "animate-spin" : ""}`} />
            {t("refresh") || "Refresh"}
          </Button>
          <Button 
            variant="outline"
            onClick={handleLogoutCurrent}
            disabled={!!actionLoading}
          >
            <LogOut className="w-4 h-4 mr-2" />
            {actionLoading === "logout-current" ? tCommon("loggingOut") || "Logging out..." : t("logoutCurrent") || "Logout Current"}
          </Button>
          <Button 
            variant="destructive"
            onClick={handleLogoutAll}
            disabled={!!actionLoading}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {actionLoading === "logout-all" ? tCommon("loggingOut") || "Logging out..." : t("logoutAllAll") || "Logout All Devices"}
          </Button>
        </CardContent>
      </Card>

      <Separator />

      {/* Session List */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Shield className="w-5 h-5" />
          {t("allSessions") || "All Sessions"}
        </h2>

        {sessions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <Shield className="w-12 h-12 mx-auto text-gray-400 mb-2" />
              <p className="text-gray-500">{t("noActiveSessions") || "No active sessions"}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sessions.map((session, index) => (
              <Card 
                key={session.id}
                className={index === 0 ? "border-green-500 dark:border-green-800" : ""}
              >
                <CardContent className="p-0">
                  <div className="flex items-center justify-between p-4">
                    {/* Left side - Session Info */}
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-3 rounded-lg ${
                        index === 0 
                          ? "bg-green-100 dark:bg-green-900 text-green-600" 
                          : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                      }`}>
                        {getDeviceIcon(session.device)}
                      </div>
                      
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">
                            {session.device || "Unknown Device"}
                          </h3>
                          {index === 0 && (
                            <Badge variant="default" className="bg-green-600">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              {t("current") || "Current"}
                            </Badge>
                          )}
                          {session.is_active === false && (
                            <Badge variant="secondary">
                              <XCircle className="w-3 h-3 mr-1" />
                              {t("inactive") || "Inactive"}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Globe className="w-4 h-4" />
                            <span>{session.ip || "Unknown IP"}</span>
                          </div>
                          {session.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>{session.location}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{formatDate(session.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right side - Delete */}
                    <div className="ml-4">
                      {index === 0 ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleLogoutCurrent}
                          disabled={!!actionLoading}
                        >
                          <LogOut className="w-4 h-4 mr-1" />
                          {t("logout") || "Logout"}
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevokeSession(session.id)}
                          disabled={!!actionLoading}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}