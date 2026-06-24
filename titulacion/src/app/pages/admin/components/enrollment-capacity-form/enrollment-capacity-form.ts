import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// --- IMPORTACIONES DE PRIMENG ---
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ChartModule } from 'primeng/chart';

// --- INTERFACES DE CONTROL VISUAL ---
export interface CeldaHorarioInterface {
  id: string;
  horario: string;
  paralelo: string;
  cupoMaximo: number;
  estudiantesContados: number;
  colorSemaforo: 'verde' | 'naranja' | 'rojo';
}

export interface BloqueHorarioInterface {
  horarioNombre: string;
  celdas: CeldaHorarioInterface[];
}

export interface FilaJornadaInterface {
  jornadaId: string;
  jornadaNombre: string;
  bloquesHorarios: BloqueHorarioInterface[];
}

@Component({
  selector: 'app-enrollment-capacity-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    ChartModule
  ],
  templateUrl: './enrollment-capacity-form.html'
})
export class EnrollmentCapacityFormComponent implements OnInit {
  
  // --- DICCIONARIOS ESTÁTICOS DE ORDENAMIENTO INMUTABLE (CARPINTERÍA FINA) ---
  private readonly PRIORIDAD_NIVELES: Record<string, number> = {
    'Nivel A1.2': 1,
    'Nivel A2.2': 2,
    'Nivel B1.2': 3,
    'Nivel B2.2': 4
  };

  private readonly PRIORIDAD_JORNADAS: Record<string, number> = {
    'Matutina': 1,
    'Vespertina': 2,
    'Nocturna': 3
  };

  // --- SIGNALS DE ESTADO LOCAL ---
  readonly carreraSeleccionadaId = signal<string | null>(null);
  readonly periodoLectivoId = signal<string | null>(null);
  readonly nivelSeleccionadoId = signal<string | null>(null);

  // Mocks/Data general mapeada desde tu servicio
  readonly careers = signal<any[]>([]);
  readonly schoolPeriods = signal<any[]>([]);
  
  // Cache de datos crudos directo de la Base de Datos
  readonly todosLosNivelesRaw = signal<any[]>([]);
  readonly todosLosCuposRaw = signal<any[]>([]);

  // Control del Modal CRUD
  readonly mostrarModalCrud = signal<boolean>(false);
  readonly celdaSeleccionada = signal<CeldaHorarioInterface | null>(null);
  readonly cupoEdicionInput = signal<number>(0);

  // --- SIGNALS COMPUTADOS ORDENADOS Y ESTÁTICOS ---

  // 1. Niveles ordenados fijamente: A1.2 -> A2.2 -> B1.2 -> B2.2
  readonly academicPeriods = computed<any[]>(() => {
    const listaOriginal = this.todosLosNivelesRaw() || [];
    return [...listaOriginal].sort((a, b) => {
      const pesoA = this.PRIORIDAD_NIVELES[a.name] || 99;
      const pesoB = this.PRIORIDAD_NIVELES[b.name] || 99;
      return pesoA - pesoB;
    });
  });

  // Nombre del nivel activo para el título de la matriz
  readonly nombreNivelActivo = computed<string>(() => {
    const activo = this.academicPeriods().find(n => n.id === this.nivelSeleccionadoId());
    return activo ? activo.name : 'Seleccione un Nivel';
  });

  // 2. Jornadas únicas ordenadas fijamente: Matutinas -> Vespertinas -> Nocturnas
  readonly workdays = computed<any[]>(() => {
    const data = this.todosLosCuposRaw();
    const carreraId = this.carreraSeleccionadaId();
    const periodoId = this.periodoLectivoId();
    const nivelId = this.nivelSeleccionadoId();

    const jornadasMap = new Map();
    data.forEach(item => {
      if (item.schoolPeriod?.id === periodoId && item.career?.id === carreraId && item.academicPeriod?.id === nivelId && item.workday) {
        jornadasMap.set(item.workday.id, item.workday);
      }
    });

    return Array.from(jornadasMap.values()).sort((a, b) => {
      const nombreA = a.name.split(' ')[0];
      const nombreB = b.name.split(' ')[0];

      const pesoA = this.PRIORIDAD_JORNADAS[nombreA] || 99;
      const pesoB = this.PRIORIDAD_JORNADAS[nombreB] || 99;

      if (pesoA === pesoB) {
        return a.name.localeCompare(b.name); // Desempate alfabético interno por horas
      }
      return pesoA - pesoB;
    });
  });

