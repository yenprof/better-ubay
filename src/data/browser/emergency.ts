import { emergencyContactSchema } from '../../domain/schemas';
import {
  selectEmergencyContactEntries,
  type EmergencyContactEntry,
} from '../emergencyContacts';
import { parseModules } from './parse';

const emergencyModules = import.meta.glob('/content/emergency/*.json', {
  eager: true,
  import: 'default',
});

export function loadEmergencyContactEntries(): EmergencyContactEntry[] {
  return selectEmergencyContactEntries(
    parseModules(emergencyModules, emergencyContactSchema)
  );
}
