import { render, screen } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { getNavGroups } from "@/lib/navigation";
import { seedTrainings } from "@/lib/store";

const mockAuthState = {
  user: null as User | null,
  profile: null,
  ready: true,
  roleReady: true,
  isRH: false,
  refreshProfile: vi.fn(),
};

vi.mock("@/components/AuthProvider", () => ({
  useAuth: () => mockAuthState,
}));

vi.mock("@/lib/community", () => ({
  fmtDate: (iso: string) => iso,
  useCareRequests: () => ({ data: [], isLoading: false, isError: false }),
  useEvaluationSummary: () => ({ data: [], isLoading: false, isError: false }),
  useNotices: () => ({ data: [], isLoading: false, isError: false }),
  useSuggestions: () => ({ data: [], isLoading: false, isError: false }),
  useRefresh: () => vi.fn(),
}));

vi.mock("@tanstack/react-router", async () => {
  const actual =
    await vi.importActual<typeof import("@tanstack/react-router")>("@tanstack/react-router");
  return {
    ...actual,
    Navigate: ({ to }: { to: string }) => <div data-testid="redirect" data-to={to} />,
  };
});

import { Route as RhRoute } from "@/routes/rh";

describe("RH navigation visibility", () => {
  it("hides /rh from collaborators without the rh role", () => {
    const groups = getNavGroups(false);
    const paths = groups.flatMap((g) => g.items.map((i) => i.to));

    expect(paths).not.toContain("/rh");
    expect(groups.some((g) => g.group === "Gestão")).toBe(false);
  });

  it("shows /rh only when the user has the rh role", () => {
    const groups = getNavGroups(true);
    const paths = groups.flatMap((g) => g.items.map((i) => i.to));

    expect(paths).toContain("/rh");
    expect(groups.some((g) => g.group === "Gestão")).toBe(true);
  });
});

describe("/rh route protection", () => {
  const RhComponent = RhRoute.options.component!;

  beforeEach(() => {
    mockAuthState.user = { id: "u-1", email: "colab@empresa.com" } as User;
    mockAuthState.ready = true;
    mockAuthState.roleReady = true;
    mockAuthState.isRH = false;
  });

  it("redirects users without rh role to /", () => {
    render(<RhComponent />);
    const redirect = screen.getByTestId("redirect");
    expect(redirect).toHaveAttribute("data-to", "/");
  });

  it("renders Painel do RH for users with rh role", () => {
    mockAuthState.isRH = true;
    render(<RhComponent />);
    expect(screen.getByRole("heading", { name: "Painel do RH" })).toBeInTheDocument();
  });

  it("waits while permissions are loading", () => {
    mockAuthState.roleReady = false;
    render(<RhComponent />);
    expect(screen.getByText(/Verificando permissões/i)).toBeInTheDocument();
  });
});

describe("Dynamic training seed dates", () => {
  it("schedules sample trainings from the current date onward", () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0)
      .toISOString()
      .slice(0, 10);

    for (const training of seedTrainings) {
      expect(training.date > today).toBe(true);
    }
  });
});