  // 3. Matriz estructural limpia blindada contra desordenamiento del backend
  readonly matrizJornadas = computed<FilaJornadaInterface[]>(() => {
    const dataRaw = this.todosLosCuposRaw();
    const careerId = this.carreraSeleccionadaId();
    const periodId = this.periodoLectivoId();
    const levelId = this.nivelSeleccionadoId();
    const listaJornadasOrdered = this.workdays();

    const filtrados = dataRaw.filter(item => 
        item.career?.id === careerId &&
        item.schoolPeriod?.id === periodId &&
        item.academicPeriod?.id === levelId
    );

    return listaJornadasOrdered.map(jornada => {
        const registrosDeEstaJornada = filtrados.filter(f => f.workday?.id === jornada.id);
        
        const celdas: CeldaHorarioInterface[] = registrosDeEstaJornada.map(reg => {
            const max = reg.capacity || 0;
            const ocupados = reg.studentsCount || reg.enrolledStudents || 0;
            const porcentaje = max > 0 ? (ocupados / max) * 100 : 0;
            
            let semaforo: 'verde' | 'naranja' | 'rojo' = 'verde';
            if (porcentaje >= 100) semaforo = 'rojo';
            else if (porcentaje >= 80) semaforo = 'naranja';

            return {
                id: reg.id,
                horario: reg.workday?.name || jornada.name, 
                paralelo: reg.parallel?.name || 'Sin Nombre',
                cupoMaximo: max,
                estudiantesContados: ocupados,
                colorSemaforo: semaforo
            };
        });

        // Garantizar de forma estricta que los paralelos mantengan orden A, B, C, D al actualizar
        celdas.sort((a, b) => a.paralelo.localeCompare(b.paralelo));

        return {
            jornadaId: jornada.id,
            jornadaNombre: jornada.name,
            bloquesHorarios: [{
                horarioNombre: jornada.name,
                celdas: celdas
            }]
        };
    });
  });

  // --- COMPUTADOS PARA MÉTRICAS Y GRÁFICO (DOUGHNUT) ---
  readonly totalCuposNivel = computed(() => {
    return this.matrizJornadas().reduce((sum, fila) => 
      sum + fila.bloquesHorarios[0].celdas.reduce((cSum, c) => cSum + c.cupoMaximo, 0), 0
    );
  });

  readonly totalOcupadosNivel = computed(() => {
    return this.matrizJornadas().reduce((sum, fila) => 
      sum + fila.bloquesHorarios[0].celdas.reduce((cSum, c) => cSum + c.estudiantesContados, 0), 0
    );
  });

  readonly totalDisponiblesNivel = computed(() => {
    const res = this.totalCuposNivel() - this.totalOcupadosNivel();
    return res < 0 ? 0 : res;
  });

  readonly porcentajeOcupacionGlobal = computed(() => {
    const total = this.totalCuposNivel();
    if (total === 0) return 0;
    return Math.round((this.totalOcupadosNivel() / total) * 100);
  });

  readonly chartData = computed(() => {
    return {
      labels: ['Ocupado', 'Disponible'],
      datasets: [
        {
          data: [this.totalOcupadosNivel(), this.totalDisponiblesNivel()],
          backgroundColor: ['#f97316', '#22c55e'],
          hoverBackgroundColor: ['#ea580c', '#16a34a'],
          borderWidth: 0
        }
      ]
    };
  });

