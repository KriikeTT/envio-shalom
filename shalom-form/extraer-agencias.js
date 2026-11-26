// Ejecutar en https://pro.shalom.pe/registroindividual con la sesión iniciada.
// Devuelve un JSON con las agencias Shalom habilitadas como destino
// (mismo filtro que usa Shalom Pro: destino = 1 y ter_habilitado_OS = 1).
// Formato de cada fila: [departamento, provincia, distrito, nombre, dirección, horario]
//
// Desde nov-2026 Shalom Pro usa la API /api/v1/... (Laravel Sanctum): la petición necesita
// la cookie de sesión y el encabezado X-XSRF-TOKEN tomado de la cookie XSRF-TOKEN.
(async () => {
  const xsrf = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
  const r = await fetch("/api/v1/envia_ya/terminals", {
    method: "POST",
    credentials: "include",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "X-XSRF-TOKEN": xsrf,
    },
    body: "{}",
  });
  if (!r.ok) throw new Error("Shalom Pro respondió " + r.status + " (¿sesión cerrada?)");
  const j = await r.json();
  const limpio = s => String(s || "").replace(/\s+/g, " ").trim();
  const filas = j.Map
    .filter(t => +t.destino === 1 && +t.ter_habilitado_OS === 1)
    .map(t => [
      limpio(t.departamento),
      limpio(t.provincia),
      limpio(t.zona),
      limpio(t.lugar_over).toUpperCase(),
      limpio(t.direccion),
      limpio(t.hora_atencion),
    ]);
  return JSON.stringify(filas);
})()
