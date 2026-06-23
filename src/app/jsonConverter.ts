/**
 * JSON to AST Converter - Handles conversion of JSON representations to HL7 AST
 */

import { HL7AST, HL7Segment, HL7Field } from '@types/hl7';
import { v4 as uuid } from 'uuid';

export class JSONConverter {
  /**
   * Convert JSON string to HL7AST
   */
  static jsonToAST(jsonStr: string): HL7AST | null {
    try {
      const parsed = JSON.parse(jsonStr);
      return this.parseAST(parsed);
    } catch (error) {
      console.error('Failed to parse JSON:', error);
      return null;
    }
  }

  /**
   * Parse JSON object into HL7AST structure
   */
  private static parseAST(obj: any): HL7AST {
    if (!obj || typeof obj !== 'object') {
      return { segments: [] };
    }

    const segments: HL7Segment[] = [];

    // Handle segments array
    if (Array.isArray(obj.segments)) {
      obj.segments.forEach((segObj: any, index: number) => {
        const segment = this.parseSegment(segObj, index);
        if (segment) {
          segments.push(segment);
        }
      });
    }

    const ast: HL7AST = { segments };

    // Copy metadata fields
    if (obj.messageType) ast.messageType = obj.messageType;
    if (obj.sendingApplication) ast.sendingApplication = obj.sendingApplication;
    if (obj.receivingApplication) ast.receivingApplication = obj.receivingApplication;
    if (obj.timestamp) ast.timestamp = obj.timestamp;
    if (obj.messageControlId) ast.messageControlId = obj.messageControlId;
    if (obj.version) ast.version = obj.version;

    return ast;
  }

  /**
   * Parse JSON segment object
   */
  private static parseSegment(obj: any, sequenceNumber: number): HL7Segment | null {
    if (!obj || typeof obj !== 'object') {
      return null;
    }

    const id = obj.id || `segment-${sequenceNumber}-${uuid().substring(0, 8)}`;
    const name = obj.name || 'UNKNOWN';
    const fields: HL7Field[] = [];

    // Parse fields array
    if (Array.isArray(obj.fields)) {
      obj.fields.forEach((fieldObj: any) => {
        const field = this.parseField(fieldObj);
        fields.push(field);
      });
    }

    return {
      id,
      name,
      sequenceNumber,
      fields,
      raw: obj.raw || name,
    };
  }

  /**
   * Parse JSON field object
   */
  private static parseField(obj: any): HL7Field {
    if (!obj || typeof obj !== 'object') {
      return { value: '' };
    }

    const field: HL7Field = {
      value: obj.value || '',
    };

    if (Array.isArray(obj.components)) {
      field.components = obj.components;
    }

    if (Array.isArray(obj.repetitions)) {
      field.repetitions = obj.repetitions;
    }

    return field;
  }

  /**
   * Validate JSON structure before conversion
   */
  static isValidJSON(jsonStr: string): boolean {
    try {
      const obj = JSON.parse(jsonStr);
      return (
        obj &&
        typeof obj === 'object' &&
        (Array.isArray(obj.segments) || typeof obj.segments === 'undefined')
      );
    } catch {
      return false;
    }
  }

  /**
   * Get JSON parse error message
   */
  static getParseError(jsonStr: string): string | null {
    try {
      JSON.parse(jsonStr);
      return null;
    } catch (error) {
      if (error instanceof SyntaxError) {
        return error.message;
      }
      return 'Unknown JSON parse error';
    }
  }
}
