/* ═══════════════════════════════════════════════
   IPS Nick Astaiza — Lógica del frontend Premium
   main.js
   ═══════════════════════════════════════════════ */

/* ─── ESTADOS DE EDICIÓN GLOBALES ──────────────── */
let currentEditId = { pacientes: null, citas: null, facturas: null };

/* ─── NAVEGACIÓN CON ANIMACIONES ──────────────── */
function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  document.getElementById('section-' + name).classList.add('active');
  document.getElementById('nav-' + name).classList.add('active');

  const titles = {
    dashboard: 'Panel de <span>Control</span>',
    pacientes: 'Gestión de <span>Pacientes</span>',
    citas:     'Citas <span>Médicas</span>',
    facturas:  'Sistema de <span>Facturación</span>'
  };

  const subtitles = {
    dashboard: 'Resumen general del sistema · IPS Nick Astaiza',
    pacientes: 'Registro y consulta de pacientes',
    citas:     'Agendamiento y seguimiento de citas',
    facturas:  'Emisión y consulta de facturas médicas'
  };

  document.getElementById('pageTitle').innerHTML = titles[name];
  const sub = document.getElementById('pageSubtitle');
  if (sub) sub.textContent = subtitles[name];

  if (name === 'pacientes') cargarPacientes();
  if (name === 'citas')     cargarCitas();
  if (name === 'facturas')  cargarFacturas();
  if (name === 'dashboard') loadDashboard();
}

/* ─── TOAST MEJORADO ──────────────────────────── */
function toast(msg, ok = true) {
  const el = document.getElementById('toast');
  const ic = el.querySelector('i');

  el.className = ok ? 'ok' : 'err';
  ic.className = ok ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
  document.getElementById('toastMsg').textContent = msg;

  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3500);
}

/* ─── CONFIRM MODAL PERSONALIZADO ─────────────── */
function showConfirm(message) {
  return new Promise((resolve) => {
    const container = document.getElementById('confirmContainer');
    container.innerHTML = `
      <div class="confirm-overlay" id="confirmOverlay">
        <div class="confirm-box">
          <div class="confirm-icon"><i class="fas fa-exclamation-triangle"></i></div>
          <h3>¿Estás seguro?</h3>
          <p>${message}</p>
          <div class="confirm-actions">
            <button class="btn btn-danger" id="confirmYes" style="padding:10px 28px">
              <i class="fas fa-trash"></i> Eliminar
            </button>
            <button class="btn btn-secondary" id="confirmNo" style="padding:10px 28px">
              <i class="fas fa-times"></i> Cancelar
            </button>
          </div>
        </div>
      </div>`;

    document.getElementById('confirmYes').onclick = () => {
      container.innerHTML = '';
      resolve(true);
    };
    document.getElementById('confirmNo').onclick = () => {
      container.innerHTML = '';
      resolve(false);
    };
    document.getElementById('confirmOverlay').onclick = (e) => {
      if (e.target === e.currentTarget) {
        container.innerHTML = '';
        resolve(false);
      }
    };
  });
}

/* ─── LIMPIAR FORMULARIO ──────────────────────── */
function limpiar(formId) {
  document.getElementById(formId).reset();
  
  if (formId === 'formPaciente') {
    currentEditId.pacientes = null;
    const btn = document.getElementById('btnSubmitPaciente');
    if(btn) btn.innerHTML = '<i class="fas fa-save"></i> Guardar Paciente';
  }
  else if (formId === 'formCita') {
    currentEditId.citas = null;
    const btn = document.getElementById('btnSubmitCita');
    if(btn) btn.innerHTML = '<i class="fas fa-calendar-check"></i> Agendar Cita';
  }
  else if (formId === 'formFactura') {
    document.getElementById('f-total').value = '';
    currentEditId.facturas = null;
    const btn = document.getElementById('btnSubmitFactura');
    if(btn) btn.innerHTML = '<i class="fas fa-file-invoice-dollar"></i> Emitir Factura';
  }
}

/* ─── ANIMATED COUNTER ────────────────────────── */
function animateCounter(element, target) {
  const duration = 800;
  const start = parseInt(element.textContent) || 0;
  const diff = target - start;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(start + diff * eased);
    if (progress < 1) requestAnimationFrame(update);
  }
  
  requestAnimationFrame(update);
}

/* ─── CALCULAR TOTAL DE FACTURA ───────────────── */
function calcTotal() {
  const val  = parseFloat(document.getElementById('f-valor').value) || 0;
  const desc = parseFloat(document.getElementById('f-descuento').value) || 0;
  const total = val - (val * desc / 100);

  document.getElementById('f-total').value = fmtCOP(total);
}

