/**
 * Segment Node Component for React Flow
 */

import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';
import { HL7NodeData } from '@types/graph';
import { useEditorStore } from '@app/store';
import './nodes.css';

interface SegmentNodeProps {
  data: HL7NodeData;
  selected: boolean;
  isConnectable: boolean;
}

export const SegmentNode: React.FC<SegmentNodeProps> = ({ data, selected, isConnectable }) => {
  const { selectedSegmentId, selectSegment } = useEditorStore();
  const isSelected = selectedSegmentId === data.id;

  return (
    <div
      className={`node segment-node ${selected ? 'selected' : ''} ${
        isSelected ? 'active' : ''
      }`}
      onClick={() => selectSegment(isSelected ? null : data.id)}
    >
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />
      <div className="node-label">{data.label}</div>
      <div className="node-fields">
        {data.label && <span className="segment-name">{data.segmentName}</span>}
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
    </div>
  );
};
