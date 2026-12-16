import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminLogin from "@/pages/AdminLogin";
import Security from "@/pages/admin/Security";
import * as authApi from "@/lib/authApi";
import { useAuth } from "@/lib/AuthContext";
import { stubLocation, withProviders, TEST_OTPAUTH, TEST_SECRET } from "./mfaTestUtils";

vi.mock("@/lib/authApi", () => ({
  login: vi.fn(), mfaVerify: vi.fn(), mfaSetup: vi.fn(), mfaEnable: vi.fn(), mfaDisable: vi.fn(), mfaRegenerateRecoveryCodes: vi.fn(),
}));
vi.mock("@/lib/AuthContext", () => ({ useAuth: vi.fn() }));

// Serveur injoignable : l'intercepteur d'apiClient.js produit une Error sans `status` ni `errors`, message technique en anglais.
const unreachable = () => Object.assign(new Error("Network Error"), { status: undefined, errors: undefined });
const GENERIC = "Une erreur est survenue. Réessayez.";

let location;
beforeEach(() => {
  location = stubLocation();
  useAuth.mockReturnValue({ user: { id: "u1", role: "admin", mfaEnabled: false }, checkUserAuth: vi.fn() });
});
afterEach(() => vi.unstubAllGlobals());

async function reachSecondStep(user, loginResult) {
  authApi.login.mockResolvedValue(loginResult);
  render(withProviders(<AdminLogin />));
  await user.type(screen.getByLabelText("Email"), "admin@example.com");
  await user.type(screen.getByLabelText("Mot de passe"), "mot-de-passe-solide-1");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
}

describe("serveur injoignable : message traduit, aucun accès accordé", () => {
  it("vérification du code à la connexion", async () => {
    authApi.mfaVerify.mockRejectedValue(unreachable());
    const user = userEvent.setup();
    await reachSecondStep(user, { mfaRequired: true, challenge: "c" });
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "123456");
    await user.click(screen.getByRole("button", { name: "Vérifier" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(GENERIC);
    expect(alert).not.toHaveTextContent("Network Error");
    expect(location.href).toBe("/admin/login");
  });

  it("démarrage de l'enrôlement (setup)", async () => {
    authApi.mfaSetup.mockRejectedValue(unreachable());
    const user = userEvent.setup();
    await reachSecondStep(user, { mfaEnrollmentRequired: true, challenge: "e" });
    await user.click(await screen.findByRole("button", { name: "Commencer" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(GENERIC);
    expect(alert).not.toHaveTextContent("Network Error");
    expect(screen.getByRole("button", { name: "Commencer" })).toBeEnabled(); // l'utilisateur peut réessayer
    expect(location.href).toBe("/admin/login");
  });

  it("confirmation de l'enrôlement (enable) : pas de codes de récupération affichés", async () => {
    authApi.mfaSetup.mockResolvedValue({ secret: TEST_SECRET, otpauthUrl: TEST_OTPAUTH });
    authApi.mfaEnable.mockRejectedValue(unreachable());
    const user = userEvent.setup();
    await reachSecondStep(user, { mfaEnrollmentRequired: true, challenge: "e" });
    await user.click(await screen.findByRole("button", { name: "Commencer" }));
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "123456");
    await user.click(screen.getByRole("button", { name: "Activer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(GENERIC);
    expect(screen.queryByRole("heading", { name: "Conservez vos codes de récupération" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Activer" })).toBeEnabled();
  });

  it("désactivation : reste connecté, aucune redirection", async () => {
    useAuth.mockReturnValue({ user: { id: "u1", role: "admin", mfaEnabled: true }, checkUserAuth: vi.fn() });
    authApi.mfaDisable.mockRejectedValue(unreachable());
    const user = userEvent.setup();
    render(withProviders(<Security />));
    const section = screen.getByRole("region", { name: "Désactiver la double authentification" });
    await user.type(within(section).getByLabelText("Mot de passe"), "mot-de-passe-solide-1");
    await user.type(within(section).getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(within(section).getByRole("button", { name: "Désactiver" }));
    expect(await within(section).findByRole("alert")).toHaveTextContent(GENERIC);
    expect(location.href).toBe("/admin/login"); // valeur initiale du stub : aucune redirection n'a eu lieu
    expect(within(section).getByRole("button", { name: "Désactiver" })).toBeEnabled();
  });

  it("régénération des codes de récupération", async () => {
    useAuth.mockReturnValue({ user: { id: "u1", role: "admin", mfaEnabled: true }, checkUserAuth: vi.fn() });
    authApi.mfaRegenerateRecoveryCodes.mockRejectedValue(unreachable());
    const user = userEvent.setup();
    render(withProviders(<Security />));
    const section = screen.getByRole("region", { name: "Codes de récupération" });
    await user.type(within(section).getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(within(section).getByRole("button", { name: "Générer de nouveaux codes" }));
    const alert = await within(section).findByRole("alert");
    expect(alert).toHaveTextContent(GENERIC);
    expect(alert).not.toHaveTextContent("Network Error");
  });
});
