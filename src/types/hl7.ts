/**
 * HL7 v2 type definitions and data structures
 */

export interface HL7Field {
  value: string;
  components?: string[];
  repetitions?: string[];
}

export interface HL7Segment {
  id: string;
  name: string;
  sequenceNumber: number;
  fields: HL7Field[];
  raw: string;
}

export interface HL7AST {
  segments: HL7Segment[];
  messageType?: string;
  sendingApplication?: string;
  receivingApplication?: string;
  timestamp?: string;
  messageControlId?: string;
  version?: string;
}

export interface ValidationError {
  type: 'error' | 'warning' | 'info';
  segment: string;
  field?: number;
  message: string;
  line?: number;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

// HL7 Separators
export const HL7_SEPARATORS = {
  FIELD: '|',
  COMPONENT: '^',
  REPETITION: '~',
  ESCAPE: '\\',
  SUBCOMPONENT: '&',
};

// Common HL7 Segment Names
export enum HL7SegmentType {
  MSH = 'MSH', // Message Header
  PID = 'PID', // Patient Identification
  PV1 = 'PV1', // Patient Visit
  OBX = 'OBX', // Observation/Result
  ORC = 'ORC', // Common Order
  RXE = 'RXE', // Pharmacy/Treatment Encoded Order
  AL1 = 'AL1', // Patient Allergy Information
  DG1 = 'DG1', // Diagnosis
  PR1 = 'PR1', // Procedures
  GT1 = 'GT1', // Guarantor
  IN1 = 'IN1', // Insurance
  NK1 = 'NK1', // Next of Kin
  EVN = 'EVN', // Event Type
  PD1 = 'PD1', // Patient Additional Demographic
  DB1 = 'DB1', // Disability
}

// MSH Segment Field Definitions (0-indexed after name)
export const MSH_FIELDS = [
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
];

// PID Segment Field Definitions
export const PID_FIELDS = [
  'Sequence Number',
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
];

export const PV1_FIELDS = [
  'Sequence Number',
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
  'Transfer to Bad Debt Code',
  'Transfer to Bad Debt Date',
  'Bad Debt Agency Code',
  'Bad Debt Transfer Amount',
  'Bad Debt Recovery Amount',
  'Delete Account Indicator',
  'Delete Account Date',
  'Discharge Disposition',
  'Discharged to Location',
  'Diet Type',
  'Servicing Facility',
  'Bed Status',
  'Account Status',
  'Pending Location',
  'Prior Temporary Location',
  'Admission Date Time',
  'Discharge Date Time',
  'Length of Stay',
  'Patient Disposition',
  'Discharge to Disposition',
];
