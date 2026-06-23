/**
 * HL7 v2 Message Parser
 * Converts HL7 raw text into structured AST
 */

import { HL7AST, HL7Segment, HL7Field, HL7_SEPARATORS } from '@types/hl7';
import { v4 as uuid } from 'uuid';

export class HL7Parser {
  /**
   * Parse raw HL7 message string into AST
   */
  static parse(rawMessage: string): HL7AST {
    if (!rawMessage || rawMessage.trim().length === 0) {
      return { segments: [] };
    }

    const lines = rawMessage.split('\n').filter((line) => line.trim().length > 0);
    if (lines.length === 0) {
      return { segments: [] };
    }

    const segments: HL7Segment[] = [];
    let messageMetadata: Partial<HL7AST> = {};

    lines.forEach((line, index) => {
      const segment = this.parseSegment(line, index);
      if (segment) {
        segments.push(segment);

        // Extract metadata from MSH segment
        if (segment.name === 'MSH' && index === 0) {
          messageMetadata = this.extractMSHMetadata(segment);
        }
      }
    });

    return {
      segments,
      ...messageMetadata,
    };
  }

  /**
   * Parse a single HL7 segment line
   */
  private static parseSegment(line: string, sequenceNumber: number): HL7Segment | null {
    const parts = line.split(HL7_SEPARATORS.FIELD);
    if (parts.length === 0) {
      return null;
    }

    const segmentName = parts[0];
    const fields: HL7Field[] = [];

    // Special handling for MSH segment (field separator is part of the segment)
    if (segmentName === 'MSH' && parts.length > 1) {
      // MSH|^~\&|... format
      fields.push({
        value: parts[1], // Encoding characters
      });

      // Rest of the fields
      for (let i = 2; i < parts.length; i++) {
        fields.push(this.parseField(parts[i]));
      }
    } else {
      // Regular segments
      for (let i = 1; i < parts.length; i++) {
        fields.push(this.parseField(parts[i]));
      }
    }

    return {
      id: uuid(),
      name: segmentName,
      sequenceNumber,
      fields,
      raw: line,
    };
  }

  /**
   * Parse a field (handle components and repetitions)
   */
  private static parseField(fieldValue: string): HL7Field {
    if (!fieldValue) {
      return { value: '' };
    }

    const components = fieldValue.split(HL7_SEPARATORS.COMPONENT);
    const repetitions = fieldValue.split(HL7_SEPARATORS.REPETITION);

    return {
      value: fieldValue,
      components: components.length > 1 ? components : undefined,
      repetitions: repetitions.length > 1 ? repetitions : undefined,
    };
  }

  /**
   * Extract metadata from MSH segment
   */
  private static extractMSHMetadata(segment: HL7Segment): Partial<HL7AST> {
    const metadata: Partial<HL7AST> = {};

    if (segment.fields.length > 8) {
      const messageType = segment.fields[8]?.value;
      if (messageType) {
        metadata.messageType = messageType;
      }
    }

    if (segment.fields.length > 2) {
      metadata.sendingApplication = segment.fields[2]?.value;
    }

    if (segment.fields.length > 4) {
      metadata.receivingApplication = segment.fields[4]?.value;
    }

    if (segment.fields.length > 6) {
      metadata.timestamp = segment.fields[6]?.value;
    }

    if (segment.fields.length > 9) {
      metadata.messageControlId = segment.fields[9]?.value;
    }

    if (segment.fields.length > 11) {
      metadata.version = segment.fields[11]?.value;
    }

    return metadata;
  }

  /**
   * Get segment field names for a given segment type
   */
  static getFieldNames(segmentName: string): string[] {
    const fieldMap: Record<string, string[]> = {
      MSH: [
        'Field Separator',
        'Encoding Characters',
        'Sending Application',
        'Sending Facility',
        'Receiving Application',
        'Receiving Facility',
        'Timestamp',
        'Security',
        'Message Type',
        'Message Control ID',
        'Processing ID',
        'Version ID',
      ],
      PID: [
        'Set ID',
        'Patient ID External',
        'Patient ID Internal',
        'Patient ID Alternate',
        'Patient Name',
        'Mother Maiden Name',
        'Date of Birth',
        'Administrative Sex',
        'Patient Alias',
        'Race',
        'Patient Address',
        'Country Code',
        'Phone Number Home',
        'Phone Number Business',
        'Primary Language',
        'Marital Status',
        'Religion',
        'Patient Account Number',
        'SSN Number Patient',
        'Driver License Number Patient',
        'Mother Identifier',
        'Ethnic Group',
        'Birth Place',
        'Multiple Indicator',
        'Birth Order',
        'Citizenship',
        'Veterans Military Status',
        'Nationality Code',
        'Patient Death Date Time',
        'Patient Death Indicator',
      ],
      PV1: [
        'Set ID',
        'Patient Class',
        'Assigned Patient Location',
        'Admission Type',
        'Preadmit Number',
        'Prior Patient Location',
        'Attending Doctor',
        'Referring Doctor',
        'Consulting Doctor',
        'Hospital Service',
        'Temporary Location',
        'Preadmit Test Indicator',
        'Readmission Indicator',
        'Admit Source',
        'Ambulatory Status',
        'VIP Indicator',
        'Admitting Doctor',
        'Patient Type',
        'Visit Number',
        'Financial Class',
        'Charge Price Indicator',
        'Courtesy Code',
        'Credit Rating',
        'Contract Code',
        'Contract Effective Date',
        'Contract Amount',
        'Contract Period',
        'Interest Code',
      ],
    };

    return fieldMap[segmentName] || [];
  }
}
