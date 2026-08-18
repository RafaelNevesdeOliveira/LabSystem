import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'gps',
  standalone: true,
})
export class GpsPipe implements PipeTransform {
  transform(value: { latitude: number; longitude: number }): string {
    return `${value.latitude.toFixed(6)}, ${value.longitude.toFixed(6)}`;
  }
}
