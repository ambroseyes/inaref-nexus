import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Security from "@/pages/admin/Security";
import * as authApi from "@/lib/authApi";
import { useAuth } from "@/lib/AuthContext";
import { apiError, stubLocation, withProviders, TEST_OTPAUTH, TEST_RECOVERY_CODES, TEST_SECRET } from "./mfaTestUtils";

vi.mock("@/lib/authApi", () => ({
  mfaSetup: vi.fn(),
  mfaEnable: vi.fn(),
  mfaDisable: vi.fn(),
  mfaRegenerateRecoveryCodes: vi.fn(),
}));
vi.mock("@/lib/AuthContext", () => ({ useAuth: vi.fn() }));

let location;
const checkUserAuth = vi.fn();
beforeEach(() => {
  location = stubLocation();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const asUser = (mfaEnabled) => useAuth.mockReturnValue({ user: { id: "u1", role: "admin", email: "admin@example.com", mfaEnabled }, checkUserAuth });

describe("page Sécurité : double authentification désactivée", () => {
  beforeEach(() => asUser(false));

  it("indique l'état et propose l'activation, sans afficher de formulaire de désactivation", () => {
    render(withProviders(<Security />));
    expect(screen.getByRole("heading", { name: "Sécurité du compte" })).toBeInTheDocument();
    expect(screen.getByText("Double authentification désactivée")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Activer la double authentification" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Désactiver la double authentification" })).not.toBeInTheDocument();
  });

  it("enrôle par la session (sans défi), affiche les codes de récupération, puis rafraîchit l'utilisateur", async () => {
    authApi.mfaSetup.mockResolvedValue({ secret: TEST_SECRET, otpauthUrl: TEST_OTPAUTH });
    authApi.mfaEnable.mockResolvedValue({ recoveryCodes: TEST_RECOVERY_CODES });
    const user = userEvent.setup();
    render(withProviders(<Security />));
    await user.click(screen.getByRole("button", { name: "Activer la double authentification" }));
    await user.click(await screen.findByRole("button", { name: "Commencer" }));
    await waitFor(() => expect(authApi.mfaSetup).toHaveBeenCalledWith(undefined));
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "123456");
    await user.click(screen.getByRole("button", { name: "Activer" }));
    await waitFor(() => expect(authApi.mfaEnable).toHaveBeenCalledWith("123456", undefined));
    expect(await screen.findByText(TEST_RECOVERY_CODES[0])).toBeInTheDocument();
    await user.click(screen.getByLabelText("J'ai conservé ces codes en lieu sûr"));
    await user.click(screen.getByRole("button", { name: "Terminer" }));
    await waitFor(() => expect(checkUserAuth).toHaveBeenCalled());
  });
});

describe("codes de récupération : échecs d'entrée/sortie", () => {
  it("signale l'échec de la copie dans le presse-papiers au lieu de l'ignorer", async () => {
    asUser(true);
    authApi.mfaRegenerateRecoveryCodes.mockResolvedValue({ recoveryCodes: TEST_RECOVERY_CODES });
    const user = userEvent.setup();
    render(withProviders(<Security />));
    const section = screen.getByRole("region", { name: "Codes de récupération" });
    await user.type(within(section).getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(within(section).getByRole("button", { name: "Générer de nouveaux codes" }));
    await screen.findByText(TEST_RECOVERY_CODES[0]);
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("refusé"));
    await user.click(within(section).getByRole("button", { name: "Copier" }));
    expect(await within(section).findByRole("alert")).toHaveTextContent("Une erreur est survenue");
  });

  it("signale l'échec du téléchargement au lieu de planter", async () => {
    asUser(true);
    authApi.mfaRegenerateRecoveryCodes.mockResolvedValue({ recoveryCodes: TEST_RECOVERY_CODES });
    const user = userEvent.setup();
    render(withProviders(<Security />));
    const section = screen.getByRole("region", { name: "Codes de récupération" });
    await user.type(within(section).getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(within(section).getByRole("button", { name: "Générer de nouveaux codes" }));
    await screen.findByText(TEST_RECOVERY_CODES[0]);
    URL.createObjectURL = vi.fn(() => { throw new Error("indisponible"); });
    await user.click(within(section).getByRole("button", { name: "Télécharger" }));
    expect(await within(section).findByRole("alert")).toHaveTextContent("Une erreur est survenue");
  });
});

describe("page Sécurité : double authentification activée", () => {
  beforeEach(() => asUser(true));

  it("indique l'état activé", () => {
    render(withProviders(<Security />));
    expect(screen.getByText("Double authentification activée")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Activer la double authentification" })).not.toBeInTheDocument();
  });

  it("régénère les codes de récupération avec un code de l'application et les affiche", async () => {
    authApi.mfaRegenerateRecoveryCodes.mockResolvedValue({ recoveryCodes: TEST_RECOVERY_CODES });
    const user = userEvent.setup();
    render(withProviders(<Security />));
    const section = screen.getByRole("region", { name: "Codes de récupération" });
    await user.type(within(section).getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(within(section).getByRole("button", { name: "Générer de nouveaux codes" }));
    await waitFor(() => expect(authApi.mfaRegenerateRecoveryCodes).toHaveBeenCalledWith("123456"));
    for (const code of TEST_RECOVERY_CODES) expect(await screen.findByText(code)).toBeInTheDocument();
  });

  it("désactive avec mot de passe et code, puis renvoie à la connexion (toutes les sessions sont révoquées)", async () => {
    authApi.mfaDisable.mockResolvedValue(null);
    const user = userEvent.setup();
    render(withProviders(<Security />));
    const section = screen.getByRole("region", { name: "Désactiver la double authentification" });
    await user.type(within(section).getByLabelText("Mot de passe"), "mot-de-passe-solide-1");
    await user.type(within(section).getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(within(section).getByRole("button", { name: "Désactiver" }));
    await waitFor(() => expect(authApi.mfaDisable).toHaveBeenCalledWith("mot-de-passe-solide-1", { code: "123456" }));
    await waitFor(() => expect(location.href).toBe("/admin/login"));
  });

  it("explique que la désactivation est interdite quand la double authentification est obligatoire (403)", async () => {
    authApi.mfaDisable.mockRejectedValue(apiError("Forbidden", { status: 403 }));
    const user = userEvent.setup();
    render(withProviders(<Security />));
    const section = screen.getByRole("region", { name: "Désactiver la double authentification" });
    await user.type(within(section).getByLabelText("Mot de passe"), "mot-de-passe-solide-1");
    await user.type(within(section).getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(within(section).getByRole("button", { name: "Désactiver" }));
    expect(await within(section).findByRole("alert")).toHaveTextContent("obligatoire");
    expect(location.href).toBe("/admin/login");
  });
});
