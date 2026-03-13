import { Cat, Dish } from "../main/_interfaces/platos.interface";

export const LISTA_CATS :Cat[]= [
    { id:'all',      label:'Todos',    color:'#7C4DFF' },
    { id:'ceviches', label:'Ceviches', color:'#7C4DFF' },
    { id:'fondos',   label:'Fondos',   color:'#00897B' },
    { id:'entradas', label:'Entradas', color:'#FF6D00' },
    { id:'bebidas',  label:'Bebidas',  color:'#0288D1' },
    { id:'postres',  label:'Postres',  color:'#AD1457' },
  ];

export const LISTA_DISHES : Dish[]= [
    { id:1,  emoji:'🍋', name:'Ceviche Mixto',      cat:'ceviches', price:28, units:186, revenue:5208, delta:12,  trend:[90,105,120,118,130,145,160,186] },
    { id:2,  emoji:'🥛', name:'Leche de Tigre',      cat:'ceviches', price:18, units:142, revenue:2556, delta:8,   trend:[80,88,95,100,110,118,130,142]   },
    { id:3,  emoji:'🐟', name:'Tiradito Clásico',    cat:'ceviches', price:24, units:118, revenue:2832, delta:5,   trend:[70,75,82,88,95,100,110,118]     },
    { id:4,  emoji:'🍚', name:'Arroz con Mariscos',  cat:'fondos',   price:32, units:97,  revenue:3104, delta:-3,  trend:[110,105,100,98,95,94,96,97]     },
    { id:5,  emoji:'🐚', name:'Ceviche de Conchas',  cat:'ceviches', price:30, units:84,  revenue:2520, delta:18,  trend:[40,44,50,56,62,70,76,84]        },
    { id:6,  emoji:'🐙', name:'Pulpo al Olivo',      cat:'entradas', price:26, units:72,  revenue:1872, delta:2,   trend:[60,62,64,65,68,70,71,72]        },
    { id:7,  emoji:'🫙', name:'Causa Limeña',        cat:'entradas', price:18, units:58,  revenue:1044, delta:-1,  trend:[64,62,60,61,60,59,58,58]        },
    { id:8,  emoji:'🐠', name:'Sudado de Pescado',   cat:'fondos',   price:30, units:49,  revenue:1470, delta:7,   trend:[30,32,35,38,40,43,46,49]        },
    { id:9,  emoji:'🦐', name:'Chupe de Camarones',  cat:'fondos',   price:34, units:43,  revenue:1462, delta:4,   trend:[30,32,34,36,38,40,41,43]        },
    { id:10, emoji:'🥗', name:'Ensalada Mixta',      cat:'entradas', price:16, units:38,  revenue:608,  delta:-5,  trend:[50,48,46,44,42,40,39,38]        },
    { id:11, emoji:'🍹', name:'Chicha Morada',       cat:'bebidas',  price:8,  units:210, revenue:1680, delta:3,   trend:[180,188,192,195,198,202,205,210]},
    { id:12, emoji:'🥤', name:'Inca Kola',           cat:'bebidas',  price:6,  units:195, revenue:1170, delta:1,   trend:[185,188,190,192,193,194,195,195]},
    { id:13, emoji:'🍺', name:'Cerveza Cristal',     cat:'bebidas',  price:10, units:88,  revenue:880,  delta:6,   trend:[60,65,70,74,78,82,85,88]        },
    { id:14, emoji:'🍮', name:'Crema Volteada',      cat:'postres',  price:12, units:34,  revenue:408,  delta:9,   trend:[18,20,22,24,26,28,31,34]        },
    { id:15, emoji:'🍬', name:'Mazamorra Morada',    cat:'postres',  price:10, units:28,  revenue:280,  delta:-2,  trend:[34,32,31,30,30,29,28,28]        },
    { id:16, emoji:'🍳', name:'Tortilla de Raya',    cat:'fondos',   price:28, units:22,  revenue:616,  delta:-8,  trend:[36,34,32,30,28,26,24,22]        },
    { id:17, emoji:'🫐', name:'Jugo de Maracuyá',    cat:'bebidas',  price:9,  units:62,  revenue:558,  delta:14,  trend:[30,34,38,42,48,53,58,62]        },
    { id:18, emoji:'🥩', name:'Parihuela',           cat:'fondos',   price:36, units:18,  revenue:648,  delta:-4,  trend:[28,26,25,24,23,22,20,18]        },
    { id:19, emoji:'🌿', name:'Ceviche Vegano',      cat:'ceviches', price:22, units:15,  revenue:330,  delta:-10, trend:[26,24,23,22,20,18,16,15]        },
    { id:20, emoji:'🍨', name:'Suspiro Limeño',      cat:'postres',  price:11, units:12,  revenue:132,  delta:-14, trend:[22,20,18,17,16,15,13,12]        },
  ];

  
 
