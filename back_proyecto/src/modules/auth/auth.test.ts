import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../../db/conexion.js";
import { reiniciarBase } from "../../db/pruebas/ayudantes.js";
import { sesiones, usuarios } from "../../db/schema.js";
import {
  CONTRASENAS_PRUEBA,
  api,
  cookieDe,
  crearUsuariosDePrueba,
  esperarError,
  iniciarSesionComo,
} from "../../shared/pruebas-http.js";

beforeEach(async () => {
  await reiniciarBase();
  await crearUsuariosDePrueba();
});

const login = (correo: string, password: string) => api().post("/api/auth/login").send({ correo, password });

describe("POST /api/auth/login", () => {
  it("con datos correctos devuelve el usuario, el token CSRF y una cookie segura", async () => {
    const respuesta = await login("encargado@reservas.example", CONTRASENAS_PRUEBA.encargado);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario).toMatchObject({ rol: "encargado", sede: { id: 1, nombre: "La Bombonera" } });
    expect(respuesta.body.csrfToken).toEqual(expect.any(String));
    expect(respuesta.text).not.toMatch(/password|hash/i);

    const cookie = String(respuesta.headers["set-cookie"]);
    expect(cookie).toMatch(/^sesion=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Lax/);
  });

  it("acepta el correo con mayúsculas y espacios", async () => {
    expect((await login("  ADMIN@reservas.example ", CONTRASENAS_PRUEBA.admin)).status).toBe(200);
  });

  it("responde el mismo 401 si la contraseña está mal o si el correo no existe", async () => {
    const malaContrasena = await login("admin@reservas.example", "no-es-esta");
    const correoInexistente = await login("nadie@reservas.example", "no-es-esta");
    esperarError(malaContrasena, 401, "CREDENCIALES_INVALIDAS");
    expect(correoInexistente.body).toEqual(malaContrasena.body);
  });

  it("guarda las contraseñas y los tokens con hash, nunca en texto", async () => {
    const respuesta = await login("admin@reservas.example", CONTRASENAS_PRUEBA.admin);
    const token = cookieDe(respuesta).replace("sesion=", "");

    const [usuario] = await db.select({ hash: usuarios.password_hash }).from(usuarios);
    const [sesion] = await db.select({ hash: sesiones.token_hash }).from(sesiones);
    expect(usuario?.hash).toMatch(/^\$2[aby]\$/); // formato de bcrypt
    expect(usuario?.hash).not.toContain(CONTRASENAS_PRUEBA.admin);
    expect(sesion?.hash).not.toBe(token);
  });

  it("después de 10 intentos responde 429, aunque la contraseña sea correcta", async () => {
    for (let i = 0; i < 10; i++) {
      await login("admin@reservas.example", "intento-equivocado");
    }
    esperarError(await login("admin@reservas.example", CONTRASENAS_PRUEBA.admin), 429, "DEMASIADOS_INTENTOS");
  });

  it("rechaza (403) un login enviado desde otro sitio", async () => {
    const respuesta = await api()
      .post("/api/auth/login")
      .set("Origin", "https://sitio-malicioso.example")
      .send({ correo: "admin@reservas.example", password: CONTRASENAS_PRUEBA.admin });
    esperarError(respuesta, 403, "PROHIBIDO");
  });
});

describe("GET /api/auth/sesion", () => {
  it("con la cookie devuelve quién está conectado", async () => {
    const { cookie, csrf } = await iniciarSesionComo("admin");
    const respuesta = await api().get("/api/auth/sesion").set("Cookie", cookie);
    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({ usuario: { rol: "admin", sede: null }, csrfToken: csrf });
  });

  it("sin cookie o con una cookie inventada responde 401", async () => {
    esperarError(await api().get("/api/auth/sesion"), 401, "SIN_SESION");
    esperarError(await api().get("/api/auth/sesion").set("Cookie", "sesion=inventada"), 401, "SIN_SESION");
  });

  it("una sesión vencida ya no sirve", async () => {
    const { cookie } = await iniciarSesionComo("admin");
    await db.update(sesiones).set({ expira_en: new Date(Date.now() - 1000) });
    esperarError(await api().get("/api/auth/sesion").set("Cookie", cookie), 401, "SIN_SESION");
  });
});

describe("POST /api/auth/logout", () => {
  it("sin el token CSRF responde 403 y la sesión sigue viva", async () => {
    const { cookie } = await iniciarSesionComo("admin");
    esperarError(await api().post("/api/auth/logout").set("Cookie", cookie), 403, "PROHIBIDO");
    expect((await api().get("/api/auth/sesion").set("Cookie", cookie)).status).toBe(200);
  });

  it("con el token CSRF cierra la sesión: la cookie deja de servir", async () => {
    const { cookie, csrf } = await iniciarSesionComo("admin");
    const respuesta = await api().post("/api/auth/logout").set("Cookie", cookie).set("X-CSRF-Token", csrf);
    expect(respuesta.status).toBe(204);
    expect(String(respuesta.headers["set-cookie"])).toMatch(/sesion=;/);
    esperarError(await api().get("/api/auth/sesion").set("Cookie", cookie), 401, "SIN_SESION");
  });
});
