"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { getStudent, createStudent, updateStudent, getStudents } from "@/api/students";
import { getTutors } from "@/api/tutors";
import { getUsers } from "@/api/users";
import { useNotify } from "@/hooks/useNotify";
import { useDirtyClose } from "@/hooks/useDirtyClose";
import { applyServerErrors } from "@/lib/formErrors";
import FormStepper from "@/components/ui/FormStepper";
import FormSection from "@/components/ui/FormSection";
import FormActions from "@/components/ui/FormActions";
import FormAlert from "@/components/ui/FormAlert";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import CheckboxCard from "@/components/ui/CheckboxCard";
import SearchSelect from "@/components/ui/SearchSelect";

const STEPS = ["Datos personales", "Contacto y cuenta"];
const STEP_FIELDS = {
  1: ["first_name", "last_name", "gender", "fecha_nac"],
  2: ["correo_std", "city_std", "user"],
};

const CIUDADES = [
  "Managua",
  "Masaya",
  "Granada",
  "León",
  "Chinandega",
  "Estelí",
  "Matagalpa",
  "Jinotega",
  "Rivas",
  "Jinotepe",
  "Juigalpa",
  "Ocotal",
  "Somoto",
  "Bluefields",
  "Tipitapa",
  "Ciudad Sandino",
];

