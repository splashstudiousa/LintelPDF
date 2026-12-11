import React, { useState } from 'react';
import { Printer, RefreshCw, Type, Palette, Check, ShieldCheck } from 'lucide-react';

interface AdmissionFileCoverWorkspaceProps {
  onProcessedFile?: (file: any) => void;
}

export const AdmissionFileCoverWorkspace: React.FC<AdmissionFileCoverWorkspaceProps> = () => {
  const [font, setFont] = useState<string>('Caveat');
  const [size, setSize] = useState<number>(30);
  const [bold, setBold] = useState<boolean>(true);
  const [color, setColor] = useState<string>('#0b2fd6');
  const [sameMode, setSameMode] = useState<boolean>(true);

  // Cover 1 state
  const [c1, setC1] = useState({
    name: 'Ayesha Malik',
    soTick: true,
    doTick: false,
    guardian: 'Muhammad Malik',
    contact: '+92 300 1234567',
    className: 'Grade 2 - Ibne Sina',
    session: '2026 - 2027',
  });

  // Cover 2 state
  const [c2, setC2] = useState({
    name: 'Ayesha Malik',
    soTick: true,
    doTick: false,
    guardian: 'Muhammad Malik',
    contact: '+92 300 1234567',
    className: 'Grade 2 - Ibne Sina',
    session: '2026 - 2027',
  });

  const handleC1Change = (field: string, val: any) => {
    const updated = { ...c1, [field]: val };
    setC1(updated);
    if (sameMode) {
      setC2(updated);
    }
  };

  const handleC2Change = (field: string, val: any) => {
    if (sameMode) return;
    setC2(prev => ({ ...prev, [field]: val }));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-5xl py-8 px-4 space-y-6">
      {/* Top Toolbar */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-neutral-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-sky-700 font-bold shadow-inner">
            <Type className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-neutral-900">Admission File Cover Generator</h2>
            <p className="text-xs text-neutral-500">Dual A4 portrait layout with authentic handwriting fonts & tick boxes</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700">
            <span>Mode:</span>
            <select
              value={sameMode ? 'same' : 'diff'}
              onChange={(e) => {
                const isSame = e.target.value === 'same';
                setSameMode(isSame);
                if (isSame) setC2({ ...c1 });
              }}
              className="bg-white border border-neutral-300 rounded-lg px-2 py-1 font-semibold text-neutral-900 cursor-pointer"
            >
              <option value="same">Same on both</option>
              <option value="diff">Different students</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700">
            <span>Font:</span>
            <select
              value={font}
              onChange={(e) => setFont(e.target.value)}
              className="bg-white border border-neutral-300 rounded-lg px-2 py-1 font-semibold text-neutral-900 cursor-pointer"
            >
              <option value="Caveat">Caveat</option>
              <option value="Kalam">Kalam</option>
              <option value="Patrick Hand">Patrick Hand</option>
              <option value="Indie Flower">Indie Flower</option>
              <option value="Shadows Into Light">Shadows Into Light</option>
              <option value="Reenie Beanie">Reenie Beanie</option>
              <option value="Nanum Pen Script">Nanum Pen Script</option>
              <option value="Gochi Hand">Gochi Hand</option>
              <option value="Homemade Apple">Homemade Apple</option>
              <option value="Rock Salt">Rock Salt</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setBold(!bold)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
              bold ? 'bg-sky-600 text-white border-sky-600 shadow-sm' : 'bg-white text-neutral-700 border-neutral-300'
            }`}
          >
            Bold: {bold ? 'ON' : 'OFF'}
          </button>

          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700">
            <span>Size:</span>
            <input
              type="range"
              min="20"
              max="44"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-20 cursor-pointer accent-sky-600"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700">
            <span>Ink:</span>
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="bg-white border border-neutral-300 rounded-lg px-2 py-1 font-semibold text-neutral-900 cursor-pointer"
            >
              <option value="#0b2fd6">Blue</option>
              <option value="#06208f">Dark Blue</option>
              <option value="#1a4bff">Bright Blue</option>
              <option value="#111111">Black</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-sky-700 transition-colors cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* A4 Sheet Preview */}
      <div className="flex justify-center">
        <div
          className="bg-white shadow-xl rounded-none border border-neutral-300 relative print:shadow-none print:border-none"
          style={{ width: '210mm', minHeight: '297mm', padding: '10mm 14mm' }}
        >
          {/* Top Half Cover */}
          <div className="h-[130mm] p-4 flex flex-col justify-between border-4 border-double border-neutral-900 relative mb-8">
            <div className="text-center font-display text-2xl font-black tracking-wider border-2 border-neutral-900 py-2 w-4/5 mx-auto bg-neutral-50 shadow-sm uppercase">
              ADMISSION FORM FILE COVER
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-neutral-900 block mb-1">Student Name</label>
                <input
                  type="text"
                  value={c1.name}
                  onChange={(e) => handleC1Change('name', e.target.value)}
                  style={{
                    fontFamily: `'${font}', cursive`,
                    fontSize: `${size}px`,
                    fontWeight: bold ? 700 : 400,
                    color: color,
                  }}
                  className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-neutral-900 block mb-1">
                  S/O &nbsp;/&nbsp; D/O <small className="text-neutral-500 font-normal">(tick one &amp; write guardian's name)</small>
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-6 font-bold text-sm">
                    <span className="flex items-center gap-2 cursor-pointer" onClick={() => handleC1Change('soTick', !c1.soTick)}>
                      S/O
                      <span
                        className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-lg cursor-pointer ${
                          c1.soTick ? 'bg-sky-100 text-sky-700' : 'bg-white'
                        }`}
                        style={{ fontFamily: `'${font}', cursive`, color }}
                      >
                        {c1.soTick ? '✓' : ''}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 cursor-pointer" onClick={() => handleC1Change('doTick', !c1.doTick)}>
                      D/O
                      <span
                        className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-lg cursor-pointer ${
                          c1.doTick ? 'bg-sky-100 text-sky-700' : 'bg-white'
                        }`}
                        style={{ fontFamily: `'${font}', cursive`, color }}
                      >
                        {c1.doTick ? '✓' : ''}
                      </span>
                    </span>
                  </div>
                  <input
                    type="text"
                    value={c1.guardian}
                    onChange={(e) => handleC1Change('guardian', e.target.value)}
                    style={{
                      fontFamily: `'${font}', cursive`,
                      fontSize: `${size}px`,
                      fontWeight: bold ? 700 : 400,
                      color: color,
                    }}
                    className="flex-1 border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-neutral-900 block mb-1">Contact Number</label>
                <input
                  type="text"
                  value={c1.contact}
                  onChange={(e) => handleC1Change('contact', e.target.value)}
                  style={{
                    fontFamily: `'${font}', cursive`,
                    fontSize: `${size}px`,
                    fontWeight: bold ? 700 : 400,
                    color: color,
                  }}
                  className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-bold text-neutral-900 block mb-1">Class Applying For</label>
                  <input
                    type="text"
                    value={c1.className}
                    onChange={(e) => handleC1Change('className', e.target.value)}
                    style={{
                      fontFamily: `'${font}', cursive`,
                      fontSize: `${size}px`,
                      fontWeight: bold ? 700 : 400,
                      color: color,
                    }}
                    className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-neutral-900 block mb-1">Session</label>
                  <input
                    type="text"
                    value={c1.session}
                    onChange={(e) => handleC1Change('session', e.target.value)}
                    style={{
                      fontFamily: `'${font}', cursive`,
                      fontSize: `${size}px`,
                      fontWeight: bold ? 700 : 400,
                      color: color,
                    }}
                    className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cut Line */}
          <div className="border-t-2 border-dashed border-neutral-400 my-6 relative">
            <span className="absolute left-1/2 -top-3 -translate-x-1/2 bg-white px-3 text-xs text-neutral-500 font-semibold uppercase tracking-wider">
              Cut along dashed line
            </span>
          </div>

          {/* Bottom Half Cover */}
          <div className="h-[130mm] p-4 flex flex-col justify-between border-4 border-double border-neutral-900 relative">
            <div className="text-center font-display text-2xl font-black tracking-wider border-2 border-neutral-900 py-2 w-4/5 mx-auto bg-neutral-50 shadow-sm uppercase">
              ADMISSION FORM FILE COVER
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-neutral-900 block mb-1">Student Name</label>
                <input
                  type="text"
                  value={c2.name}
                  onChange={(e) => handleC2Change('name', e.target.value)}
                  style={{
                    fontFamily: `'${font}', cursive`,
                    fontSize: `${size}px`,
                    fontWeight: bold ? 700 : 400,
                    color: color,
                  }}
                  className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-neutral-900 block mb-1">
                  S/O &nbsp;/&nbsp; D/O <small className="text-neutral-500 font-normal">(tick one &amp; write guardian's name)</small>
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-6 font-bold text-sm">
                    <span className="flex items-center gap-2 cursor-pointer" onClick={() => handleC2Change('soTick', !c2.soTick)}>
                      S/O
                      <span
                        className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-lg cursor-pointer ${
                          c2.soTick ? 'bg-sky-100 text-sky-700' : 'bg-white'
                        }`}
                        style={{ fontFamily: `'${font}', cursive`, color }}
                      >
                        {c2.soTick ? '✓' : ''}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 cursor-pointer" onClick={() => handleC2Change('doTick', !c2.doTick)}>
                      D/O
                      <span
                        className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-lg cursor-pointer ${
                          c2.doTick ? 'bg-sky-100 text-sky-700' : 'bg-white'
                        }`}
                        style={{ fontFamily: `'${font}', cursive`, color }}
                      >
                        {c2.doTick ? '✓' : ''}
                      </span>
                    </span>
                  </div>
                  <input
                    type="text"
                    value={c2.guardian}
                    onChange={(e) => handleC2Change('guardian', e.target.value)}
                    style={{
                      fontFamily: `'${font}', cursive`,
                      fontSize: `${size}px`,
                      fontWeight: bold ? 700 : 400,
                      color: color,
                    }}
                    className="flex-1 border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-neutral-900 block mb-1">Contact Number</label>
                <input
                  type="text"
                  value={c2.contact}
                  onChange={(e) => handleC2Change('contact', e.target.value)}
                  style={{
                    fontFamily: `'${font}', cursive`,
                    fontSize: `${size}px`,
                    fontWeight: bold ? 700 : 400,
                    color: color,
                  }}
                  className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-bold text-neutral-900 block mb-1">Class Applying For</label>
                  <input
                    type="text"
                    value={c2.className}
                    onChange={(e) => handleC2Change('className', e.target.value)}
                    style={{
                      fontFamily: `'${font}', cursive`,
                      fontSize: `${size}px`,
                      fontWeight: bold ? 700 : 400,
                      color: color,
                    }}
                    className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-neutral-900 block mb-1">Session</label>
                  <input
                    type="text"
                    value={c2.session}
                    onChange={(e) => handleC2Change('session', e.target.value)}
                    style={{
                      fontFamily: `'${font}', cursive`,
                      fontSize: `${size}px`,
                      fontWeight: bold ? 700 : 400,
                      color: color,
                    }}
                    className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm border border-neutral-200 text-center text-xs text-neutral-600">
        In <strong className="text-neutral-900">"Same on both"</strong> mode, typing in either copy fills both covers. In <strong className="text-neutral-900">"Different students"</strong> mode, each cover is customized independently. Click tick boxes to mark S/O or D/O.
      </div>
    </div>
  );
};
