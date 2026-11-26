// Intermediario para consultar DNI (RENIEC) y RUC (SUNAT) en Decolecta sin exponer el token.
// Se publica como Cloudflare Worker (plan gratis).
//
// Configuración en Cloudflare (Worker > Settings > Variables and Secrets):
//   DECOLECTA_TOKEN  (tipo Secret)  -> tu token de Decolecta (sk_...)
//   ORIGENES         (tipo Text)    -> dominios que pueden usarlo, separados por coma.
//                                     Ej: https://envios.luxuryskincars.com,https://kriikett.github.io
//                                     Vacío = acepta cualquiera (solo para pruebas).
//
// Uso desde el formulario:
//   GET /?dni=12345678     -> { "ok": true, "nombre": "JUAN CARLOS PEREZ GARCIA" }
//   GET /?ruc=20123456789  -> { "ok": true, "ruc": "...", "razonSocial": "...", "estado": "ACTIVO",
//                               "condicion": "HABIDO", "direccion": "..." }
//   Error:                    { "ok": false, "error": "..." }

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const permitidos = (env.ORIGENES || "").split(",").map(s => s.trim()).filter(Boolean);
    const origenOk = permitidos.length === 0 || permitidos.includes(origin);

    const cors = {
      "Access-Control-Allow-Origin": origenOk ? (origin || "*") : "null",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    const json = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return json({ ok: false, error: "metodo" }, 405);
    if (!origenOk) return json({ ok: false, error: "origen no permitido" }, 403);
    if (!env.DECOLECTA_TOKEN) return json({ ok: false, error: "falta token" }, 500);

    const params = new URL(request.url).searchParams;
    const dni = params.get("dni");
    const ruc = params.get("ruc");
    const consultar = url => fetch(url, {
      headers: { Authorization: "Bearer " + env.DECOLECTA_TOKEN, Accept: "application/json" },
    });
    const noEncontrado = s => s === 400 || s === 404 || s === 422;

    // ---- RUC (SUNAT) ----
    if (ruc !== null) {
      if (!/^(10|15|17|20)\d{9}$/.test(ruc)) return json({ ok: false, error: "ruc invalido" }, 400);
      const r = await consultar("https://api.decolecta.com/v1/sunat/ruc?numero=" + ruc);
      if (noEncontrado(r.status)) return json({ ok: false, error: "no encontrado" }, 404);
      if (!r.ok) return json({ ok: false, error: "servicio " + r.status }, 502);
      const d = await r.json();
      if (!d.razon_social) return json({ ok: false, error: "no encontrado" }, 404);
      return json({
        ok: true,
        ruc: d.numero_documento || ruc,
        razonSocial: d.razon_social,
        estado: d.estado || "",
        condicion: d.condicion || "",
        direccion: (d.direccion || "").trim(),
      });
    }

    // ---- DNI (RENIEC) ----
    if (!/^\d{8}$/.test(dni || "")) return json({ ok: false, error: "dni invalido" }, 400);
    const r = await consultar("https://api.decolecta.com/v1/reniec/dni?numero=" + dni);
    if (noEncontrado(r.status)) return json({ ok: false, error: "no encontrado" }, 404);
    if (!r.ok) return json({ ok: false, error: "servicio " + r.status }, 502);
    const d = await r.json();
    const nombre = [d.first_name, d.first_last_name, d.second_last_name].filter(Boolean).join(" ").trim()
      || d.full_name || "";
    if (!nombre) return json({ ok: false, error: "no encontrado" }, 404);
    // Solo se devuelve el nombre (no otros datos personales)
    return json({ ok: true, nombre });
  },
};
