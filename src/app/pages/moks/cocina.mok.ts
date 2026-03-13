import { OrderStatus } from "../main/_types/comon.type";

export const INIT_ORDERS = [
    { mesa:'Mesa 3',  waiter:'Ana L.',    items:[{qty:2,name:'Ceviche Clásico',obs:null},{qty:1,name:'Leche de Tigre',obs:'Sin ají'},{qty:2,name:'Inca Kola',obs:null}],    minutesAgo:14, status:'prep'  as OrderStatus },
    { mesa:'Mesa 7',  waiter:'Carlos R.', items:[{qty:1,name:'Parihuela',obs:null},{qty:1,name:'Causa Limeña',obs:'Sin aceituna'},{qty:1,name:'Chicha Morada',obs:null}],    minutesAgo:4,  status:'new'   as OrderStatus },
    { mesa:'Mesa 1',  waiter:'María T.',  items:[{qty:3,name:'Ceviche Mixto',obs:null},{qty:2,name:'Chicharrón de Calamar',obs:null}],                                      minutesAgo:22, status:'ready' as OrderStatus },
    { mesa:'Mesa 5',  waiter:'Pedro S.',  items:[{qty:1,name:'Tiradito Nikkei',obs:null},{qty:1,name:'Arroz con Mariscos',obs:'Sin almejas'}],                              minutesAgo:9,  status:'prep'  as OrderStatus },
    { mesa:'Mesa 9',  waiter:'Ana L.',    items:[{qty:2,name:'Pulpo al Olivo',obs:null},{qty:1,name:'Ceviche Clásico',obs:null}],                                           minutesAgo:2,  status:'new'   as OrderStatus },
    { mesa:'Mesa 11', waiter:'Carlos R.', items:[{qty:1,name:'Causa Limeña',obs:null},{qty:1,name:'Leche de Tigre',obs:null}],                                              minutesAgo:28, status:'ready' as OrderStatus },
  ];


  