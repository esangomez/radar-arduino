let port;
let reader;
let inputString = "";
let anguloActual = 0;

const DISTANCIA_MAXIMA = 50; 
let RADIO_RADAR; // Ahora es una variable dinámica, ya no es 'const'
let ecos = [];

function setup() {
  // 1. Usar el 100% del ancho y alto de la ventana
  createCanvas(windowWidth, windowHeight); 
  angleMode(DEGREES);

  // 2. Eliminar barras de scroll y márgenes por defecto del navegador web
  document.body.style.margin = '0';
  document.body.style.overflow = 'hidden';
  document.body.style.backgroundColor = '#050505'; // Fondo oscuro para toda la web

  // 3. Calcular el tamaño óptimo del radar
  calcularRadio();

  // Botón modernizado
  let btn = createButton('Conectar Arduino');
  btn.position(15, 15);
  btn.style('background-color', 'rgba(0, 50, 0, 0.7)');
  btn.style('color', '#00ff00');
  btn.style('border', '1px solid #00ff00');
  btn.style('padding', '10px 15px');
  btn.style('font-family', 'monospace');
  btn.style('cursor', 'pointer');
  btn.style('border-radius', '5px');
  btn.mousePressed(connectSerial);
}

// 4. Función nativa que se ejecuta automáticamente al redimensionar la ventana
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calcularRadio();
}

function calcularRadio() {
  // Calcula el radio máximo posible sin salirse de la pantalla.
  // Usa el valor más pequeño (min) entre el ancho disponible y el alto disponible.
  RADIO_RADAR = min(width / 2.3, height - 100);
}

function draw() {
  background(5); 
  dibujarInterfaz();

  // Movemos el origen al centro horizontal y casi abajo del todo
  translate(width / 2, height - 50); 
  
  dibujarFondoRadar();

  if (ecos.length > 0) {
    dibujarDestello();
  }

  dibujarEcos();
}

function dibujarInterfaz() {
  let parpadeo = map(sin(frameCount * 5), -1, 1, 50, 255);

  drawingContext.setLineDash([]); 
  drawingContext.shadowBlur = 15;
  drawingContext.shadowColor = color(0, 255, 0);
  stroke(0, 255, 0, parpadeo);
  strokeWeight(3);
  noFill();
  rect(3, 3, width - 6, height - 6); 

  noStroke();
  fill(0, 255, 0, parpadeo);
  textSize(16);
  textAlign(RIGHT, TOP);
  textFont('monospace');
  // Se ancla el texto a la esquina superior derecha dinámicamente
  text("RADAR OPERATIVO ●", width - 15, 15); 
}

function dibujarFondoRadar() {
  drawingContext.shadowBlur = 10;
  drawingContext.shadowColor = color(0, 150, 0);
  stroke(0, 150, 0, 150);
  strokeWeight(1.5);
  noFill();
  drawingContext.setLineDash([5, 8]);

  arc(0, 0, RADIO_RADAR * 2, RADIO_RADAR * 2, 180, 360); 
  arc(0, 0, (RADIO_RADAR * 2) * 0.76, (RADIO_RADAR * 2) * 0.76, 180, 360); 
  arc(0, 0, (RADIO_RADAR * 2) * 0.50, (RADIO_RADAR * 2) * 0.50, 180, 360); 
  arc(0, 0, (RADIO_RADAR * 2) * 0.26, (RADIO_RADAR * 2) * 0.26, 180, 360); 

  for(let i = 0; i <= 180; i += 45) { 
    let anguloP5 = 180 + i;
    let xLine = RADIO_RADAR * cos(anguloP5);
    let yLine = RADIO_RADAR * sin(anguloP5);
    line(0, 0, xLine, yLine);
  }

  drawingContext.setLineDash([]);
  drawingContext.shadowBlur = 0;
  noStroke();
  fill(150, 255, 150, 200);
  
  // Tamaño de texto dinámico basado en la pantalla
  let tamanoTexto = constrain(width * 0.015, 10, 16); 
  textSize(tamanoTexto);
  textAlign(CENTER, CENTER);

  for(let i = 0; i <= 180; i += 45) {
    let anguloP5 = 180 + i;
    let xText = (RADIO_RADAR + 25) * cos(anguloP5);
    let yText = (RADIO_RADAR + 25) * sin(anguloP5);
    text(i + "°", xText, yText);
  }

  let yBase = 25; 
  text("0", 0, yBase);
  text("13cm", RADIO_RADAR * 0.26, yBase);
  text("25cm", RADIO_RADAR * 0.50, yBase);
  text("38cm", RADIO_RADAR * 0.76, yBase);
  text("50cm", RADIO_RADAR, yBase);
  text("13cm", -RADIO_RADAR * 0.26, yBase);
  text("25cm", -RADIO_RADAR * 0.50, yBase);
  text("38cm", -RADIO_RADAR * 0.76, yBase);
  text("50cm", -RADIO_RADAR, yBase);
}