  readonly chartOptions = signal({
    cutout: '78%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true }
    }
  });

  // --- LÓGICA DE INICIALIZACIÓN ---
  ngOnInit(): void {
    this.cargarDatosSimulados();
  }

  private cargarDatosSimulados(): void {
    // Aquí mandas a llamar tus servicios reales HTTP de backend
    this.careers.set([{ id: 'c1', name: 'Pedagogía de los Idiomas Nacionales y Extranjeros' }]);
    this.schoolPeriods.set([
      { id: 'p1', name: 'Período 2026-1' },
      { id: 'p2', name: 'Periodo 2027-1' }
    ]);
    this.todosLosNivelesRaw.set([
      { id: 'n2', name: 'Nivel A2.2' },
      { id: 'n4', name: 'Nivel B2.2' },
      { id: 'n1', name: 'Nivel A1.2' },
      { id: 'n3', name: 'Nivel B1.2' }
    ]);

    // Selección por defecto
    this.carreraSeleccionadaId.set('c1');
    this.periodoLectivoId.set('p1');
    
    // Al setear el primer nivel ordenado
    if (this.academicPeriods().length > 0) {
      this.nivelSeleccionadoId.set(this.academicPeriods()[0].id);
    }

    // Datos simulados de la base de datos (Ejemplo inicial para pruebas)
    this.simularCuposBaseDeDatos();
  }

  seleccionarNivel(id: string): void {
    this.nivelSeleccionadoId.set(id);
  }

  // --- MOCK CRUD CONTROL (GUARDADO INMUTABLE) ---
  abrirEdicionCupo(celda: CeldaHorarioInterface): void {
    this.celdaSeleccionada.set(celda);
    this.cupoEdicionInput.set(celda.cupoMaximo);
    this.mostrarModalCrud.set(true);
  }

  guardarCupoModificado(): void {
    const celda = this.celdaSeleccionada();
    if (celda) {
      // Modificamos el valor directamente en el array crudo simulación de backend
      const copiaRaw = [...this.todosLosCuposRaw()];
      const indice = copiaRaw.findIndex(item => item.id === celda.id);
      
      if (indice !== -1) {
        copiaRaw[indice].capacity = this.cupoEdicionInput();
        this.todosLosCuposRaw.set(copiaRaw); // Se dispara el computed manteniendo el .sort estricto
      }
    }
    this.mostrarModalCrud.set(false);
  }

  eliminarCupoExistente(): void {
    const celda = this.celdaSeleccionada();
    if (celda && celda.estudiantesContados === 0) {
      const filtrados = this.todosLosCuposRaw().filter(item => item.id !== celda.id);
      this.todosLosCuposRaw.set(filtrados);
    }
    this.mostrarModalCrud.set(false);
  }

  private simularCuposBaseDeDatos(): void {
    // Generador masivo simulado que replica la estructura exacta de tus catálogos de Postgres
    const mockList: any[] = [];
    const jornadasConfig = [
      { id: 'j1', name: 'Matutina (07:00 - 09:00)' },
      { id: 'j2', name: 'Matutina (10:00 - 12:00)' },
      { id: 'j3', name: 'Vespertina (13:00 - 15:00)' },
      { id: 'j4', name: 'Vespertina (15:00 - 17:00)' },
      { id: 'j5', name: 'Nocturna (17:00 - 19:00)' },
      { id: 'j6', name: 'Nocturna (19:00 - 21:00)' }
    ];
    const paralelosConfig = [
      { id: 'pa', name: 'Paralelo A' },
      { id: 'pb', name: 'Paralelo B' },
      { id: 'pc', name: 'Paralelo C' },
      { id: 'pd', name: 'Paralelo D' }
    ];

    let idCounter = 1;

    this.schoolPeriods().forEach(per => {
      this.todosLosNivelesRaw().forEach(niv => {
        jornadasConfig.forEach(jor => {
          paralelosConfig.forEach(par => {
            mockList.push({
              id: `cp-${idCounter++}`,
              schoolPeriod: { id: per.id },
              career: { id: 'c1' },
              academicPeriod: { id: niv.id },
              parallel: par,
              workday: jor,
              capacity: 40,
              studentsCount: Math.floor(Math.random() * 38) // Simulación de alumnos dinámicos
            });
          });
        });
      });
    });

    this.todosLosCuposRaw.set(mockList);
  }
}