import React, { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, onClose, duration = 8000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div
      id="error-toast"
      className="fixed bottom-5 right-5 z-50 max-w-md bg-red-50 border-l-4 border-red-600 p-4 rounded-xl shadow-2xl flex items-start gap-3 animate-slide-in-right transition-all duration-300"
    >
      <div className="flex-shrink-0 text-red-600 mt-0.5">
        <AlertTriangle className="w-5.5 h-5.5" />
      </div>
      <div className="flex-grow">
        <h4 className="text-sm font-bold text-red-900">Alerta de Sistema</h4>
        <p className="text-xs text-red-700 mt-1 leading-relaxed font-medium">{message}</p>
      </div>
      <button
        onClick={onClose}
        className="flex-shrink-0 text-red-400 hover:text-red-700 transition-colors p-1 rounded-md focus:outline-none"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
