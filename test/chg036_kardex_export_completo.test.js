'use strict';

// TDD-TC-160..163 — CHG-036 Exportación completa del Kardex y filtro por rango de fechas

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-chg036-secret-at-least-32-chars';
process.env.NODE_ENV = 'test';

const jwt = require('jsonwebtoken');
const db = require('../db');
const { app } = require('../server');
const { buildWarehouseMovementsQuery } = require('../utils/almacen');

const root = path.join(__dirname, '..');

function makeUser(nivelRol, id = 96) {
  return {
    id,
    nombre: `${nivelRol} Prueba CHG-036`,
    usuario: `${nivelRol.toLowerCase()}.chg036`,
    nivel_rol: nivelRol,
    email: `${nivelRol.toLowerCase()}@example.test`,
    activo: 1,
    session_version: 1
  };
}

function makeToken(user) {
  return jwt.sign(
    { id: user.id, nivel_rol: user.nivel_rol, session_version: user.session_version },
    process.env.JWT_SECRET
  );
}

async function requestJson(method, urlPath, token) {
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}${urlPath}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    const json = await res.json();
    return { status: res.status, body: json };
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test('TDD-TC-160: buildWarehouseMovementsQuery mantiene LIMIT 500 por defecto y lo omite cuando export=1 o export=true', () => {
  const defaultQuery = buildWarehouseMovementsQuery({});
  assert.match(defaultQuery.sql, /ORDER BY m\.id DESC LIMIT 500/i);

  const exportOne = buildWarehouseMovementsQuery({ export: '1' });
  assert.match(exportOne.sql, /ORDER BY m\.id DESC/i);
  assert.doesNotMatch(exportOne.sql, /LIMIT 500/i);

  const exportTrue = buildWarehouseMovementsQuery({ export: 'true' });
  assert.doesNotMatch(exportTrue.sql, /LIMIT 500/i);
});

test('TDD-TC-161: buildWarehouseMovementsQuery agrega filtros parametrizados fecha_desde y fecha_hasta e ignora formatos inválidos', () => {
  const withDates = buildWarehouseMovementsQuery({
    fecha_desde: '2026-08-03',
    fecha_hasta: '2026-12-13'
  });
  assert.equal(withDates.conditions.length, 2);
  assert.ok(withDates.params.includes('2026-08-03'));
  assert.ok(withDates.params.includes('2026-12-13'));
  assert.match(withDates.whereClause, />= \?/);
  assert.match(withDates.whereClause, /<= \?/);

  const invalidDates = buildWarehouseMovementsQuery({
    fecha_desde: '2026-08-03; DROP TABLE almacen_movimientos',
    fecha_hasta: 'invalid'
  });
  assert.equal(invalidDates.conditions.length, 0);
  assert.equal(invalidDates.params.length, 0);
});

test('TDD-TC-162: GET /api/almacen/movimientos soporta export=1 y fecha_desde/fecha_hasta sin truncar a 500 registros', async () => {
  const origGet = db.get;
  const origAll = db.all;
  try {
    const user = makeUser('Almacen', 96);
    const token = makeToken(user);
    let lastSql = '';
    let lastParams = [];

    db.get = async sql => (String(sql).includes('FROM asesores') ? user : null);
    db.all = async (sql, params = []) => {
      lastSql = String(sql);
      lastParams = Array.isArray(params) ? params : [];
      const allRows = Array.from({ length: 550 }, (_, idx) => ({ id: 550 - idx }));
      return /LIMIT\s+500/i.test(lastSql) ? allRows.slice(0, 500) : allRows;
    };

    const normalRes = await requestJson('GET', '/api/almacen/movimientos', token);
    assert.equal(normalRes.status, 200);
    assert.equal(normalRes.body.length, 500);
    assert.match(lastSql, /LIMIT 500/i);

    const exportRes = await requestJson(
      'GET',
      '/api/almacen/movimientos?export=1&fecha_desde=2026-08-03&fecha_hasta=2026-11-30',
      token
    );
    assert.equal(exportRes.status, 200);
    assert.equal(exportRes.body.length, 550);
    assert.doesNotMatch(lastSql, /LIMIT 500/i);
    assert.ok(lastParams.includes('2026-08-03'));
    assert.ok(lastParams.includes('2026-11-30'));
  } finally {
    db.get = origGet;
    db.all = origAll;
  }
});

test('TDD-TC-163: UI del Kardex incluye filtros de fecha, exportación completa con export=1 y escape CSV para precio_venta', () => {
  const indexHtml = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(root, 'public', 'js', 'app.js'), 'utf8');

  assert.match(indexHtml, /id="movement-filter-date-from"/);
  assert.match(indexHtml, /id="movement-filter-date-to"/);
  assert.match(appJs, /movement-filter-date-from/);
  assert.match(appJs, /movement-filter-date-to/);
  assert.match(appJs, /fecha_desde/);
  assert.match(appJs, /fecha_hasta/);
  assert.match(appJs, /export['"]?\s*,\s*['"]1['"]/);
  assert.match(appJs, /async function exportKardexToCSV/);
  assert.match(appJs, /async function exportKardexToPDF/);
  assert.match(appJs, /const precioVenta\s*=\s*`"\$\{String\(precioVentaFormatted\)/);
});
