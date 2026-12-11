import React from 'react';
import { FileCoverTagMakerWorkspace } from './FileCoverTagMakerWorkspace';

interface AdmissionFileCoverWorkspaceProps {
  onProcessedFile?: (file: any) => void;
}

export const AdmissionFileCoverWorkspace: React.FC<AdmissionFileCoverWorkspaceProps> = (props) => {
  return <FileCoverTagMakerWorkspace {...props} />;
};

export default AdmissionFileCoverWorkspace;
