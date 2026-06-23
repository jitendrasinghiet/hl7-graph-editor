/**
 * HL7 Validator - Validates HL7 structure and content
 */

import { HL7AST, ValidationResult, ValidationError } from '@types/hl7';

export class HL7Validator {
  /**
   * Validate HL7 message
   */
  static validate(ast: HL7AST): ValidationResult {
    const errors: ValidationError[] = [];

    // Rule 1: MSH segment must be present and first
    if (!ast.segments || ast.segments.length === 0) {
      errors.push({
        type: 'error',
        segment: 'MSH',
        message: 'HL7 message is empty',
      });
      return { isValid: false, errors };
    }

    const firstSegment = ast.segments[0];
    if (firstSegment.name !== 'MSH') {
      errors.push({
        type: 'error',
        segment: firstSegment.name,
        line: 0,
        message: 'MSH segment must be the first segment in the message',
      });
    }

    // Rule 2: Validate MSH segment fields
    if (firstSegment.name === 'MSH') {
      const mshErrors = this.validateMSH(firstSegment);
      errors.push(...mshErrors);
    }

    // Rule 3: Check for PID segment (recommended for ADT messages)
    const hasPID = ast.segments.some((seg) => seg.name === 'PID');
    const messageType = ast.messageType;
    if (messageType?.startsWith('ADT') && !hasPID) {
      errors.push({
        type: 'warning',
        segment: 'PID',
        message: 'PID segment recommended for ADT messages',
      });
    }

    // Rule 4: Validate segment names
    ast.segments.forEach((segment, index) => {
      if (!segment.name || segment.name.length !== 3) {
        errors.push({
          type: 'error',
          segment: segment.name || 'UNKNOWN',
          line: index,
          message: 'Invalid segment name (must be 3 characters)',
        });
      }
    });

    // Rule 5: Validate specific segments
    ast.segments.forEach((segment, index) => {
      if (segment.name === 'PID') {
        const pidErrors = this.validatePID(segment);
        errors.push(...pidErrors);
      } else if (segment.name === 'PV1') {
        const pv1Errors = this.validatePV1(segment);
        errors.push(...pv1Errors);
      }
    });

    return {
      isValid: errors.filter((e) => e.type === 'error').length === 0,
      errors,
    };
  }

  /**
   * Validate MSH segment
   */
  private static validateMSH(segment: any): ValidationError[] {
    const errors: ValidationError[] = [];

    // Field separator should be present
    if (!segment.fields || segment.fields.length < 2) {
      errors.push({
        type: 'error',
        segment: 'MSH',
        field: 1,
        message: 'MSH must have field separator and encoding characters',
      });
    }

    // Encoding characters validation
    if (segment.fields && segment.fields.length > 1) {
      const encodingChars = segment.fields[1].value;
      if (!encodingChars || encodingChars.length < 4) {
        errors.push({
          type: 'warning',
          segment: 'MSH',
          field: 2,
          message: 'Encoding characters should be ^~\\& format',
        });
      }
    }

    // Version field
    if (segment.fields && segment.fields.length > 11) {
      const version = segment.fields[11].value;
      if (version && !this.isValidHL7Version(version)) {
        errors.push({
          type: 'warning',
          segment: 'MSH',
          field: 12,
          message: `Unknown HL7 version: ${version}`,
        });
      }
    }

    return errors;
  }

  /**
   * Validate PID segment
   */
  private static validatePID(segment: any): ValidationError[] {
    const errors: ValidationError[] = [];

    // Check for patient identifier
    const hasPatientID = segment.fields && segment.fields.length > 3 && segment.fields[3].value;
    if (!hasPatientID) {
      errors.push({
        type: 'warning',
        segment: 'PID',
        field: 4,
        message: 'Patient ID is recommended',
      });
    }

    // Check for patient name
    const hasPatientName = segment.fields && segment.fields.length > 4 && segment.fields[4].value;
    if (!hasPatientName) {
      errors.push({
        type: 'warning',
        segment: 'PID',
        field: 5,
        message: 'Patient Name is recommended',
      });
    }

    // Validate date of birth format if present
    if (segment.fields && segment.fields.length > 6) {
      const dob = segment.fields[6].value;
      if (dob && !this.isValidHL7Date(dob)) {
        errors.push({
          type: 'warning',
          segment: 'PID',
          field: 7,
          message: `Invalid date format for DOB: ${dob} (expected YYYYMMDD)`,
        });
      }
    }

    return errors;
  }

  /**
   * Validate PV1 segment
   */
  private static validatePV1(segment: any): ValidationError[] {
    const errors: ValidationError[] = [];

    // Patient class is recommended
    if (!segment.fields || !segment.fields[1] || !segment.fields[1].value) {
      errors.push({
        type: 'info',
        segment: 'PV1',
        field: 2,
        message: 'Patient Class is recommended',
      });
    }

    return errors;
  }

  /**
   * Validate HL7 date format (YYYYMMDD)
   */
  private static isValidHL7Date(dateStr: string): boolean {
    if (!dateStr) return true; // Empty is OK
    if (!/^\d{8}$/.test(dateStr)) return false; // Must be 8 digits

    const year = parseInt(dateStr.substring(0, 4), 10);
    const month = parseInt(dateStr.substring(4, 6), 10);
    const day = parseInt(dateStr.substring(6, 8), 10);

    if (month < 1 || month > 12) return false;
    if (day < 1 || day > 31) return false;
    if (year < 1900 || year > 2100) return false;

    return true;
  }

  /**
   * Validate HL7 version
   */
  private static isValidHL7Version(version: string): boolean {
    const validVersions = ['2.1', '2.2', '2.3', '2.3.1', '2.4', '2.5', '2.5.1', '2.6', '2.7', '2.8'];
    return validVersions.includes(version);
  }

  /**
   * Get validation errors for a specific segment
   */
  static getSegmentErrors(ast: HL7AST, segmentId: string): ValidationError[] {
    const result = this.validate(ast);
    const segment = ast.segments.find((s) => s.id === segmentId);
    if (!segment) return [];
    return result.errors.filter((e) => e.segment === segment.name);
  }
}
