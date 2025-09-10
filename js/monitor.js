const API_URL = "https://68bb0e1984055bce63f10738.mockapi.io/api/v1/dispositivos_IoT";
const $ = (s) => document.querySelector(s);

function statusBadge(text) {
  return `<span class="badge text-bg-primary">${text}</span>`;
}

async function fetchLastTen() {
  // 🔹 Traemos hasta 100 y ordenamos en cliente
  const r = await fetch(API_URL + "?limit=100", { cache: "no-store" });
  if (!r.ok) throw new Error("No se pudo obtener la lista (" + r.status + ")");
  let data = await r.json();

  // Ordenar descendente por fecha o id
  data = data.sort((a, b) => {
    if (a.createdAt && b.createdAt) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    return Number(b.id) - Number(a.id);
  });

  return data.slice(0, 10); // solo los 10 últimos
}

function renderMonitor(data) {
  const tbody = $("#rowsMonitor");
  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center">No hay registros</td></tr>`;
    $("#countBadgeMonitor").textContent = "0";
    $("#latestStatusMonitor").innerHTML = `<span class="text-muted">Sin datos…</span>`;
    $("#latestMetaMonitor").textContent = "";
    return;
  }

  tbody.innerHTML = data
    .map((registro, index) => {
      const fecha = registro.createdAt
        ? new Date(registro.createdAt).toLocaleString("es-MX", {
            timeZone: "America/Mexico_City",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : "-";

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${registro.id}</td>
          <td>${statusBadge(registro.status)}</td>
          <td>${registro.ip || "-"}</td>
          <td>${fecha}</td>
        </tr>
      `;
    })
    .join("");

  $("#countBadgeMonitor").textContent = data.length;

  // Último status = el más nuevo (posición 0 de la lista ordenada)
  const ultimo = data[0];
  const fechaUltimo = ultimo.createdAt
    ? new Date(ultimo.createdAt).toLocaleString("es-MX", {
        timeZone: "America/Mexico_City",
      })
    : "-";

  $("#latestStatusMonitor").innerHTML = `<div class="display-6">${statusBadge(ultimo.status)}</div>`;
  $("#latestMetaMonitor").textContent = `ID ${ultimo.id} • ${fechaUltimo} • IP ${ultimo.ip || "-"}`;
}

async function refreshMonitor() {
  try {
    const data = await fetchLastTen();
    renderMonitor(data);
  } catch (err) {
    $("#rowsMonitor").innerHTML = `<tr><td colspan="5" class="text-danger text-center">${err.message}</td></tr>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  refreshMonitor();
  setInterval(refreshMonitor, 2000); // polling cada 2 segundos
});
