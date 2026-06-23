/**
 * HL7 Builder - Converts AST back to HL7 raw text
 */

import { HL7AST, HL7Segment, HL7_SEPARATORS } from '@types/hl7';

export class HL7Builder {
  /**
   * Build HL7 raw message from AST
   */
  static build(ast: HL7AST): string {
    if (!ast.segments || ast.segments.length === 0) {
      return '';
    }

    return ast.segments.map((segment) => this.buildSegment(segment)).join('\n');
  }

  /**
   * Build a single segment line
   */
  private static buildSegment(segment: HL7Segment): string {
    const parts = [segment.name];

    segment.fields.forEach((field, index) => {
      const fieldValue = field.value || '';
      parts.push(fieldValue);
    });

    return parts.join(HL7_SEPARATORS.FIELD);
  }

  /**
   * Update a field in a segment
   */
  static updateSegmentField(
    segment: HL7Segment,
    fieldIndex: number,
    newValue: string
  ): HL7Segment {
    const updatedSegment = { ...segment };
    updatedSegment.fields = [...segment.fields];

    if (fieldIndex >= 0 && fieldIndex < updatedSegment.fields.length) {
      updatedSegment.fields[fieldIndex] = {
        value: newValue,
      };
    } else {
      // Extend fields if necessary
      while (updatedSegment.fields.length <= fieldIndex) {
        updatedSegment.fields.push({ value: '' });
      }
      updatedSegment.fields[fieldIndex] = { value: newValue };
    }

    updatedSegment.raw = this.buildSegment(updatedSegment);
    return updatedSegment;
  }

  /**
   * Add a new segment to AST
   */
  static addSegment(ast: HL7AST, segmentName: string): HL7AST {
    const newSegment: HL7Segment = {
      id: `${segmentName}-${Date.now()}`,
      name: segmentName,
      sequenceNumber: ast.segments.length,
      fields: [],
      raw: segmentName,
    };

    return {
      ...ast,
      segments: [...ast.segments, newSegment],
    };
  }

  /**
   * Remove a segment from AST
   */
  static removeSegment(ast: HL7AST, segmentId: string): HL7AST {
    return {
      ...ast,
      segments: ast.segments.filter((seg) => seg.id !== segmentId),
    };
  }

  /**
   * Update an entire segment
   */
  static updateSegment(ast: HL7AST, segmentId: string, updatedSegment: HL7Segment): HL7AST {
    return {
      ...ast,
      segments: ast.segments.map((seg) => (seg.id === segmentId ? updatedSegment : seg)),
    };
  }

  /**
   * Get segment by ID
   */
  static getSegment(ast: HL7AST, segmentId: string): HL7Segment | undefined {
    return ast.segments.find((seg) => seg.id === segmentId);
  }
}
