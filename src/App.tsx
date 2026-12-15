import { useMemo, useRef, useState } from 'react';
import { Card, Group, Info, Radio, Row, Toggle } from './ui';
import chevron from './assets/chevron.svg';
import check from './assets/check.svg';
import copyIcon from './assets/copy.svg';
import personalcard from './assets/personalcard.svg';
import scanBarcode from './assets/scan-barcode.svg';
import shieldTick from './assets/shield-tick.svg';
import scanFace from './assets/scan-face.svg';
import dataIcon from './assets/data.svg';
import routing from './assets/routing.svg';

const AI_KEYS = ['soloCelular', 'sensores', 'bloquearCamarasVirtuales', 'validarCamara', 'moire', 'desafioLinterna', 'desafioZoom', 'holograma', 'correlacionGiroscopio'] as const;
type AiKey = (typeof AI_KEYS)[number];
type Umbral = 'permisivo' | 'balanceado' | 'estricto' | 'personalizado';
const on = (keys: readonly AiKey[]) => Object.fromEntries(AI_KEYS.map((k) => [k, keys.includes(k)])) as Record<AiKey, boolean>;
const PERMISIVO: AiKey[] = ['bloquearCamarasVirtuales', 'moire', 'desafioLinterna'];
const PRESETS: Record<Exclude<Umbral, 'personalizado'>, Record<AiKey, boolean>> = {
  permisivo: on(PERMISIVO),
  balanceado: on([...PERMISIVO, 'validarCamara', 'soloCelular']),
  estricto: on(AI_KEYS),
};

const DEFAULTS = {
  metodo: 'sdk' as 'sdk' | 'estandar',
  umbralRiesgo: 'balanceado' as Umbral,
  ...PRESETS.balanceado,
  capturaAutomatica: true, filtroNitidez: true, galeria: false,
  frente: true, dorso: true, dniClasico: true, dniNuevo2026: true,
  ocrNube: true, pdf417: true, qrRenaper: true, mrz: true, ocrImpreso: true, validarTramiteDni2026: true,
  plantillaDataCenter: true, modeloIA: false,
  biometria: true, faceMatchRenaper: true, pruebaDeVidaActiva: true, pruebaDeVidaPasiva: true,
  geolocalizacion: 'opcional' as 'desactivada' | 'opcional' | 'obligatoria',
  metadataDispositivo: true, ipRed: true, fotoCompleta: true, erroresYMetricas: true,
  inicioQR: true, inicioURL: true, terminos: true, desktopACelular: true,
};
type Cfg = typeof DEFAULTS;
const TENANTS = ['Empresa 1', 'Empresa 2', 'Empresa 3'];

const toJson = (c: Cfg) => ({
  tenantId: 'cliente-demo',
  captura: {
    metodo: c.metodo,
    antiInyeccion: {
      umbralRiesgo: c.umbralRiesgo, soloCelular: c.soloCelular, sensores: c.sensores,
      bloquearCamarasVirtuales: c.bloquearCamarasVirtuales, validarCamara: c.validarCamara, moire: c.moire,
      desafioLinterna: c.desafioLinterna, desafioZoom: c.desafioZoom, holograma: c.holograma,
      correlacionGiroscopio: c.correlacionGiroscopio,
    },
  },
  documento: { frente: c.frente, dorso: c.dorso, dniClasico: c.dniClasico, dniNuevo2026: c.dniNuevo2026 },
  lectura: { ocrNubeActivo: c.ocrNube, ocrNube: 'huawei', pdf417: c.pdf417, qrRenaper: c.qrRenaper, mrz: c.mrz, ocrImpreso: c.ocrImpreso, validarTramiteDni2026: c.validarTramiteDni2026 },
  autenticidad: { plantillaDataCenter: c.plantillaDataCenter, modeloIA: c.modeloIA },
  biometria: { activa: c.biometria, faceMatchRenaper: c.faceMatchRenaper, pruebaDeVidaActiva: c.pruebaDeVidaActiva, pruebaDeVidaPasiva: c.pruebaDeVidaPasiva },
  contexto: { geolocalizacion: c.geolocalizacion, metadataDispositivo: c.metadataDispositivo, ipRed: c.ipRed, fotoCompleta: c.fotoCompleta, erroresYMetricas: c.erroresYMetricas },
  flujo: { inicioQR: c.inicioQR, inicioURL: c.inicioURL, terminos: c.terminos, desktopACelular: c.desktopACelular },
});