function dibujarDestello() {
  drawingContext.shadowBlur = 40;
  drawingContext.shadowColor = color(100, 255, 100);
  let anguloRadar = 180 + anguloActual;
  
  stroke(200, 255, 200, 200);
  strokeWeight(3);
  line(0, 0, RADIO_RADAR * cos(anguloRadar), RADIO_RADAR * sin(anguloRadar));

  noStroke();
  fill(50, 255, 50, 30);
  drawingContext.shadowBlur = 50;
  arc(0, 0, RADIO_RADAR * 2, RADIO_RADAR * 2, anguloRadar - 6, anguloRadar + 6, PIE);
}

function dibujarEcos() {
  drawingContext.setLineDash([]);
  noStroke();
  
  for (let i = ecos.length - 1; i >= 0; i--) {
    let eco = ecos[i];
    
    let pixelDist = map(eco.distancia, 0, DISTANCIA_MAXIMA, 0, RADIO_RADAR);
    let x = pixelDist * cos(eco.angulo);
    let y = pixelDist * sin(eco.angulo);

    drawingContext.shadowBlur = 20;
    drawingContext.shadowColor = color(255, 0, 0); 
    fill(255, 0, 0, eco.brillo); 
    
    // Punto adaptativo según la pantalla
    let tamanoPunto = max(8, width * 0.015);
    ellipse(x, y, tamanoPunto, tamanoPunto); 
    
    eco.brillo -= 2.5; 

    if (eco.brillo <= 0) {
      ecos.splice(i, 1);
    }
  }
}

// --- LÓGICA DE COMUNICACIÓN SERIAL CON ANCLAJE AL CENTRO ---
async function connectSerial() {
  try {
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });
    readLoop();
  } catch (err) {
    console.error("Error al conectar:", err);
  }
}

async function readLoop() {
  const textDecoder = new TextDecoderStream();
  const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
  reader = textDecoder.readable.getReader();

  // noprotect
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    inputString += value;
    let lines = inputString.split('\n');

    // noprotect
    while (lines.length > 1) {
      let currentLine = lines.shift().trim();
      let datos = currentLine.split(',');

      if (datos.length === 2) {
        anguloActual = parseInt(datos[0]);
        let dist = parseInt(datos[1]);
        
        if (dist > 0 && dist < DISTANCIA_MAXIMA) {
          let anguloP5 = 180 + anguloActual;
          let esNuevoObjeto = true;

          for (let eco of ecos) {
            if (abs(eco.angulo - anguloP5) < 45 && abs(eco.distancia - dist) < 15) {
              esNuevoObjeto = false;
              
              if (dist < eco.distancia) {
                eco.angulo = anguloP5;
                eco.distancia = dist;
              }
              
              eco.brillo = 255; 
              break; 
            }
          }

          if (esNuevoObjeto) {
            ecos.push({
              angulo: anguloP5,
              distancia: dist,
              brillo: 255 
            });
          }
        }
      }
    }
    inputString = lines[0]; 
  }
}