/* ─── ESTADO DEL REPLICASET ───────────────────── */
async function loadRSStatus() {
  const container = document.getElementById('rsNodes');

  try {
    const res = await fetch('/api/status');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();

    const todosDown = data.members.every(m => m.state === 'DOWN');
    if (todosDown) {
      container.innerHTML = `
        <div class="rs-node">
          <div class="dot down"></div>
          <span>⚠️ Sin nodos activos</span>
        </div>`;
      return;
    }

    container.innerHTML = data.members.map(m => {
      let cls;
      if      (m.state === 'PRIMARY')   cls = 'primary';
      else if (m.state === 'DOWN')      cls = 'down';
      else if (m.state === 'STARTING')  cls = 'starting';
      else                              cls = 'secondary';

      let label;
      if      (m.state === 'PRIMARY')   label = '⭐ PRIMARY';
      else if (m.state === 'SECONDARY') label = 'Secundario';
      else if (m.state === 'ARBITER')   label = 'Árbitro';
      else if (m.state === 'DOWN')      label = 'Caído';
      else if (m.state === 'STARTING')  label = 'Iniciando…';
      else                              label = m.state;

      const nodo = m.name === 'MongoDB Atlas' ? 'Atlas Cluster' : m.name;

      return `
        <div class="rs-node">
          <div class="dot ${cls}"></div>
          <span>${nodo}: ${label}</span>
        </div>`;
    }).join('');

  } catch (_) {
    container.innerHTML = `
      <div class="rs-node">
        <div class="dot down"></div>
        <span>⚠️ Sin conexión al servidor</span>
      </div>`;
  }
}

/* ─── DASHBOARD ───────────────────────────────── */
async function loadDashboard() {
  try {
    const [pacientes, citas, facturas] = await Promise.all([
      fetch('/api/pacientes').then(r => r.json()),
      fetch('/api/citas').then(r => r.json()),
      fetch('/api/facturas').then(r => r.json()),
    ]);

    animateCounter(document.getElementById('statPacientes'), pacientes.length);
    animateCounter(document.getElementById('statCitas'), citas.length);
    animateCounter(document.getElementById('statFacturas'), facturas.length);

    const tbody = document.getElementById('recentCitas');

    if (!citas.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-msg">Sin citas registradas</td></tr>';
      return;
    }

    tbody.innerHTML = citas.slice(0, 8).map(ci => `
      <tr>
        <td>${ci.paciente}</td>
        <td>${ci.especialidad}</td>
        <td>${ci.doctor}</td>
        <td>${ci.fecha || '—'}</td>
        <td><span class="pill ${pillClass(ci.estado)}">${ci.estado}</span></td>
      </tr>`).join('');

  } catch (e) {
    console.error('Error dashboard:', e);
  }
}

