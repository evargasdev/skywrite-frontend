import * as yup from "yup";
import { saveSession } from "@/lib/auth/session.server";
import { USER_ROLES, type AppSession } from "@/lib/auth/types";
import { registerWithBackend } from "@/lib/backend/auth";
import { BackendApiError } from "@/lib/backend/client";
import { hasSameOrigin, jsonError } from "@/lib/bff/security";

const registerSchema = yup.object({
  name: yup.string().trim().min(1, "Escribe tu nombre.").max(255).required("Escribe tu nombre."),
  phoneNumber: yup
    .string()
    .trim()
    .min(7, "Escribe un número telefónico válido.")
    .max(14, "El número telefónico no puede tener más de 14 caracteres.")
    .required("Escribe tu número telefónico."),
  email: yup.string().email("Escribe un correo válido.").max(255).required("Escribe tu correo."),
  password: yup
    .string()
    .min(8, "Usa al menos 8 caracteres.")
    .max(255)
    .required("Escribe tu contraseña."),
});

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) return jsonError("Origen no permitido.", 403);

  const body: unknown = await request.json().catch(() => null);
  let parsed: yup.InferType<typeof registerSchema>;
  try {
    parsed = await registerSchema.validate(body, { abortEarly: true });
  } catch (error) {
    if (!(error instanceof yup.ValidationError)) throw error;
    return Response.json(
      { message: error.errors[0] ?? "Revisa los datos." },
      { status: 400 },
    );
  }

  try {
    const response = await registerWithBackend(
      parsed.name,
      parsed.phoneNumber,
      parsed.email,
      parsed.password,
    );
    if (
      !response.user ||
      typeof response.user.id !== "string" ||
      typeof response.user.email !== "string" ||
      !USER_ROLES.includes(response.user.role) ||
      typeof response.accessToken !== "string" ||
      typeof response.refreshToken !== "string"
    ) {
      return jsonError("La respuesta de registro no es válida.", 502);
    }

    const session: AppSession = {
      user: {
        id: response.user.id,
        email: response.user.email,
        role: response.user.role,
      },
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    };
    await saveSession(session);

    return Response.json(
      { user: session.user },
      { status: 201, headers: { "cache-control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof BackendApiError) {
      const status = error.status >= 400 && error.status < 500 ? error.status : 502;
      return jsonError(error.message, status);
    }

    return jsonError("No se pudo completar el registro.", 502);
  }
}