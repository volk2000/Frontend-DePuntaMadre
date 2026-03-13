import { ComparePeriodo, WeekdayData } from "../main/_interfaces/ventas.interfaces";

    export const WEEKDAY_DATA: WeekdayData[] = [
    { day:'Lun', avg:812  }, { day:'Mar', avg:748  }, { day:'Mié', avg:876  },
    { day:'Jue', avg:944  }, { day:'Vie', avg:1088 }, { day:'Sáb', avg:1720 },
    { day:'Dom', avg:980  },
  ];

  export const COMPARE_DATA: ComparePeriodo[] = [
    { periodo:'Feb 2025', val:34820, delta:'+18%', dir:'up'   },
    { periodo:'Ene 2025', val:29500, delta:'+12%', dir:'up'   },
    { periodo:'Dic 2024', val:26300, delta:'+8%',  dir:'up'   },
    { periodo:'Nov 2024', val:24380, delta:'-2%',  dir:'down' },
    { periodo:'Oct 2024', val:24900, delta:'+3%',  dir:'up'   },
  ];