/* ─── PACIENTES ───────────────────────────────── */
async function cargarPacientes() {
  try {
    const data  = await fetch('/api/pacientes').then(r => r.json());
    const tbody = document.getElementById('tblPacientes');

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-msg">Sin registros</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(p => `
      <tr>
        <td><strong>${p.nombre}</strong></td>
        <td>${p.documento}</td>
        <td>${p.telefono || '—'}</td>
        <td>${p.email    || '—'}</td>
        <td>${p.sangre   || '—'}</td>
        <td class="td-actions">
          <button class="btn btn-icon" style="background:linear-gradient(135deg,#f59e0b,#f97316);color:#fff"
                  title="Editar"
                  onclick='editarPaciente(${JSON.stringify(p)})'>
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn btn-danger btn-icon"
                  title="Eliminar"
                  onclick="eliminar('pacientes', '${p._id}', cargarPacientes)">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>`).join('');

  } catch (e) {
    toast('Error al cargar pacientes', false);
  }
}

async function guardarPaciente(e) {
  e.preventDefault();

  const body = {
    nombre:     document.getElementById('p-nombre').value.trim(),
    documento:  document.getElementById('p-doc').value.trim(),
    nacimiento: document.getElementById('p-nacimiento').value,
    telefono:   document.getElementById('p-tel').value.trim(),
    email:      document.getElementById('p-email').value.trim(),
    sangre:     document.getElementById('p-sangre').value,
    direccion:  document.getElementById('p-dir').value.trim(),
    alergias:   document.getElementById('p-alergias').value.trim(),
  };

  const url = currentEditId.pacientes ? `/api/pacientes/${currentEditId.pacientes}` : '/api/pacientes';
  const method = currentEditId.pacientes ? 'PUT' : 'POST';

  try {
    await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    toast(currentEditId.pacientes ? '✅ Paciente actualizado' : '✅ Paciente guardado en MongoDB');
    limpiar('formPaciente');
    cargarPacientes();
    loadDashboard();

  } catch (e) {
    toast('Error al guardar paciente', false);
  }
}

function editarPaciente(p) {
  currentEditId.pacientes = p._id;
  document.getElementById('p-nombre').value = p.nombre || '';
  document.getElementById('p-doc').value = p.documento || '';
  document.getElementById('p-nacimiento').value = p.nacimiento || '';
  document.getElementById('p-tel').value = p.telefono || '';
  document.getElementById('p-email').value = p.email || '';
  document.getElementById('p-sangre').value = p.sangre || '';
  document.getElementById('p-dir').value = p.direccion || '';
  document.getElementById('p-alergias').value = p.alergias || '';
  
  const btn = document.getElementById('btnSubmitPaciente');
  if (btn) btn.innerHTML = '<i class="fas fa-sync"></i> Actualizar Paciente';
  showSection('pacientes');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ─── CITAS ───────────────────────────────────── */
async function cargarCitas() {
  try {
    const data  = await fetch('/api/citas').then(r => r.json());
    const tbody = document.getElementById('tblCitas');

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-msg">Sin registros</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(c => `
      <tr>
        <td><strong>${c.paciente}</strong></td>
        <td>${c.doctor}</td>
        <td>${c.especialidad}</td>
        <td>${c.fecha}</td>
        <td>${c.hora}</td>
        <td>
          <select class="pill ${pillClass(c.estado)}"
                  onchange="cambiarEstado('${c._id}', this.value)"
                  style="background:transparent;border:none;cursor:pointer;font-size:.72rem;font-weight:600;">
            <option ${c.estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
            <option ${c.estado === 'Atendida'  ? 'selected' : ''}>Atendida</option>
            <option ${c.estado === 'Cancelada' ? 'selected' : ''}>Cancelada</option>
          </select>
        </td>
        <td class="td-actions">
          <button class="btn btn-icon" style="background:linear-gradient(135deg,#f59e0b,#f97316);color:#fff"
                  title="Editar"
                  onclick='editarCita(${JSON.stringify(c)})'>
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn btn-success btn-icon"
                  title="Facturar"
                  onclick='facturarCita(${JSON.stringify(c)})'>
            <i class="fas fa-file-invoice-dollar"></i>
          </button>
          <button class="btn btn-danger btn-icon"
                  title="Eliminar"
                  onclick="eliminar('citas', '${c._id}', cargarCitas)">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>`).join('');

  } catch (e) {
    toast('Error al cargar citas', false);
  }
}

async function guardarCita(e) {
  e.preventDefault();

  const body = {
    paciente:    document.getElementById('c-paciente').value.trim(),
    documento:   document.getElementById('c-doc').value.trim(),
    doctor:      document.getElementById('c-doctor').value.trim(),
    especialidad:document.getElementById('c-especialidad').value,
    fecha:       document.getElementById('c-fecha').value,
    hora:        document.getElementById('c-hora').value,
    sala:        document.getElementById('c-sala').value.trim(),
    tipo:        document.getElementById('c-tipo').value,
    motivo:      document.getElementById('c-motivo').value.trim(),
  };

  const url = currentEditId.citas ? `/api/citas/${currentEditId.citas}` : '/api/citas';
  const method = currentEditId.citas ? 'PUT' : 'POST';

  try {
    await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    toast(currentEditId.citas ? '✅ Cita actualizada' : '✅ Cita agendada en MongoDB');
    limpiar('formCita');
    cargarCitas();
    loadDashboard();

  } catch (e) {
    toast('Error al guardar cita', false);
  }
}

function editarCita(c) {
  currentEditId.citas = c._id;
  document.getElementById('c-paciente').value = c.paciente || '';
  document.getElementById('c-doc').value = c.documento || '';
  document.getElementById('c-doctor').value = c.doctor || '';
  document.getElementById('c-especialidad').value = c.especialidad || '';
  document.getElementById('c-fecha').value = c.fecha || '';
  document.getElementById('c-hora').value = c.hora || '';
  document.getElementById('c-sala').value = c.sala || '';
  document.getElementById('c-tipo').value = c.tipo || 'Primera vez';
  document.getElementById('c-motivo').value = c.motivo || '';
  
  const btn = document.getElementById('btnSubmitCita');
  if (btn) btn.innerHTML = '<i class="fas fa-sync"></i> Actualizar Cita';
  showSection('citas');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function cambiarEstado(id, estado) {
  try {
    await fetch(`/api/citas/${id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ estado })
    });

    toast('Estado actualizado');
    cargarCitas();

  } catch (e) {
    toast('Error al actualizar estado', false);
  }
}

