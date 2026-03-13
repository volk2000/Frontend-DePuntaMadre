import { Alert, PlatoProy } from "../main/_interfaces/proyecciones.interface";

 
 export const PLATOS: PlatoProy[] = [
    { name:'Ceviche Mixto',      emoji:'🐟', units:186, revenue:9300,  delta:+12, color:'#7C4DFF' },
    { name:'Leche de Tigre',     emoji:'🥛', units:142, revenue:5680,  delta:+8,  color:'#00897B' },
    { name:'Tiradito Clásico',   emoji:'🍋', units:118, revenue:5310,  delta:+5,  color:'#FF6D00' },
    { name:'Arroz con Mariscos', emoji:'🦐', units:97,  revenue:5335,  delta:-3,  color:'#0288D1' },
    { name:'Ceviche de Conchas', emoji:'🐚', units:84,  revenue:4620,  delta:+18, color:'#AD1457' },
    { name:'Pulpo al Olivo',     emoji:'🐙', units:72,  revenue:5040,  delta:+2,  color:'#7C4DFF' },
    { name:'Causa Limeña',       emoji:'🥔', units:58,  revenue:2610,  delta:-1,  color:'#00897B' },
    { name:'Sudado de Pescado',  emoji:'🍲', units:49,  revenue:3185,  delta:+7,  color:'#FF6D00' },
  ];

  export const ALERTS: Alert[] = [
    { type:'warning', icon:'warning_amber',   title:'Alta demanda el sábado',         body:'Se proyectan 68+ pedidos entre 13:00–15:00. Considera asignar un mesero extra.' },
    { type:'info',    icon:'trending_up',     title:'Ceviche Mixto en alza',           body:'Demanda proyectada +18% respecto al mes anterior. Asegura stock de insumos clave.' },
    { type:'success', icon:'verified',        title:'Meta en camino',                  body:'Con el ritmo actual alcanzarás el 95% de la meta mensual antes del día 28.' },
    { type:'warning', icon:'inventory_2',     title:'Posible escasez de mariscos',     body:'Alta demanda proyectada podría superar el stock actual. Revisar inventario.' },
  ];