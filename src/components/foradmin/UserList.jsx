"use client";
import React, { useState, useEffect } from "react";
import { getUsers, deleteUser } from "@/api/users";
import { useNotify } from "@/hooks/useNotify";


export default function UserList({ onAdd, onEdit, refreshKey = 0 }) {
    const notify = useNotify();
    const [users, setUsers] = useState([]);
    const [reloadKey, setReloadKey] = useState(0);
    const [busyId, setBusyId] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const loadUsersSafe = async () => {
            try {
                const response = await getUsers();
                if (isMounted) {
                    setUsers(response.data);
                }
            } catch (error) {
                console.error("ERROR AXIOS:", error);
            }
        };

        loadUsersSafe();

        return () => {
            isMounted = false;
        };
    }, [refreshKey, reloadKey]);

    const handleDeactivate = async (user) => {
        const ok = window.confirm(
            `¿Desactivar al usuario "${user.username}"? El registro se conserva en la base de datos y podrás reactivarlo editándolo.`
        );
        if (!ok) return;

        try {
            setBusyId(user.id);
            await deleteUser(user.id);
            notify.success("Usuario desactivado. El registro se conservó.");
            setReloadKey((k) => k + 1);
        } catch (error) {
            console.error("Error desactivando usuario:", error.response?.data || error);
            notify.error(error.response?.data?.detail || "No se pudo desactivar el usuario.");
        } finally {
            setBusyId(null);
        }
    };


     return (
    <div className="mt-8 container mx-auto px-4">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-semibold text-gray-800">Lista de usuarios</h1>
          <p className="text-sm text-gray-500">Cuentas de acceso al sistema y su estado.</p>
        </div>

        <button
            onClick={onAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg shadow transition duration-300"
          >
            Nuevo usuario +
          </button>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
        <table className="min-w-full text-sm text-gray-700">
          <thead className="bg-gray-100 text-gray-500 uppercase text-xs border-b">
            <tr>
              <th className="px-6 py-4 text-left">No</th>
              <th className="px-6 py-4 text-left">Usuario</th>
              <th className="px-6 py-4 text-left">Correo</th>
              <th className="px-6 py-4 text-left">Estado</th>
              <th className="px-6 py-4 text-center">Acciones</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {users.map((user, index) => (
              <tr
                key={user.id}
                className="hover:bg-gray-50 transition"
              >
                <td className="px-6 py-4">{index + 1}</td>

                <td className="px-6 py-4 font-medium">
                  {user.username}
                </td>

                <td className="px-6 py-4 text-gray-500">
                  {user.email}
                </td>

                {/* Status */}
                <td className="px-6 py-4">
                  {user.is_active ? (
                    <span className="px-4 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                      Activo
                    </span>
                  ) : (
                    <span className="px-4 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">
                      Inactivo
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="px-4 py-4 text-center">
                  <div className="flex justify-center gap-2">
                    {/* Editar */}
                    <button
                      onClick={() => onEdit(user.id)}
                      className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg shadow-sm transition"
                      title="Editar usuario"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>

                    {/* Desactivar */}
                    <button
                      onClick={() => handleDeactivate(user)}
                      disabled={busyId === user.id || !user.is_active}
                      className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40"
                      title="Desactivar usuario"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-6 text-center text-gray-500">
                  No hay usuarios registrados.
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>
  );

}