const colorize = (json: string) =>
  json.split('\n').map((line, i) => {
    const m = line.match(/^(\s*)("[^"]+")(:)(.*)$/);
    const val = (v: string) => /true/.test(v) ? 'text-[#54b3a9]' : /false/.test(v) ? 'text-[#f59e8b]' : /"/.test(v) ? 'text-[#8acbc4]' : '';
    return (
      <div key={i} className="whitespace-pre leading-[21px]">
        {m ? (<>{m[1]}<span className="text-[#b5bfef]">{m[2]}</span><span className="text-[#9ca3af]">{m[3]}</span><span className={val(m[4])}>{m[4]}</span></>) : line}
      </div>
    );
  });

export default function App() {
  const [saved, setSaved] = useState<Cfg>(DEFAULTS);
  const [cfg, setCfg] = useState<Cfg>(DEFAULTS);
  const [tenant, setTenant] = useState('Empresa 2');
  const [showJson, setShowJson] = useState(true);
  const [copied, setCopied] = useState(false);
  const dirty = JSON.stringify(saved) !== JSON.stringify(cfg);
  const sdk = cfg.metodo === 'sdk';

  const bind = <K extends keyof Cfg>(k: K) => ({ checked: cfg[k] as boolean, onChange: (v: boolean) => setCfg((c) => ({ ...c, [k]: v })) });
  const bindAi = (k: AiKey) => ({
    checked: cfg[k],
    onChange: (v: boolean) => setCfg((c) => ({ ...c, [k]: v, umbralRiesgo: 'personalizado' })),
  });
  const setUmbral = (u: Umbral) => setCfg((c) => (u === 'personalizado' ? { ...c, umbralRiesgo: u } : { ...c, ...PRESETS[u], umbralRiesgo: u }));
  const bioPrev = useRef({ faceMatchRenaper: true, pruebaDeVidaActiva: true, pruebaDeVidaPasiva: true });
  const setBiometria = (v: boolean) =>
    setCfg((c) => {
      if (!v) {
        bioPrev.current = { faceMatchRenaper: c.faceMatchRenaper, pruebaDeVidaActiva: c.pruebaDeVidaActiva, pruebaDeVidaPasiva: c.pruebaDeVidaPasiva };
        return { ...c, biometria: false, faceMatchRenaper: false, pruebaDeVidaActiva: false, pruebaDeVidaPasiva: false };
      }
      return { ...c, biometria: true, ...bioPrev.current };
    });
  const setK = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const json = useMemo(() => JSON.stringify(toJson(cfg), null, 2), [cfg]);
  const bools = Object.values(cfg).filter((v): v is boolean => typeof v === 'boolean');
  const copy = async () => { await navigator.clipboard.writeText(json); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const chip = (k: string, v: string) => (
    <span key={k} className="rounded-full bg-blue50 px-3 py-1.5 text-[13px] text-navy"><span className="font-normal">{k}:</span> <span className="font-medium">{v}</span></span>
  );

  return (
    <main className="mx-auto flex max-w-[1680px] flex-col gap-10 px-12 py-12">
      <header className="flex flex-wrap items-end gap-6">
        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-[30px] font-semibold leading-[1.4] text-ink">Configuración del tenant</h1>
            <p className="text-base text-body">Todo lo que puede hacer la plataforma para este cliente. Viene preconfigurado; los cambios aplican a las sesiones nuevas.</p>
          </div>
          <div className="flex h-11 items-center gap-2">
            <span className="text-sm font-medium text-body">Tenant</span><Info of="Tenant" />
            <div className="relative">
              <select value={tenant} onChange={(e) => setTenant(e.target.value)}
                className="h-11 w-60 appearance-none rounded-lg border border-[#d1d5db] bg-white pl-3.5 pr-10 text-base font-medium text-ink">
                {TENANTS.map((t) => <option key={t}>{t}</option>)}
              </select>
              <img src={chevron} alt="" width={20} height={20} className="pointer-events-none absolute right-3 top-3" />
            </div>
            {!dirty && <img src={check} alt="" width={24} height={24} />}
            <span className={`text-sm font-medium ${dirty ? 'text-muted' : 'text-[#00645a]'}`}>{dirty ? 'Cambios sin guardar' : 'Todo guardado'}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setCfg(saved)} className="h-11 rounded-2xl border-2 border-[#bb25d2] bg-white px-6 text-lg text-violet500">Restablecer</button>
          <button onClick={() => setSaved(cfg)} disabled={!dirty}
            className="h-11 rounded-2xl px-6 text-lg text-blue50 disabled:opacity-60"
            style={{ backgroundImage: 'linear-gradient(-90deg, rgb(187,37,210) 0%, rgb(124,75,228) 50%, rgb(54,115,247) 100%)' }}>Guardar cambios</button>
        </div>
      </header>

      <section className="rounded-[20px] bg-white p-6 shadow-card">
        <header className="flex items-center gap-3.5 pb-5">
          <span className="grid size-11 place-items-center rounded-xl bg-blue50 text-blue500">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 4 7.5 6H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2.5L15 4H9Z" /><circle cx="12" cy="12.5" r="3.5" /></svg>
          </span>
          <div>
            <h2 className="flex items-center gap-1.5 text-xl font-semibold">Captura del DNI <Info of="Captura del DNI" /></h2>
            <p className="text-sm text-muted">Hay dos métodos y cada uno tiene su propia configuración de seguridad. Solo se aplica la del método elegido.</p>
          </div>
        </header>

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className={`flex flex-col rounded-2xl pb-2 ${sdk ? 'border-2 border-blue500 bg-blue50' : 'border border-line bg-white'}`}>
            <button type="button" onClick={() => setK('metodo', 'sdk')} className="flex items-start gap-3 px-5 pb-4 pt-5 text-left">
              <span className={`mt-0.5 size-5 shrink-0 rounded-full bg-white ${sdk ? 'border-[6px] border-blue500' : 'border-[1.5px] border-[#d1d5db]'}`} />
              <span className="flex flex-col gap-1">
                <span className="flex items-center gap-2 text-lg font-semibold">SDK seguro <Info of="SDK seguro" />
                  <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-xs font-semibold text-[#15803d]">Recomendado</span></span>
                <span className="text-sm text-body">Encode controla la cámara trasera, el video viaja en vivo y el servidor lanza desafíos anti-inyección. No permite subir archivos.</span>
              </span>
            </button>
            <div className={`px-5 ${sdk ? '' : 'opacity-60'}`}>
              <div className="flex flex-col gap-0.5 border-t border-line pb-2 pt-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-[0.72px] text-muted">AJUSTES ANTI-INYECCIÓN <Info of="AJUSTES ANTI-INYECCIÓN" /></h4>
                <p className="text-sm text-muted">Bloquean fotos y videos inyectados durante la captura.</p>
              </div>
              <div className="flex flex-col gap-3 border-t border-line py-4">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5 text-base font-medium">Umbral de riesgo para rechazar <Info of="Umbral de riesgo para rechazar" /></div>
                  <p className="text-sm text-muted">Qué tan exigente es el sistema antes de rechazar una captura.</p>
                </div>
                <div className="flex gap-4">
                  <Radio checked={cfg.umbralRiesgo === 'permisivo'} onChange={() => setUmbral('permisivo')} label="Permisivo" desc="Menos fricción, rechaza solo señales claras." />
                  <Radio checked={cfg.umbralRiesgo === 'balanceado'} onChange={() => setUmbral('balanceado')} label="Balanceado" desc="Equilibrio entre seguridad y fricción." />
                  <Radio checked={cfg.umbralRiesgo === 'estricto'} onChange={() => setUmbral('estricto')} label="Estricto" desc="Rechaza ante cualquier señal sospechosa." />
                  <Radio checked={cfg.umbralRiesgo === 'personalizado'} onChange={() => setUmbral('personalizado')} label="Personalizado" desc="Elegís qué señales activar una por una." />
                </div>
              </div>
              <Row title="Solo celular real" desc="Desktop y emuladores pasan al celular por QR." {...bindAi('soloCelular')} disabled={!sdk} />
              <Row title="Metadata del dispositivo" desc="Validaciones especificas de procesador y Sistema operativo entre otros datos." {...bindAi('sensores')} disabled={!sdk} />
              <Row title="Bloquear cámaras virtuales" desc="OBS, ManyCam, DroidCam y similares." {...bindAi('bloquearCamarasVirtuales')} disabled={!sdk} />
              <Row title="Validar capacidades de la cámara" desc="Foco, zoom y linterna de una cámara física." {...bindAi('validarCamara')} disabled={!sdk} />
              <Row title="Detección de moiré" desc="Detecta fotos sacadas a una pantalla. Hoy solo registra." {...bindAi('moire')} disabled={!sdk} />
              <Row title="Desafío de linterna" desc="Pruebas aleatorias con flash para validaciones de seguridad." {...bindAi('desafioLinterna')} disabled={!sdk} />
              <Row title="Desafío de zoom" desc="Depende del navegador." {...bindAi('desafioZoom')} disabled={!sdk} />
              <Row title="Lectura de holograma" desc="El score disminuye posiblemente." {...bindAi('holograma')} disabled={!sdk} />
              <Row title="Correlación giroscopio–video" desc="La señal más fuerte. Android e iOS." {...bindAi('correlacionGiroscopio')} disabled={!sdk} />
            </div>
          </div>

          <div className={`flex flex-col rounded-2xl border pb-2 ${!sdk ? 'border-2 border-blue500 bg-blue50' : 'border-line bg-white'}`}>
            <button type="button" onClick={() => setK('metodo', 'estandar')} className="flex items-start gap-3 px-5 pb-6 pt-5 text-left">
              <span className={`mt-0.5 size-5 shrink-0 rounded-full bg-white ${!sdk ? 'border-[6px] border-blue500' : 'border-[1.5px] border-[#d1d5db]'}`} />
              <span className="flex flex-col gap-1">
                <span className="flex items-center gap-2 text-base font-semibold">Captura estándar <Info of="Captura estándar" /></span>
                <span className="text-sm text-body">Captura en el navegador con detección automática y filtros de calidad. No protege contra imágenes o video inyectados.</span>
              </span>
            </button>
            <div className={`px-5 ${!sdk ? '' : 'opacity-60'}`}>
              <div className="flex flex-col gap-0.5 border-t border-line pb-2 pt-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-[0.72px] text-muted">AJUSTES DE CALIDAD DE LA FOTO <Info of="AJUSTES DE CALIDAD DE LA FOTO" /></h4>
                <p className="text-sm text-muted">Filtran fotos de baja calidad antes de leer el DNI. Se aplican si elegís este método.</p>
              </div>
              <Row title="Captura automática" desc="Dispara sola al detectar el DNI." {...bind('capturaAutomatica')} disabled={sdk} />
              <Row title="Filtro de nitidez" desc="Rechaza fotos borrosas antes de leer." {...bind('filtroNitidez')} disabled={sdk} />
              <Row title="Permitir subir desde galería" desc="No recomendado: abre la puerta a imágenes editadas." {...bind('galeria')} disabled={sdk} />
            </div>
          </div>
        </div>
      </section>

      <Group title="Documento" desc="Qué documento se acepta, cómo se leen sus datos y cómo se valida que sea real.">
        <Card icon={personalcard} title="Documentos aceptados" desc="Qué lados y versiones del DNI se aceptan.">
          <Row title="Validar frente" desc="Captura y análisis del frente del DNI." {...bind('frente')} />
          <Row title="Validar dorso" desc="Captura y análisis del dorso del DNI." {...bind('dorso')} />
          <Row title="DNI clásico" desc="Versión con código PDF417." {...bind('dniClasico')} />
          <Row title="DNI nuevo 2026" desc="Versión con QR firmado y chip NFC (solo en versión nativa)." {...bind('dniNuevo2026')} />
        </Card>
        <Card icon={scanBarcode} title="Lectura de datos" desc="Cómo se extraen el nombre, el número y el trámite.">
          <Row title="OCR en la nube" desc="Respaldo del backend si la lectura en el dispositivo falla." {...bind('ocrNube')} />
          <Row title="Leer PDF417" desc="Vía principal en el DNI clásico." {...bind('pdf417')} />
          <Row title="Leer QR firmado por RENAPER" desc="Verifica la firma del JWT del DNI nuevo." {...bind('qrRenaper')} />
          <Row title="Leer MRZ" desc="Respaldo: las 3 líneas del dorso." {...bind('mrz')} />
          <Row title="OCR del texto impreso" desc="Respaldo para el número de trámite." {...bind('ocrImpreso')} />
          <Row title="Validar número de trámite" desc="Solo para el DNI nuevo 2026." {...bind('validarTramiteDni2026')} />
        </Card>
        <Card icon={shieldTick} title="Autenticidad del documento" desc="Si el DNI es real o falso.">
          <Row title="Validar plantilla en el data center" desc="Análisis de frente y dorso." {...bind('plantillaDataCenter')} />
          <Row title="Modelo propio de IA (beta)" desc="Clasificador de plantillas reales y falsas." {...bind('modeloIA')} />
        </Card>
      </Group>

      <Group title="Persona y flujo" desc="Cómo se valida a la persona, qué datos se guardan y qué pasos ve.">
        <Card icon={scanFace} title="Biometría" desc="Prueba de vida y comparación del rostro con el documento."
          action={<Toggle checked={cfg.biometria} onChange={setBiometria} />}>
          <Row title="Face match con RENAPER" desc="Compara el rostro con la foto registrada en RENAPER." {...bind('faceMatchRenaper')} disabled={!cfg.biometria} />
          <Row title="Prueba de vida activa" desc="Le pide a la persona un gesto: girar la cabeza, parpadear o sonreír." {...bind('pruebaDeVidaActiva')} disabled={!cfg.biometria} />
          <Row title="Prueba de vida pasiva" desc="Analiza el rostro sin pedirle ningún gesto." {...bind('pruebaDeVidaPasiva')} disabled={!cfg.biometria} />
        </Card>
        <Card icon={dataIcon} title="Contexto y evidencia" desc="Datos extra que se guardan con cada verificación.">
          <div className="flex flex-col gap-3 border-t border-line py-4">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 text-base font-medium">Geolocalización <Info of="Geolocalización" /></div>
              <p className="text-sm text-muted">Si se pide la ubicación de la persona al verificarse.</p>
            </div>
            <div className="flex gap-6">
              {(['desactivada', 'opcional', 'obligatoria'] as const).map((o) => (
                <Radio key={o} checked={cfg.geolocalizacion === o} onChange={() => setK('geolocalizacion', o)} label={o[0].toUpperCase() + o.slice(1)} />
              ))}
            </div>
          </div>
          <Row title="Metadata del dispositivo" desc="Modelo, sistema operativo, navegador y cámara." {...bind('metadataDispositivo')} />
          <Row title="IP y red" desc="IP, ISP y país de conexión." {...bind('ipRed')} />
          <Row title="Guardar foto completa como evidencia" desc="Imagen original sin recortar, para auditoría." {...bind('fotoCompleta')} />
          <Row title="Registrar errores y métricas" desc="Errores y tiempos de cada paso de la verificación." {...bind('erroresYMetricas')} />
        </Card>
        <Card icon={routing} title="Flujo del usuario" desc="Pasos que ve la persona que se verifica.">
          <Row title="Inicio por QR" desc="La persona escanea un QR para empezar." {...bind('inicioQR')} />
          <Row title="Inicio por URL" desc="La persona entra desde un link." {...bind('inicioURL')} />
          <Row title="Aceptación de términos" desc="Pantalla de consentimiento (Ley 25.326)." {...bind('terminos')} />
          <Row title="Pasar de desktop al celular" desc="Muestra un QR si abre el link en una PC." {...bind('desktopACelular')} />
        </Card>
      </Group>

      <section className="flex flex-col gap-4 rounded-[20px] bg-white p-6 shadow-card">
        <header className="flex items-center gap-6">
          <div className="flex flex-1 flex-col gap-1">
            <h3 className="flex items-center gap-1.5 text-xl font-semibold">Configuración técnica (JSON) <Info of="Configuración técnica (JSON)" /></h3>
            <p className="text-sm text-muted">Se genera automáticamente con esta configuración. Lo usa el equipo técnico para integrar el cliente.</p>
          </div>
          <button onClick={() => setShowJson((s) => !s)} className="font-semibold text-body">{showJson ? 'Ocultar JSON' : 'Ver JSON'}</button>
          <button onClick={copy} className="flex items-center gap-2 rounded-2xl border border-[#bb25d2] bg-white px-5 py-2.5 font-semibold text-violet500">
            <img src={copyIcon} alt="" width={20} height={20} />{copied ? 'Copiado' : 'Copiar JSON'}
          </button>
        </header>
        <div className="flex flex-wrap gap-2">
          {chip('Método', sdk ? 'SDK seguro' : 'Captura estándar')}
          {chip('Umbral', cfg.umbralRiesgo[0].toUpperCase() + cfg.umbralRiesgo.slice(1))}
          {chip('OCR en la nube', 'Huawei')}
          {chip('Face match', 'RENAPER')}
          {chip('Geolocalización', cfg.geolocalizacion[0].toUpperCase() + cfg.geolocalizacion.slice(1))}
          <span className="rounded-full bg-blue50 px-3 py-1.5 text-[13px] font-medium text-navy">{bools.filter(Boolean).length} de {bools.length} opciones activas</span>
        </div>
        {showJson && (
          <div className="h-[520px] overflow-auto rounded-xl bg-[#111827]">
            <pre className="flex gap-4 p-5 font-mono text-[13px] text-[#e5e7eb]">
              <div className="text-right text-[#4b5563]">{json.split('\n').map((_, i) => <div key={i} className="leading-[21px]">{i + 1}</div>)}</div>
              <div>{colorize(json)}</div>
            </pre>
          </div>
        )}
      </section>
    </main>
  );
}
