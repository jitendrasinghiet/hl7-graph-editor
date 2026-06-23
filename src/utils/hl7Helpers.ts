/**
 * HL7 Helper Utilities
 */

import { HL7AST, ValidationError } from '@types/hl7';

export class HL7Helpers {
  /**
   * Format HL7 message with proper indentation (for display)
   */
  static formatHL7ForDisplay(rawHL7: string): string {
    return rawHL7;
  }

  /**
   * Get error count by type
   */
  static getErrorCounts(errors: ValidationError[]): Record<string, number> {
    const counts = { error: 0, warning: 0, info: 0 };
    errors.forEach((err) => {
      counts[err.type]++;
    });
    return counts;
  }

  /**
   * Filter errors by segment
   */
  static getErrorsBySegment(errors: ValidationError[], segmentName: string): ValidationError[] {
    return errors.filter((err) => err.segment === segmentName);
  }

  /**
   * Copy text to clipboard
   */
  static async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      return false;
    }
  }

  /**
   * Format AST as JSON with indentation
   */
  static formatASTAsJSON(ast: HL7AST): string {
    return JSON.stringify(ast, null, 2);
  }

  /**
   * Get example HL7 message
   */
  static getExampleHL7Message(): string {
    return `MSH|^~\\&|LAB|HOSP|EMR|HOSP|20260101||ADT^A01|123|P|2.5
PID|1||12345||DOE^JOHN||19800101|M
PV1|1|I|WARD^101^A`;
  }

  /**
   * Validate HL7 raw text format
   */
  static isValidHL7Format(text: string): boolean {
    if (!text || text.trim().length === 0) {
      return false;
    }

    const lines = text.split('\n').filter((line) => line.trim().length > 0);
    if (lines.length === 0) {
      return false;
    }

    const firstLine = lines[0];
    return firstLine.startsWith('MSH|') || firstLine.startsWith('MSH^');
  }

  /**
   * Get segment color by type
   */
  static getSegmentColor(segmentName: string): string {
    const colorMap: Record<string, string> = {
      MSH: '#667eea',
      PID: '#42a5f5',
      PV1: '#66bb6a',
      OBX: '#ab47bc',
      ORC: '#ec407a',
      RXE: '#29b6f6',
      DG1: '#ef5350',
      PR1: '#ffa726',
      AL1: '#ff7043',
      NK1: '#7e57c2',
    };

    return colorMap[segmentName] || '#90caf9';
  }
}
