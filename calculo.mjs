export function escalasPara(paquete, escalas) {
  return escalas.map((escala) => {
    const porcentajes = escala.pctPorPaquete;
    if (!porcentajes || !Number.isFinite(porcentajes[paquete.id])) {
      throw new Error(`Falta configurar el descuento del paquete "${paquete.id}" en ${escala.etiqueta}.`);
    }
    return { ...escala, pct: porcentajes[paquete.id] };
  });
}

function escalaPara(cantidad, escalas) {
  if (cantidad < 1) return escalas[0];
  return escalas.find((escala) =>
    cantidad >= escala.min && (escala.max === null || cantidad <= escala.max)
  ) || escalas[0];
}

export function calcularCotizacion({
  linea,
  tela,
  cinta,
  marcaje,
  paquete,
  manga,
  extras,
  escalasDescuento,
  cantidades,
  cantidadMangasLogo,
  logoPechoAdicional,
  conGorro,
  aplicarIva,
  ivaPorcentaje,
  nombreCinta,
  ubicacionesLogo,
  nombresMangasLogo,
  nombreLogoPecho
}) {
  const filas = [
    { k: `Paquete: ${paquete.nombre}`, valor: paquete.precio, tipo: 'precio' },
    { k: `Tela (${tela.nombre})`, valor: tela.extra, tipo: 'extra' }
  ];
  const incluidos = ['camisa'];

  const costoLogoPecho = marcaje && logoPechoAdicional ? extras.logoPechoAdicional : 0;
  const costoLogoMangas = !marcaje ? 0 : cantidadMangasLogo === 2
    ? extras.logoAmbasMangas
    : cantidadMangasLogo === 1 ? extras.logoUnaManga : 0;
  const costoExtraLogo = costoLogoPecho + costoLogoMangas;
  const costoGorro = conGorro ? extras.gorro : 0;
  const precioUnitario = paquete.precio + tela.extra + manga.extra + cinta.extra + costoExtraLogo + costoGorro;

  if (cinta.extra > 0) filas.push({ k: `Adicional cinta reflectiva (${nombreCinta})`, valor: cinta.extra, tipo: 'extra' });
  if (manga.extra > 0) filas.push({ k: manga.nombre, valor: manga.extra, tipo: 'extra' });
  if (conGorro) filas.push({ k: 'Gorro / Capucha integrada', valor: costoGorro, tipo: 'extra' });
  if (costoLogoPecho > 0) {
    filas.push({ k: `Logo adicional (${nombreLogoPecho})`, valor: costoLogoPecho, tipo: 'extra' });
  }
  if (costoLogoMangas > 0) {
    filas.push({ k: `Logos en mangas (${nombresMangasLogo})`, valor: costoLogoMangas, tipo: 'extra' });
  }

  if (paquete.incluye.cinta) incluidos.push(nombreCinta.toLowerCase());
  if (paquete.incluye.logo) incluidos.push(`logo (${ubicacionesLogo.toLowerCase()})`);

  const cantidad = Object.values(cantidades).reduce((total, unidades) => total + unidades, 0);
  const escalas = escalasPara(paquete, escalasDescuento);
  const escala = escalaPara(cantidad, escalas);
  const pct = escala.pct;
  const unitarioConDescuento = Math.round(precioUnitario * (1 - pct / 100));
  const brutoSinDescuento = precioUnitario * cantidad;
  const subtotal = unitarioConDescuento * cantidad;
  const ahorro = brutoSinDescuento - subtotal;
  const iva = aplicarIva ? Math.round(subtotal * ivaPorcentaje / 100) : 0;
  const total = subtotal + iva;

  return {
    l: linea,
    t: tela,
    c: cinta,
    m: marcaje,
    p: paquete,
    ma: manga,
    filas,
    incluidos,
    costoGorro,
    precioUnitario,
    cantidad,
    escalasDescuento: escalas,
    escala,
    pct,
    unitarioConDescuento,
    brutoSinDescuento,
    subtotal,
    ahorro,
    iva,
    total
  };
}
