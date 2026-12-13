'use strict';

const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { Given, When, Then } = require('@cucumber/cucumber');
const db = require('../../db');
const { TEST_JWT_SECRET } = require('../support/preload');

let token36 = null;
let capturedSql36 = '';
let capturedParams36 = [];

Given('un usuario autenticado con rol {string} para CHG-036', function (rol) {
  const user = {
    id: 96,
    nombre: `Usuario ${rol} CHG-036`,
    usuario: `user.${rol.toLowerCase()}.chg036`,
    nivel_rol: rol,
    session_version: 1,
    activo: 1
  };
  token36 = jwt.sign(
    { id: user.id, nivel_rol: user.nivel_rol, session_version: user.session_version },
    TEST_JWT_SECRET
  );
  capturedSql36 = '';
  capturedParams36 = [];

  db.get = async sql => (String(sql).includes('FROM asesores') ? user : null);
  db.all = async (sql, params = []) => {
    capturedSql36 = String(sql);
    capturedParams36 = Array.isArray(params) ? params : [];
    const rows = Array.from({ length: 550 }, (_, idx) => ({
      id: 550 - idx,
      fecha_movimiento: '2026-08-03T10:00:00Z',
      tipo_movimiento: 'Entrada'
    }));
    return /LIMIT\s+500/i.test(capturedSql36) ? rows.slice(0, 500) : rows;
  };
});

When(/^consulta GET \/api\/almacen\/movimientos sin parámetro export en CHG-036$/, async function () {
  this.response = await this.http()
    .get('/api/almacen/movimientos')
    .set('Authorization', `Bearer ${token36}`);
});

When(/^consulta GET \/api\/almacen\/movimientos\?export=1 en CHG-036$/, async function () {
  this.response = await this.http()
    .get('/api/almacen/movimientos?export=1')
    .set('Authorization', `Bearer ${token36}`);
});

When(
  /^consulta GET \/api\/almacen\/movimientos\?export=1&fecha_desde=2026-08-03&fecha_hasta=2026-11-30 en CHG-036$/,
  async function () {
    this.response = await this.http()
      .get('/api/almacen/movimientos?export=1&fecha_desde=2026-08-03&fecha_hasta=2026-11-30')
      .set('Authorization', `Bearer ${token36}`);
  }
);

Then('la respuesta tiene código {int} en CHG-036', function (status) {
  assert.equal(this.response.status, status);
});

Then('la consulta SQL ejecutada incluye {string} en CHG-036', function (fragment) {
  assert.ok(capturedSql36.includes(fragment), `Se esperaba "${fragment}" en SQL: ${capturedSql36}`);
});

Then('la consulta SQL ejecutada no incluye {string} en CHG-036', function (fragment) {
  assert.ok(!capturedSql36.includes(fragment), `No se esperaba "${fragment}" en SQL: ${capturedSql36}`);
});

Then('la respuesta devuelve los {int} movimientos históricos en CHG-036', function (count) {
  assert.equal(Array.isArray(this.response.body), true);
  assert.equal(this.response.body.length, count);
});

Then(
  'la consulta SQL ejecutada filtra por fecha_desde {string} y fecha_hasta {string} en CHG-036',
  function (fechaDesde, fechaHasta) {
    assert.ok(capturedParams36.includes(fechaDesde), `Se esperaba fecha_desde ${fechaDesde} en params`);
    assert.ok(capturedParams36.includes(fechaHasta), `Se esperaba fecha_hasta ${fechaHasta} en params`);
  }
);
