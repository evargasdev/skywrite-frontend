"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import * as yup from "yup";

const loginSchema = yup.object({
  email: yup.string().email("Escribe un correo válido.").max(255).required("Escribe tu correo."),
  password: yup
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .max(255)
    .required("Escribe tu contraseña."),
});

const registerSchema = loginSchema.shape({
  name: yup.string().trim().min(1, "Escribe tu nombre.").max(255).required("Escribe tu nombre."),
  phoneNumber: yup
    .string()
    .trim()
    .min(7, "Escribe un número telefónico válido.")
    .max(14, "El número telefónico no puede tener más de 14 caracteres.")
    .required("Escribe tu número telefónico."),
  confirmation: yup
    .string()
    .oneOf([yup.ref("password")], "Las contraseñas no coinciden.")
    .required("Confirma tu contraseña."),
});

export type AuthMode = "login" | "register";

function getErrorMessage(value: unknown): string | null {
  if (!value || typeof value !== "object" || !("message" in value)) return null;
  return String(value.message);
}

export function useAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      if (mode === "register") {
        await registerSchema.validate(
          { name, phoneNumber, email, password, confirmation },
          { abortEarly: true },
        );
      } else {
        await loginSchema.validate({ email, password }, { abortEarly: true });
      }
    } catch (validationError) {
      if (validationError instanceof yup.ValidationError) {
        setError(validationError.errors[0] ?? "Revisa los datos ingresados.");
        return;
      }
      throw validationError;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(
          mode === "register"
            ? { name: name.trim(), phoneNumber: phoneNumber.trim(), email, password }
            : { email, password },
        ),
      });
      const result: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(getErrorMessage(result) ?? "No se pudo completar la solicitud.");
        return;
      }

      router.refresh();
    } catch {
      setError("No se pudo conectar con el servicio de autenticación.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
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
  };
}
