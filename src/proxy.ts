import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { API_BASE_URL } from "@/lib/api";

const INFLUENCER_COOKIE = "influencehub_influencer_token";
const BRAND_COOKIE = "influencehub_brand_token";

const ENABLE_ALL_PAGES_TEMP = false;

const influencerProtectedPrefixes = ["/influencer"];
const brandProtectedPrefixes = ["/brand"];

const influencerAuthOnlyPages = [
  "/auth/influencer/login",
  "/auth/influencer/register",
  "/auth/influencer/verify-email",
];

const brandAuthOnlyPages = [
  "/auth/brand/login",
  "/auth/brand/register",
  "/auth/brand/verify-email",
];

function isInfluencerProtectedPath(pathname: string) {
  return influencerProtectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isBrandProtectedPath(pathname: string) {
  return brandProtectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isInfluencerAuthOnlyPath(pathname: string) {
  return influencerAuthOnlyPages.includes(pathname);
}

function isBrandAuthOnlyPath(pathname: string) {
  return brandAuthOnlyPages.includes(pathname);
}

async function getOnboardingGate(token: string) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/influencers/profile`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return {
        blocked: false,
        canAccessDashboard: false,
        socialConnected: false,
        profileBasicsFilled: false,
        categoriesSelected: false,
      };
    }

    const payload = (await response.json()) as {
      data?: {
        onboarding?: {
          canAccessDashboard?: boolean;
          steps?: {
            socialConnected?: boolean;
            profileBasicsFilled?: boolean;
            categoriesSelected?: boolean;
          };
        };
      };
    };

    const onboarding = payload.data?.onboarding;
    return {
      blocked: Boolean(onboarding && !onboarding.canAccessDashboard),
      canAccessDashboard: Boolean(onboarding?.canAccessDashboard),
      socialConnected: Boolean(onboarding?.steps?.socialConnected),
      profileBasicsFilled: Boolean(onboarding?.steps?.profileBasicsFilled),
      categoriesSelected: Boolean(onboarding?.steps?.categoriesSelected),
    };
  } catch {
    return {
      blocked: false,
      canAccessDashboard: false,
      socialConnected: false,
      profileBasicsFilled: false,
      categoriesSelected: false,
    };
  }
}

export async function proxy(request: NextRequest) {
  if (ENABLE_ALL_PAGES_TEMP) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  const influencerToken = request.cookies.get(INFLUENCER_COOKIE)?.value;
  const brandToken = request.cookies.get(BRAND_COOKIE)?.value;

  // INFLUENCER ROUTES
  if (isInfluencerProtectedPath(pathname)) {
    if (!influencerToken) {
      const loginUrl = new URL("/auth/influencer/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    const gate = await getOnboardingGate(influencerToken);
    if (gate.blocked && pathname !== "/influencer/dashboard") {
      const dashboardUrl = new URL("/influencer/dashboard", request.url);
      dashboardUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  if (isInfluencerAuthOnlyPath(pathname) && influencerToken) {
    const gate = await getOnboardingGate(influencerToken);
    if (gate.canAccessDashboard) {
      return NextResponse.redirect(new URL("/influencer/dashboard", request.url));
    }
    // If authenticated but onboarding not complete, we might want to allow auth pages 
    // OR redirect to onboarding. Usually, if logged in, we go to dashboard/onboarding.
    return NextResponse.redirect(new URL("/influencer/dashboard", request.url));
  }

  // BRAND ROUTES
  if (isBrandProtectedPath(pathname)) {
    if (!brandToken) {
      const loginUrl = new URL("/auth/brand/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    // Add brand-specific gating here if needed (e.g. verification gate)
  }

  if (isBrandAuthOnlyPath(pathname) && brandToken) {
    return NextResponse.redirect(new URL("/brand/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
