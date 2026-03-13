import { HbarTab } from "../main/_types/comon.type";

export const WAITERS = [
    {
      id:1, name:'Ana López',    initials:'AL', color:'#7C4DFF', since:'Desde Mar 2023',
      week:     { orders:121, sales:3460,  tables:78,  avgTime:7 },
      month:    { orders:486, sales:13840, tables:312, avgTime:7 },
      quarter:  { orders:1458,sales:41520, tables:936, avgTime:7 },
      prevMonth:{ orders:441, sales:12480, tables:284, avgTime:8 },
      ordersTrend:[88,92,100,108,112,118,121,121],
      salesTrend: [3100,3200,3350,3420,3460,3480,3460,3460],
      tablesTrend:[68,72,76,80,82,85,86,78],
    },
    {
      id:2, name:'Carlos Ríos',  initials:'CR', color:'#00897B', since:'Desde Jun 2022',
      week:     { orders:115, sales:3248,  tables:74,  avgTime:6 },
      month:    { orders:460, sales:12990, tables:298, avgTime:6 },
      quarter:  { orders:1380,sales:38970, tables:894, avgTime:6 },
      prevMonth:{ orders:438, sales:12300, tables:285, avgTime:7 },
      ordersTrend:[84,88,94,102,108,112,115,115],
      salesTrend: [2900,3050,3100,3180,3220,3248,3248,3248],
      tablesTrend:[64,68,72,76,78,80,78,74],
    },
    {
      id:3, name:'María Torres', initials:'MT', color:'#FF6D00', since:'Desde Ene 2024',
      week:     { orders:86,  sales:2420,  tables:56,  avgTime:10 },
      month:    { orders:342, sales:9680,  tables:224, avgTime:10 },
      quarter:  { orders:1026,sales:29040, tables:672, avgTime:10 },
      prevMonth:{ orders:298, sales:8420,  tables:194, avgTime:11 },
      ordersTrend:[54,60,66,72,76,80,84,86],
      salesTrend: [1800,2000,2100,2200,2300,2380,2420,2420],
      tablesTrend:[38,42,46,50,52,54,55,56],
    },
    {
      id:4, name:'Pedro Salas',  initials:'PS', color:'#0288D1', since:'Desde Sep 2023',
      week:     { orders:76,  sales:2136,  tables:50,  avgTime:11 },
      month:    { orders:302, sales:8540,  tables:198, avgTime:11 },
      quarter:  { orders:906, sales:25620, tables:594, avgTime:11 },
      prevMonth:{ orders:318, sales:8980,  tables:208, avgTime:10 },
      ordersTrend:[82,80,78,76,74,74,76,76],
      salesTrend: [2300,2260,2200,2180,2160,2140,2136,2136],
      tablesTrend:[56,54,52,50,48,48,50,50],
    },
  ];

  export const METRICS = [
    { id:'orders'  as HbarTab, label:'Pedidos'  },
    { id:'sales'   as HbarTab, label:'Ventas'   },
    { id:'tables'  as HbarTab, label:'Mesas'    },
    { id:'avgTime' as HbarTab, label:'T. prom.' },
  ];

    export const TREND_WEEKS = ['S-7','S-6','S-5','S-4','S-3','S-2','S-1','Actual']
    export const RANK_CLS = ['gold','silver','bronze','normal']
    export const RANK_LBL = ['1°','2°','3°','4°']