function facturarCita(cita) {
  showSection('facturas');
  setTimeout(() => {
    document.getElementById('f-paciente').value    = cita.paciente    || '';
    document.getElementById('f-doc').value         = cita.documento   || '';
    document.getElementById('f-doctor').value      = cita.doctor      || '';
    document.getElementById('f-especialidad').value= cita.especialidad|| '';
    document.getElementById('f-fechaCita').value   = cita.fecha       || '';
    document.getElementById('f-servicio').value    = `Consulta de ${cita.especialidad}`;
    toast('💡 Datos de la cita cargados en el formulario');
  }, 100);
}

/* ─── FACTURAS ────────────────────────────────── */
async function cargarFacturas() {
  try {
    const data  = await fetch('/api/facturas').then(r => r.json());
    const tbody = document.getElementById('tblFacturas');

    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-msg">Sin registros</td></tr>';
      return;
    }

    tbody.innerHTML = data.map(f => `
      <tr>
        <td><strong style="color:var(--accent1)">${f.numeroFactura}</strong></td>
        <td>${f.paciente}</td>
        <td>${f.servicio}</td>
        <td style="color:var(--accent5);font-weight:700">${fmtCOP(f.total)}</td>
        <td>${f.metodoPago}</td>
        <td>${new Date(f.fechaEmision).toLocaleDateString('es-CO')}</td>
        <td class="td-actions">
          <button class="btn btn-icon" style="background:linear-gradient(135deg,#f59e0b,#f97316);color:#fff"
                  title="Editar"
                  onclick='editarFactura(${JSON.stringify(f).replace(/'/g, "&#39;")})'>
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn btn-primary btn-icon"
                  title="Ver factura"
                  onclick='verFactura(${JSON.stringify(f).replace(/'/g, "&#39;")})'>
            <i class="fas fa-eye"></i>
          </button>
          <button class="btn btn-danger btn-icon"
                  title="Eliminar"
                  onclick="eliminar('facturas', '${f._id}', cargarFacturas)">
            <i class="fas fa-trash"></i>
          </button>
        </td>
      </tr>`).join('');

  } catch (e) {
    toast('Error al cargar facturas', false);
  }
}

async function guardarFactura(e) {
  e.preventDefault();

  const val   = parseFloat(document.getElementById('f-valor').value) || 0;
  const desc  = parseFloat(document.getElementById('f-descuento').value) || 0;
  const total = val - (val * desc / 100);

  const body = {
    paciente:     document.getElementById('f-paciente').value.trim(),
    documento:    document.getElementById('f-doc').value.trim(),
    email:        document.getElementById('f-email').value.trim(),
    servicio:     document.getElementById('f-servicio').value.trim(),
    doctor:       document.getElementById('f-doctor').value.trim(),
    especialidad: document.getElementById('f-especialidad').value.trim(),
    valor:        val,
    descuento:    desc,
    total,
    metodoPago:   document.getElementById('f-metodo').value,
    eps:          document.getElementById('f-eps').value.trim(),
    fechaCita:    document.getElementById('f-fechaCita').value,
    observaciones:document.getElementById('f-obs').value.trim(),
  };

  const url = currentEditId.facturas ? `/api/facturas/${currentEditId.facturas}` : '/api/facturas';
  const method = currentEditId.facturas ? 'PUT' : 'POST';

  try {
    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();

    toast(currentEditId.facturas ? '✅ Factura actualizada' : `✅ Factura ${data.numeroFactura} emitida y guardada`);
    limpiar('formFactura');
    cargarFacturas();
    loadDashboard();
    
    if (!currentEditId.facturas) {
      verFactura(data);
    }

  } catch (e) {
    toast('Error al emitir/actualizar factura', false);
  }
}

