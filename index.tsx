import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, BarChart3, MessageSquare, Menu, X, ArrowRight, Sparkles, 
  Moon, Sun, Wind, Activity, Heart, Briefcase, Home, 
  Zap, CloudRain, Music, Check
} from 'lucide-react';

/**
 * MOODFLOW - ENDGAME UI (WebGL Edition)
 * Concept: Organic Tech / Ambient Computing
 * Tech: React + Three.js + GLSL Shaders
 * Font: Manrope (Google Fonts)
 * Author: Gemini for Gonzi
 */

// --- DATA & CONFIG ---

// Mapeo extendido para el Shader (Hex Colors)
const MOODS = [
  { 
    id: 'energized', label: 'A tope', 
    color: 'from-amber-300 to-orange-500', 
    hex1: new Float32Array([1.0, 0.6, 0.0]), // Naranja vibrante
    hex2: new Float32Array([1.0, 0.2, 0.2]), // Rojo cálido
    icon: Zap 
  },
  { 
    id: 'happy', label: 'Bien', 
    color: 'from-yellow-200 to-amber-400', 
    hex1: new Float32Array([1.0, 0.8, 0.2]), // Amarillo oro
    hex2: new Float32Array([1.0, 0.5, 0.0]), // Ambar
    icon: Sun 
  },
  { 
    id: 'calm', label: 'Tranqui', 
    color: 'from-emerald-300 to-teal-500', 
    hex1: new Float32Array([0.0, 0.6, 0.5]), // Teal
    hex2: new Float32Array([0.0, 0.3, 0.4]), // Verde profundo
    icon: Wind 
  },
  { 
    id: 'neutral', label: 'Meh', 
    color: 'from-slate-300 to-gray-400', 
    hex1: new Float32Array([0.4, 0.4, 0.45]), // Gris azulado
    hex2: new Float32Array([0.2, 0.2, 0.25]), // Gris oscuro
    icon: CloudRain 
  },
  { 
    id: 'anxious', label: 'Ansioso', 
    color: 'from-violet-300 to-purple-600', 
    hex1: new Float32Array([0.4, 0.0, 0.8]), // Violeta eléctrico
    hex2: new Float32Array([0.2, 0.0, 0.4]), // Indigo
    icon: Activity 
  },
  { 
    id: 'sad', label: 'Bajón', 
    color: 'from-blue-300 to-indigo-600', 
    hex1: new Float32Array([0.1, 0.2, 0.6]), // Azul triste
    hex2: new Float32Array([0.0, 0.0, 0.2]), // Azul noche
    icon: Moon 
  },
];

const CONTEXT_TAGS = [
  { id: 'work', label: 'Trabajo', icon: Briefcase },
  { id: 'family', label: 'Familia', icon: Home },
  { id: 'social', label: 'Social', icon: Heart },
  { id: 'health', label: 'Salud', icon: Activity },
  { id: 'hobby', label: 'Hobby', icon: Music },
  { id: 'sleep', label: 'Descanso', icon: Moon },
];

const INSIGHTS = [
  {
    id: 1,
    type: 'correlation',
    title: 'Patrón de Sueño',
    subtitle: 'Impacto Alto',
    desc: 'Cuando dormís +7h, tu mood sube un 40% al día siguiente.',
    metric: '+40%',
    metricColor: 'text-emerald-400',
    icon: Moon
  },
  {
    id: 2,
    type: 'trend',
    title: 'Balance Semanal',
    subtitle: 'Últimos 7 días',
    desc: 'Venís con una tendencia de calma, pero los martes cae la energía.',
    chart: true,
    icon: Activity
  }
];

// --- THREE.JS & SHADER LOGIC ---

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec3 u_color_a;
  uniform vec3 u_color_b;
  
  varying vec2 vUv;

  // Simplex noise function
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

  float snoise(vec2 v){
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
             -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
    + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 st = vUv;
    
    // Organic movement
    float noiseValue = snoise(st * 1.5 + u_time * 0.1);
    float noiseValue2 = snoise(st * 2.5 - u_time * 0.15);
    
    // Fluid mixture
    float mixFactor = smoothstep(-0.5, 0.5, noiseValue + noiseValue2 * 0.5);
    
    // Color blending
    vec3 color = mix(u_color_a, u_color_b, mixFactor);
    
    // Vignette/Darkness
    float dist = distance(st, vec2(0.5));
    color *= smoothstep(0.9, 0.2, dist);

    gl_FragColor = vec4(color, 1.0);
  }
