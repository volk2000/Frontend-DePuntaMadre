import { Method, Transaction } from "../main/_interfaces/pagos-interface";

  
  
  export const METHODS: Method[] = [
    { id:'cash',  label:'Efectivo',     icon:'payments',        emoji:'💵', color:'#7C4DFF' },
    { id:'card',  label:'Tarjeta',      icon:'credit_card',     emoji:'💳', color:'#00897B' },
    { id:'yape',  label:'Yape',         icon:'phone_iphone',    emoji:'📱', color:'#FF6D00' },
    { id:'plin',  label:'Plin',         icon:'phone_iphone',    emoji:'📲', color:'#0288D1' },
    { id:'trans', label:'Transferencia',icon:'account_balance', emoji:'🏦', color:'#AD1457' },
  ];

  export const STACKED_DATA = [
    { month:'Oct', total:26800, cash:40, card:31, yape:17, plin:8, trans:4 },
    { month:'Nov', total:24900, cash:38, card:32, yape:18, plin:8, trans:4 },
    { month:'Dic', total:26300, cash:37, card:32, yape:19, plin:8, trans:4 },
    { month:'Ene', total:29500, cash:38, card:32, yape:18, plin:8, trans:4 },
    { month:'Feb', total:34820, cash:36, card:34, yape:20, plin:7, trans:3 },
    { month:'Mar', total:8470,  cash:36, card:34, yape:20, plin:7, trans:3 },
  ];

  export const TRANSACTIONS: Transaction[] = [
    { id:'P042', table:'Mesa 5',    type:'mesa',     method:'cash',  amount:68,  time:'14:32', waiter:'Carlos Ríos' },
    { id:'P041', table:'Mesa 3',    type:'mesa',     method:'yape',  amount:45,  time:'14:18', waiter:'Ana López'   },
    { id:'P040', table:'#DEL-031',  type:'delivery', method:'card',  amount:92,  time:'14:05', waiter:'—'           },
    { id:'P039', table:'Mesa 8',    type:'mesa',     method:'plin',  amount:34,  time:'13:58', waiter:'Carlos Ríos' },
    { id:'P038', table:'Mesa 2',    type:'mesa',     method:'card',  amount:115, time:'13:44', waiter:'Ana López'   },
    { id:'P037', table:'#DEL-030',  type:'delivery', method:'yape',  amount:58,  time:'13:30', waiter:'—'           },
    { id:'P036', table:'Mesa 11',   type:'mesa',     method:'cash',  amount:82,  time:'13:21', waiter:'Carlos Ríos' },
    { id:'P035', table:'Mesa 6',    type:'mesa',     method:'trans', amount:140, time:'13:10', waiter:'Ana López'   },
    { id:'P034', table:'Mesa 1',    type:'mesa',     method:'card',  amount:76,  time:'12:58', waiter:'Carlos Ríos' },
    { id:'P033', table:'Mesa 9',    type:'mesa',     method:'yape',  amount:29,  time:'12:45', waiter:'Ana López'   },
    { id:'P032', table:'#DEL-029',  type:'delivery', method:'card',  amount:104, time:'12:33', waiter:'—'           },
    { id:'P031', table:'Mesa 4',    type:'mesa',     method:'cash',  amount:55,  time:'12:20', waiter:'Carlos Ríos' },
    { id:'P030', table:'Mesa 7',    type:'mesa',     method:'plin',  amount:48,  time:'12:08', waiter:'Ana López'   },
    { id:'P029', table:'Mesa 12',   type:'mesa',     method:'cash',  amount:37,  time:'11:55', waiter:'Carlos Ríos' },
    { id:'P028', table:'#DEL-028',  type:'delivery', method:'yape',  amount:72,  time:'11:40', waiter:'—'           },
  ];