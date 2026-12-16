import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminLogin from "@/pages/AdminLogin";
import * as authApi from "@/lib/authApi";
import { apiError, stubLocation, withProviders, TEST_OTPAUTH, TEST_RECOVERY_CODES, TEST_SECRET } from "./mfaTestUtils";

vi.mock("@/lib/authApi", () => ({
  login: vi.fn(),
  mfaVerify: vi.fn(),
  mfaSetup: vi.fn(),
  mfaEnable: vi.fn(),
}));

let location;
beforeEach(() => {
  location = stubLocation();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

async function submitPassword(user) {
  await user.type(screen.getByLabelText("Email"), "admin@example.com");
  await user.type(screen.getByLabelText("Mot de passe"), "mot-de-passe-solide-1");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
}

describe("connexion sans double authentification", () => {
  it("ouvre l'administration directement quand aucun second facteur n'est dû", async () => {
    authApi.login.mockResolvedValue({ user: { id: "u1" } });
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await waitFor(() => expect(location.href).toBe("/admin"));
    expect(authApi.mfaVerify).not.toHaveBeenCalled();
  });
});

describe("connexion en deux étapes", () => {
  beforeEach(() => {
    authApi.login.mockResolvedValue({ mfaRequired: true, challenge: "challenge-jwt" });
  });

  it("n'ouvre aucune session après le mot de passe : demande le code", async () => {
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    expect(await screen.findByRole("heading", { name: "Vérification en deux étapes" })).toBeInTheDocument();
    expect(location.href).toBe("/admin/login");
    expect(screen.queryByLabelText("Mot de passe")).not.toBeInTheDocument();
  });

  it("envoie le défi et le code, puis ouvre l'administration", async () => {
    authApi.mfaVerify.mockResolvedValue({ user: { id: "u1" } });
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "123456");
    await user.click(screen.getByRole("button", { name: "Vérifier" }));
    await waitFor(() => expect(authApi.mfaVerify).toHaveBeenCalledWith("challenge-jwt", { code: "123456" }));
    await waitFor(() => expect(location.href).toBe("/admin"));
  });

  it("ne garde que des chiffres et bloque l'envoi tant que le code n'a pas 6 chiffres", async () => {
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    const input = await screen.findByLabelText("Code à 6 chiffres");
    const submit = screen.getByRole("button", { name: "Vérifier" });
    expect(submit).toBeDisabled();
    await user.type(input, "12 ab34");
    expect(input).toHaveValue("1234");
    expect(submit).toBeDisabled();
    await user.type(input, "56");
    expect(submit).toBeEnabled();
  });

  it("affiche l'erreur d'un code incorrect sans quitter l'étape ni ouvrir de session", async () => {
    authApi.mfaVerify.mockRejectedValue(apiError("Code incorrect.", { errors: { code: ["Code incorrect."] } }));
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "000000");
    await user.click(screen.getByRole("button", { name: "Vérifier" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Code incorrect.");
    expect(location.href).toBe("/admin/login");
    expect(screen.getByLabelText("Code à 6 chiffres")).toBeInTheDocument();
  });

  it("explique le verrouillage après trop de tentatives (429)", async () => {
    authApi.mfaVerify.mockRejectedValue(apiError("Trop de tentatives. Réessayez plus tard.", { status: 429 }));
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "123456");
    await user.click(screen.getByRole("button", { name: "Vérifier" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Trop de tentatives. Réessayez dans 15 minutes.");
  });

  it("revient au mot de passe quand le défi a expiré", async () => {
    authApi.mfaVerify.mockRejectedValue(apiError("La connexion a expiré.", { errors: { challenge: ["La connexion a expiré."] } }));
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "123456");
    await user.click(screen.getByRole("button", { name: "Vérifier" }));
    expect(await screen.findByLabelText("Mot de passe")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("La connexion a expiré. Recommencez depuis le mot de passe.");
  });

  it("accepte un code de récupération à la place du code de l'application", async () => {
    authApi.mfaVerify.mockResolvedValue({ user: { id: "u1" } });
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await user.click(await screen.findByRole("button", { name: "Utiliser un code de récupération" }));
    await user.type(screen.getByLabelText("Code de récupération"), "abcd-efgh-jklm-npqr");
    await user.click(screen.getByRole("button", { name: "Vérifier" }));
    await waitFor(() => expect(authApi.mfaVerify).toHaveBeenCalledWith("challenge-jwt", { recoveryCode: "abcd-efgh-jklm-npqr" }));
    expect(authApi.mfaVerify.mock.calls[0][1]).not.toHaveProperty("code");
    await waitFor(() => expect(location.href).toBe("/admin"));
  });

  it("permet de revenir en arrière pour changer de compte", async () => {
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await user.click(await screen.findByRole("button", { name: "Retour" }));
    expect(await screen.findByLabelText("Mot de passe")).toBeInTheDocument();
  });
});

describe("connexion avec enrôlement obligatoire", () => {
  beforeEach(() => {
    authApi.login.mockResolvedValue({ mfaEnrollmentRequired: true, challenge: "enroll-jwt" });
    authApi.mfaSetup.mockResolvedValue({ secret: TEST_SECRET, otpauthUrl: TEST_OTPAUTH });
    authApi.mfaEnable.mockResolvedValue({ recoveryCodes: TEST_RECOVERY_CODES, user: { id: "u1" } });
  });

  it("exige l'enrôlement avant toute session, puis les codes de récupération, puis ouvre l'administration", async () => {
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    expect(await screen.findByText(/doit être protégé/)).toBeInTheDocument();
    expect(location.href).toBe("/admin/login");

    await user.click(screen.getByRole("button", { name: "Commencer" }));
    await waitFor(() => expect(authApi.mfaSetup).toHaveBeenCalledWith("enroll-jwt"));
    expect(await screen.findByRole("img", { name: "QR code de configuration de la double authentification" })).toBeInTheDocument();
    expect(screen.getByText(TEST_SECRET)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Code à 6 chiffres"), "123456");
    await user.click(screen.getByRole("button", { name: "Activer" }));
    await waitFor(() => expect(authApi.mfaEnable).toHaveBeenCalledWith("123456", "enroll-jwt"));

    expect(await screen.findByRole("heading", { name: "Conservez vos codes de récupération" })).toBeInTheDocument();
    for (const code of TEST_RECOVERY_CODES) expect(screen.getByText(code)).toBeInTheDocument();
    const finish = screen.getByRole("button", { name: "Terminer" });
    expect(finish).toBeDisabled(); // tant que l'utilisateur n'a pas confirmé avoir conservé les codes
    expect(location.href).toBe("/admin/login");

    await user.click(screen.getByLabelText("J'ai conservé ces codes en lieu sûr"));
    await user.click(finish);
    await waitFor(() => expect(location.href).toBe("/admin"));
  });

  it("affiche l'erreur d'un code d'activation incorrect et reste sur l'enrôlement", async () => {
    authApi.mfaEnable.mockRejectedValue(apiError("Code incorrect.", { errors: { code: ["Code incorrect."] } }));
    const user = userEvent.setup();
    render(withProviders(<AdminLogin />));
    await submitPassword(user);
    await user.click(await screen.findByRole("button", { name: "Commencer" }));
    await user.type(await screen.findByLabelText("Code à 6 chiffres"), "000000");
    await user.click(screen.getByRole("button", { name: "Activer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Code incorrect.");
    expect(screen.queryByRole("heading", { name: "Conservez vos codes de récupération" })).not.toBeInTheDocument();
  });
});
