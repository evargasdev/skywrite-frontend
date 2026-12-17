"use client";

import { useState } from "react";
import { Button, Label, TextInput } from "flowbite-react";
import { useAuthForm } from "@/hooks/auth/use-auth-form";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ui } from "@/lib/ui";

export function LoginForm() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const {
    mode,
    name,
    phoneNumber,
    email,
    password,
    confirmation,
    error,
    isSubmitting,
    setName,
    setPhoneNumber,
    setEmail,
    setPassword,
    setConfirmation,
    changeMode,
    submit,
  } = useAuthForm();
  useToastMessage(error);

  return (
    <main className={ui("auth-page")}>
      <section className={ui("auth-card")} aria-labelledby="auth-title">
        <div className={ui("auth-switch")} role="tablist" aria-label="Acceso">
          <button
            aria-selected={mode === "login"}
            className={ui("auth-switch-button", mode === "login" && "auth-switch-button-active")}
            onClick={() => changeMode("login")}
            role="tab"
            type="button"
          >
            Iniciar sesión
          </button>
          <button
            aria-selected={mode === "register"}
            className={ui("auth-switch-button", mode === "register" && "auth-switch-button-active")}
            onClick={() => changeMode("register")}
            role="tab"
            type="button"
          >
            Registrarme
          </button>
        </div>

        <h1 className={ui("auth-heading")} id="auth-title">
          {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
        </h1>

        <form className={ui("auth-form")} onSubmit={submit}>
          {mode === "register" && (
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="name">Nombre</Label>
              <TextInput
                autoComplete="name"
                id="name"
                maxLength={255}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nombre"
                required
                value={name}
              />
            </div>
          )}
          {mode === "register" && (
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="phone-number">Número telefónico</Label>
              <TextInput
                autoComplete="tel"
                id="phone-number"
                maxLength={14}
                minLength={7}
                onChange={(event) => setPhoneNumber(event.target.value)}
                placeholder="Número telefónico"
                required
                type="tel"
                value={phoneNumber}
              />
            </div>
          )}
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="email">Correo electrónico</Label>
            <TextInput
              autoComplete="username"
              id="email"
              maxLength={255}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="correo@ejemplo.com"
              required
              type="email"
              value={email}
            />
          </div>
          <div className={ui("form-field")}>
            <Label className={ui("field-label")} htmlFor="password">Contraseña</Label>
            <div className={ui("password-field")}>
              <TextInput
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                id="password"
                maxLength={255}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Contraseña"
                required
                type={isPasswordVisible ? "text" : "password"}
                value={password}
              />
              <PasswordVisibilityToggle
                isVisible={isPasswordVisible}
                onToggle={() => setIsPasswordVisible((visible) => !visible)}
              />
            </div>
          </div>
          {mode === "register" && (
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="confirmation">Confirmar contraseña</Label>
              <div className={ui("password-field")}>
                <TextInput
                  autoComplete="new-password"
                  id="confirmation"
                  maxLength={255}
                  minLength={8}
                  onChange={(event) => setConfirmation(event.target.value)}
                  placeholder="Confirmar contraseña"
                  required
                  type={isConfirmationVisible ? "text" : "password"}
                  value={confirmation}
                />
                <PasswordVisibilityToggle
                  isVisible={isConfirmationVisible}
                  onToggle={() => setIsConfirmationVisible((visible) => !visible)}
                />
              </div>
            </div>
          )}

          <Button className={ui("full-button")} disabled={isSubmitting} type="submit">
            {isSubmitting
              ? "Procesando..."
              : mode === "login" ? "Entrar" : "Crear cuenta"}
          </Button>
        </form>
      </section>
    </main>
  );
}

function PasswordVisibilityToggle({
  isVisible,
  onToggle,
}: {
  isVisible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      aria-label={isVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
      aria-pressed={isVisible}
      className={ui("password-toggle")}
      onClick={onToggle}
      type="button"
    >
      <svg
        aria-hidden="true"
        fill="none"
        height="20"
        viewBox="0 0 24 24"
        width="20"
      >
        {isVisible ? (
          <>
            <path
              d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
            <path
              d="M9.9 5.2A10.7 10.7 0 0112 5c5.2 0 8.8 4.1 10 7a11.8 11.8 0 01-3 4.1M6.2 6.2A12.6 12.6 0 002 12c1.2 2.9 4.8 7 10 7 1.1 0 2.1-.2 3-.5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </>
        ) : (
          <>
            <path
              d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
            <circle
              cx="12"
              cy="12"
              r="3"
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </>
        )}
      </svg>
    </button>
  );
}
