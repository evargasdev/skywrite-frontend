"use client";

import { Button, Label, TextInput } from "flowbite-react";
import { useAuthForm } from "@/hooks/auth/use-auth-form";
import { useToastMessage } from "@/hooks/shared/use-toast-message";
import { ui } from "@/lib/ui";

export function LoginForm() {
  const {
    mode,
    name,
    email,
    password,
    confirmation,
    error,
    isSubmitting,
    setName,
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
            <TextInput
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              id="password"
              maxLength={255}
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Contraseña"
              required
              type="password"
              value={password}
            />
          </div>
          {mode === "register" && (
            <div className={ui("form-field")}>
              <Label className={ui("field-label")} htmlFor="confirmation">Confirmar contraseña</Label>
              <TextInput
                autoComplete="new-password"
                id="confirmation"
                maxLength={255}
                minLength={8}
                onChange={(event) => setConfirmation(event.target.value)}
                placeholder="Confirmar contraseña"
                required
                type="password"
                value={confirmation}
              />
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
