"use client";

import { useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Upload,
  Download,
  Link as LinkIcon,
  ExternalLink,
  Loader2,
} from "lucide-react";

export default function QRCodeGenerator() {
  const canvasRef = useRef(null);

  const [url, setUrl] = useState("");
  const [logo, setLogo] = useState(null);
  const [isGenerated, setIsGenerated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const getQRSize = (value) => {
    if (value.length < 100) return 300;
    if (value.length < 200) return 360;
    return 420;
  };

  const generateQR = async () => {
    if (!canvasRef.current || !url) return;

    setIsLoading(true);
    setIsGenerated(false);

    const canvas = canvasRef.current;
    const qrSize = getQRSize(url);

    try {
      await QRCode.toCanvas(canvas, url, {
        width: qrSize,
        margin: 4,
        errorCorrectionLevel: logo ? "H" : "M",
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      });

      if (!logo) {
        setIsGenerated(true);
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = new Image();
      img.src = URL.createObjectURL(logo);

      img.onload = () => {
        const scale = url.length > 200 ? 0.15 : 0.22;
        const size = canvas.width * scale;
        const x = (canvas.width - size) / 2;
        const y = (canvas.height - size) / 2;

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(x - 10, y - 10, size + 20, size + 20, 14);
        ctx.fill();

        ctx.drawImage(img, x, y, size, size);
        setIsGenerated(true);
      };
    } catch (err) {
      console.error("QR generation failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadQR = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = "qr-code.png";
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const previewURL = () => {
    window.open(url, "_blank");
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-950 dark:to-black px-4">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 md:p-8 space-y-8">

        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            QR Code Generator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Generate a QR with optional logo branding
          </p>
        </div>

        {/* URL INPUT */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Website URL
          </label>

          <div className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 focus-within:ring-2 focus-within:ring-slate-400 dark:focus-within:ring-slate-600">
            <LinkIcon size={16} className="text-slate-400" />
            <input
              className="w-full bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          {url && (
            <button
              onClick={previewURL}
              className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              Preview URL <ExternalLink size={14} />
            </button>
          )}
        </div>

        {/* LOGO UPLOAD */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Logo (optional)
          </label>

          <label className="flex items-center justify-center gap-2 cursor-pointer rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-4 text-sm text-slate-500 hover:border-slate-500 transition">
            <Upload size={16} />
            {logo ? logo.name : "Upload logo"}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => setLogo(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        {/* GENERATE BUTTON */}
        <button
          onClick={generateQR}
          disabled={!url || isLoading}
          className="w-full rounded-lg bg-slate-900 text-white py-2.5 font-medium hover:bg-slate-800 disabled:opacity-40 transition flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Generating...
            </>
          ) : (
            "Generate QR"
          )}
        </button>

        {/* QR PREVIEW */}
        {/* {isGenerated && ( */}
          <div className="flex flex-col items-center gap-6 pt-4">
            <div className="rounded-xl bg-white p-4 shadow-md">
              <canvas ref={canvasRef} />
            </div>

            <button
              onClick={downloadQR}
              className="flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Download size={16} />
              Download QR
            </button>
          </div>
        {/* )} */}
      </div>
    </div>
  );
}
