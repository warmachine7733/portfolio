import React, { useMemo } from "react";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
// Bundled into this lazily loaded chunk as a data URL, so no separate .pdf request is made
import resumeDataUrl from "../../../../public/Prateek-Jena-Resume.pdf";

const toBytes = (dataUrl: string) => {
  const binary = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

const ResumeViewer: React.FC = () => {
  const layoutPlugin = defaultLayoutPlugin();
  // Fresh bytes on each open: pdf.js transfers (detaches) the buffer it is given
  const fileBytes = useMemo(() => toBytes(resumeDataUrl), []);

  return (
    <Worker workerUrl="/pdf.worker.min.js">
      <Viewer fileUrl={fileBytes} plugins={[layoutPlugin]} />
    </Worker>
  );
};

export default ResumeViewer;
