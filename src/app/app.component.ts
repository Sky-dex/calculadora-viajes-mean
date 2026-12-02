import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { NgIf, NgFor, AsyncPipe } from "@angular/common";
import { ClimaComponent } from "./clima.component";

// Importaciones de ng2-charts y chart.js (Gráficas)
import { BaseChartDirective } from "ng2-charts";
import { ChartConfiguration, ChartData, Chart, registerables } from "chart.js";
Chart.register(...registerables);
import { ViajesService, Viaje } from "./viajes.service";

// Importaciones de sesion
import {
  Auth,
  authState,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  User,
} from "@angular/fire/auth";

import { Observable, BehaviorSubject } from "rxjs";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [
    FormsModule,
    NgIf,
    NgFor,
    AsyncPipe,
    BaseChartDirective,
    ClimaComponent,
  ],
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.css"],
})
export class AppComponent implements OnInit {

  // Estados de Autenticación
  mostrarClima = false;
  email = "";
  password = "";
  registered = false;
  user$: Observable<User | null>;

  // Estados de Viajes
  viaje: Viaje = {
    destino: "",
    fecha: "",
    dias: null,
    transporte: null,
    hospedaje: null,
    alimentacion: null,
    extras: null,
  };
  modoEdicion = false;
  idEditando = "";

  // BehaviorSubject para manejar la lista reactiva de viajes hacia el HTML con | async
  private viajesSubject = new BehaviorSubject<Viaje[]>([]);
  viajes$: Observable<Viaje[]> = this.viajesSubject.asObservable();

