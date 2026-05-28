import { useState, useRef, useEffect, useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import axios from 'axios';

// Component Imports
import { WelcomeStep } from './components/WelcomeStep';
import { ScanStep } from './components/ScanStep';
import { ConsultantStep } from './components/ConsultantStep';
import { RevealStep } from './components/RevealStep';
import { CollectionsStep } from './components/CollectionsStep';
import { AskAIStep } from './components/AskAIStep';
import AdminPage from './AdminPage';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export interface AnalysisData {
  profile: string;
  traits: string[];
  fragrance_style: string;
  mood_profile: string;
  luxury_archetype: string;
  question: string;
  options: string[];
  emotion: string;
  age: number;
  gender: string;
  face_url: string;
}

export interface RecommendationData {
  name: string;
  brand: string;
  explanation: string;
  image: string;
  accords: string[];
  pyramid: {
    top: string[];
    middle: string[];
    base: string[];
  };
}

function MainApp() {
  const [step, setStep] = useState('welcome');
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationData[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isRecommending, setIsRecommending] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captureImageRef = useRef<() => void>(() => {});

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const handleScan = useCallback(async (base64Image: string) => {
    setIsScanning(true);
    setAnalysisStep(0);
    try {
      const response = await axios.post(`${API_BASE}/scan`, { image: base64Image });
      setAnalysis(response.data);
      stopCamera();
      setIsScanning(false);
      await new Promise(resolve => setTimeout(resolve, 2000));
      setStep('consultant');
    } catch (err) {
      console.error("Scan error:", err);
      setStep('welcome');
      setIsScanning(false);
      stopCamera();
    }
  }, [stopCamera]);

  const captureImage = useCallback(() => {
    if (videoRef.current && canvasRef.current && videoRef.current.videoWidth > 0) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.translate(canvasRef.current.width, 0);
        context.scale(-1, 1);
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.9);
        setImage(dataUrl);
        stopCamera();
        handleScan(dataUrl);
      }
    } else {
      console.warn("Camera not ready for capture yet. Retrying...");
      setTimeout(() => captureImageRef.current(), 1000);
    }
  }, [handleScan, stopCamera]);

  useEffect(() => {
    captureImageRef.current = captureImage;
  });

  useEffect(() => {
    if (step !== 'scan' && stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  }, [step, stream]);

  const analysisMessages = [
    "Analyzing facial geometry...",
    "Scanning ocular resonance...",
    "Detecting emotional undertones...",
    "Mapping micro-expressions...",
    "Synthesizing fragrance profile...",
    "Curating luxury essence..."
  ];

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isScanning) {
      interval = setInterval(() => {
        setAnalysisStep((prev) => (prev + 1) % analysisMessages.length);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [isScanning, analysisMessages.length]);

  useEffect(() => {
    if (step === 'scan') {
      const timer = setTimeout(() => {
        if (!image) captureImageRef.current();
      }, 15000); 
      return () => clearTimeout(timer);
    }
  }, [step, image]);

  const startCamera = async () => {
    setStep('scan');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      setStream(mediaStream);
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const handlePreference = async (pref: string) => {
    if (!analysis) return;
    setIsRecommending(true);
    try {
      const response = await axios.post(`${API_BASE}/recommend`, {
        profile: analysis.profile,
        preferences: pref,
        full_profile: analysis
      });
      setRecommendations(response.data.recommendations);
      setImage(null);
      setStep('reveal');
    } catch (err) {
      console.error("Recommendation error:", err);
    } finally {
      setIsRecommending(false);
    }
  };

  const handleConclude = () => {
    setStep('welcome');
    setCarouselIndex(0);
    setAnalysis(null);
    setRecommendations([]);
    setImage(null);
  };

  const handleCollectionsBack = () => {
    setStep('welcome');
  };

  const containerClassName = step === 'welcome'
    ? 'h-screen w-screen luxury-gradient flex items-center justify-center p-10 overflow-hidden selection:bg-amber-500/30 text-black font-inter'
    : 'h-screen w-screen luxury-gradient flex items-center justify-center p-12 overflow-hidden selection:bg-amber-500/30 text-black font-inter';

  return (
    <div className={containerClassName} data-theme="light">

      <AnimatePresence mode="wait">
        {step === 'welcome' && <WelcomeStep onStart={startCamera} onCollections={() => setStep('collections')} onAskAI={() => setStep('ask-ai')} />
        }
        
        {step === 'collections' && <CollectionsStep onBack={handleCollectionsBack} />}
        
        {step === 'ask-ai' && <AskAIStep onBack={() => setStep('welcome')} />}
        
        {step === 'scan' && (
          <ScanStep 
            image={image}
            isScanning={isScanning}
            analysis={analysis}
            stream={stream}
            videoRef={videoRef}
            analysisMessages={analysisMessages}
            analysisStep={analysisStep}
            onCapture={captureImage}
            showManualCapture={step === 'scan'}
          />
        )}

        {step === 'consultant' && analysis && (
          <ConsultantStep 
            analysis={analysis}
            onPreference={handlePreference}
            isRecommending={isRecommending}
          />
        )}

        {step === 'reveal' && recommendations.length > 0 && (
          <RevealStep 
            recommendations={recommendations}
            carouselIndex={carouselIndex}
            setCarouselIndex={setCarouselIndex}
            onConclude={handleConclude}
          />
        )}
      </AnimatePresence>

      <canvas ref={canvasRef} className="hidden" />
      
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MainApp />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}
