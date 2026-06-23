/**
 * React Flow graph type definitions
 */

import { Node, Edge } from 'reactflow';

export interface HL7NodeData {
  id: string;
  label: string;
  type: 'message' | 'segment' | 'field';
  segmentName?: string;
  fieldIndex?: number;
  value?: string;
  fieldName?: string;
  isSelected?: boolean;
  isEditing?: boolean;
}

export type HL7Node = Node<HL7NodeData>;

export interface HL7GraphState {
  nodes: HL7Node[];
  edges: Edge[];
}

export const NODE_TYPES = {
  message: 'message',
  segment: 'segment',
  field: 'field',
} as const;