function editarFactura(f) {
  currentEditId.facturas = f._id;
  document.getElementById('f-paciente').value = f.paciente || '';
  document.getElementById('f-doc').value = f.documento || '';
  document.getElementById('f-email').value = f.email || '';
  document.getElementById('f-servicio').value = f.servicio || '';
  document.getElementById('f-doctor').value = f.doctor || '';
  document.getElementById('f-especialidad').value = f.especialidad || '';
  document.getElementById('f-valor').value = f.valor || 0;
  document.getElementById('f-descuento').value = f.descuento || 0;
  calcTotal();
  document.getElementById('f-metodo').value = f.metodoPago || 'Efectivo';
  document.getElementById('f-eps').value = f.eps || '';
  document.getElementById('f-fechaCita').value = f.fechaCita || '';
  document.getElementById('f-obs').value = f.observaciones || '';

  const btn = document.getElementById('btnSubmitFactura');
  if (btn) btn.innerHTML = '<i class="fas fa-sync"></i> Actualizar Factura';
  showSection('facturas');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function verFactura(f) {
  const fecha = f.fechaEmision
    ? new Date(f.fechaEmision).toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—';

  document.getElementById('facturaContent').innerHTML = `
    <div class="factura-preview">
      <div class="fac-head">
        <div>
          <h2><i class="fas fa-heartbeat" style="margin-right:8px"></i> IPS Nick Astaiza</h2>
          <p>Sistema de Citas Médicas</p>
          <p>NIT: 900.123.456-7</p>
        </div>
        <div style="text-align:right">
          <div class="fac-number">${f.numeroFactura || 'FAC-XXXX'}</div>
          <p style="font-size:.8rem;color:#666">Fecha: ${fecha}</p>
          <span style="background:rgba(99,102,241,0.1);color:var(--accent1);padding:4px 12px;border-radius:999px;font-size:.72rem;font-weight:700">EMITIDA</span>
        </div>
      </div>

      <hr class="fac-divider"/>
      <p><strong>Paciente:</strong>  ${f.paciente}</p>
      <p><strong>Documento:</strong> ${f.documento}</p>
      ${f.email  ? `<p><strong>Email:</strong> ${f.email}</p>` : ''}
      <p><strong>Doctor:</strong>    ${f.doctor     || '—'}</p>
      <p><strong>EPS / Seguro:</strong> ${f.eps     || 'Particular'}</p>

      <hr class="fac-divider"/>
      <table class="fac-table">
        <thead>
          <tr><th>Servicio / Procedimiento</th><th>Valor</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>${f.servicio}</td>
            <td>${fmtCOP(f.valor)}</td>
          </tr>
          ${f.descuento > 0
            ? `<tr>
                 <td>Descuento (${f.descuento}%)</td>
                 <td style="color:#ef4444">-${fmtCOP(f.valor * f.descuento / 100)}</td>
               </tr>`
            : ''}
        </tbody>
      </table>

      <p class="fac-total">Total: ${fmtCOP(f.total)}</p>
      <p style="font-size:.8rem;color:#666;margin-top:4px">Método de pago: ${f.metodoPago}</p>
      ${f.observaciones
        ? `<p style="font-size:.8rem;color:#666;margin-top:8px"><em>${f.observaciones}</em></p>`
        : ''}

      <hr class="fac-divider"/>
      <p style="font-size:.72rem;color:#aaa;text-align:center">
        Gracias por confiar en nuestros servicios médicos · IPS Nick Astaiza © ${new Date().getFullYear()}
      </p>
    </div>`;

  document.getElementById('modalFactura').classList.add('open');
}

/* ─── ELIMINAR CON CONFIRM MODAL ──────────────── */
async function eliminar(coleccion, id, callback) {
  const confirmed = await showConfirm('Este registro se eliminará permanentemente de MongoDB.');
  if (!confirmed) return;

  try {
    await fetch(`/api/${coleccion}/${id}`, { method: 'DELETE' });
    toast('Registro eliminado correctamente');
    callback();
    loadDashboard();

  } catch (e) {
    toast('Error al eliminar', false);
  }
}

/* ─── MODAL ───────────────────────────────────── */
function closeModal() {
  document.getElementById('modalFactura').classList.remove('open');
}

/* ─── HELPERS ─────────────────────────────────── */
function pillClass(estado) {
  const mapa = {
    'Pendiente': 'pill-pending',
    'Atendida':  'pill-done',
    'Cancelada': 'pill-canceled',
    'Emitida':   'pill-emitida'
  };
  return mapa[estado] || 'pill-pending';
}

function fmtCOP(n) {
  return (n || 0).toLocaleString('es-CO', {
    style:                 'currency',
    currency:              'COP',
    minimumFractionDigits: 0
  });
}

/* ─── INICIALIZACIÓN ──────────────────────────── */
loadDashboard();
loadRSStatus();
setInterval(loadRSStatus, 5000);
