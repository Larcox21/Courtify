import { describe, expect, it } from "vitest";
import { grupoDeIp } from "./ip.js";

describe("grupoDeIp (con qué nombre se cuentan los intentos)", () => {
  it("IPv4: la dirección tal cual, también en la forma ::ffff:", () => {
    expect(grupoDeIp("203.0.113.7")).toBe("203.0.113.7");
    expect(grupoDeIp("::ffff:203.0.113.7")).toBe("203.0.113.7");
  });

  it("IPv6: todas las direcciones del mismo bloque /64 cuentan como una sola", () => {
    const bloque = "2001:db8:abcd:12::/64";
    expect(grupoDeIp("2001:db8:abcd:12::1")).toBe(bloque);
    expect(grupoDeIp("2001:db8:abcd:12:ffff:ffff:ffff:ffff")).toBe(bloque);
    expect(grupoDeIp("2001:0DB8:ABCD:0012:1:2:3:4")).toBe(bloque);
    expect(grupoDeIp("2001:db8:abcd:13::1")).not.toBe(bloque);
  });

  it("IPv6 con ceros abreviados o con zona", () => {
    expect(grupoDeIp("::1")).toBe("0:0:0:0::/64");
    expect(grupoDeIp("2001:db8::")).toBe("2001:db8:0:0::/64");
    expect(grupoDeIp("fe80::1%eth0")).toBe("fe80:0:0:0::/64");
  });

  it("un texto que no es IP se deja igual", () => {
    expect(grupoDeIp("desconocida")).toBe("desconocida");
  });
});
