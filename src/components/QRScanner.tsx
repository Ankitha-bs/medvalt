import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import { X, Camera, RefreshCw } from 'lucide-react';

export default function QRScanner({ onClose }: { onClose: () => void }) {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Timeout added to ensure the DOM element is ready
    const timer = setTimeout(() => {
      try {
        scannerRef.current = new Html5QrcodeScanner(
          "reader",
          { 
            fps: 10, 
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0 
          },
          /* verbose= */ false
        );

        scannerRef.current.render(
          (decodedText) => {
            // Check if it's a MedVault URL
            if (decodedText.includes('/doctor/patient/')) {
              const patientId = decodedText.split('/doctor/patient/')[1];
              scannerRef.current?.clear();
              onClose();
              navigate(`/doctor/patient/${patientId}`);
            } else {
              // Try to treat it as a raw patient ID
              onClose();
              navigate(`/doctor/patient/${decodedText}`);
            }
          },
          (errorMessage) => {
            // Low priority error - just log it
          }
        );
      } catch (err) {
        console.error("Scanner init error:", err);
        setError("Could not access camera. Please check permissions.");
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Scanner clear error:", err));
      }
    };
  }, [navigate, onClose]);

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col p-4">
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center gap-3">
          <div className="bg-white/10 p-2 rounded-xl text-white">
            <Camera className="w-5 h-5" />
          </div>
          <h3 className="text-white font-bold tracking-tight">QR Scanner</h3>
        </div>
        <button 
          onClick={onClose}
          className="p-2 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center gap-8">
        <div id="reader" className="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20"></div>
        
        {error && (
          <div className="bg-red-500/20 text-red-200 border border-red-500/30 p-4 rounded-2xl text-center flex flex-col items-center gap-3 max-w-[280px]">
            <RefreshCw className="w-6 h-6" />
            <p className="text-xs font-bold uppercase tracking-widest">{error}</p>
          </div>
        )}

        <div className="text-center space-y-2">
          <p className="text-white/60 text-sm font-medium">Position the QR code within the frame</p>
          <p className="text-blue-400 text-xs font-bold uppercase tracking-widest tracking-widest">Scanning Patient Records...</p>
        </div>
      </div>
    </div>
  );
}