  // Configuracion de la grafica tipo dona
  public doughnutChartOptions: ChartConfiguration<"doughnut">["options"] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Distribución Global del Presupuesto" },
    },
  };

  public doughnutChartData: ChartData<"doughnut"> = {
    labels: ["Transporte", "Hospedaje", "Alimentación", "Extras"],
    datasets: [
      {
        data: [0, 0, 0, 0],
        backgroundColor: ["#0d6efd", "#198754", "#ffc107", "#dc3545"],
      },
    ],
  };

  // Configuracion de la grafica de barras
  public barChartOptions: ChartConfiguration<"bar">["options"] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: "Costo Total por Destino" },
    },
    scales: {
      y: { beginAtZero: true },
    },
  };

  public barChartData: ChartData<"bar"> = {
    labels: [],
    datasets: [
      {
        data: [],
        label: "Costo Total ($)",
        backgroundColor: "#0d6efd",
      },
    ],
  };

  constructor(
    private auth: Auth,
    private viajesService: ViajesService, // Servicio de PHP + MySQL
  ) {
    this.user$ = authState(this.auth); //Inicializador de firebase autenticador
  }

  //Para los cambios de sesion al cargar los datos de cada usuario
  ngOnInit(): void {
    this.user$.subscribe((user) => {
      if (user) {
        this.cargarViajes(); // Para carga solo los datos de este usuario específico
      } else {
        this.viajesSubject.next([]); // Limpiar tabla
        this.ultimoDestino = "Ninguno";
      }
    });
  }

  //guarda el ultimo destino
  ultimoDestino: string = "Ninguno";

  // Método para cargar y refrescar los viajes desde la BD para las graficas
  cargarViajes(): void {
    this.viajesService.getAll().subscribe({
      next: (listaViajes) => {
        this.viajesSubject.next(listaViajes);
        this.actualizarGraficaDona(listaViajes);
        this.actualizarGraficaBarras(listaViajes);

        //Actualiza el ultimo destino mostrado
        if (listaViajes && listaViajes.length > 0) {
          this.ultimoDestino = listaViajes[listaViajes.length - 1].destino;
        } else {
          this.ultimoDestino = "Ninguno";
        }
      },
      error: (err) => {
        console.error("Error al cargar los viajes desde PHP:", err);
      },
    });
  }

  // MÉTODOS DE AUTENTICACIÓN

  async registrar() {
    try {
      await createUserWithEmailAndPassword(
        this.auth,
        this.email,
        this.password,
      );
      await signOut(this.auth);
      this.registered = true;
      this.password = "";
    } catch (error) {
      console.error("Error al registrar:", error);
      alert(
        "No se pudo crear la cuenta. Verifica el correo o si la contraseña es muy corta.",
      );
    }
  }

  async ingresar() {
    try {
      await signInWithEmailAndPassword(this.auth, this.email, this.password);
      this.password = "";
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      alert("Correo o contraseña incorrectos.");
    }
  }

  async ingresarConGoogle() {
    try {
      await signInWithPopup(this.auth, new GoogleAuthProvider());
    } catch (error) {
      console.error("Error con Google:", error);
    }
  }

  async salir() {
    await signOut(this.auth);
    this.email = "";
    this.password = "";
    this.resetearFormulario();
  }

  // MÉTODOS DE GRÁFICAS

  private actualizarGraficaDona(viajes: Viaje[]): void {
    let tTotal = 0;
    let hTotal = 0;
    let aTotal = 0;
    let eTotal = 0;

    viajes.forEach((v) => {
      tTotal += Number(v.transporte || 0);
      hTotal += Number(v.hospedaje || 0);
      aTotal += Number(v.alimentacion || 0);
      eTotal += Number(v.extras || 0);
    });

    this.doughnutChartData = {
      labels: ["Transporte", "Hospedaje", "Alimentación", "Extras"],
      datasets: [
        {
          data: [tTotal, hTotal, aTotal, eTotal],
          backgroundColor: ["#0d6efd", "#198754", "#ffc107", "#dc3545"],
        },
      ],
    };
  }

  private actualizarGraficaBarras(viajes: Viaje[]): void {
    const destinos = viajes.map((v) => v.destino);
    const costosTotales = viajes.map((v) => Number(v.costoTotal || 0));

    this.barChartData = {
      labels: destinos,
      datasets: [
        {
          data: costosTotales,
          label: "Costo Total ($)",
          backgroundColor: "#0d6efd",
        },
      ],
    };
  }

  // MÉTODOS DE VIAJES

  private calcularCostos(
    transporte: number | null,
    hospedaje: number | null,
    alimentacion: number | null,
    extras: number | null,
    dias: number | null,
  ) {
    const t = Number(transporte || 0);
    const h = Number(hospedaje || 0);
    const a = Number(alimentacion || 0);
    const e = Number(extras || 0);
    const d = Number(dias || 0);

    const costoVariable = a + e;
    const costoFijo = t + h;
    const costoTotal = costoVariable + costoFijo;
    const costoPorDia = d > 0 ? Number((costoTotal / d).toFixed(2)) : 0;

    return { costoVariable, costoFijo, costoTotal, costoPorDia };
  }

  //Calcular y enviar los datos para guardar, creados o editados
  async guardar(): Promise<void> {
    const {
      destino,
      fecha,
      dias,
      transporte,
      hospedaje,
      alimentacion,
      extras,
    } = this.viaje;

    if (
      !destino.trim() ||
      !fecha ||
      dias === null ||
      dias <= 0 ||
      transporte === null ||
      transporte < 0 ||
      hospedaje === null ||
      hospedaje < 0 ||
      alimentacion === null ||
      alimentacion < 0 ||
      extras === null ||
      extras < 0
    ) {
      alert(
        "Por favor completa todos los campos con valores válidos (costos mayores a 0 y destino requerido).",
      );
      return;
    }

    const { costoVariable, costoFijo, costoTotal, costoPorDia } =
      this.calcularCostos(transporte, hospedaje, alimentacion, extras, dias);

    const payload: Viaje = {
      destino,
      fecha,
      dias,
      transporte,
      hospedaje,
      alimentacion,
      extras,
      costoVariable,
      costoFijo,
      costoTotal,
      costoPorDia,
    };

    //Actualiza si esta en modo edicion sino crea un registro nuevo
    if (this.modoEdicion && this.idEditando) {
      payload._id = this.idEditando;
      payload.id = this.idEditando;
      this.viajesService.update(payload).subscribe({
        next: () => {
          this.cargarViajes();
          this.resetearFormulario();
        },
        error: (err) => {
          console.error("Error al actualizar:", err);
          alert("No se pudo actualizar el viaje.");
        },
      });
    } else {
      this.viajesService.create(payload).subscribe({
        next: () => {
          this.cargarViajes();
          this.resetearFormulario();
        },
        error: (err) => {
          console.error("Error al guardar:", err);
          alert("No se pudo guardar el viaje.");
        },
      });
    }
  }

  // Eliminar viaje conectado con PHP y MySQL
  async eliminar(id: string | number | undefined): Promise<void> {
    if (!id) return;
    if (!confirm("¿Eliminar este viaje?")) return;

    this.viajesService.delete(id).subscribe({
      next: () => {
        this.cargarViajes();
      },
      error: (err) => {
        console.error("Error al eliminar:", err);
        alert("No se pudo eliminar el viaje.");
      },
    });
  }

  editar(v: Viaje): void {
    this.viaje = { ...v };
    this.modoEdicion = true;
    const viajeId = v._id || v.id;
    this.idEditando = viajeId ? String(viajeId) : "";
  }

  resetearFormulario(): void {
    this.viaje = {
      destino: "",
      fecha: "",
      dias: null,
      transporte: null,
      hospedaje: null,
      alimentacion: null,
      extras: null,
    };
    this.modoEdicion = false;
    this.idEditando = "";
  }
}