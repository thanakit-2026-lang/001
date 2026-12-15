import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Moon,
  RotateCcw,
  Sun,
  Sunrise,
  Sunset,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  CampusLocation,
  CampusZone,
  ZONE_METADATA,
} from './data/locations';
import { CampusScene, LabelProjection } from './scene/CampusScene';

function formatThaiTime(hourFloat: number): string {
  const normalized = ((hourFloat % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.round((normalized - h) * 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

function getPeriodLabel(hourFloat: number): { label: string; isNight: boolean } {
  const h = ((hourFloat % 24) + 24) % 24;
  if (h >= 5.5 && h < 8.5) return { label: 'ยามเช้า', isNight: false };
  if (h >= 8.5 && h < 16.5) return { label: 'กลางวัน', isNight: false };
  if (h >= 16.5 && h < 19.0) return { label: 'ยามเย็น', isNight: false };
  return { label: 'กลางคืน', isNight: true };
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<CampusScene | null>(null);
  const labelNodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeZone, setActiveZone] = useState<CampusZone | 'all'>('all');
  const [timeOfDay, setTimeOfDay] = useState<number>(10.5);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [menuOpen, setMenuOpen] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;

  const handleLabelProjections = useCallback((projections: LabelProjection[]) => {
    const visibleAll = showLabelsRef.current;
    for (const proj of projections) {
      const el = labelNodeRefs.current[proj.id];
      if (!el) continue;
      if (!visibleAll || !proj.visible) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      el.style.opacity = proj.distance > 75 && selectedIdRef.current !== proj.id ? '0.78' : '1';
      el.style.pointerEvents = 'auto';
      el.style.transform = `translate3d(${proj.x.toFixed(1)}px, ${proj.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      el.style.zIndex = selectedIdRef.current === proj.id ? '30' : String(Math.max(1, 25 - Math.round(proj.distance * 0.2)));
    }
  }, []);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const campusScene = new CampusScene(container, {
      onSelectLocation: (id) => setSelectedId(id),
      onUpdateLabels: handleLabelProjections,
      onContextLostChange: (lost) => setContextLost(lost),
    });
    sceneRef.current = campusScene;

    return () => {
      campusScene.dispose();
      sceneRef.current = null;
    };
  }, [handleLabelProjections]);

  useEffect(() => {
    sceneRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  const handleSelectLocation = (id: string) => {
    sceneRef.current?.flyToLocation(id);
  };

  const handleResetOverview = () => {
    sceneRef.current?.resetCamera();
  };

  const filteredLocations = useMemo(() => {
    if (activeZone === 'all') return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter((l) => l.zone === activeZone);
  }, [activeZone]);

  const selectedLocation: CampusLocation | null = useMemo(
    () => CAMPUS_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId]
  );

  const handleStepLocation = (dir: -1 | 1) => {
    if (!selectedLocation) {
      handleSelectLocation(CAMPUS_LOCATIONS[0].id);
      return;
    }
    const idx = CAMPUS_LOCATIONS.findIndex((l) => l.id === selectedLocation.id);
    const nextIdx = (idx + dir + CAMPUS_LOCATIONS.length) % CAMPUS_LOCATIONS.length;
    handleSelectLocation(CAMPUS_LOCATIONS[nextIdx].id);
  };

  const { label: periodLabel, isNight } = getPeriodLabel(timeOfDay);

  const surfaceClass = isNight
    ? 'bg-slate-900/92 text-slate-100 border-slate-700/80'
    : 'bg-white/95 text-slate-800 border-emerald-900/12';

  const mutedTextClass = isNight ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none bg-emerald-950">
      {/* Dedicated Empty Container for Three.js WebGL Canvas */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* WebGL Context Lost Graceful Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-emerald-950/95 text-white p-6">
          <div className="max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-center shadow-xl">
            <h2 className="font-display text-lg font-semibold mb-2">
              ไม่สามารถแสดงผลกราฟิก 3 มิติชั่วคราว
            </h2>
            <p className="text-sm text-slate-300 mb-4">
              ระบบ WebGL กำลังรีเซ็ตการเชื่อมต่อ กรุณารอสักครู่หรือรีเฟรชหน้าเว็บเพื่อดูแผนที่อีกครั้ง
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition-colors"
            >
              โหลดหน้าใหม่
            </button>
          </div>
        </div>
      )}

      {/* Floating 3D Thai Building Labels Layer */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-10">
        {CAMPUS_LOCATIONS.map((loc) => {
          const isSelected = selectedId === loc.id;
          return (
            <button
              key={loc.id}
              type="button"
              ref={(el) => {
                labelNodeRefs.current[loc.id] = el;
              }}
              onClick={() => handleSelectLocation(loc.id)}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
              }}
              className={`fixed pointer-events-auto group flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium shadow-md border transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                isSelected
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg font-semibold'
                  : isNight
                    ? 'bg-slate-900/92 text-amber-100 border-amber-400/40 hover:bg-amber-500 hover:text-slate-950'
                    : 'bg-white/95 text-slate-800 border-emerald-700/20 hover:bg-emerald-700 hover:text-white'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: isSelected ? '#0f172a' : loc.accentColor }}
                aria-hidden="true"
              />
              <span>{loc.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Top Header Bar */}
      <header
        className={`fixed top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4 px-4 py-2.5 rounded-2xl border shadow-lg transition-colors duration-200 max-w-[95vw] ${surfaceClass}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-bold tracking-tight truncate">
              แผนที่ชีววิถี 3 มิติ — วิทยาลัยเทคโนโลยีพะเยา
            </h1>
            <p className={`text-[11px] truncate ${mutedTextClass}`}>
              ศูนย์การเรียนรู้เศรษฐกิจพอเพียง · ลากเพื่อหมุน 360° · เลื่อนลูกกลิ้งเพื่อซูม
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            title={showLabels ? 'ซ่อนป้ายชื่ออาคาร' : 'แสดงป้ายชื่ออาคาร'}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isNight
                ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                : 'border-slate-200 hover:bg-emerald-50 text-slate-700'
            }`}
          >
            {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{showLabels ? 'ซ่อนป้าย' : 'แสดงป้าย'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetOverview}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ภาพรวม</span>
          </button>
        </div>
      </header>

      {/* Left Menu: เลือกกดไปดูแต่ละอาคาร (Collapsible) */}
      <aside className="fixed top-20 left-3 z-30 flex items-start gap-2">
        {menuOpen ? (
          <div
            className={`w-64 sm:w-72 max-h-[calc(100vh-110px)] flex flex-col rounded-2xl border shadow-xl overflow-hidden transition-colors duration-200 ${surfaceClass}`}
          >
            <div
              className={`flex items-center justify-between px-4 py-3 border-b ${
                isNight ? 'border-slate-800' : 'border-slate-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-display text-sm font-semibold">จุดเรียนรู้ ({CAMPUS_LOCATIONS.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="พับเมนูสถานที่"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isNight ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Zone Filter Segmented Control */}
            <div
              className={`grid grid-cols-5 gap-1 p-2 border-b text-[11px] font-medium ${
                isNight ? 'border-slate-800 bg-slate-950/50' : 'border-slate-100 bg-slate-50'
              }`}
            >
              {[
                { key: 'all', label: 'ทั้งหมด' },
                { key: 'front', label: 'หน้า' },
                { key: 'center', label: 'กลาง' },
                { key: 'left', label: 'ซ้าย' },
                { key: 'right', label: 'ขวา' },
              ].map((tab) => {
                const active = activeZone === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveZone(tab.key as CampusZone | 'all')}
                    className={`py-1.5 px-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : isNight
                          ? 'text-slate-400 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Location List */}
            <div className="overflow-y-auto campus-scroll p-2 space-y-1">
              {filteredLocations.map((loc) => {
                const isSelected = selectedId === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectLocation(loc.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : isNight
                          ? 'hover:bg-slate-800/90 text-slate-200'
                          : 'hover:bg-emerald-50 text-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{loc.name}</div>
                      <div
                        className={`text-[10px] truncate ${
                          isSelected ? 'text-emerald-100' : mutedTextClass
                        }`}
                      >
                        {loc.zoneLabel} · {loc.category}
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-white' : mutedTextClass
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border shadow-lg text-xs font-semibold transition-colors cursor-pointer ${surfaceClass}`}
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>จุดเรียนรู้</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </aside>

      {/* Right Panel: แถบปรับเวลา กลางวัน/กลางคืน + ปุ่มซูม */}
      <aside className="fixed top-20 right-3 z-30 flex flex-col items-end gap-2.5">
        <div
          className={`w-56 sm:w-64 rounded-2xl border shadow-xl p-4 transition-colors duration-200 ${surfaceClass}`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {isNight ? (
                <Moon className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <span className="font-display text-sm font-semibold">เวลา กลางวัน / กลางคืน</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between mb-2">
            <span className="font-display text-xl font-bold tabular-nums">
              {formatThaiTime(timeOfDay)}
            </span>
            <span className={`text-xs font-medium ${mutedTextClass}`}>{periodLabel}</span>
          </div>

          <input
            type="range"
            min={0}
            max={24}
            step={0.25}
            value={timeOfDay}
            onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
            aria-label="แถบปรับเวลากลางวันและกลางคืน"
            className="w-full time-slider mb-3"
            style={{
              background:
                'linear-gradient(90deg, #0f172a 0%, #fb923c 25%, #38bdf8 50%, #f97316 75%, #0f172a 100%)',
              borderRadius: '9999px',
              height: '8px',
            }}
          />

          {/* Quick Time Presets */}
          <div className="grid grid-cols-4 gap-1">
            {[
              { label: 'เช้า', hour: 7.0, icon: Sunrise },
              { label: 'กลางวัน', hour: 11.5, icon: Sun },
              { label: 'เย็น', hour: 17.75, icon: Sunset },
              { label: 'กลางคืน', hour: 21.0, icon: Moon },
            ].map((preset) => {
              const Icon = preset.icon;
              const isNear = Math.abs(timeOfDay - preset.hour) < 1.2;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setTimeOfDay(preset.hour)}
                  className={`flex flex-col items-center gap-0.5 py-1.5 px-1 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                    isNear
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : isNight
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        : 'bg-slate-100 hover:bg-emerald-50 text-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          <p className={`mt-2.5 text-[11px] leading-snug ${mutedTextClass}`}>
            {isNight
              ? 'เปิดไฟส่องสว่างภายในอาคารและเสาไฟถนนอัตโนมัติ'
              : 'เลื่อนไปช่วงค่ำเพื่อเปิดไฟอาคารและเสาไฟถนน'}
          </p>
        </div>

        {/* Camera Zoom & Reset Quick Controls */}
        <div className={`flex flex-col rounded-xl border shadow-lg overflow-hidden ${surfaceClass}`}>
          <button
            type="button"
            onClick={() => sceneRef.current?.zoomStep('in')}
            title="ซูมเข้า"
            className={`p-2.5 transition-colors cursor-pointer ${
              isNight ? 'hover:bg-slate-800' : 'hover:bg-emerald-50'
            }`}
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className={`h-px ${isNight ? 'bg-slate-800' : 'bg-slate-200'}`} />
          <button
            type="button"
            onClick={() => sceneRef.current?.zoomStep('out')}
            title="ซูมออก"
            className={`p-2.5 transition-colors cursor-pointer ${
              isNight ? 'hover:bg-slate-800' : 'hover:bg-emerald-50'
            }`}
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Bottom Selected Building Info Card */}
      {selectedLocation && (
        <div
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(560px,92vw)] rounded-2xl border shadow-2xl p-4 transition-colors duration-200 ${surfaceClass}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className={`text-xs font-medium mb-0.5 ${mutedTextClass}`}>
                <span style={{ color: ZONE_METADATA[selectedLocation.zone].color }} className="font-semibold">
                  {selectedLocation.zoneLabel}
                </span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{selectedLocation.category}</span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold truncate">
                {selectedLocation.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleResetOverview}
              aria-label="ปิดรายละเอียดและกลับภาพรวม"
              className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${
                isNight ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${isNight ? 'text-slate-300' : 'text-slate-600'}`}>
            {selectedLocation.description}
          </p>

          <div
            className={`mt-3 pt-2.5 border-t flex items-center justify-between gap-2 ${
              isNight ? 'border-slate-800' : 'border-slate-100'
            }`}
          >
            <div className={`text-[11px] truncate ${mutedTextClass}`}>
              {selectedLocation.highlights.join(' · ')}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleStepLocation(-1)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  isNight
                    ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                ก่อนหน้า
              </button>
              <button
                type="button"
                onClick={() => handleStepLocation(1)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                จุดถัดไป
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
