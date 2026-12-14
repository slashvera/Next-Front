"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Monta su contenido directamente en `body` bajo `#print-root`. En pantalla
 * permanece oculto; al imprimir, `@media print` oculta el resto de la app y
 * deja visible únicamente este nodo, de modo que el PDF contiene solo el
 * documento y nunca el sidebar, el header ni los filtros.
 */
export default function PrintPortal({ children }) {
  const [host, setHost] = useState(null);

  useEffect(() => {
    let node = document.getElementById("print-root");
    if (!node) {
      node = document.createElement("div");
      node.id = "print-root";
      document.body.appendChild(node);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHost(node);
  }, []);

  return host ? createPortal(children, host) : null;
}
