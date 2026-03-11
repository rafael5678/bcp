// monitor.js
// Monitorea procesos y uso de CPU por núcleo en Ubuntu/Linux
// Requiere: chalk, pidusage, cli-chart
// Instala dependencias: npm install chalk pidusage cli-chart

const os = require('os');
const { exec, spawn } = require('child_process');
const chalk = require('chalk');
const pidusage = require('pidusage');
const Chart = require('cli-chart');

// Configuración
const REFRESH_INTERVAL = 2000; // ms

// Colores para núcleos
const coreColors = [chalk.blue, chalk.green, chalk.yellow, chalk.red, chalk.magenta, chalk.cyan, chalk.white];

// Almacena PID del proceso de estrés
let stressPid = null;

// Obtiene procesos activos usando 'ps'
function getProcesses(callback) {
  // ps aux --sort=-%cpu para ordenar por uso de CPU
  exec('ps -eo pid,comm,%cpu,%mem --sort=-%cpu', (err, stdout) => {
    if (err) return callback([]);
    const lines = stdout.trim().split('\n').slice(1); // Quita encabezado
    const processes = lines.map(line => {
      const [pid, comm, cpu, mem] = line.trim().split(/\s+/, 4);
      return { pid, comm, cpu: parseFloat(cpu), mem: parseFloat(mem) };
    });
    callback(processes);
  });
}

// Obtiene uso de CPU por núcleo
function getCpuUsagePerCore(prevStats) {
  const cpus = os.cpus();
  const usage = [];
  for (let i = 0; i < cpus.length; i++) {
    const cpu = cpus[i];
    const prev = prevStats ? prevStats[i] : cpu.times;
    const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
    const prevTotal = Object.values(prev).reduce((a, b) => a + b, 0);
    const idle = cpu.times.idle - prev.idle;
    const totalDiff = total - prevTotal;
    const usagePercent = totalDiff ? (100 - (idle / totalDiff) * 100) : 0;
    usage.push({ core: i + 1, percent: usagePercent });
  }
  return usage;
}

// Muestra gráfico de barras en terminal
function showCpuChart(usage) {
  const chart = new Chart({
    width: 40,
    height: usage.length,
    direction: 'y',
    xlabel: 'CPU CORES',
    ylabel: '',
    bars: usage.length
  });
  usage.forEach((core, idx) => {
    chart.addBar(core.percent, coreColors[idx % coreColors.length](core.percent.toFixed(1) + '%'));
  });
  chart.draw();
}

// Ejecuta stress y obtiene PID
function runStress(cpuCount = 4, timeout = 30) {
  const stress = spawn('stress', ['--cpu', cpuCount, '--timeout', timeout]);
  stressPid = stress.pid;
  console.log(chalk.bgRed.white(`\nEjecutando stress (PID: ${stressPid})...`));
  stress.on('exit', () => {
    console.log(chalk.bgGreen.white('\nstress finalizado.'));
    stressPid = null;
  });
}

// Monitorea proceso por PID usando pidusage
function monitorPid(pid, callback) {
  pidusage(pid, (err, stats) => {
    if (err) return callback(null);
    callback(stats);
  });
}

// Limpia la terminal
function clearTerminal() {
  process.stdout.write('\x1Bc');
}

// Loop principal
let prevCpuStats = null;
function mainLoop() {
  clearTerminal();

  // 1. CPU por núcleo
  const cpuUsage = getCpuUsagePerCore(prevCpuStats);
  prevCpuStats = os.cpus().map(cpu => ({ ...cpu.times }));

  console.log(chalk.bold.underline('CPU CORES'));
  cpuUsage.forEach((core, idx) => {
    console.log(coreColors[idx % coreColors.length](`Core ${core.core}: ${core.percent.toFixed(1)}%`));
  });
  showCpuChart(cpuUsage);

  // 2. Procesos activos
  getProcesses(processes => {
    console.log('\n' + chalk.bold.underline('PROCESOS ACTIVOS'));
    console.log(chalk.gray('PID     NOMBRE        CPU%    MEM%'));
    processes.slice(0, 10).forEach(proc => {
      let line = `${proc.pid.padEnd(7)} ${proc.comm.padEnd(12)} ${proc.cpu.toFixed(1).padEnd(7)} ${proc.mem.toFixed(1).padEnd(6)}`;
      if (proc.comm === 'stress') line = chalk.redBright(line);
      else if (proc.comm === 'node') line = chalk.blueBright(line);
      else line = chalk.white(line);
      console.log(line);
    });

    // 3. Monitoreo de stress
    if (stressPid) {
      monitorPid(stressPid, stats => {
        if (stats) {
          console.log('\n' + chalk.bgYellow.black(`Monitoreo stress (PID: ${stressPid})`));
          console.log(`CPU: ${stats.cpu.toFixed(1)}% | Mem: ${(stats.memory / 1024 / 1024).toFixed(2)} MB`);
        } else {
          console.log('\n' + chalk.bgRed.white('No se pudo monitorear stress.'));
        }
      });
    }
  });
}

// Instrucciones CLI
function showInstructions() {
  console.log(chalk.bold('\nInstrucciones para ejecutar:'));
  console.log(chalk.green('sudo apt install stress'));
  console.log(chalk.green('npm install chalk pidusage cli-chart'));
  console.log(chalk.green('node monitor.js'));
  console.log(chalk.yellow('\nPara generar carga en el CPU, presiona "s" durante la ejecución.'));
  console.log(chalk.yellow('Para salir, presiona Ctrl+C.\n'));
}

// CLI: escucha teclado para stress
process.stdin.setRawMode(true);
process.stdin.resume();
process.stdin.on('data', key => {
  if (key.toString() === 's') runStress();
  if (key.toString() === '\u0003') process.exit(); // Ctrl+C
});

// Inicio
showInstructions();
setInterval(mainLoop, REFRESH_INTERVAL);
