/**
 * Graph Builder - Converts HL7 AST to React Flow nodes and edges
 */

import { Node, Edge } from 'reactflow';
import { HL7AST, HL7Segment } from '@types/hl7';
import { HL7NodeData } from '@types/graph';

export class GraphBuilder {
  private static nodeWidth = 200;
  private static nodeHeight = 80;
  private static verticalSpacing = 120;
  private static horizontalSpacing = 280;

  /**
   * Build React Flow nodes and edges from HL7 AST
   */
  static buildGraph(ast: HL7AST) {
    const nodes: Node<HL7NodeData>[] = [];
    const edges: Edge[] = [];

    if (!ast.segments || ast.segments.length === 0) {
      return { nodes, edges };
    }

    // Create message node
    const messageNodeId = 'message-root';
    nodes.push({
      id: messageNodeId,
      data: {
        id: messageNodeId,
        label: `HL7 Message`,
        type: 'message',
      },
      position: { x: 0, y: 0 },
      draggable: false,
      selectable: true,
    });

    // Create segment nodes
    let yOffset = this.verticalSpacing * 2;
    ast.segments.forEach((segment, segmentIndex) => {
      const xOffset = segmentIndex * this.horizontalSpacing;

      // Segment node
      const segmentNodeId = segment.id;
      nodes.push({
        id: segmentNodeId,
        data: {
          id: segmentNodeId,
          label: `${segment.name}`,
          type: 'segment',
          segmentName: segment.name,
        },
        position: { x: xOffset, y: yOffset },
        draggable: true,
        selectable: true,
      });

      // Edge from message to segment
      edges.push({
        id: `edge-${messageNodeId}-${segmentNodeId}`,
        source: messageNodeId,
        target: segmentNodeId,
        animated: false,
      });

      // Create field nodes
      let fieldYOffset = yOffset + this.verticalSpacing;
      segment.fields.forEach((field, fieldIndex) => {
        const fieldNodeId = `${segmentNodeId}-field-${fieldIndex}`;
        const fieldLabel = this.getFieldLabel(segment.name, fieldIndex, field.value);
        const fieldName = this.getFieldName(segment.name, fieldIndex);

        nodes.push({
          id: fieldNodeId,
          type: 'field',
          data: {
            id: fieldNodeId,
            label: fieldLabel,
            type: 'field',
            segmentName: segment.name,
            fieldIndex: fieldIndex,
            value: field.value,
            fieldName: fieldName,
          },
          position: { x: xOffset, y: fieldYOffset },
          draggable: true,
          selectable: true,
        });

        // Edge from segment to field
        edges.push({
          id: `edge-${segmentNodeId}-${fieldNodeId}`,
          source: segmentNodeId,
          target: fieldNodeId,
          animated: false,
        });

        fieldYOffset += 60;
      });
    });

    return { nodes, edges };
  }

  /**
   * Get field name based on segment type and field index
   */
  private static getFieldName(segmentName: string, fieldIndex: number): string {
    const fieldNames: Record<string, string[]> = {
      MSH: [
        'Encoding',
        'Sending App',
        'Sending Fac',
        'Receiving App',
        'Receiving Fac',
        'Timestamp',
        'Security',
        'Message Type',
        'Control ID',
        'Processing ID',
        'Version',
      ],
      PID: [
        'Set ID',
        'Patient ID Ext',
        'Patient ID Int',
        'Patient ID Alt',
        'Patient Name',
        'Mother Maiden',
        'Date of Birth',
        'Sex',
        'Alias',
        'Race',
        'Address',
        'Country',
        'Phone Home',
        'Phone Work',
        'Language',
        'Marital Status',
        'Religion',
        'Account #',
        'SSN',
        'Driver License',
        'Mother ID',
        'Ethnic Group',
        'Birth Place',
        'Multiple Ind',
        'Birth Order',
        'Citizenship',
        'Vet Status',
        'Nationality',
        'Death Date',
        'Death Indicator',
      ],
      PV1: [
        'Set ID',
        'Patient Class',
        'Location',
        'Admission Type',
        'Preadmit #',
        'Prior Location',
        'Attending Dr',
        'Referring Dr',
        'Consulting Dr',
        'Hospital Service',
        'Temp Location',
        'Preadmit Test',
        'Readmission',
        'Admit Source',
        'Ambulatory Status',
        'VIP Indicator',
        'Admitting Dr',
        'Patient Type',
        'Visit #',
        'Financial Class',
        'Charge Price',
        'Courtesy Code',
        'Credit Rating',
        'Contract Code',
        'Effective Date',
        'Amount',
        'Period',
        'Interest Code',
      ],
    };

    const names = fieldNames[segmentName];
    if (names && fieldIndex < names.length) {
      return names[fieldIndex];
    }

    return `Field ${fieldIndex}`;
  }

  /**
   * Get field label based on segment type and field index
   */
  private static getFieldLabel(segmentName: string, fieldIndex: number, value: string): string {
    const fieldName = this.getFieldName(segmentName, fieldIndex);
    return `${fieldName}: ${this.truncateValue(value)}`;
  }

  /**
   * Truncate long values for display
   */
  private static truncateValue(value: string, maxLength: number = 20): string {
    if (!value) return '(empty)';
    return value.length > maxLength ? value.substring(0, maxLength) + '...' : value;
  }

  /**
   * Find segment by node ID
   */
  static getSegmentFromNodeId(ast: HL7AST, nodeId: string): HL7Segment | null {
    return ast.segments.find((seg) => seg.id === nodeId) || null;
  }

  /**
   * Get field index from node ID
   */
  static getFieldIndexFromNodeId(nodeId: string): number | null {
    const match = nodeId.match(/field-(\d+)$/);
    return match ? parseInt(match[1], 10) : null;
  }
}
