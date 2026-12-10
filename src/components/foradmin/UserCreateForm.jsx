"use client";
import { useForm, useWatch } from "react-hook-form";
import { createUser } from "@/api/users";
import { useRouter } from "next/navigation";
import { useNotify } from "@/hooks/useNotify";

export default function UserCreateForm({ onClose, onSuccess }) {
  const router = useRouter();
  const notify = useNotify();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      username: "",
      password: "",
      confirm_password: "", // snake_case to match serializer
      email: "",
      is_active: false,
      is_superuser: false,
    },
  });

  const password = useWatch({ control, name: "password" });
  const isActive = useWatch({ control, name: "is_active" });
  const isSuperuser = useWatch({ control, name: "is_superuser" });

  //=== Enviar formulario ===//
  const onSubmit = async (data) => {
    try {
      await createUser(data); // send confirm_password too
      onClose?.();
      router.refresh();
      notify.success("Usuario creado exitosamente");
    } catch (error) {
      console.error("Error response:", error.response?.data);
      notify.error("Error al crear usuario");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full space-y-4 shadow-lg rounded-lg p-6 bg-white"
    >
      <h1 className="text-2xl font-bold text-center mb-6">Nuevo Usuario</h1>

      {/* Username */}
      <div>
        <label className="block text-sm font-bold mb-1">Username</label>
        <input
          {...register("username", { required: "Usuario requerido" })}
          className="w-full border rounded px-3 py-2"
        />
        {errors.username && (
          <p className="text-red-500 text-sm">{errors.username.message}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <label className="block text-sm font-bold mb-1">Password</label>
        <input
          type="password"
          {...register("password", {
            required: "ContraseÃ±a requerida",
            minLength: { value: 8, message: "MÃ­nimo 8 caracteres" },
            pattern: {
              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/,
              message:
                "Debe incluir mayÃºscula, minÃºscula, nÃºmero y carÃ¡cter especial",
            },
          })}
          className="w-full border rounded px-3 py-2"
        />
        {errors.password && (
          <p className="text-red-500 text-sm">{errors.password.message}</p>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="block text-sm font-bold mb-1">Confirm Password</label>
        <input
          type="password"
          {...register("confirm_password", {
            validate: (value) =>
              value === password || "Las contraseÃ±as no coinciden",
          })}
          className="w-full border rounded px-3 py-2"
        />
        {errors.confirm_password && (
          <p className="text-red-500 text-sm">
            {errors.confirm_password.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-bold mb-1">Email</label>
        <input
          type="email"
          {...register("email")}
          className="w-full border rounded px-3 py-2"
        />
      </div>

      {/* Activo */}
      <div className="flex items-center gap-3 bg-gray-50 p-3 rounded">
        <input type="checkbox" {...register("is_active")} className="w-5 h-5" />
        <span
          className={`text-xs font-bold px-2 py-1 rounded ${
            isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}
        >
          {isActive ? "ACTIVO" : "INACTIVO"}
        </span>
      </div>

      {/* Superuser (optional, only if admin) */}
      <div className="flex items-center gap-3 bg-gray-50 p-3 rounded">
        <input
          type="checkbox"
          {...register("is_superuser")}
          className="w-5 h-5"
        />
        <span
          className={`text-xs font-bold px-2 py-1 rounded ${
            isSuperuser
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {isSuperuser ? "SUPERUSUARIO" : "NO SUPERUSUARIO"}
        </span>
      </div>

      {/* Botones */}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded w-full"
        >
          {isSubmitting ? "Guardando..." : "Guardar"}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded w-full"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