export default function StudentForm({ studentId, onClose, onSuccess }) {
  const notify = useNotify();
  const [step, setStep] = useState(1);
  const [formError, setFormError] = useState(null);
  const [users, setUsers] = useState([]);
  const [takenUserIds, setTakenUserIds] = useState(new Set());
  const [currentUser, setCurrentUser] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    trigger,
    setError,
    getFieldState,
    setFocus,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      correo_std: "",
      fecha_nac: "",
      city_std: "",
      gender: "",
      user: "",
      is_active: true,
    },
    mode: "onTouched",
  });

  const isActive = useWatch({ control, name: "is_active" });
  const handleClose = useDirtyClose(isDirty, onClose);

  useEffect(() => {
    let active = true;

    const loadRelations = async () => {
      try {
        const [usersRes, studentsRes, tutorsRes] = await Promise.all([
          getUsers(),
          getStudents(),
          getTutors(),
        ]);
        if (!active) return;

        setUsers(usersRes.data || []);

        const taken = new Set();
        (studentsRes.data || []).forEach((student) => {
          if (student.user != null) taken.add(Number(student.user));
        });
        (tutorsRes.data || []).forEach((tutor) => {
          if (tutor.user != null) taken.add(Number(tutor.user));
        });
        setTakenUserIds(taken);
      } catch (error) {
        console.error("Error cargando cuentas y perfiles", error);
      }
    };

    loadRelations();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!studentId) return;

    const loadStudent = async () => {
      try {
        const response = await getStudent(studentId);
        reset({
          first_name: response.data.first_name || "",
          last_name: response.data.last_name || "",
          correo_std: response.data.correo_std || "",
          fecha_nac: response.data.fecha_nac || "",
          city_std: response.data.city_std || "",
          gender: response.data.gender || "",
          user: response.data.user ?? "",
          is_active: response.data.is_active ?? true,
        });
        setCurrentUser(response.data.user ?? null);
      } catch (error) {
        console.error("Error cargando estudiante", error);
        notify.error("No se pudo cargar el estudiante.");
      }
    };

    loadStudent();
  }, [studentId, reset, notify]);

  const userOptions = useMemo(() => {
    const taken = new Set(takenUserIds);
    if (currentUser != null) taken.delete(Number(currentUser));

    return users.map((user) => {
      const isTaken = taken.has(Number(user.id));
      return {
        value: String(user.id),
        label: user.username,
        hint: [user.email, isTaken ? "Ya vinculada a otro perfil" : "Disponible"]
          .filter(Boolean)
          .join(" · "),
        searchText: user.email || "",
        disabled: isTaken,
      };
    });
  }, [users, takenUserIds, currentUser]);

  const nextStep = async () => {
    setFormError(null);
    const fields = STEP_FIELDS[step];
    const valid = await trigger(fields);
    if (valid) {
      setStep((current) => Math.min(current + 1, STEPS.length));
      return;
    }
    const firstInvalid = fields.find((name) => getFieldState(name).invalid);
    if (firstInvalid) setFocus(firstInvalid);
  };

  const onSubmit = async (data) => {
    setFormError(null);
    const payload = {
      ...data,
      user: data.user ? Number(data.user) : null,
      correo_std: data.correo_std?.trim() || null,
      fecha_nac: data.fecha_nac || null,
      city_std: data.city_std?.trim() || null,
      gender: data.gender || null,
    };

    try {
      if (studentId) {
        await updateStudent(studentId, payload);
        notify.success("Estudiante actualizado correctamente.");
      } else {
        await createStudent(payload);
        notify.success("Estudiante registrado correctamente.");
      }
      onSuccess?.();
      onClose?.();
    } catch (error) {
      const { message, fieldKeys } = applyServerErrors(
        error,
        setError,
        "No se pudo guardar el estudiante. Revisa los datos."
      );
      setFormError(message);
      if (fieldKeys.some((key) => STEP_FIELDS[1].includes(key))) setStep(1);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <FormStepper
        steps={STEPS}
        currentStep={step}
        onStepClick={(target) => {
          setFormError(null);
          setStep(target);
        }}
      />

      <FormAlert message={formError} />

      {step === 1 ? (
        <FormSection
          title="Identidad del estudiante"
          description="Datos que aparecerán en listas, actas y reportes."
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Nombre"
              htmlFor="first_name"
              required
              error={errors.first_name?.message}
            >
              <Input
                id="first_name"
                placeholder="Ej. Juan"
                autoComplete="given-name"
                invalid={Boolean(errors.first_name)}
                {...register("first_name", { required: "El nombre es obligatorio" })}
              />
            </Field>

            <Field
              label="Apellido"
              htmlFor="last_name"
              required
              error={errors.last_name?.message}
            >
              <Input
                id="last_name"
                placeholder="Ej. Pérez"
                autoComplete="family-name"
                invalid={Boolean(errors.last_name)}
                {...register("last_name", { required: "El apellido es obligatorio" })}
              />
            </Field>

            <Field
              label="Género"
              htmlFor="gender"
              required
              error={errors.gender?.message}
            >
              <Select
                id="gender"
                invalid={Boolean(errors.gender)}
                {...register("gender", { required: "Selecciona un género" })}
              >
                <option value="">Selecciona una opción</option>
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
                <option value="O">Otro</option>
              </Select>
            </Field>

            <Field
              label="Fecha de nacimiento"
              htmlFor="fecha_nac"
              hint="Opcional. Se usa para estadísticas por edad."
              error={errors.fecha_nac?.message}
            >
              <Input id="fecha_nac" type="date" {...register("fecha_nac")} />
            </Field>
          </div>
        </FormSection>
      ) : (
        <FormSection
          title="Contacto y acceso"
          description="Correo de contacto y cuenta de acceso al sistema."
          className="mt-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Correo electrónico"
              htmlFor="correo_std"
              required
              error={errors.correo_std?.message}
            >
              <Input
                id="correo_std"
                type="email"
                autoComplete="email"
                placeholder="juan.perez@correo.com"
                invalid={Boolean(errors.correo_std)}
                {...register("correo_std", {
                  required: "El correo es obligatorio",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Ingresa un correo válido",
                  },
                })}
              />
            </Field>

            <Field
              label="Ciudad"
              htmlFor="city_std"
              hint="Escribe o elige una ciudad de la lista."
              error={errors.city_std?.message}
            >
              <Input
                id="city_std"
                list="ciudades-nicaragua"
                placeholder="Ej. Managua"
                {...register("city_std")}
              />
              <datalist id="ciudades-nicaragua">
                {CIUDADES.map((ciudad) => (
                  <option key={ciudad} value={ciudad} />
                ))}
              </datalist>
            </Field>

            <Field
              label="Cuenta vinculada"
              htmlFor="user"
              required
              className="sm:col-span-2"
              hint="La cuenta se crea en Usuarios. Las cuentas ya vinculadas aparecen bloqueadas."
              error={errors.user?.message}
            >
              <Controller
                control={control}
                name="user"
                rules={{ required: "Selecciona un usuario" }}
                render={({ field }) => (
                  <SearchSelect
                    id="user"
                    value={field.value ?? ""}
                    onChange={(value) => field.onChange(value === "" ? "" : Number(value))}
                    onBlur={field.onBlur}
                    options={userOptions}
                    placeholder="Selecciona la cuenta de acceso"
                    searchPlaceholder="Buscar por usuario o correo..."
                    emptyMessage="No hay cuentas disponibles. Crea una en Usuarios."
                    invalid={Boolean(errors.user)}
                  />
                )}
              />
            </Field>
          </div>

          <div className="mt-4">
            <CheckboxCard
              id="is_active"
              label="Estudiante activo"
              hint="Desactívalo si ya no debe aparecer como estudiante vigente."
              checked={isActive}
              {...register("is_active")}
            />
          </div>
        </FormSection>
      )}

      <FormActions
        onCancel={handleClose}
        onBack={step > 1 ? () => setStep((current) => current - 1) : undefined}
        onNext={nextStep}
        isLast={step === STEPS.length}
        isSubmitting={isSubmitting}
        submitLabel={studentId ? "Guardar cambios" : "Crear estudiante"}
      />
    </form>
  );
}
