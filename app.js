const N_OBS = 1000;
const baseX = generarArrayNormal(N_OBS, 50, 10);
let scatterChart;

function generarNormal(media, desvio) {
  const u1 = Math.max(Math.random(), Number.EPSILON);
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return media + z * desvio;
}

function generarArrayNormal(n, media, desvio) {
  const arr = new Array(n);
  for (let i = 0; i < n; i += 1) {
    arr[i] = generarNormal(media, desvio);
  }
  return arr;
}

function generarYSegunFuerza(xValues, strength) {
  switch (strength) {
    case "none":
      return generarArrayNormal(xValues.length, 50, 20);
    case "weak_moderate":
      return xValues.map((x) => x + generarNormal(50, 16));
    case "strong":
      return xValues.map((x) => x + generarNormal(50, 7));
    case "perfect":
    default:
      return xValues.slice();
  }
}

function aplicarSigno(yValues, sign) {
  const signMult = sign === "negative" ? -1 : 1;
  return yValues.map((y) => signMult * y);
}

function calcularCorrelacion(xValues, yValues) {
  const n = xValues.length;
  const meanX = xValues.reduce((sum, v) => sum + v, 0) / n;
  const meanY = yValues.reduce((sum, v) => sum + v, 0) / n;

  let cov = 0;
  let varX = 0;
  let varY = 0;

  for (let i = 0; i < n; i += 1) {
    const dx = xValues[i] - meanX;
    const dy = yValues[i] - meanY;
    cov += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }

  const denom = Math.sqrt(varX * varY);
  if (denom === 0) return 0;
  return cov / denom;
}

function ajustarRecta(xValues, yValues) {
  const n = xValues.length;
  const meanX = xValues.reduce((sum, v) => sum + v, 0) / n;
  const meanY = yValues.reduce((sum, v) => sum + v, 0) / n;

  let num = 0;
  let den = 0;

  for (let i = 0; i < n; i += 1) {
    const dx = xValues[i] - meanX;
    num += dx * (yValues[i] - meanY);
    den += dx * dx;
  }

  const pendiente = den === 0 ? 0 : num / den;
  const ordenada = meanY - pendiente * meanX;

  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);

  return [
    { x: minX, y: ordenada + pendiente * minX },
    { x: maxX, y: ordenada + pendiente * maxX }
  ];
}

function crearConfigInicial() {
  return {
    type: "scatter",
    data: {
      datasets: [
        {
          type: "scatter",
          label: "Puntos",
          data: [],
          pointRadius: 2.5,
          pointHoverRadius: 4,
          pointBackgroundColor: "#1f78b4",
          pointBorderWidth: 0
        },
        {
          type: "line",
          label: "Linea de mejor ajuste",
          data: [],
          parsing: false,
          pointRadius: 0,
          borderColor: "#ea3a44",
          borderWidth: 2,
          borderDash: [8, 6],
          showLine: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label(context) {
              const x = context.parsed.x.toFixed(1);
              const y = context.parsed.y.toFixed(1);
              return `x=${x}, y=${y}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { display: false },
          border: { color: "#444444" }
        },
        y: {
          grid: { display: false },
          ticks: { display: false },
          border: { color: "#444444" }
        }
      }
    }
  };
}

function actualizarGrafico() {
  const sign = document.getElementById("sign-select").value;
  const strength = document.getElementById("strength-select").value;
  const showLine = document.getElementById("show-line").checked;

  const yGenerated = generarYSegunFuerza(baseX, strength);
  const yFinal = aplicarSigno(yGenerated, sign);

  const puntos = baseX.map((x, i) => ({ x, y: yFinal[i] }));
  const corr = calcularCorrelacion(baseX, yFinal);
  const corrDisplay = Object.is(Math.round(corr * 100) / 100, -0) ? 0 : corr;

  scatterChart.data.datasets[0].data = puntos;

  if (showLine) {
    scatterChart.data.datasets[1].data = ajustarRecta(baseX, yFinal);
    scatterChart.data.datasets[1].hidden = false;
  } else {
    scatterChart.data.datasets[1].data = [];
    scatterChart.data.datasets[1].hidden = true;
  }

  scatterChart.update();
  document.getElementById("corr-value").textContent = `Correlacion = ${corrDisplay.toFixed(2)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  scatterChart = new Chart(
    document.getElementById("scatter-chart"),
    crearConfigInicial()
  );

  actualizarGrafico();

  document.getElementById("sign-select").addEventListener("change", actualizarGrafico);
  document.getElementById("strength-select").addEventListener("change", actualizarGrafico);
  document.getElementById("show-line").addEventListener("change", actualizarGrafico);
  document.getElementById("regenerate-btn").addEventListener("click", actualizarGrafico);
});