`;

// --- THREE.JS COMPONENT ---

const AuraBackground3D = ({ moodId }) => {
  const mountRef = useRef(null);
  const activeMood = MOODS.find(m => m.id === moodId) || MOODS[2];
  
  // Ref to store uniforms for updates
  const uniformsRef = useRef({
    u_time: { value: 0.0 },
    u_resolution: { value: { x: 0, y: 0 } },
    u_color_a: { value: activeMood.hex1 },
    u_color_b: { value: activeMood.hex2 },
  });

  useEffect(() => {
    // 1. Script Loader for Three.js
    const loadThree = () => {
      return new Promise((resolve, reject) => {
        if (window.THREE) {
          resolve(window.THREE);
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        script.async = true;
        script.onload = () => resolve(window.THREE);
        script.onerror = reject;
        document.body.appendChild(script);
      });
    };

    let renderer, scene, camera, material, mesh, animationId;

    loadThree().then((THREE) => {
      if (!mountRef.current) return;

      // 2. Setup Scene
      const width = window.innerWidth;
      const height = window.innerHeight;

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Perf opt
      mountRef.current.appendChild(renderer.domElement);

      // 3. Create Geometry & Shader
      const geometry = new THREE.PlaneBufferGeometry(2, 2);
      
      material = new THREE.ShaderMaterial({
        uniforms: uniformsRef.current,
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
      });

      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // 4. Animation Loop
      const clock = new THREE.Clock();
      
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        uniformsRef.current.u_time.value += clock.getDelta();
        
        // Smooth Color Transition (Lerp) logic handled in the useEffect dependency below
        // but we need to ensure the uniforms object is the one being used by the material
        
        renderer.render(scene, camera);
      };
      
      animate();

      // 5. Handle Resize
      const handleResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h);
        uniformsRef.current.u_resolution.value.x = w;
        uniformsRef.current.u_resolution.value.y = h;
      };
      
      window.addEventListener('resize', handleResize);
      handleResize();

      // Clean up on unmount
      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationId);
        if (renderer && mountRef.current) {
          mountRef.current.removeChild(renderer.domElement);
          renderer.dispose();
          geometry.dispose();
          material.dispose();
        }
      };
    });
    
    // Cleanup for the load effect
    return () => {
        // Any specific cleanup if needed, mostly handled in the internal cleanup
    };

  }, []); // Run once on mount

  // Watch for Mood Changes and Lerp Colors
  useEffect(() => {
    if (!window.THREE) return;
    
    const targetA = activeMood.hex1;
    const targetB = activeMood.hex2;
    
    let lerpProgress = 0;
    const lerpSpeed = 0.02; // Speed of color transition

    const updateColors = () => {
      if (lerpProgress >= 1) return;
      
      const currentA = uniformsRef.current.u_color_a.value;
      const currentB = uniformsRef.current.u_color_b.value;

      // Simple manual lerp for Float32Array
      for(let i=0; i<3; i++) {
        currentA[i] += (targetA[i] - currentA[i]) * lerpSpeed;
        currentB[i] += (targetB[i] - currentB[i]) * lerpSpeed;
      }
      
      lerpProgress += lerpSpeed;
      requestAnimationFrame(updateColors);
    };
    
    updateColors();

  }, [activeMood]); // Re-run when mood changes

  return (
    <div 
      ref={mountRef} 
      className="fixed inset-0 z-0 bg-[#050505]"
    >
      {/* Grain Overlay */}
       <div className="absolute inset-0 opacity-[0.05] pointer-events-none z-10 mix-blend-overlay" 
           style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} 
      />
    </div>
  );
};


// --- CORE UI COMPONENTS ---

const GlassPanel = ({ children, className = "", onClick, noPadding = false }) => (
  <div 
    onClick={onClick}
    className={`
      relative overflow-hidden
      bg-white/[0.03] backdrop-blur-2xl 
      border border-white/[0.08] 
      shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]
      rounded-[32px]
      transition-all duration-300 ease-out
      group
      ${noPadding ? '' : 'p-6'}
      ${onClick ? 'active:scale-[0.98] cursor-pointer hover:bg-white/[0.06] hover:border-white/[0.12]' : ''}
      ${className}
    `}
  >
    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/[0.05] to-transparent pointer-events-none" />
    {children}
  </div>
);

const Navigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'home', icon: Wind },
    { id: 'insights', icon: BarChart3 },
    { id: 'chat', icon: MessageSquare },
  ];

  return (
    <div className="fixed bottom-8 left-0 right-0 flex justify-center z-50 pointer-events-none">
      <div className="flex items-center gap-1 bg-[#111]/80 backdrop-blur-xl border border-white/10 p-2 rounded-full shadow-2xl pointer-events-auto ring-1 ring-white/5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-500
                ${isActive ? 'text-white' : 'text-white/30 hover:text-white/60'}
              `}
            >
              {isActive && (
                <div className="absolute inset-0 bg-white/10 rounded-full blur-md animate-pulse-subtle" />
              )}
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} className="relative z-10" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

