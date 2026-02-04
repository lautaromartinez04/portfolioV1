// src/components/postulaciones/PostulacionDetailModal.jsx
import React, { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { PostulacionesAPI } from "../../api/postulaciones";
import "react-pdf/dist/esm/Page/TextLayer.css";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "../../styles/PostulacionDetailModal.css";

// Configurar el worker de PDF.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

export default function PostulacionDetailModal({ item, onClose }) {
  const [blob, setBlob] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [cvErr, setCvErr] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let revoke = null;
    (async () => {
      try {
        if (!item?.id) return;
        setLoading(true);
        const fileBlob = await PostulacionesAPI.cvInlineBlob(item.id);
        setBlob(fileBlob);
      } catch (e) {
        console.error("CV load error:", e);
        setCvErr(e?.payload?.detail || e?.message || "No se pudo cargar el CV");
      } finally {
        setLoading(false);
      }
    })();
    return () => { if (revoke) revoke(); };
  }, [item?.id]);

  if (!item) return null;

  return (
    <div
      className="modal-backdrop-custom"
      onMouseDown={(e) => {
        if (e.target.classList.contains("modal-backdrop-custom")) onClose?.();
      }}
    >
      <div className="modal-card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h5 className="m-0">
            <i className="fa-regular fa-id-card me-2" />
            {item.nombre} {item.apellido}
          </h5>
          <button className="btn-close" onClick={onClose} />
        </div>

        <div className="modal-body">
          {loading && <div className="text-center p-3">Cargando CV...</div>}
          {cvErr && <div className="alert alert-warning">{cvErr}</div>}

          {!loading && !cvErr && blob && (
            <div className="pdf-viewer">
              <Document
                file={blob}
                onLoadSuccess={({ numPages }) => setNumPages(numPages)}
              >
                {Array.from({ length: numPages }, (_, i) => (
                  <Page key={i + 1} pageNumber={i + 1} />
                ))}
              </Document>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-light" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
