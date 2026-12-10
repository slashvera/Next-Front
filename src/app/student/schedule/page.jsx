"use client";
import React from "react";

const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
const hours = [
  "7:00 - 8:00",
  "8:00 - 9:00",
  "9:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "1:00 - 2:00",
  "2:00 - 3:00",
  "3:00 - 4:00",
];

export default function ScheduleTable() {
  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4 text-center">Horario de Clases</h2>
      <div className="overflow-x-auto">
        <table className="table-auto border-collapse border border-gray-300 w-full text-sm text-center">
          <thead>
            <tr className="bg-blue-600 text-white">
              <th className="border border-gray-300 px-4 py-2">Hora</th>
              {days.map((day, index) => (
                <th key={index} className="border border-gray-300 px-4 py-2">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hours.map((hour, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-blue-100">
                <td className="border border-gray-300 px-4 py-2 font-semibold">
                  {hour}
                </td>
                {days.map((_, colIndex) => (
                  <td
                    key={colIndex}
                    className="border border-gray-300 px-4 py-2 text-gray-500"
                  >
                    {/* Aquí luego se insertará la clase */}
                    -
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