// --- SCREENS ---

const ScreenHome = ({ user, activeMood, setActiveMood }) => {
  const [step, setStep] = useState('mood');
  const [isRecording, setIsRecording] = useState(false);
  const [selectedContexts, setSelectedContexts] = useState([]);
  
  const resetFlow = () => {
    setStep('mood');
    setSelectedContexts([]);
    setActiveMood('neutral');
  };

  const handleMoodSelect = (moodId) => {
    setActiveMood(moodId);
    setTimeout(() => setStep('context'), 400);
  };

  const toggleContext = (id) => {
    if (selectedContexts.includes(id)) {
      setSelectedContexts(prev => prev.filter(c => c !== id));
    } else {
      setSelectedContexts(prev => [...prev, id]);
    }
  };

  const finishCheckIn = () => {
    setStep('done');
    setTimeout(() => resetFlow(), 3000);
  };

  const AudioVisualizer = () => (
    <div className="flex items-center justify-center gap-1 h-8">
      {[1,2,3,4,5].map(i => (
        <div 
          key={i} 
          className="w-1 bg-red-500 rounded-full animate-wave"
          style={{ animationDelay: `${i * 0.1}s`, height: '100%' }}
        />
      ))}
    </div>
  );

  return (
    <div className="h-full flex flex-col pt-16 pb-32 px-6 relative z-10">
      
      <header className="flex justify-between items-start animate-fade-in">
        <div>
          <h2 className="text-white/40 text-sm font-medium tracking-widest uppercase mb-1">
            {new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'short' })}
          </h2>
          <h1 className="text-4xl font-light text-white tracking-tight">
            Hola, <span className="font-semibold">{user}</span>.
          </h1>
        </div>
        <button onClick={resetFlow} className="p-3 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
            <Menu size={20} className="text-white" />
        </button>
      </header>

      <div className="flex-1 flex flex-col justify-center relative">
        
        {/* MOOD */}
        <div className={`transition-all duration-700 absolute w-full ${step === 'mood' ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}>
            <div className="text-center mb-12">
                <p className="text-2xl text-white/90 font-light">¿Cómo venimos hoy?</p>
            </div>

            <div className="flex justify-center mb-12">
                <button 
                    onClick={() => setIsRecording(!isRecording)}
                    className={`
                        relative group flex items-center justify-center w-24 h-24 rounded-full border border-white/10 bg-white/5 backdrop-blur-md
                        transition-all duration-500
                        ${isRecording ? 'scale-110 border-red-500/30 bg-red-500/10' : 'hover:scale-105 hover:bg-white/10'}
                    `}
                >
                    {isRecording ? <AudioVisualizer /> : <Mic className="text-white" size={32} />}
                </button>
            </div>

            <div className="grid grid-cols-3 gap-6">
                {MOODS.map((m) => {
                    const Icon = m.icon;
                    return (
                        <button
                            key={m.id}
                            onClick={() => handleMoodSelect(m.id)}
                            className="flex flex-col items-center gap-3 group"
                        >
                            <div className={`
                                w-16 h-16 rounded-full flex items-center justify-center
                                bg-gradient-to-br ${m.color}
                                shadow-lg transition-transform duration-300 group-hover:scale-110 group-active:scale-95
                            `}>
                                <Icon size={24} className="text-white/90 mix-blend-overlay" />
                            </div>
                            <span className="text-xs font-medium text-white/60 group-hover:text-white transition-colors">{m.label}</span>
                        </button>
                    )
                })}
            </div>
        </div>

        {/* CONTEXT */}
        <div className={`transition-all duration-700 absolute w-full flex flex-col items-center ${step === 'context' ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
            <h2 className="text-2xl text-white font-light mb-8">¿Qué está pasando?</h2>
            
            <div className="flex flex-wrap justify-center gap-3 mb-10 max-w-xs">
                {CONTEXT_TAGS.map((tag) => {
                    const isSelected = selectedContexts.includes(tag.id);
                    const Icon = tag.icon;
                    return (
                        <button
                            key={tag.id}
                            onClick={() => toggleContext(tag.id)}
                            className={`
                                flex items-center gap-2 px-5 py-3 rounded-full border transition-all duration-300
                                ${isSelected 
                                    ? 'bg-white text-black border-white scale-105 shadow-lg shadow-white/20' 
                                    : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:border-white/30'}
                            `}
                        >
                            <Icon size={16} />
                            <span className="text-sm font-medium">{tag.label}</span>
                        </button>
                    );
                })}
            </div>

            <button 
                onClick={finishCheckIn}
                className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform duration-300 shadow-xl shadow-white/10"
            >
                <Check size={32} strokeWidth={3} />
            </button>
        </div>

        {/* SUCCESS */}
        <div className={`transition-all duration-700 absolute w-full text-center ${step === 'done' ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
            <div className="w-20 h-20 bg-emerald-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-2xl shadow-emerald-500/40 animate-bounce-gentle">
                <Check size={40} className="text-white" strokeWidth={3} />
            </div>
            <h2 className="text-3xl text-white font-medium mb-2">Registrado.</h2>
            <p className="text-white/50">El agente está analizando patrones...</p>
        </div>

      </div>
    </div>
  );
};

const ScreenInsights = () => {
    const TrendChart = () => (
        <div className="w-full h-32 relative mt-4">
            <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible">
                <defs>
                    <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="white" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="white" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <path 
                    d="M0,35 Q10,32 20,25 T40,20 T60,30 T80,10 T100,15" 
                    fill="none" stroke="url(#chartGradient)" strokeWidth="0.5" className="opacity-30"
                />
                 <path 
                    d="M0,35 Q10,32 20,25 T40,20 T60,30 T80,10 T100,15" 
                    fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round"
                    className="drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                />
                <circle cx="20" cy="25" r="1.5" fill="white" />
                <circle cx="40" cy="20" r="1.5" fill="white" />
                <circle cx="60" cy="30" r="1.5" fill="#f87171" />
                <circle cx="80" cy="10" r="1.5" fill="white" />
            </svg>
            <div className="absolute inset-0 flex justify-between items-end text-[10px] text-white/30 font-medium uppercase tracking-wider pb-[-10px]">
                <span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span>
            </div>
        </div>
    );

    return (
        <div className="h-full pt-16 pb-32 px-6 overflow-y-auto scrollbar-hide z-10 relative">
            <div className="flex items-center justify-between mb-8 animate-fade-in">
                <h1 className="text-3xl font-light text-white tracking-tight">Insights</h1>
                <div className="px-3 py-1 bg-white/10 rounded-full text-xs text-white/70 border border-white/5">Beta</div>
            </div>

            <div className="space-y-6 animate-stagger-in">
                {INSIGHTS.map((insight, idx) => (
                    <GlassPanel key={insight.id} className="group">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex gap-3 items-center">
                                <div className={`p-2 rounded-xl bg-white/5 border border-white/10 text-white`}>
                                    <insight.icon size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-medium text-white">{insight.title}</h3>
                                    <span className="text-xs text-white/40 uppercase tracking-widest">{insight.subtitle}</span>
                                </div>
                            </div>
                            {insight.metric && (
                                <span className={`text-xl font-bold ${insight.metricColor}`}>{insight.metric}</span>
                            )}
                        </div>
                        <p className="text-white/70 leading-relaxed text-sm">{insight.desc}</p>
                        {insight.chart && <TrendChart />}
                        <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center group-hover:border-white/20 transition-colors">
                            <span className="text-xs text-white/40">Basado en 14 registros</span>
                            <button className="flex items-center gap-2 text-sm text-white hover:text-orange-300 transition-colors">
                                Explorar <ArrowRight size={14} />
                            </button>
                        </div>
                    </GlassPanel>
                ))}
                
                <GlassPanel className="bg-gradient-to-br from-orange-500/10 to-transparent border-orange-500/20">
                    <div className="flex items-center gap-3 mb-2">
                        <Sparkles size={16} className="text-orange-400" />
                        <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">Sugerencia</span>
                    </div>
                    <h3 className="text-white font-medium mb-1">Micro-experimento: Luz Solar</h3>
                    <p className="text-white/60 text-sm mb-4">Noté que tu ánimo baja cuando no salís antes del mediodía. ¿Probamos una caminata de 10 min?</p>
                    <button className="w-full py-3 bg-white text-black font-medium rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all">
                        Aceptar Desafío
                    </button>
                </GlassPanel>
            </div>
        </div>
    );
};

const ScreenChat = () => {
    const [messages, setMessages] = useState([
        { id: 1, role: 'agent', text: "Gon, vi que marcaste 'Ansioso' y agregaste la etiqueta 'Trabajo'. ¿Es por la demo de mañana?" }
    ]);

    return (
        <div className="h-full flex flex-col pt-20 pb-28 px-4 z-10 relative">
            <div className="flex-1 overflow-y-auto space-y-6 px-2 scrollbar-hide">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
                        <div className={`max-w-[85%] p-5 text-[15px] leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-white text-black rounded-3xl rounded-tr-md' : 'bg-white/10 backdrop-blur-md border border-white/10 text-white rounded-3xl rounded-tl-md'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                 <div className="flex justify-end animate-fade-in-up delay-100">
                    <div className="max-w-[85%] p-5 text-[15px] leading-relaxed shadow-sm bg-white text-black rounded-3xl rounded-tr-md">
                        Sí, exacto. Siento que no llegamos con el frontend.
                    </div>
                </div>
                <div className="flex justify-start animate-fade-in-up delay-300">
                     <div className="px-5 py-4 bg-white/5 backdrop-blur-md border border-white/5 rounded-3xl rounded-tl-md flex gap-1 items-center">
                        <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                     </div>
                </div>
            </div>
            <div className="relative mt-4 mx-2">
                <input
                    type="text"
                    placeholder="Escribí lo que sientas..."
                    className="w-full bg-black/40 backdrop-blur-xl border border-white/10 rounded-full py-4 pl-6 pr-14 text-white placeholder-white/20 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all shadow-xl"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all">
                    <ArrowRight size={18} className="text-black" strokeWidth={2.5} />
                </button>
            </div>
        </div>
    );
};

// --- MAIN LAYOUT ---

export default function MoodFlowEndgame() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeMood, setActiveMood] = useState('neutral');
  const user = "Gon";

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans selection:bg-orange-500/30">
      {/* Google Font Injection */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&display=swap');
        
        body, .font-sans {
            font-family: 'Manrope', sans-serif !important;
        }

        @keyframes wave {
            0%, 100% { height: 20%; }
            50% { height: 100%; }
        }
        .animate-wave { animation: wave 1s ease-in-out infinite; }
        .animate-bounce-gentle { animation: bounce 2s infinite; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <AuraBackground3D moodId={activeMood} />
      <main className="h-full w-full max-w-md mx-auto relative transition-opacity duration-500">
        {activeTab === 'home' && <ScreenHome user={user} activeMood={activeMood} setActiveMood={setActiveMood} />}
        {activeTab === 'insights' && <ScreenInsights />}
        {activeTab === 'chat' && <ScreenChat />}
      </main>
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
