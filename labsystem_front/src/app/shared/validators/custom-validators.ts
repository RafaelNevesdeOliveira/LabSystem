import { ValidatorFn } from '@angular/forms';

export function lacreValidator(): ValidatorFn {
  return (control) => {
    const value = control.value as string;

    if (!value) {
      return null;
    }

    const regex = /^[A-Z0-9-]+$/;
    if (!regex.test(value)) {
      return { invalidLacre: true };
    }

    return null;
  };
}

export function coordenadasGPSValidator(): ValidatorFn {
  return (control) => {
    const value = control.value as { latitude: number; longitude: number };

    if (!value) {
      return null;
    }

    if (value.latitude < -90 || value.latitude > 90) {
      return { invalidLatitude: true };
    }

    if (value.longitude < -180 || value.longitude > 180) {
      return { invalidLongitude: true };
    }

    return null;
  };
}
