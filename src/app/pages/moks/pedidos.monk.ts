import { Pedido } from "../main/_interfaces/pedido.interface";

export const PEDIDOS_MOCK: Pedido[] = [
  {
      id:'P001', mesa:'Mesa 5', tipo:'mesa', mesero:'Ana López', estado:'nuevo',
      items:[{nombre:'Ceviche Mixto',qty:2,precio:28},{nombre:'Leche de Tigre',qty:1,precio:18},{nombre:'Chicha Morada',qty:2,precio:8}],
      nota:'Sin cebolla en el ceviche', total:62, hora:'12:30', timerSeg:120,
      timeline:[{estado:'Nuevo',hora:'12:30',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P002', mesa:'Mesa 8', tipo:'mesa', mesero:'Carlos Mendoza', estado:'nuevo',
      items:[{nombre:'Tiradito Clásico',qty:3,precio:22},{nombre:'Pulpo al Olivo',qty:1,precio:35}],
      nota:'', total:101, hora:'12:38', timerSeg:480,
      timeline:[{estado:'Nuevo',hora:'12:38',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P003', mesa:'#DEL-031', tipo:'delivery', mesero:'—', estado:'nuevo',
      items:[{nombre:'Combinado Especial',qty:2,precio:38},{nombre:'Inca Kola 500ml',qty:2,precio:7}],
      nota:'', total:90, hora:'12:42', timerSeg:900,
      timeline:[{estado:'Nuevo',hora:'12:42',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P004', mesa:'Mesa 2', tipo:'mesa', mesero:'Miguel Sánchez', estado:'nuevo',
      items:[{nombre:'Ceviche Clásico',qty:1,precio:25},{nombre:'Causa Rellena',qty:2,precio:18}],
      nota:'', total:61, hora:'12:45', timerSeg:300,
      timeline:[{estado:'Nuevo',hora:'12:45',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P005', mesa:'Mesa 3', tipo:'mesa', mesero:'Carlos Mendoza', estado:'cocina',
      items:[{nombre:'Ceviche Mixto',qty:2,precio:28},{nombre:'Causa Rellena',qty:1,precio:18}],
      nota:'', total:74, hora:'12:20', timerSeg:720,
      timeline:[{estado:'Nuevo',hora:'12:20',done:true},{estado:'En cocina',hora:'12:22',done:true},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P006', mesa:'Mesa 11', tipo:'mesa', mesero:'Ana López', estado:'cocina',
      items:[{nombre:'Arroz con Mariscos',qty:2,precio:32},{nombre:'Chicha Morada',qty:2,precio:8}],
      nota:'', total:80, hora:'12:18', timerSeg:1200,
      timeline:[{estado:'Nuevo',hora:'12:18',done:true},{estado:'En cocina',hora:'12:20',done:true},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P007', mesa:'#DEL-030', tipo:'delivery', mesero:'—', estado:'cocina',
      items:[{nombre:'Combinado Especial',qty:1,precio:38}],
      nota:'', total:38, hora:'12:15', timerSeg:600,
      timeline:[{estado:'Nuevo',hora:'12:15',done:true},{estado:'En cocina',hora:'12:17',done:true},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P008', mesa:'Mesa 6', tipo:'mesa', mesero:'Carlos Mendoza', estado:'listo',
      items:[{nombre:'Leche de Tigre',qty:2,precio:18},{nombre:'Tiradito Clásico',qty:1,precio:22}],
      nota:'', total:58, hora:'12:10', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'12:10',done:true},{estado:'En cocina',hora:'12:12',done:true},{estado:'Listo',hora:'12:25',done:true},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P009', mesa:'Mesa 9', tipo:'mesa', mesero:'Miguel Sánchez', estado:'listo',
      items:[{nombre:'Ceviche Clásico',qty:2,precio:25}],
      nota:'', total:50, hora:'12:05', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'12:05',done:true},{estado:'En cocina',hora:'12:07',done:true},{estado:'Listo',hora:'12:20',done:true},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P010', mesa:'Mesa 1', tipo:'mesa', mesero:'Ana López', estado:'entregado',
      items:[{nombre:'Arroz con Mariscos',qty:2,precio:32}],
      nota:'', total:64, hora:'11:50', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'11:50',done:true},{estado:'En cocina',hora:'11:52',done:true},{estado:'Listo',hora:'12:05',done:true},{estado:'Entregado',hora:'12:08',done:true}],
    },
    {
      id:'P011', mesa:'Mesa 4', tipo:'mesa', mesero:'Carlos Mendoza', estado:'entregado',
      items:[{nombre:'Ceviche Mixto',qty:1,precio:28},{nombre:'Causa Rellena',qty:1,precio:18}],
      nota:'', total:46, hora:'11:40', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'11:40',done:true},{estado:'En cocina',hora:'11:42',done:true},{estado:'Listo',hora:'11:55',done:true},{estado:'Entregado',hora:'11:58',done:true}],
    }
];