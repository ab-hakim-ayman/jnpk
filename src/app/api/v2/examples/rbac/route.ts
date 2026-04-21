// src/app/api/v2/examples/rbac/route.ts
import { NextResponse } from "next/server";
import { withAuth, withRole, HandlerContext, Role } from "@/shared/lib/rbac";

/**
 * Example API route demonstrating RBAC wrappers
 *
 * This shows how to use withAuth and withRole wrappers
 * for role-based access control in API routes
 */

// =============================================================================
// PUBLIC ROUTE (No authentication needed)
// =============================================================================

/**
 * GET /api/v2/examples/rbac
 *
 * Public endpoint - no auth required
 */
export async function GETPublic() {
  return NextResponse.json({
    message: "Public endpoint - anyone can access",
    endpoints: [
      "GET /api/v2/examples/rbac (public)",
      "GET /api/v2/examples/rbac/auth (authenticated)",
      "GET /api/v2/examples/rbac/user (any user)",
      "GET /api/v2/examples/rbac/admin (admin only)",
      "GET /api/v2/examples/rbac/super-admin (super admin only)",
    ],
  });
}

export const GET = GETPublic;

// =============================================================================
// AUTHENTICATED ROUTE (Any logged-in user)
// =============================================================================

/**
 * Handler for authenticated route
 * Uses withAuth wrapper - any authenticated user can access
 */
async function authHandler(_request: Request, { user }: HandlerContext) {
  return NextResponse.json({
    message: "Authenticated endpoint",
    user: {
      id: user.id,
      role: user.role,
    },
  });
}

/**
 * GET /api/v2/examples/rbac/auth
 *
 * Requires authentication - any logged-in user
 * Uses withAuth wrapper
 */
export const GETAuth = withAuth(authHandler);

// =============================================================================
// USER-LEVEL ROUTE (Any user in hierarchy)
// =============================================================================

/**
 * Handler for user-level route
 * Uses withRole(Role.USER) - any authenticated user
 */
async function userHandler(_request: Request, { user }: HandlerContext) {
  return NextResponse.json({
    message: "User-level endpoint",
    user: {
      id: user.id,
      role: user.role,
    },
    note: "Anyone with USER role or higher can access",
  });
}

/**
 * GET /api/v2/examples/rbac/user
 *
 * Requires minimum USER role
 * Uses withRole(Role.USER)
 */
export const GETUser = withRole(Role.USER, userHandler);

// =============================================================================
// ADMIN ROUTE (Admin or higher in hierarchy)
// =============================================================================

/**
 * Handler for admin route
 * Uses withRole(Role.ADMIN) - ADMIN or SUPER_ADMIN can access
 */
async function adminHandler(_request: Request, { user }: HandlerContext) {
  return NextResponse.json({
    message: "Admin-level endpoint",
    user: {
      id: user.id,
      role: user.role,
    },
    note: "Only ADMIN or SUPER_ADMIN can access",
  });
}

/**
 * GET /api/v2/examples/rbac/admin
 *
 * Requires ADMIN role or higher
 * Uses withRole(Role.ADMIN)
 */
export const GETAdmin = withRole(Role.ADMIN, adminHandler);

// =============================================================================
// SUPER ADMIN ROUTE (Exact role match)
// =============================================================================

/**
 * Handler for super admin route
 * Uses withExactRole - only SUPER_ADMIN exactly (not ADMIN)
 */
import { withExactRole } from "@/shared/lib/rbac";

async function superAdminHandler(_request: Request, { user }: HandlerContext) {
  return NextResponse.json({
    message: "Super Admin endpoint",
    user: {
      id: user.id,
      role: user.role,
    },
    note: "Only SUPER_ADMIN can access (exact match, not hierarchy)",
  });
}

/**
 * GET /api/v2/examples/rbac/super-admin
 *
 * Requires SUPER_ADMIN role exactly
 * Uses withExactRole(Role.SUPER_ADMIN)
 */
export const GETSuperAdmin = withExactRole(Role.SUPER_ADMIN, superAdminHandler);
