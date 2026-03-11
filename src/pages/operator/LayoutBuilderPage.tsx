import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeftIcon,
  CarIcon,
  BikeIcon,
  TruckIcon,
  LogInIcon,
  LogOutIcon,
  MoveHorizontalIcon,
  SquareIcon,
  ArrowUpIcon,
  RotateCwIcon,
  Trash2Icon,
  SaveIcon,
  PlusIcon,
  SettingsIcon,
  SparklesIcon } from
'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { AppView, CanvasElement, FloorDesign } from '../../lib/types';
import {
  PARKING_STANDARDS,
  LANE_WIDTH,
  checkCollision,
  calculateCapacity,
  calculateOptimalLayout,
  generateSlotId } from
'../../lib/parkingEngine';
interface LayoutBuilderPageProps {
  navigate: (view: AppView) => void;
}
const PIXELS_PER_METER = 20;
type ToolType = CanvasElement['type'] | 'select';
export function LayoutBuilderPage({ navigate }: LayoutBuilderPageProps) {
  const [landWidth, setLandWidth] = useState(40);
  const [landHeight, setLandHeight] = useState(20);
  const [floors, setFloors] = useState<FloorDesign[]>([
  {
    floor: 1,
    name: 'Floor 1',
    elements: []
  }]
  );
  const [currentFloor, setCurrentFloor] = useState(1);
  const [activeTool, setActiveTool] = useState<ToolType>('select');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null
  );
  const [isAutoLayoutModalOpen, setIsAutoLayoutModalOpen] = useState(false);
  const [autoMix, setAutoMix] = useState({
    car: 60,
    bike: 20,
    suv: 20
  });
  const canvasRef = useRef<HTMLDivElement>(null);
  const activeFloor = floors.find((f) => f.floor === currentFloor)!;
  const elements = activeFloor.elements;
  const selectedElement = elements.find((e) => e.id === selectedElementId);
  // Auto-save simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (elements.length > 0) {
        toast.success('Layout auto-saved', {
          description: 'Your changes have been synced to the cloud.',
          duration: 2000
        });
      }
    }, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, [elements.length]);
  const handleSaveAndExit = () => {
    toast.success('Layout saved successfully', {
      description: 'Your parking facility layout is now live.'
    });
    navigate('operator-dashboard');
  };
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool === 'select') {
      if (e.target === canvasRef.current) {
        setSelectedElementId(null);
      }
      return;
    }
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const rawX = (e.clientX - rect.left) / PIXELS_PER_METER;
    const rawY = (e.clientY - rect.top) / PIXELS_PER_METER;
    const x = Math.floor(rawX * 2) / 2;
    const y = Math.floor(rawY * 2) / 2;
    let width = 2;
    let height = 2;
    let label = '';
    switch (activeTool) {
      case 'car-slot':
        width = PARKING_STANDARDS.car.width;
        height = PARKING_STANDARDS.car.height;
        label = `C${elements.filter((e) => e.type === 'car-slot').length + 1}`;
        break;
      case 'bike-slot':
        width = PARKING_STANDARDS.bike.width;
        height = PARKING_STANDARDS.bike.height;
        label = `B${elements.filter((e) => e.type === 'bike-slot').length + 1}`;
        break;
      case 'suv-slot':
        width = PARKING_STANDARDS.suv.width;
        height = PARKING_STANDARDS.suv.height;
        label = `S${elements.filter((e) => e.type === 'suv-slot').length + 1}`;
        break;
      case 'entry':
        label = 'Entry';
        break;
      case 'exit':
        label = 'Exit';
        break;
      case 'lane':
        width = 10;
        height = LANE_WIDTH;
        label = 'Lane';
        break;
      case 'wall':
        width = 10;
        height = 0.5;
        label = 'Wall';
        break;
      case 'ramp':
        width = 4;
        height = 6;
        label = 'Ramp';
        break;
    }
    const newElement: CanvasElement = {
      id: `elem-${Date.now()}`,
      x,
      y,
      width,
      height,
      type: activeTool as CanvasElement['type'],
      label,
      rotation: 0,
      floor: currentFloor
    };
    const collision = checkCollision(
      newElement,
      elements,
      landWidth,
      landHeight
    );
    if (!collision.collides) {
      updateFloorElements([...elements, newElement]);
      setActiveTool('select');
      setSelectedElementId(newElement.id);
    } else {
      toast.error('Cannot place element', {
        description: collision.reason
      });
    }
  };
  const updateFloorElements = (newElements: CanvasElement[]) => {
    setFloors(
      floors.map((f) =>
      f.floor === currentFloor ?
      {
        ...f,
        elements: newElements
      } :
      f
      )
    );
  };
  const updateSelectedElement = (updates: Partial<CanvasElement>) => {
    if (!selectedElement) return;
    const updatedElement = {
      ...selectedElement,
      ...updates
    };
    if ('x' in updates || 'y' in updates || 'rotation' in updates) {
      const collision = checkCollision(
        updatedElement,
        elements,
        landWidth,
        landHeight
      );
      if (collision.collides) {
        toast.error('Invalid position', {
          description: collision.reason
        });
        return;
      }
    }
    updateFloorElements(
      elements.map((e) => e.id === selectedElement.id ? updatedElement : e)
    );
  };
  const deleteSelectedElement = () => {
    if (!selectedElement) return;
    updateFloorElements(elements.filter((e) => e.id !== selectedElement.id));
    setSelectedElementId(null);
  };
  const handleAutoLayout = () => {
    const newElements = calculateOptimalLayout(
      landWidth,
      landHeight,
      autoMix,
      currentFloor
    );
    updateFloorElements(newElements);
    setIsAutoLayoutModalOpen(false);
    toast.success('Auto layout generated');
  };
  const capacity = calculateCapacity(landWidth, landHeight);
  const tools = [
  {
    id: 'select',
    name: 'Select',
    icon: <MoveHorizontalIcon className="w-4 h-4" />,
    color: 'text-white'
  },
  {
    id: 'car-slot',
    name: 'Car Slot',
    desc: '2.5m × 5m',
    icon: <CarIcon className="w-4 h-4" />,
    color: 'text-[#FFC92C]'
  },
  {
    id: 'bike-slot',
    name: 'Bike Slot',
    desc: '1.2m × 2.5m',
    icon: <BikeIcon className="w-4 h-4" />,
    color: 'text-[#C9FF3F]'
  },
  {
    id: 'suv-slot',
    name: 'SUV Slot',
    desc: '3m × 5.5m',
    icon: <TruckIcon className="w-4 h-4" />,
    color: 'text-[#60A5FA]'
  },
  {
    id: 'entry',
    name: 'Entry Gate',
    desc: '2m × 2m',
    icon: <LogInIcon className="w-4 h-4" />,
    color: 'text-green-400'
  },
  {
    id: 'exit',
    name: 'Exit Gate',
    desc: '2m × 2m',
    icon: <LogOutIcon className="w-4 h-4" />,
    color: 'text-[#FF4D6A]'
  },
  {
    id: 'lane',
    name: 'Drive Lane',
    desc: '6m width',
    icon: <MoveHorizontalIcon className="w-4 h-4" />,
    color: 'text-white'
  },
  {
    id: 'wall',
    name: 'Boundary Wall',
    desc: '0.5m width',
    icon: <SquareIcon className="w-4 h-4" />,
    color: 'text-[#94A3B8]'
  },
  {
    id: 'ramp',
    name: 'Ramp',
    desc: '4m × 6m',
    icon: <ArrowUpIcon className="w-4 h-4" />,
    color: 'text-purple-400'
  }];

  const getElementStyle = (element: CanvasElement) => {
    const isRotated = element.rotation === 90 || element.rotation === 270;
    const w = (isRotated ? element.height : element.width) * PIXELS_PER_METER;
    const h = (isRotated ? element.width : element.height) * PIXELS_PER_METER;
    const isSelected = selectedElementId === element.id;
    let bg = 'bg-white/10';
    let border = 'border-white/20';
    let text = 'text-white';
    switch (element.type) {
      case 'car-slot':
        bg = 'bg-[#FFC92C]/20';
        border = 'border-[#FFC92C]/50';
        text = 'text-[#FFC92C]';
        break;
      case 'bike-slot':
        bg = 'bg-[#C9FF3F]/20';
        border = 'border-[#C9FF3F]/50';
        text = 'text-[#C9FF3F]';
        break;
      case 'suv-slot':
        bg = 'bg-[#60A5FA]/20';
        border = 'border-[#60A5FA]/50';
        text = 'text-[#60A5FA]';
        break;
      case 'entry':
        bg = 'bg-green-500/20';
        border = 'border-green-500/50';
        text = 'text-green-400';
        break;
      case 'exit':
        bg = 'bg-[#FF4D6A]/20';
        border = 'border-[#FF4D6A]/50';
        text = 'text-[#FF4D6A]';
        break;
      case 'lane':
        bg = 'bg-white/5';
        border = 'border-white/20 border-dashed';
        break;
      case 'wall':
        bg = 'bg-[#94A3B8]/40';
        border = 'border-[#94A3B8]';
        break;
      case 'ramp':
        bg = 'bg-purple-500/20';
        border = 'border-purple-500/50';
        text = 'text-purple-400';
        break;
    }
    if (isSelected) {
      border =
      'border-[#FFC92C] border-2 shadow-[0_0_15px_rgba(255,201,44,0.5)] z-20';
    }
    return {
      left: element.x * PIXELS_PER_METER,
      top: element.y * PIXELS_PER_METER,
      width: w,
      height: h,
      className: `absolute flex items-center justify-center border ${bg} ${border} ${text} cursor-pointer transition-shadow`
    };
  };
  return (
    <div className="h-screen flex flex-col bg-[#0B0114] overflow-hidden">
      {/* Header */}
      <header className="bg-[#1A0232] border-b border-white/10 h-16 shrink-0 flex items-center justify-between px-4 sm:px-6 shadow-lg z-30">
        <div className="flex items-center">
          <button
            onClick={() => navigate('operator-setup')}
            className="p-2 -ml-2 text-[#94A3B8] hover:text-white rounded-full hover:bg-white/5 transition-colors mr-2">

            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight font-heading">
              Parking Designer
            </h1>
            <p className="text-xs text-[#94A3B8]">
              {landWidth}m × {landHeight}m ({landWidth * landHeight} m²)
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-white/5 p-1 rounded-lg">
          {floors.map((f) =>
          <button
            key={f.floor}
            onClick={() => setCurrentFloor(f.floor)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${currentFloor === f.floor ? 'bg-[#FFC92C] text-[#0B0114] shadow-sm' : 'text-[#94A3B8] hover:text-white'}`}>

              {f.name}
            </button>
          )}
          {floors.length < 5 &&
          <button
            onClick={() =>
            setFloors([
            ...floors,
            {
              floor: floors.length + 1,
              name: `Floor ${floors.length + 1}`,
              elements: []
            }]
            )
            }
            className="px-2 py-1.5 rounded-md text-[#94A3B8] hover:text-white transition-colors">

              <PlusIcon className="w-4 h-4" />
            </button>
          }
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="accent"
            size="sm"
            icon={<SparklesIcon className="w-4 h-4" />}
            onClick={() => setIsAutoLayoutModalOpen(true)}>

            Auto Layout
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => updateFloorElements([])}>

            Clear All
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<SaveIcon className="w-4 h-4" />}
            onClick={handleSaveAndExit}>

            Save Layout
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-72 bg-[#1A0232] border-r border-white/10 flex flex-col shrink-0 z-20 overflow-y-auto custom-scrollbar">
          {/* Section 1: Land Dimensions */}
          <div className="p-4 border-b border-white/10">
            <h3 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-3">
              Land Dimensions
            </h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">
                  Width (m)
                </label>
                <input
                  type="number"
                  value={landWidth}
                  onChange={(e) => setLandWidth(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded px-2 py-1.5 text-sm text-white focus:border-[#FFC92C] focus:outline-none" />

              </div>
              <div>
                <label className="block text-xs text-[#94A3B8] mb-1">
                  Length (m)
                </label>
                <input
                  type="number"
                  value={landHeight}
                  onChange={(e) => setLandHeight(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded px-2 py-1.5 text-sm text-white focus:border-[#FFC92C] focus:outline-none" />

              </div>
            </div>
          </div>

          {/* Section 2: Tools */}
          <div className="p-4 border-b border-white/10">
            <h3 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-3">
              Tools
            </h3>
            <div className="space-y-2">
              {tools.map((tool) =>
              <button
                key={tool.id}
                onClick={() => {
                  setActiveTool(tool.id as ToolType);
                  setSelectedElementId(null);
                }}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg text-sm transition-all ${activeTool === tool.id ? 'bg-[#FFC92C] text-[#0B0114] shadow-md font-medium' : 'hover:bg-white/5 text-[#94A3B8]'}`}>

                  <div
                  className={`mr-3 ${activeTool === tool.id ? 'text-[#0B0114]' : tool.color}`}>

                    {tool.icon}
                  </div>
                  <div className="text-left flex-1">
                    <div>{tool.name}</div>
                    {tool.desc &&
                  <div
                    className={`text-[10px] ${activeTool === tool.id ? 'text-[#0B0114]/70' : 'text-[#94A3B8]/70'}`}>

                        {tool.desc}
                      </div>
                  }
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Section 3: Properties */}
          <AnimatePresence>
            {selectedElement &&
            <motion.div
              initial={{
                opacity: 0,
                height: 0
              }}
              animate={{
                opacity: 1,
                height: 'auto'
              }}
              exit={{
                opacity: 0,
                height: 0
              }}
              className="p-4 border-b border-white/10 bg-[#FFC92C]/5">

                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-[#FFC92C] uppercase tracking-wider">
                    Properties
                  </h3>
                  <button
                  onClick={deleteSelectedElement}
                  className="text-[#FF4D6A] hover:bg-[#FF4D6A]/10 p-1 rounded">

                    <Trash2Icon className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">
                      Label / ID
                    </label>
                    <input
                    type="text"
                    value={selectedElement.label}
                    onChange={(e) =>
                    updateSelectedElement({
                      label: e.target.value
                    })
                    }
                    className="w-full bg-[#0B0114] border border-white/10 rounded px-2 py-1.5 text-sm text-white focus:border-[#FFC92C] focus:outline-none" />

                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#94A3B8] mb-1">
                        X (m)
                      </label>
                      <input
                      type="number"
                      step="0.5"
                      value={selectedElement.x}
                      onChange={(e) =>
                      updateSelectedElement({
                        x: Number(e.target.value)
                      })
                      }
                      className="w-full bg-[#0B0114] border border-white/10 rounded px-2 py-1.5 text-sm text-white focus:border-[#FFC92C] focus:outline-none" />

                    </div>
                    <div>
                      <label className="block text-xs text-[#94A3B8] mb-1">
                        Y (m)
                      </label>
                      <input
                      type="number"
                      step="0.5"
                      value={selectedElement.y}
                      onChange={(e) =>
                      updateSelectedElement({
                        y: Number(e.target.value)
                      })
                      }
                      className="w-full bg-[#0B0114] border border-white/10 rounded px-2 py-1.5 text-sm text-white focus:border-[#FFC92C] focus:outline-none" />

                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#94A3B8] mb-1">
                      Rotation
                    </label>
                    <div className="flex space-x-1 bg-[#0B0114] rounded p-1 border border-white/10">
                      {[0, 90, 180, 270].map((deg) =>
                    <button
                      key={deg}
                      onClick={() =>
                      updateSelectedElement({
                        rotation: deg
                      })
                      }
                      className={`flex-1 py-1 text-xs rounded transition-colors ${selectedElement.rotation === deg ? 'bg-[#FFC92C] text-[#0B0114] font-bold' : 'text-[#94A3B8] hover:text-white'}`}>

                          {deg}°
                        </button>
                    )}
                    </div>
                  </div>
                </div>
              </motion.div>
            }
          </AnimatePresence>

          {/* Section 4: Summary */}
          <div className="p-4 mt-auto bg-[#0B0114]/50 border-t border-white/10">
            <h3 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-3">
              Floor Summary
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Total Elements</span>
                <span className="font-bold text-white">{elements.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Car Slots</span>
                <span className="font-medium text-[#FFC92C]">
                  {elements.filter((e) => e.type === 'car-slot').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Bike Slots</span>
                <span className="font-medium text-[#C9FF3F]">
                  {elements.filter((e) => e.type === 'bike-slot').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">SUV Slots</span>
                <span className="font-medium text-[#60A5FA]">
                  {elements.filter((e) => e.type === 'suv-slot').length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Canvas Area */}
        <div className="flex-1 overflow-auto bg-[#0B0114] relative p-8 flex items-start justify-center custom-scrollbar">
          {/* Canvas Container */}
          <div
            className="relative shadow-2xl border-2 border-white/20 bg-[#1A0232]"
            style={{
              width: landWidth * PIXELS_PER_METER,
              height: landHeight * PIXELS_PER_METER
            }}>

            {/* Grid Background */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
                backgroundSize: `${PIXELS_PER_METER}px ${PIXELS_PER_METER}px`
              }} />

            {/* 5m Grid Background */}
            <div
              className="absolute inset-0 pointer-events-none opacity-30"
              style={{
                backgroundImage: `linear-gradient(to right, #FFC92C 1px, transparent 1px), linear-gradient(to bottom, #FFC92C 1px, transparent 1px)`,
                backgroundSize: `${PIXELS_PER_METER * 5}px ${PIXELS_PER_METER * 5}px`
              }} />


            {/* Interactive Layer */}
            <div
              ref={canvasRef}
              className="absolute inset-0 z-10"
              onClick={handleCanvasClick}
              style={{
                cursor: activeTool === 'select' ? 'default' : 'crosshair'
              }}>

              {elements.map((element) => {
                const style = getElementStyle(element);
                return (
                  <div
                    key={element.id}
                    className={style.className}
                    style={{
                      left: style.left,
                      top: style.top,
                      width: style.width,
                      height: style.height
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (activeTool === 'select') {
                        setSelectedElementId(element.id);
                      } else {
                        handleCanvasClick(e);
                      }
                    }}>

                    <span
                      className="text-[10px] font-bold truncate px-1"
                      style={{
                        transform: `rotate(${element.rotation}deg)`
                      }}>

                      {element.label}
                    </span>
                  </div>);

              })}
            </div>
          </div>
        </div>
      </div>

      {/* Auto Layout Modal */}
      <Modal
        isOpen={isAutoLayoutModalOpen}
        onClose={() => setIsAutoLayoutModalOpen(false)}
        title="Auto Layout Generator">

        <div className="space-y-6">
          <p className="text-[#94A3B8] text-sm">
            Our engine can automatically generate an optimal parking layout
            based on your land dimensions ({landWidth}m × {landHeight}m).
          </p>

          <div className="bg-white/5 p-4 rounded-xl border border-white/10">
            <h4 className="text-sm font-bold text-white mb-3">
              Estimated Max Capacity
            </h4>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-[#FFC92C]">
                  {capacity.cars}
                </div>
                <div className="text-xs text-[#94A3B8]">Cars Only</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#C9FF3F]">
                  {capacity.bikes}
                </div>
                <div className="text-xs text-[#94A3B8]">Bikes Only</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#60A5FA]">
                  {capacity.suvs}
                </div>
                <div className="text-xs text-[#94A3B8]">SUVs Only</div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-3">
              Vehicle Mix Preference
            </h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#FFC92C]">Cars ({autoMix.car}%)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={autoMix.car}
                  onChange={(e) =>
                  setAutoMix({
                    ...autoMix,
                    car: Number(e.target.value)
                  })
                  }
                  className="w-full accent-[#FFC92C]" />

              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#C9FF3F]">
                    Bikes ({autoMix.bike}%)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={autoMix.bike}
                  onChange={(e) =>
                  setAutoMix({
                    ...autoMix,
                    bike: Number(e.target.value)
                  })
                  }
                  className="w-full accent-[#C9FF3F]" />

              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#60A5FA]">SUVs ({autoMix.suv}%)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={autoMix.suv}
                  onChange={(e) =>
                  setAutoMix({
                    ...autoMix,
                    suv: Number(e.target.value)
                  })
                  }
                  className="w-full accent-[#60A5FA]" />

              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
            <Button
              variant="ghost"
              onClick={() => setIsAutoLayoutModalOpen(false)}>

              Cancel
            </Button>
            <Button
              variant="accent"
              onClick={handleAutoLayout}
              icon={<SparklesIcon className="w-4 h-4" />}>

              Generate Layout
            </Button>
          </div>
        </div>
      </Modal>
    </div>);

}