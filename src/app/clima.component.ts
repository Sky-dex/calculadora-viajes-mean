import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClimaService } from './clima.service';

@Component({
  selector: 'app-clima',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clima.component.html',
})
export class ClimaComponent {
  private climaService = inject(ClimaService);

  ciudad = '';
  climaData: any = null;
  cargando = false;
  errorMsg = '';

  buscarClima(): void {
    const ciudadTrim = this.ciudad.trim();
    if (!ciudadTrim) return;

    this.cargando = true;
    this.errorMsg = '';
    this.climaData = null;

    this.climaService.getClima(ciudadTrim).subscribe({
      next: (data: any) => {
        this.climaData = data;
        this.cargando = false;
      },
      error: () => {
        this.errorMsg = 'No se pudo obtener el clima. Verifica el nombre de la ciudad.';
        this.cargando = false;
      },
    });
  }
}