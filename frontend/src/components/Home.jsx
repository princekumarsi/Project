import React, { useState, useEffect } from "react";
import {
  RocketIcon,
  FileTextIcon,
  SearchIcon,
  ArrowRightIcon,
  Star,
  UploadCloud,
  ScanLine,
  Send,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, Check } from "lucide-react";
import useAuthStore from "../store/useAuthStore";
import { PenTool } from "lucide-react";
// Framer Motion Variants for animations
const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeInOut" },
  },
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};
const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [autoRotateIndex, setAutoRotateIndex] = useState(0);
  const handleCreateResumeClick = () => {
    if (isAuthenticated) {
      navigate("/resume-builder");
    } else {
      navigate("/login", { state: { from: "/resume-builder" } });
    }
  };
  const handleAnalyzeResume = () => {
    if (isAuthenticated) {
      navigate("/analyze");
    } else {
      navigate("/login", { state: { from: "/analyze" } });
    }
  };
  const features = [
    {
      icon: FileTextIcon,
      title: "Intelligent Resume Builder",
      desc: "Effortlessly create a professional, ATS-optimized resume. Our smart editor guides you to include what matters most.",
      color: '142, 202, 252',
    },
    {
      icon: SearchIcon,
      title: "Instant JD Analysis",
      desc: "Pinpoint keyword gaps and score your resume's match against any job description in seconds.",
      color: '142, 252, 204',
    },
    {
      icon: RocketIcon,
      title: "AI-Powered Optimization",
      desc: "Get concrete, actionable feedback to enhance your resume, boost your score, and secure more interviews.",
      color: '252, 208, 142',
    },
    {
      icon: PenTool,
      title: "Smart Templates",
      desc: "Choose from professionally designed templates optimized for different industries and roles.",
      color: '204, 142, 252',
    },
    {
      icon: SearchIcon,
      title: "Real-time Feedback",
      desc: "Get instant suggestions as you build your resume to maximize impact and readability.",
      color: '252, 142, 239',
    },
  ];
  const testimonials = [
    {
      quote:
        "This tool was a game-changer. I went from getting no responses to landing three interviews in one week. The AI feedback is spot-on.",
      name: "Sarah L.",
      title: "Software Engineer",
    },
    {
      quote:
        "As a recent graduate, I had no idea how to write a resume that would pass ATS. ResumeMatcher made it simple and effective.",
      name: "Michael B.",
      title: "Marketing Graduate",
    },
    {
      quote:
        "The JD matching feature is brilliant. It helped me tailor my resume for each application and finally get noticed by my dream company.",
      name: "Jessica P.",
      title: "Project Manager",
    },
  ];
    // Auto rotation effect
  useEffect(() => {
    const interval = setInterval(() => {
      // Only rotate if no card is being hovered
      if (hoveredIndex === null) {
        setAutoRotateIndex((prev) => (prev + 1) % features.length);
      }
    }, 3000); // Rotate every 3 seconds
    return () => clearInterval(interval);
  }, [hoveredIndex, features.length]);
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50/80 via-purple-50/60 to-pink-50/40 text-slate-800 overflow-x-hidden relative">
      {/* 3D Animated Background - Hero Section */}
      <section className="relative w-full py-16 sm:py-20 md:py-24 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* 3D Geometric Shapes Background */}
        {/* Large 3D rotating cube */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-20 right-10 w-64 h-64 -z-10 hidden lg:block"
          style={{ perspective: "1000px" }}
        >
          <motion.div
            className="w-full h-full relative"
            style={{ transformStyle: "preserve-3d" }}
            animate={{ rotateX: [0, 360], rotateY: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <div
              className="absolute inset-0 bg-gradient-to-br from-blue-600/40 to-purple-600/40 rounded-lg"
              style={{
                transform: "rotateY(0deg) translateZ(128px)",
                backdropFilter: "blur(10px)",
              }}
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-purple-600/40 to-pink-600/40 rounded-lg"
              style={{
                transform: "rotateY(90deg) translateZ(128px)",
                backdropFilter: "blur(10px)",
              }}
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-pink-600/40 to-blue-600/40 rounded-lg"
              style={{
                transform: "rotateY(180deg) translateZ(128px)",
                backdropFilter: "blur(10px)",
              }}
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-emerald-600/40 to-blue-600/40 rounded-lg"
              style={{
                transform: "rotateY(-90deg) translateZ(128px)",
                backdropFilter: "blur(10px)",
              }}
            />
          </motion.div>
        </motion.div>

        {/* Enhanced Floating 3D Sphere on Left */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-20 left-10 w-56 h-56 -z-10 hidden md:block"
          animate={{
            y: [0, -40, 0],
            x: [0, 25, 0],
            rotate: [0, 360],
            scale: [1, 1.2, 1],
            opacity: [0.6, 0.9, 0.6],
          }}
          transition={{
            y: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            x: { duration: 10, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: 15, repeat: Infinity, ease: "linear" },
            scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 5, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <div
            className="w-full h-full rounded-full bg-gradient-radial from-blue-600/70 via-purple-600/60 to-transparent blur-xl"
            style={{
              boxShadow: "0 0 100px rgba(59, 130, 246, 0.7), 0 0 150px rgba(147, 51, 234, 0.6), inset 0 0 100px rgba(124, 58, 237, 0.5)",
            }}
          />
        </motion.div>

        {/* Enhanced 3D Floating Rings */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`ring-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 hidden lg:block"
            style={{
              left: `${15 + i * 35}%`,
              top: `${25 + i * 25}%`,
              width: `${220 + i * 80}px`,
              height: `${220 + i * 80}px`,
            }}
            animate={{
              rotateZ: [0, 360],
              rotateY: [0, 360],
              rotateX: [0, 180],
              scale: [1, 1.3, 1],
              opacity: [0.4, 0.7, 0.4],
            }}
            transition={{
              rotateZ: { duration: 15 + i * 5, repeat: Infinity, ease: "linear" },
              rotateY: { duration: 12 + i * 3, repeat: Infinity, ease: "linear" },
              rotateX: { duration: 14 + i * 2, repeat: Infinity, ease: "easeInOut" },
              scale: { duration: 6 + i * 2, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 4 + i, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <div
              className="w-full h-full border-4 rounded-full"
              style={{
                borderColor: `rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "147, 51, 234" : "236, 72, 153"}, 0.7)`,
                background: `linear-gradient(135deg, rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "147, 51, 234" : "236, 72, 153"}, 0.3), transparent)`,
                boxShadow: `0 0 80px rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "147, 51, 234" : "236, 72, 153"}, 0.6), inset 0 0 40px rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "147, 51, 234" : "236, 72, 153"}, 0.3)`,
                transform: "perspective(600px) rotateX(60deg)",
                transformStyle: "preserve-3d",
              }}
            />
          </motion.div>
        ))}

        {/* Vibrant Animated gradient mesh background */}
        <motion.div 
          className="absolute inset-0 -z-20 opacity-90"
          animate={{
            background: [
              "radial-gradient(circle at 15% 40%, rgba(59, 130, 246, 0.6) 0%, rgba(147, 51, 234, 0.5) 35%, rgba(236, 72, 153, 0.4) 55%, transparent 75%), radial-gradient(circle at 75% 70%, rgba(124, 58, 237, 0.5) 0%, rgba(16, 185, 129, 0.4) 40%, transparent 70%)",
              "radial-gradient(circle at 75% 40%, rgba(147, 51, 234, 0.6) 0%, rgba(236, 72, 153, 0.5) 35%, rgba(16, 185, 129, 0.4) 55%, transparent 75%), radial-gradient(circle at 15% 70%, rgba(59, 130, 246, 0.5) 0%, rgba(16, 185, 129, 0.4) 40%, transparent 70%)",
              "radial-gradient(circle at 40% 25%, rgba(16, 185, 129, 0.6) 0%, rgba(59, 130, 246, 0.5) 35%, rgba(147, 51, 234, 0.4) 55%, transparent 75%), radial-gradient(circle at 60% 75%, rgba(236, 72, 153, 0.5) 0%, rgba(124, 58, 237, 0.4) 40%, transparent 70%)",
              "radial-gradient(circle at 15% 40%, rgba(59, 130, 246, 0.6) 0%, rgba(147, 51, 234, 0.5) 35%, rgba(236, 72, 153, 0.4) 55%, transparent 75%), radial-gradient(circle at 75% 70%, rgba(124, 58, 237, 0.5) 0%, rgba(16, 185, 129, 0.4) 40%, transparent 70%)",
            ]
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Large Colorful Orbs on Left Side */}
        {[...Array(2)].map((_, i) => (
          <motion.div
            key={`hero-left-orb-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 hidden lg:block"
            style={{
              left: `${5 + i * 25}%`,
              top: `${20 + i * 35}%`,
              width: `${350 + i * 100}px`,
              height: `${350 + i * 100}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.9, 1.2, 0.9],
              opacity: [0.5, 0.8, 0.5],
              x: [0, Math.sin(i) * 30, 0],
              y: [0, Math.cos(i) * 30, 0],
            }}
            transition={{
              rotate: { duration: 22 + i * 4, repeat: Infinity, ease: "linear" },
              scale: { duration: 6 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 4 + i, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 10 + i * 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 10 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
            }}
          >
            <div
              className="w-full h-full rounded-full blur-3xl"
              style={{
                background: `radial-gradient(circle, rgba(${
                  i === 0 ? "59, 130, 246" : "147, 51, 234"
                }, 0.7), rgba(${
                  i === 0 ? "59, 130, 246" : "147, 51, 234"
                }, 0.3) 50%, transparent 80%)`,
                boxShadow: `0 0 130px rgba(${
                  i === 0 ? "59, 130, 246" : "147, 51, 234"
                }, 0.7)`,
                transform: "perspective(1000px) rotateX(30deg)",
                transformStyle: "preserve-3d",
              }}
            />
          </motion.div>
        ))}

        {/* Additional Colorful Shapes on Left */}
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={`hero-left-shape-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 hidden md:block"
            style={{
              left: `${8 + i * 15}%`,
              top: `${15 + (i % 3) * 40}%`,
              width: `${100 + (i % 3) * 60}px`,
              height: `${100 + (i % 3) * 60}px`,
            }}
            animate={{
              rotateZ: [0, 360],
              rotateY: [0, 360],
              rotateX: [0, 180],
              scale: [0.7, 1.3, 0.7],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              rotateZ: { duration: 15 + i * 2, repeat: Infinity, ease: "linear" },
              rotateY: { duration: 12 + i * 1.5, repeat: Infinity, ease: "linear" },
              rotateX: { duration: 18 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
              scale: { duration: 7 + i * 1, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 5 + i * 0.5, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <div
              className="w-full h-full border-4 rounded-lg"
              style={{
                borderColor: `rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.8)`,
                background: `linear-gradient(135deg, rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.6), rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.3))`,
                transform: "perspective(600px) rotateX(45deg) rotateY(45deg)",
                transformStyle: "preserve-3d",
                backdropFilter: "blur(10px)",
                boxShadow: `0 0 70px rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.7), inset 0 0 35px rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.4)`,
              }}
            />
          </motion.div>
        ))}
        
        {/* Subtle animated grid overlay */}
        <div className="absolute inset-0 -z-15 h-full w-full opacity-30">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.1)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.1)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          <motion.div 
            className="absolute inset-0"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            style={{
              backgroundImage: "linear-gradient(45deg, transparent 30%, rgba(59, 130, 246, 0.05) 50%, transparent 70%)",
              backgroundSize: "200% 200%",
            }}
          />
        </div>

        {/* Enhanced 3D Floating Particles with depth */}
        {[...Array(18)].map((_, i) => {
          const isLeft = Math.random() < 0.6; // More particles on left side
          return (
            <motion.div
              key={`particle-${i}`}
              aria-hidden="true"
              className="pointer-events-none absolute -z-10"
              style={{
                left: `${isLeft ? Math.random() * 50 : 50 + Math.random() * 50}%`,
                top: `${Math.random() * 100}%`,
                width: `${6 + Math.random() * 10}px`,
                height: `${6 + Math.random() * 10}px`,
              }}
              animate={{
                y: [0, -120, 0],
                x: [0, Math.sin(i) * 60, 0],
                z: [0, 100, 0],
                opacity: [0, 0.9, 0],
                scale: [0, 1.8, 0],
              }}
              transition={{
                duration: 4 + Math.random() * 3,
                repeat: Infinity,
                delay: i * 0.4,
                ease: "easeInOut",
              }}
            >
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: `radial-gradient(circle, ${
                    i % 4 === 0 ? "rgba(59, 130, 246, 1)" : 
                    i % 4 === 1 ? "rgba(147, 51, 234, 1)" : 
                    i % 4 === 2 ? "rgba(236, 72, 153, 1)" : 
                    "rgba(16, 185, 129, 1)"
                  }, ${
                    i % 4 === 0 ? "rgba(59, 130, 246, 0.5)" : 
                    i % 4 === 1 ? "rgba(147, 51, 234, 0.5)" : 
                    i % 4 === 2 ? "rgba(236, 72, 153, 0.5)" : 
                    "rgba(16, 185, 129, 0.5)"
                  })`,
                  boxShadow: `0 0 25px ${
                    i % 4 === 0 ? "rgba(59, 130, 246, 0.9)" : 
                    i % 4 === 1 ? "rgba(147, 51, 234, 0.9)" : 
                    i % 4 === 2 ? "rgba(236, 72, 153, 0.9)" : 
                    "rgba(16, 185, 129, 0.9)"
                  }, 0 0 40px ${
                    i % 4 === 0 ? "rgba(59, 130, 246, 0.6)" : 
                    i % 4 === 1 ? "rgba(147, 51, 234, 0.6)" : 
                    i % 4 === 2 ? "rgba(236, 72, 153, 0.6)" : 
                    "rgba(16, 185, 129, 0.6)"
                  }`,
                  transform: `translateZ(${Math.random() * 200}px)`,
                }}
              />
            </motion.div>
          );
        })}

        {/* Large floating blobs with 3D effect */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-600/30 blur-3xl -z-10"
          animate={{ 
            y: [0, -40, 0], 
            x: [0, 30, 0], 
            scale: [1, 1.3, 1],
            opacity: [0.6, 0.9, 0.6],
            rotateZ: [0, 180, 360],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          style={{
            transform: "perspective(1000px) rotateX(20deg)",
            transformStyle: "preserve-3d",
            boxShadow: "0 0 100px rgba(37, 99, 235, 0.4)",
          }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 w-[400px] h-[400px] rounded-full bg-purple-600/30 blur-3xl -z-10"
          animate={{ 
            y: [0, 35, 0], 
            x: [0, -30, 0], 
            scale: [1, 1.25, 1],
            opacity: [0.6, 0.9, 0.6],
            rotateZ: [360, 180, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          style={{
            transform: "perspective(1000px) rotateX(-20deg)",
            transformStyle: "preserve-3d",
            boxShadow: "0 0 100px rgba(124, 58, 237, 0.4)",
          }}
        />
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center"
        >
          {/* Left Content */}
          <div className="text-center md:text-left order-2 md:order-1">
            <motion.h1
              variants={fadeIn}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tighter leading-tight"
            >
              Stop Getting Rejected by{" "}
              <motion.span 
                className="text-blue-600 inline-block"
                animate={{ 
                  scale: [1, 1.05, 1],
                  textShadow: [
                    "0 0 0px rgba(59, 130, 246, 0)",
                    "0 0 20px rgba(59, 130, 246, 0.5)",
                    "0 0 0px rgba(59, 130, 246, 0)"
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Robots.
              </motion.span>
            </motion.h1>
            <motion.p
              variants={fadeIn}
              className="mt-4 sm:mt-6 max-w-xl text-base sm:text-lg text-slate-600 mx-auto md:mx-0"
            >
              Your resume's first hurdle isn't a person—it's an algorithm. We
              give you the tools to craft an ATS-beating resume that recruiters
              can't ignore.
            </motion.p>
            <motion.div
              variants={fadeIn}
              className="mt-8 sm:mt-10 flex flex-col sm:flex-row justify-center md:justify-start gap-3 sm:gap-4"
            >
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
                <button
                  className="group flex items-center justify-center px-4 sm:px-6 py-3 text-white bg-blue-500 hover:bg-purple-400 rounded-lg text-base sm:text-lg font-semibold shadow-lg shadow-blue-500/30 transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] w-full sm:w-auto"
                  onClick={handleCreateResumeClick}
                >
                  <PenTool
                    className="mr-2 transition-transform duration-300 group-hover:rotate-12 flex-shrink-0"
                    size={18}
                  />
                  Create New Resume
                </button>
                <button
                  className="group flex items-center justify-center px-4 sm:px-6 py-3 border border-slate-300 text-slate-700 bg-green-400 hover:bg-slate-400 rounded-lg text-base sm:text-lg font-semibold shadow-sm transition-all duration-300 transform hover:scale-[1.03] active:scale-[0.98] w-full sm:w-auto"
                  onClick={handleAnalyzeResume}
                >
                  <Sparkles
                    className="mr-2 transition-transform duration-300 group-hover:rotate-12 flex-shrink-0"
                    size={18}
                  />
                  Analyze Existing
                </button>
              </div>
            </motion.div>
          </div>
          <motion.div
            variants={fadeIn}
            className="hidden md:flex items-center justify-center gap-4 order-1 md:order-2 relative"
          >
            {/* Animated rotating sparkle behind the cards */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute -z-10 w-48 h-48 rounded-full bg-yellow-300/30 blur-2xl -top-8 right-6"
              animate={{ 
                rotate: [0, 360], 
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.6, 0.3] 
              }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            />
            
            {/* BEFORE card with hover animation */}
            <motion.div 
              className="p-4 bg-white rounded-2xl shadow-lg shadow-slate-500/10 border border-slate-200 w-full max-w-xs sm:max-w-sm cursor-pointer"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <motion.div 
                className="text-center font-bold text-red-500 mb-2 text-sm"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                BEFORE
              </motion.div>
              <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl space-y-3">
                <motion.div 
                  className="h-3 bg-slate-200 rounded w-full"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                />
                <motion.div 
                  className="h-3 bg-slate-200 rounded w-5/6"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div 
                  className="h-8 bg-red-200/50 border border-red-400 rounded-lg mt-4 flex items-center justify-center"
                  animate={{ 
                    scale: [1, 1.02, 1],
                    boxShadow: [
                      "0 0 0px rgba(239, 68, 68, 0)",
                      "0 0 10px rgba(239, 68, 68, 0.3)",
                      "0 0 0px rgba(239, 68, 68, 0)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <span className="text-red-700 font-bold text-xs">ATS Score: 47%</span>
                </motion.div>
                <motion.div 
                  className="h-3 bg-slate-200 rounded w-full"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                />
              </div>
            </motion.div>
            
            {/* Animated Arrow */}
            <motion.div
              animate={{ 
                x: [0, 5, 0],
                opacity: [0.6, 1, 0.6]
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowRightIcon className="text-blue-500 flex-shrink-0" size={32} />
            </motion.div>
            
            {/* AFTER card with pulse animation */}
            <motion.div 
              className="p-4 bg-white rounded-2xl shadow-2xl shadow-blue-500/30 border-2 border-blue-500 w-full max-w-xs sm:max-w-sm transform scale-110 cursor-pointer relative"
              whileHover={{ scale: 1.15, y: -5 }}
              animate={{ 
                boxShadow: [
                  "0 20px 40px rgba(59, 130, 246, 0.3)",
                  "0 25px 50px rgba(59, 130, 246, 0.5)",
                  "0 20px 40px rgba(59, 130, 246, 0.3)"
                ]
              }}
              transition={{ 
                boxShadow: { duration: 2, repeat: Infinity },
                hover: { type: "spring", stiffness: 300, damping: 20 }
              }}
            >
              {/* Glowing effect */}
              <motion.div
                className="absolute inset-0 rounded-2xl bg-blue-400/20 blur-xl -z-10"
                animate={{ 
                  opacity: [0.3, 0.6, 0.3],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              
              <motion.div 
                className="text-center font-bold text-green-500 mb-2 text-sm relative z-10"
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                AFTER
              </motion.div>
              <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl space-y-3 relative z-10">
                <div className="h-3 bg-slate-200 rounded w-full"></div>
                <div className="h-3 bg-slate-200 rounded w-5/6"></div>
                <motion.div 
                  className="h-8 bg-green-200/50 border border-green-500 rounded-lg mt-4 flex items-center justify-center"
                  animate={{ 
                    scale: [1, 1.05, 1],
                    boxShadow: [
                      "0 0 0px rgba(34, 197, 94, 0)",
                      "0 0 15px rgba(34, 197, 94, 0.5)",
                      "0 0 0px rgba(34, 197, 94, 0)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <motion.span 
                    className="text-green-700 font-bold text-xs"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    ✓ ATS Score: 92%
                  </motion.span>
                </motion.div>
                <div className="h-3 bg-slate-200 rounded w-full"></div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>
      {/* 3D Carousel Features Section */}
<section className="relative py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-100/60 via-purple-100/50 to-pink-100/40 overflow-hidden">
  {/* Highly Vibrant Animated Background Gradients */}
  <motion.div
    className="absolute inset-0 -z-10 opacity-90"
    animate={{
      background: [
        "radial-gradient(circle at 20% 40%, rgba(59, 130, 246, 0.8) 0%, rgba(147, 51, 234, 0.6) 35%, rgba(236, 72, 153, 0.4) 55%, transparent 75%), radial-gradient(circle at 80% 60%, rgba(236, 72, 153, 0.7) 0%, rgba(124, 58, 237, 0.6) 35%, rgba(59, 130, 246, 0.4) 55%, transparent 75%)",
        "radial-gradient(circle at 80% 40%, rgba(147, 51, 234, 0.8) 0%, rgba(236, 72, 153, 0.7) 35%, rgba(16, 185, 129, 0.5) 55%, transparent 75%), radial-gradient(circle at 20% 60%, rgba(16, 185, 129, 0.7) 0%, rgba(59, 130, 246, 0.6) 35%, rgba(147, 51, 234, 0.4) 55%, transparent 75%)",
        "radial-gradient(circle at 50% 30%, rgba(16, 185, 129, 0.8) 0%, rgba(59, 130, 246, 0.7) 35%, rgba(147, 51, 234, 0.5) 55%, transparent 75%), radial-gradient(circle at 50% 70%, rgba(236, 72, 153, 0.7) 0%, rgba(147, 51, 234, 0.6) 35%, rgba(59, 130, 246, 0.4) 55%, transparent 75%)",
        "radial-gradient(circle at 20% 40%, rgba(59, 130, 246, 0.8) 0%, rgba(147, 51, 234, 0.6) 35%, rgba(236, 72, 153, 0.4) 55%, transparent 75%), radial-gradient(circle at 80% 60%, rgba(236, 72, 153, 0.7) 0%, rgba(124, 58, 237, 0.6) 35%, rgba(59, 130, 246, 0.4) 55%, transparent 75%)",
      ]
    }}
    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
  />

  {/* Large Vibrant 3D Rotating Orbs */}
  {[...Array(4)].map((_, i) => (
    <motion.div
      key={`orb-${i}`}
      aria-hidden="true"
      className="pointer-events-none absolute -z-5 hidden lg:block"
      style={{
        left: `${15 + i * 25}%`,
        top: `${5 + i * 25}%`,
        width: `${300 + i * 80}px`,
        height: `${300 + i * 80}px`,
      }}
      animate={{
        rotate: [0, 360],
        scale: [0.9, 1.3, 0.9],
        opacity: [0.6, 0.95, 0.6],
        x: [0, Math.sin(i) * 60, 0],
        y: [0, Math.cos(i) * 60, 0],
      }}
      transition={{
        rotate: { duration: 18 + i * 4, repeat: Infinity, ease: "linear" },
        scale: { duration: 5 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
        opacity: { duration: 3 + i, repeat: Infinity, ease: "easeInOut" },
        x: { duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut" },
        y: { duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 },
      }}
    >
      <div
        className="w-full h-full rounded-full blur-3xl"
        style={{
          background: `radial-gradient(circle, rgba(${
            i === 0 ? "59, 130, 246" : 
            i === 1 ? "147, 51, 234" : 
            i === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.7), rgba(${
            i === 0 ? "59, 130, 246" : 
            i === 1 ? "147, 51, 234" : 
            i === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.3) 50%, transparent 80%)`,
          boxShadow: `0 0 150px rgba(${
            i === 0 ? "59, 130, 246" : 
            i === 1 ? "147, 51, 234" : 
            i === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.8), inset 0 0 100px rgba(${
            i === 0 ? "59, 130, 246" : 
            i === 1 ? "147, 51, 234" : 
            i === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.4)`,
          transform: "perspective(1000px) rotateX(30deg)",
          transformStyle: "preserve-3d",
        }}
      />
    </motion.div>
  ))}

  {/* Vibrant 3D Rotating Geometric Shapes */}
  {[...Array(8)].map((_, i) => (
    <motion.div
      key={`shape-${i}`}
      aria-hidden="true"
      className="pointer-events-none absolute -z-5 hidden lg:block"
      style={{
        left: `${8 + i * 12}%`,
        top: `${10 + (i % 4) * 30}%`,
        width: `${100 + (i % 4) * 60}px`,
        height: `${100 + (i % 4) * 60}px`,
      }}
      animate={{
        rotateZ: [0, 360],
        rotateY: [0, 360],
        rotateX: [0, 180],
        scale: [0.7, 1.4, 0.7],
        opacity: [0.6, 0.9, 0.6],
      }}
      transition={{
        rotateZ: { duration: 12 + i * 2, repeat: Infinity, ease: "linear" },
        rotateY: { duration: 10 + i * 1.5, repeat: Infinity, ease: "linear" },
        rotateX: { duration: 15 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
        scale: { duration: 6 + i * 1, repeat: Infinity, ease: "easeInOut" },
        opacity: { duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      <div
        className="w-full h-full border-4 rounded-lg"
        style={{
          borderColor: `rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.9)`,
          background: `linear-gradient(135deg, rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.7), rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.4))`,
          transform: "perspective(600px) rotateX(45deg) rotateY(45deg)",
          transformStyle: "preserve-3d",
          backdropFilter: "blur(10px)",
          boxShadow: `0 0 80px rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.8), inset 0 0 40px rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.5)`,
        }}
      />
    </motion.div>
  ))}

  {/* Vibrant Floating 3D Particles with Trail Effect */}
  {[...Array(20)].map((_, i) => (
    <motion.div
      key={`particle-${i}`}
      aria-hidden="true"
      className="pointer-events-none absolute -z-5"
      style={{
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        width: `${8 + Math.random() * 14}px`,
        height: `${8 + Math.random() * 14}px`,
      }}
      animate={{
        y: [0, -200, 0],
        x: [0, Math.sin(i) * 100, 0],
        rotate: [0, 360],
        opacity: [0, 1, 0],
        scale: [0, 2, 0],
      }}
      transition={{
        duration: 4 + Math.random() * 2,
        repeat: Infinity,
        delay: i * 0.25,
        ease: "easeInOut",
      }}
    >
      <div
        className="w-full h-full rounded-full"
        style={{
          background: `radial-gradient(circle, ${
            i % 4 === 0 ? "rgba(59, 130, 246, 1)" : 
            i % 4 === 1 ? "rgba(147, 51, 234, 1)" : 
            i % 4 === 2 ? "rgba(236, 72, 153, 1)" : 
            "rgba(16, 185, 129, 1)"
          }, ${
            i % 4 === 0 ? "rgba(59, 130, 246, 0.5)" : 
            i % 4 === 1 ? "rgba(147, 51, 234, 0.5)" : 
            i % 4 === 2 ? "rgba(236, 72, 153, 0.5)" : 
            "rgba(16, 185, 129, 0.5)"
          })`,
          boxShadow: `0 0 30px ${
            i % 4 === 0 ? "rgba(59, 130, 246, 0.9)" : 
            i % 4 === 1 ? "rgba(147, 51, 234, 0.9)" : 
            i % 4 === 2 ? "rgba(236, 72, 153, 0.9)" : 
            "rgba(16, 185, 129, 0.9)"
          }, 0 0 60px ${
            i % 4 === 0 ? "rgba(59, 130, 246, 0.6)" : 
            i % 4 === 1 ? "rgba(147, 51, 234, 0.6)" : 
            i % 4 === 2 ? "rgba(236, 72, 153, 0.6)" : 
            "rgba(16, 185, 129, 0.6)"
          }`,
          filter: "blur(0.5px)",
        }}
      />
    </motion.div>
  ))}

  {/* Vibrant 3D Floating Hexagons */}
  {[...Array(5)].map((_, i) => (
    <motion.div
      key={`hex-${i}`}
      aria-hidden="true"
      className="pointer-events-none absolute -z-5 hidden md:block"
      style={{
        right: `${8 + i * 18}%`,
        top: `${15 + (i % 3) * 35}%`,
        width: `${120 + i * 30}px`,
        height: `${120 + i * 30}px`,
      }}
      animate={{
        rotate: [0, 360],
        rotateY: [0, 360],
        rotateX: [0, 180],
        scale: [0.8, 1.3, 0.8],
        opacity: [0.5, 0.85, 0.5],
      }}
      transition={{
        rotate: { duration: 20 + i * 4, repeat: Infinity, ease: "linear" },
        rotateY: { duration: 12 + i * 2, repeat: Infinity, ease: "linear" },
        rotateX: { duration: 16 + i * 2, repeat: Infinity, ease: "easeInOut" },
        scale: { duration: 7 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
        opacity: { duration: 5 + i * 0.8, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      <div
        className="w-full h-full"
        style={{
          clipPath: "polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)",
          background: `linear-gradient(135deg, rgba(${
            i % 4 === 0 ? "59, 130, 246" : 
            i % 4 === 1 ? "147, 51, 234" : 
            i % 4 === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.8), rgba(${
            i % 4 === 0 ? "147, 51, 234" : 
            i % 4 === 1 ? "236, 72, 153" : 
            i % 4 === 2 ? "59, 130, 246" : 
            "147, 51, 234"
          }, 0.5))`,
          transform: "perspective(600px) rotateX(60deg)",
          transformStyle: "preserve-3d",
          border: `4px solid rgba(${
            i % 4 === 0 ? "59, 130, 246" : 
            i % 4 === 1 ? "147, 51, 234" : 
            i % 4 === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.95)`,
          boxShadow: `0 0 70px rgba(${
            i % 4 === 0 ? "59, 130, 246" : 
            i % 4 === 1 ? "147, 51, 234" : 
            i % 4 === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.85), inset 0 0 40px rgba(${
            i % 4 === 0 ? "59, 130, 246" : 
            i % 4 === 1 ? "147, 51, 234" : 
            i % 4 === 2 ? "236, 72, 153" : 
            "16, 185, 129"
          }, 0.5)`,
        }}
      />
    </motion.div>
  ))}
  
  {/* Additional Colorful Wave Effects */}
  <motion.div
    aria-hidden="true"
    className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 -z-5 hidden lg:block"
    animate={{
      background: [
        "linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.4), transparent)",
        "linear-gradient(90deg, transparent, rgba(147, 51, 234, 0.4), transparent)",
        "linear-gradient(90deg, transparent, rgba(236, 72, 153, 0.4), transparent)",
        "linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.4), transparent)",
      ],
      opacity: [0.3, 0.6, 0.3],
    }}
    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
    style={{
      clipPath: "polygon(0 40%, 100% 20%, 100% 100%, 0% 100%)",
    }}
  />
  
  <motion.div
    aria-hidden="true"
    className="pointer-events-none absolute top-0 left-0 right-0 h-32 -z-5 hidden lg:block"
    animate={{
      background: [
        "linear-gradient(90deg, transparent, rgba(147, 51, 234, 0.4), transparent)",
        "linear-gradient(90deg, transparent, rgba(236, 72, 153, 0.4), transparent)",
        "linear-gradient(90deg, transparent, rgba(16, 185, 129, 0.4), transparent)",
        "linear-gradient(90deg, transparent, rgba(147, 51, 234, 0.4), transparent)",
      ],
      opacity: [0.3, 0.6, 0.3],
    }}
    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
    style={{
      clipPath: "polygon(0 0, 100% 0, 100% 60%, 0 80%)",
    }}
  />
  
  {/* Colorful Animated mesh grid overlay */}
  <div className="absolute inset-0 -z-3 opacity-60">
    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.2)_1px,transparent_1px),linear-gradient(to_bottom,rgba(147,51,234,0.2)_1px,transparent_1px)] bg-[size:2.5rem_2.5rem]" />
    <motion.div 
      className="absolute inset-0"
      animate={{
        backgroundPosition: ["0% 0%", "100% 100%"],
        opacity: [0.4, 0.7, 0.4],
      }}
      transition={{ 
        backgroundPosition: { duration: 15, repeat: Infinity, ease: "linear" },
        opacity: { duration: 5, repeat: Infinity, ease: "easeInOut" },
      }}
      style={{
        backgroundImage: "linear-gradient(45deg, transparent 20%, rgba(59, 130, 246, 0.3) 50%, transparent 80%), linear-gradient(-45deg, transparent 20%, rgba(147, 51, 234, 0.3) 50%, transparent 80%), linear-gradient(135deg, transparent 20%, rgba(236, 72, 153, 0.2) 50%, transparent 80%)",
        backgroundSize: "200% 200%",
      }}
    />
  </div>
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.3 }}
    variants={staggerContainer}
    className="max-w-6xl mx-auto"
  >
    <motion.h2
      variants={fadeIn}
      className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-slate-900 mb-4"
    >
      A Smarter Way to Job Hunt
    </motion.h2>
    <motion.p
      variants={fadeIn}
      className="text-base sm:text-lg text-center text-slate-600 mb-8 sm:mb-12 md:mb-16 max-w-2xl mx-auto"
    >
      Our platform provides a complete toolkit to take you from
      application to interview.
    </motion.p>
   
    <div
      className="relative w-full h-auto md:h-[500px] flex flex-col md:flex-row items-center justify-center gap-4 md:gap-0"
      onMouseLeave={() => setHoveredIndex(null)}
    >
      {/* Mobile: Vertical Stack */}
      <div className="w-full md:hidden flex flex-col items-center space-y-4">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            onMouseEnter={() => setHoveredIndex(index)}
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="w-full max-w-sm p-4 rounded-2xl border backdrop-blur-sm cursor-pointer transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, rgba(${feature.color}, 0.1), rgba(${feature.color}, 0.05))`,
              borderColor: `rgba(${feature.color}, 0.3)`,
              boxShadow: `0px 4px 12px rgba(${feature.color}, 0.1)`,
            }}
          >
            <div className="flex flex-col items-center justify-center text-center h-full">
              <div className="mb-4 w-12 sm:w-16 h-12 sm:h-16 rounded-full flex items-center justify-center shadow-lg"
                style={{
                  background: `rgba(${feature.color}, 0.8)`,
                  border: `2px solid rgba(255, 255, 255, 0.4)`,
                }}
              >
                <feature.icon
                  className="text-white"
                  size={24}
                />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-slate-600 leading-snug">
                {feature.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
      {/* Desktop: Horizontal Sliding Carousel */}
      <div className="hidden md:block relative w-full h-full flex items-center justify-center overflow-hidden">
        {features.map((feature, index) => {
          const total = features.length;
         
          // Calculate the position difference from the center
          let positionDiff = (index - autoRotateIndex + total) % total;
          if (positionDiff > total / 2) positionDiff -= total;
         
          // Calculate horizontal position based on autoRotateIndex
          // Center card at x=0, others spread horizontally
          const xOffset = positionDiff * 280; // Increased spacing between cards
          const scale = positionDiff === 0 ? 1 : 0.75;
          const opacity = positionDiff === 0 ? 1 : Math.max(0.3, 0.8 - Math.abs(positionDiff) * 0.15);
          const zIndex = positionDiff === 0 ? 10 : 5 - Math.abs(positionDiff);
          const yOffset = Math.abs(positionDiff) * 20; // Slight vertical offset for depth
          
          return (
            <motion.div
              key={index}
              onMouseEnter={() => setHoveredIndex(index)}
              animate={{
                opacity: hoveredIndex === null ? opacity : (hoveredIndex === index ? 1 : 0.4),
                scale: hoveredIndex === null ? scale : (hoveredIndex === index ? 1.05 : 0.7),
                x: hoveredIndex === null ? xOffset : (hoveredIndex === index ? 0 : xOffset * 0.8),
                y: hoveredIndex === null ? yOffset : (hoveredIndex === index ? 0 : yOffset),
                rotateY: hoveredIndex === null ? (positionDiff * 8) : (hoveredIndex === index ? 0 : positionDiff * 12),
                zIndex: hoveredIndex === null ? zIndex : (hoveredIndex === index ? 20 : zIndex),
              }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              style={{
                transformOrigin: "center center",
                transformStyle: 'preserve-3d',
                background: `linear-gradient(135deg, rgba(${feature.color}, 1), rgba(${feature.color}, 1))`,
                borderColor: `rgba(${feature.color}, 0.8)`,
                boxShadow: positionDiff === 0
                  ? `0px 20px 40px rgba(${feature.color}, 0.4)`
                  : `0px 8px 20px rgba(0, 0, 0, 0.15)`,
              }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                         w-48 sm:w-56 md:w-60 h-64 sm:h-72 md:h-73 p-4 sm:p-6 rounded-3xl border
                         backdrop-blur-sm transform-style-3d cursor-pointer
                         transition-all duration-300 z-auto"
            >
              <div className="flex flex-col items-center justify-center text-center h-full">
                <motion.div
                  animate={{
                    scale: positionDiff === 0 ? 1.1 : 0.9,
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  className="mb-4 w-14 sm:w-16 h-14 sm:h-16 rounded-full flex items-center justify-center shadow-lg"
                  style={{
                    background: `rgba(${feature.color}, 0.8)`,
                    border: `2px solid rgba(255, 255, 255, 0.4)`,
                  }}
                >
                  <feature.icon
                    className="text-white"
                    size={28}
                  />
                </motion.div>
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-800 mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-snug px-2">
                  {feature.desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  </motion.div>
</section>

      {/* Enhancv-style: Choose from 20+ professional resume sections */}
      <section className="relative py-16 md:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Animated background - same as other home sections */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/70 via-purple-100/50 to-pink-100/50" />
        <motion.div
          className="absolute inset-0 -z-10 opacity-80"
          animate={{
            background: [
              "radial-gradient(circle at 20% 40%, rgba(59, 130, 246, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 80% 60%, rgba(236, 72, 153, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 80% 40%, rgba(147, 51, 234, 0.5) 0%, rgba(236, 72, 153, 0.4) 40%, transparent 70%), radial-gradient(circle at 20% 60%, rgba(16, 185, 129, 0.4) 0%, rgba(59, 130, 246, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 50% 30%, rgba(16, 185, 129, 0.5) 0%, rgba(59, 130, 246, 0.4) 40%, transparent 70%), radial-gradient(circle at 50% 70%, rgba(236, 72, 153, 0.4) 0%, rgba(147, 51, 234, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 20% 40%, rgba(59, 130, 246, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 80% 60%, rgba(236, 72, 153, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
            ]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`feat1-orb-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden md:block"
            style={{
              left: `${15 + i * 35}%`,
              top: `${20 + (i % 2) * 50}%`,
              width: `${200 + i * 80}px`,
              height: `${200 + i * 80}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.9, 1.2, 0.9],
              opacity: [0.4, 0.7, 0.4],
              x: [0, Math.sin(i) * 30, 0],
              y: [0, Math.cos(i) * 30, 0],
            }}
            transition={{
              rotate: { duration: 18 + i * 4, repeat: Infinity, ease: "linear" },
              scale: { duration: 6 + i, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 4 + i, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 10 + i * 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 10 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
            }}
          >
            <div
              className="w-full h-full rounded-full blur-3xl"
              style={{
                background: `radial-gradient(circle, rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "147, 51, 234" : "236, 72, 153"}, 0.6), transparent 70%)`,
                boxShadow: `0 0 80px rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "147, 51, 234" : "236, 72, 153"}, 0.5)`,
              }}
            />
          </motion.div>
        ))}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`feat1-particle-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5"
            style={{
              left: `${10 + (i * 12) % 80}%`,
              top: `${15 + (i * 17) % 70}%`,
              width: `${6 + (i % 3) * 4}px`,
              height: `${6 + (i % 3) * 4}px`,
            }}
            animate={{
              y: [0, -80, 0],
              x: [0, Math.sin(i) * 40, 0],
              opacity: [0, 0.8, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }}
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle, ${i % 3 === 0 ? "rgba(59, 130, 246, 0.9)" : i % 3 === 1 ? "rgba(147, 51, 234, 0.9)" : "rgba(236, 72, 153, 0.9)"}, transparent)`,
              }}
            />
          </motion.div>
        ))}
        <div className="absolute inset-0 -z-5 opacity-30 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center relative z-0">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(236,72,153,0.08),transparent_50%)] pointer-events-none" />
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-sm">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:16px_16px] rounded-2xl" />
                <motion.div className="relative bg-white rounded-xl shadow-lg border border-slate-200 p-4 transform rotate-[-3deg] z-10" whileHover={{ scale: 1.02 }}>
                  <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Technical Skills</div>
                  <div className="flex flex-wrap gap-1.5 text-sm text-slate-600">
                    <span className="px-2 py-1 bg-blue-50 rounded text-blue-700">Data</span>
                    <span>Databases</span>
                    <span className="px-2 py-1 bg-blue-50 rounded text-blue-700">Management</span>
                    <span>Linux</span>
                    <span>ETL</span>
                    <span>Team Work</span>
                  </div>
                  <span className="inline-block mt-2 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-gradient-to-r from-purple-500 to-emerald-500 text-white">Recommended</span>
                </motion.div>
                <motion.div className="absolute top-4 right-0 w-[90%] bg-white rounded-xl shadow-md border border-slate-200 p-3 transform rotate-[4deg] z-0" initial={{ opacity: 0.9 }} whileInView={{ opacity: 1 }}>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Experience</div>
                  <div className="text-xs text-slate-600">Solutions Architect at Company (2019–Present)</div>
                </motion.div>
                <motion.div className="absolute bottom-8 left-0 w-[85%] bg-white rounded-xl shadow-md border border-slate-200 p-3 transform rotate-[2deg] z-0" initial={{ opacity: 0.9 }} whileInView={{ opacity: 1 }}>
                  <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Education</div>
                  <div className="text-xs text-slate-600">Bachelor&apos;s, University Name (2017–2021)</div>
                </motion.div>
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="text-center lg:text-left"
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Choose from 20+ professional resume sections
            </h2>
            <p className="text-slate-600 text-base sm:text-lg mb-6 max-w-xl mx-auto lg:mx-0">
              Present your story in clean, eye-catching formats built for recruiters.
            </p>
            <ul className="space-y-3 text-slate-700">
              {["Professional sections: Experience, Skills, Summary, Education", "Personal sections: Interests, Languages, Achievements", "Additional sections: Certifications, Projects, Internships"].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* Enhancv-style: Tailor your resume in one click */}
      <section className="relative py-16 md:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/70 via-purple-100/50 to-pink-100/50" />
        <motion.div
          className="absolute inset-0 -z-10 opacity-80"
          animate={{
            background: [
              "radial-gradient(circle at 80% 50%, rgba(147, 51, 234, 0.5) 0%, rgba(236, 72, 153, 0.4) 40%, transparent 70%), radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 80% 50%, rgba(236, 72, 153, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 50% 80%, rgba(236, 72, 153, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.4) 0%, rgba(59, 130, 246, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 80% 50%, rgba(147, 51, 234, 0.5) 0%, rgba(236, 72, 153, 0.4) 40%, transparent 70%), radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
            ]
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`feat2-orb-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden md:block"
            style={{
              left: `${60 - i * 25}%`,
              top: `${10 + i * 35}%`,
              width: `${180 + i * 70}px`,
              height: `${180 + i * 70}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.85, 1.25, 0.85],
              opacity: [0.4, 0.7, 0.4],
              x: [0, Math.cos(i) * 25, 0],
              y: [0, Math.sin(i) * 25, 0],
            }}
            transition={{
              rotate: { duration: 20 + i * 3, repeat: Infinity, ease: "linear" },
              scale: { duration: 5 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 3 + i, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 },
            }}
          >
            <div
              className="w-full h-full rounded-full blur-3xl"
              style={{
                background: `radial-gradient(circle, rgba(${i === 0 ? "147, 51, 234" : i === 1 ? "236, 72, 153" : "59, 130, 246"}, 0.6), transparent 70%)`,
                boxShadow: `0 0 80px rgba(${i === 0 ? "147, 51, 234" : i === 1 ? "236, 72, 153" : "59, 130, 246"}, 0.5)`,
              }}
            />
          </motion.div>
        ))}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`feat2-particle-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5"
            style={{
              left: `${5 + (i * 11) % 85}%`,
              top: `${20 + (i * 13) % 60}%`,
              width: `${5 + (i % 4) * 3}px`,
              height: `${5 + (i % 4) * 3}px`,
            }}
            animate={{
              y: [0, -60, 0],
              x: [0, Math.cos(i) * 35, 0],
              opacity: [0, 0.7, 0],
              scale: [0, 1.4, 0],
            }}
            transition={{ duration: 5 + (i % 2), repeat: Infinity, delay: i * 0.35, ease: "easeInOut" }}
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle, ${i % 3 === 0 ? "rgba(147, 51, 234, 0.8)" : i % 3 === 1 ? "rgba(236, 72, 153, 0.8)" : "rgba(59, 130, 246, 0.8)"}, transparent)`,
              }}
            />
          </motion.div>
        ))}
        <div className="absolute inset-0 -z-5 opacity-30 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center relative z-0">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="order-2 lg:order-1 text-center lg:text-left"
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Tailor your resume in one click
            </h2>
            <p className="text-slate-600 text-base sm:text-lg mb-6 max-w-xl mx-auto lg:mx-0">
              Paste the job description—our assistant does the rest. In seconds, get your ATS score and see how well your resume matches the role.
            </p>
            <ul className="space-y-3 text-slate-700 mb-8">
              {["Keyword gap analysis and match score", "Job-relevant skills and section suggestions", "Action verb and bullet improvements", "Clear next steps to optimize"].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={handleAnalyzeResume}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 shadow-lg hover:shadow-xl transition-all"
            >
              <Sparkles size={18} />
              Analyze my resume
            </button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="order-1 lg:order-2 relative flex justify-center lg:justify-start"
          >
            <div className="relative w-full max-w-sm">
              <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-5 text-sm">
                <div className="font-bold text-slate-800 mb-1">JANE DOE</div>
                <div className="text-xs text-slate-500 mb-3">Software Engineer | React | Node.js</div>
                <div className="space-y-2 text-xs text-slate-600">
                  <div><span className="font-semibold text-slate-700">Experience</span> — 3+ years</div>
                  <div><span className="font-semibold text-slate-700">Skills</span> — JavaScript, Python</div>
                  <div><span className="font-semibold text-slate-700">Education</span> — B.Tech, CS</div>
                </div>
              </div>
              <motion.div
                className="absolute -top-2 -right-2 lg:right-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-medium shadow-lg"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles size={14} />
                Tailor to a job
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Enhancv-style: Leave proofreading to AI */}
      <section className="relative py-16 md:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/70 via-purple-100/50 to-pink-100/50" />
        <motion.div
          className="absolute inset-0 -z-10 opacity-80"
          animate={{
            background: [
              "radial-gradient(circle at 30% 60%, rgba(59, 130, 246, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 70% 30%, rgba(236, 72, 153, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 70% 60%, rgba(147, 51, 234, 0.5) 0%, rgba(236, 72, 153, 0.4) 40%, transparent 70%), radial-gradient(circle at 30% 30%, rgba(16, 185, 129, 0.4) 0%, rgba(59, 130, 246, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.5) 0%, rgba(59, 130, 246, 0.4) 40%, transparent 70%), radial-gradient(circle at 50% 50%, rgba(236, 72, 153, 0.3) 0%, rgba(147, 51, 234, 0.2) 60%, transparent 80%)",
              "radial-gradient(circle at 30% 60%, rgba(59, 130, 246, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 70% 30%, rgba(236, 72, 153, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
            ]
          }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        />
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`feat3-orb-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden md:block"
            style={{
              left: `${25 + i * 25}%`,
              top: `${15 + (i % 2) * 55}%`,
              width: `${220 + i * 60}px`,
              height: `${220 + i * 60}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.9, 1.2, 0.9],
              opacity: [0.4, 0.65, 0.4],
              x: [0, Math.sin(i) * 35, 0],
              y: [0, Math.cos(i) * 35, 0],
            }}
            transition={{
              rotate: { duration: 22 + i * 2, repeat: Infinity, ease: "linear" },
              scale: { duration: 6 + i * 1.2, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 9 + i * 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 9 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.25 },
            }}
          >
            <div
              className="w-full h-full rounded-full blur-3xl"
              style={{
                background: `radial-gradient(circle, rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "236, 72, 153" : "16, 185, 129"}, 0.6), transparent 70%)`,
                boxShadow: `0 0 80px rgba(${i === 0 ? "59, 130, 246" : i === 1 ? "236, 72, 153" : "16, 185, 129"}, 0.5)`,
              }}
            />
          </motion.div>
        ))}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`feat3-particle-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5"
            style={{
              left: `${8 + (i * 9) % 82}%`,
              top: `${10 + (i * 15) % 75}%`,
              width: `${6 + (i % 3) * 3}px`,
              height: `${6 + (i % 3) * 3}px`,
            }}
            animate={{
              y: [0, -70, 0],
              x: [0, Math.sin(i) * 45, 0],
              opacity: [0, 0.75, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{ duration: 4.5 + (i % 2) * 0.5, repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle, ${i % 3 === 0 ? "rgba(59, 130, 246, 0.9)" : i % 3 === 1 ? "rgba(236, 72, 153, 0.9)" : "rgba(16, 185, 129, 0.9)"}, transparent)`,
              }}
            />
          </motion.div>
        ))}
        <div className="absolute inset-0 -z-5 opacity-30 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center relative z-0">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-sm">
              <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4 text-sm">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Experience</div>
                <p className="text-slate-600 text-xs leading-relaxed mb-3">
                  Impovd system performance by 40% and reduced load times for 10K+ users.
                </p>
                <div className="absolute top-14 right-2 bg-white rounded-lg shadow-xl border border-slate-200 p-3 text-left max-w-[200px] z-10">
                  <p className="text-xs text-slate-600 mb-2">Did you mean &quot;Improved&quot;?</p>
                  <button type="button" className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Improved</button>
                </div>
                <div className="text-[10px] text-slate-400 mt-2">Include a valuable metric if possible.</div>
              </div>
              <div className="absolute -bottom-2 -left-2 w-full h-full rounded-xl bg-[linear-gradient(to_right,rgba(236,72,153,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(236,72,153,0.06)_1px,transparent_1px)] bg-[size:12px_12px] pointer-events-none" />
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            className="text-center lg:text-left"
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Leave proofreading to AI
            </h2>
            <p className="text-slate-600 text-base sm:text-lg mb-6 max-w-xl mx-auto lg:mx-0">
              A built-in checker keeps grammar, clarity, and readability under control—with one-click enhance on any field.
            </p>
            <ul className="space-y-3 text-slate-700">
              {["Wording and readability analysis", "Error and typo elimination", "Smart suggestions tailored to your experience"].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50/60 via-purple-50/40 to-pink-50/30 overflow-hidden">
        {/* Vibrant Animated Background Gradients */}
        <motion.div
          className="absolute inset-0 -z-10 opacity-70"
          animate={{
            background: [
              "radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 80% 50%, rgba(236, 72, 153, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 80% 50%, rgba(147, 51, 234, 0.5) 0%, rgba(236, 72, 153, 0.4) 40%, transparent 70%), radial-gradient(circle at 20% 50%, rgba(16, 185, 129, 0.4) 0%, rgba(59, 130, 246, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.5) 0%, rgba(59, 130, 246, 0.4) 40%, transparent 70%), radial-gradient(circle at 50% 80%, rgba(236, 72, 153, 0.4) 0%, rgba(147, 51, 234, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%), radial-gradient(circle at 80% 50%, rgba(236, 72, 153, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
            ]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Large 3D Rotating Orbs */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`works-orb-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden lg:block"
            style={{
              left: `${20 + i * 30}%`,
              top: `${10 + i * 30}%`,
              width: `${280 + i * 60}px`,
              height: `${280 + i * 60}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.9, 1.25, 0.9],
              opacity: [0.5, 0.8, 0.5],
              x: [0, Math.sin(i) * 40, 0],
              y: [0, Math.cos(i) * 40, 0],
            }}
            transition={{
              rotate: { duration: 20 + i * 4, repeat: Infinity, ease: "linear" },
              scale: { duration: 6 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 4 + i, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 10 + i * 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 10 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
            }}
          >
            <div
              className="w-full h-full rounded-full blur-3xl"
              style={{
                background: `radial-gradient(circle, rgba(${
                  i === 0 ? "59, 130, 246" : 
                  i === 1 ? "147, 51, 234" : 
                  "236, 72, 153"
                }, 0.7), rgba(${
                  i === 0 ? "59, 130, 246" : 
                  i === 1 ? "147, 51, 234" : 
                  "236, 72, 153"
                }, 0.3) 50%, transparent 80%)`,
                boxShadow: `0 0 120px rgba(${
                  i === 0 ? "59, 130, 246" : 
                  i === 1 ? "147, 51, 234" : 
                  "236, 72, 153"
                }, 0.7)`,
                transform: "perspective(1000px) rotateX(30deg)",
                transformStyle: "preserve-3d",
              }}
            />
          </motion.div>
        ))}

        {/* 3D Rotating Geometric Shapes */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`works-shape-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden lg:block"
            style={{
              left: `${10 + i * 20}%`,
              top: `${20 + (i % 3) * 30}%`,
              width: `${90 + (i % 3) * 50}px`,
              height: `${90 + (i % 3) * 50}px`,
            }}
            animate={{
              rotateZ: [0, 360],
              rotateY: [0, 360],
              rotateX: [0, 180],
              scale: [0.7, 1.3, 0.7],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              rotateZ: { duration: 14 + i * 2, repeat: Infinity, ease: "linear" },
              rotateY: { duration: 11 + i * 1.5, repeat: Infinity, ease: "linear" },
              rotateX: { duration: 16 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
              scale: { duration: 6 + i * 1, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <div
              className="w-full h-full border-4 rounded-lg"
              style={{
                borderColor: `rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.8)`,
                background: `linear-gradient(135deg, rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.6), rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.3))`,
                transform: "perspective(600px) rotateX(45deg) rotateY(45deg)",
                transformStyle: "preserve-3d",
                backdropFilter: "blur(10px)",
                boxShadow: `0 0 60px rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.7), inset 0 0 30px rgba(${i % 4 === 0 ? "59, 130, 246" : i % 4 === 1 ? "147, 51, 234" : i % 4 === 2 ? "236, 72, 153" : "16, 185, 129"}, 0.4)`,
              }}
            />
          </motion.div>
        ))}

        {/* Floating Particles */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={`works-particle-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${6 + Math.random() * 10}px`,
              height: `${6 + Math.random() * 10}px`,
            }}
            animate={{
              y: [0, -120, 0],
              x: [0, Math.sin(i) * 60, 0],
              rotate: [0, 360],
              opacity: [0, 0.9, 0],
              scale: [0, 1.6, 0],
            }}
            transition={{
              duration: 5 + Math.random() * 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut",
            }}
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle, ${
                  i % 4 === 0 ? "rgba(59, 130, 246, 0.9)" : 
                  i % 4 === 1 ? "rgba(147, 51, 234, 0.9)" : 
                  i % 4 === 2 ? "rgba(236, 72, 153, 0.9)" : 
                  "rgba(16, 185, 129, 0.9)"
                }, ${
                  i % 4 === 0 ? "rgba(59, 130, 246, 0.5)" : 
                  i % 4 === 1 ? "rgba(147, 51, 234, 0.5)" : 
                  i % 4 === 2 ? "rgba(236, 72, 153, 0.5)" : 
                  "rgba(16, 185, 129, 0.5)"
                })`,
                boxShadow: `0 0 20px ${
                  i % 4 === 0 ? "rgba(59, 130, 246, 0.8)" : 
                  i % 4 === 1 ? "rgba(147, 51, 234, 0.8)" : 
                  i % 4 === 2 ? "rgba(236, 72, 153, 0.8)" : 
                  "rgba(16, 185, 129, 0.8)"
                }`,
              }}
            />
          </motion.div>
        ))}

        {/* Large 3D Rotating Ring */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 w-96 h-96 -z-5 hidden md:block"
          animate={{
            rotate: [0, 360],
            rotateY: [0, 180],
            scale: [1, 1.15, 1],
            opacity: [0.4, 0.6, 0.4],
          }}
          transition={{
            rotate: { duration: 25, repeat: Infinity, ease: "linear" },
            rotateY: { duration: 15, repeat: Infinity, ease: "linear" },
            scale: { duration: 6, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 4, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <div
            className="w-full h-full border-4 rounded-full"
            style={{
              borderColor: "rgba(59, 130, 246, 0.7)",
              background: "linear-gradient(135deg, rgba(147, 51, 234, 0.3), rgba(236, 72, 153, 0.2))",
              transform: "perspective(800px) rotateX(60deg)",
              transformStyle: "preserve-3d",
              boxShadow: "0 0 80px rgba(59, 130, 246, 0.6), inset 0 0 40px rgba(147, 51, 234, 0.3)",
            }}
          />
        </motion.div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={staggerContainer}
          className="max-w-5xl mx-auto text-center"
        >
          <motion.h2
            variants={fadeIn}
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-8 sm:mb-12 md:mb-16"
          >
            Get Hired in 3 Simple Steps
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-start">
            {[
              { icon: UploadCloud, text: "Create or Upload" },
              { icon: ScanLine, text: "Analyze & Score" },
              { icon: Send, text: "Optimize & Apply" },
            ].map((step, i) => (
              <motion.div
                key={i}
                variants={fadeIn}
                className="flex flex-col items-center"
              >
                <div className="mb-4 bg-white border-4 border-blue-500 p-3 sm:p-5 rounded-full text-blue-600">
                  <step.icon size={32} strokeWidth={1.5} />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-slate-800 mb-1">
                  {step.text}
                </h3>
                <p className="text-xl sm:text-2xl font-bold text-slate-300">{`0${
                  i + 1
                }`}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
      {/* Social Proof / Testimonials Section */}
      <section className="relative bg-gradient-to-br from-purple-50/60 via-pink-50/40 to-blue-50/50 py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Vibrant Animated Background Gradients */}
        <motion.div
          className="absolute inset-0 -z-10 opacity-65"
          animate={{
            background: [
              "radial-gradient(circle at 25% 50%, rgba(147, 51, 234, 0.5) 0%, rgba(236, 72, 153, 0.4) 40%, transparent 70%), radial-gradient(circle at 75% 50%, rgba(59, 130, 246, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 75% 50%, rgba(236, 72, 153, 0.5) 0%, rgba(59, 130, 246, 0.4) 40%, transparent 70%), radial-gradient(circle at 25% 50%, rgba(147, 51, 234, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 50% 25%, rgba(16, 185, 129, 0.5) 0%, rgba(59, 130, 246, 0.4) 40%, transparent 70%), radial-gradient(circle at 50% 75%, rgba(236, 72, 153, 0.4) 0%, rgba(147, 51, 234, 0.3) 40%, transparent 70%)",
              "radial-gradient(circle at 25% 50%, rgba(147, 51, 234, 0.5) 0%, rgba(236, 72, 153, 0.4) 40%, transparent 70%), radial-gradient(circle at 75% 50%, rgba(59, 130, 246, 0.4) 0%, rgba(16, 185, 129, 0.3) 40%, transparent 70%)",
            ]
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Large 3D Rotating Orbs */}
        {[...Array(2)].map((_, i) => (
          <motion.div
            key={`testimonial-orb-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden lg:block"
            style={{
              left: `${15 + i * 70}%`,
              top: `${20 + i * 40}%`,
              width: `${320 + i * 80}px`,
              height: `${320 + i * 80}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.9, 1.2, 0.9],
              opacity: [0.5, 0.75, 0.5],
              x: [0, Math.sin(i) * 35, 0],
              y: [0, Math.cos(i) * 35, 0],
            }}
            transition={{
              rotate: { duration: 22 + i * 3, repeat: Infinity, ease: "linear" },
              scale: { duration: 7 + i * 1.5, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 5 + i, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 11 + i * 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 11 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 },
            }}
          >
            <div
              className="w-full h-full rounded-full blur-3xl"
              style={{
                background: `radial-gradient(circle, rgba(${
                  i === 0 ? "147, 51, 234" : "236, 72, 153"
                }, 0.7), rgba(${
                  i === 0 ? "147, 51, 234" : "236, 72, 153"
                }, 0.3) 50%, transparent 80%)`,
                boxShadow: `0 0 130px rgba(${
                  i === 0 ? "147, 51, 234" : "236, 72, 153"
                }, 0.7)`,
                transform: "perspective(1000px) rotateX(30deg)",
                transformStyle: "preserve-3d",
              }}
            />
          </motion.div>
        ))}

        {/* 3D Rotating Rings */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`testimonial-bg-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden lg:block"
            style={{
              right: `${8 + i * 30}%`,
              top: `${25 + i * 25}%`,
              width: `${180 + i * 60}px`,
              height: `${180 + i * 60}px`,
            }}
            animate={{
              rotateZ: [0, -360],
              rotateY: [0, 360],
              rotateX: [0, 90],
              scale: [0.7, 1.2, 0.7],
              opacity: [0.4, 0.7, 0.4],
            }}
            transition={{
              rotateZ: { duration: 18 + i * 4, repeat: Infinity, ease: "linear" },
              rotateY: { duration: 14 + i * 2, repeat: Infinity, ease: "linear" },
              rotateX: { duration: 12 + i * 2, repeat: Infinity, ease: "easeInOut" },
              scale: { duration: 7 + i * 2, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 5 + i, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <div
              className="w-full h-full border-4 rounded-full"
              style={{
                borderColor: `rgba(${i === 0 ? "147, 51, 234" : i === 1 ? "236, 72, 153" : "59, 130, 246"}, 0.7)`,
                background: `linear-gradient(135deg, rgba(${i === 0 ? "147, 51, 234" : i === 1 ? "236, 72, 153" : "59, 130, 246"}, 0.3), transparent)`,
                transform: "perspective(600px) rotateX(60deg)",
                transformStyle: "preserve-3d",
                backdropFilter: "blur(10px)",
                boxShadow: `0 0 70px rgba(${i === 0 ? "147, 51, 234" : i === 1 ? "236, 72, 153" : "59, 130, 246"}, 0.6), inset 0 0 35px rgba(${i === 0 ? "147, 51, 234" : i === 1 ? "236, 72, 153" : "59, 130, 246"}, 0.3)`,
              }}
            />
          </motion.div>
        ))}

        {/* Floating Particles */}
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={`testimonial-particle-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${5 + Math.random() * 8}px`,
              height: `${5 + Math.random() * 8}px`,
            }}
            animate={{
              y: [0, -100, 0],
              x: [0, Math.sin(i) * 50, 0],
              rotate: [0, 360],
              opacity: [0, 0.85, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: i * 0.35,
              ease: "easeInOut",
            }}
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle, ${
                  i % 3 === 0 ? "rgba(147, 51, 234, 0.9)" : 
                  i % 3 === 1 ? "rgba(236, 72, 153, 0.9)" : 
                  "rgba(59, 130, 246, 0.9)"
                }, ${
                  i % 3 === 0 ? "rgba(147, 51, 234, 0.5)" : 
                  i % 3 === 1 ? "rgba(236, 72, 153, 0.5)" : 
                  "rgba(59, 130, 246, 0.5)"
                })`,
                boxShadow: `0 0 18px ${
                  i % 3 === 0 ? "rgba(147, 51, 234, 0.8)" : 
                  i % 3 === 1 ? "rgba(236, 72, 153, 0.8)" : 
                  "rgba(59, 130, 246, 0.8)"
                }`,
              }}
            />
          </motion.div>
        ))}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={staggerContainer}
          className="max-w-5xl mx-auto"
        >
          <motion.h2
            variants={fadeIn}
            className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-slate-900 mb-8 sm:mb-12"
          >
            Trusted by Job Seekers Like You
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {testimonials.map((testimonial) => (
              <motion.div
                key={testimonial.name}
                variants={fadeIn}
                className="p-4 sm:p-6 md:p-8 bg-slate-50/50 rounded-2xl border border-slate-200"
              >
                <div className="flex mb-4 justify-center md:justify-start">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="text-amber-400 fill-amber-400"
                      size={16}
                    />
                  ))}
                </div>
                <p className="text-slate-600 mb-6 text-sm leading-relaxed">"{testimonial.quote}"</p>
                <div className="text-center md:text-left">
                  <p className="font-bold text-slate-800 text-sm">{testimonial.name}</p>
                  <p className="text-xs text-slate-500">{testimonial.title}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
      {/* Final CTA */}
      <footer className="relative bg-gradient-to-br from-slate-900 via-blue-900/70 to-purple-900/60 text-white py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        {/* Vibrant Animated Background Gradients */}
        <motion.div
          className="absolute inset-0 -z-10 opacity-80"
          animate={{
            background: [
              "radial-gradient(circle at 30% 40%, rgba(59, 130, 246, 0.6) 0%, rgba(147, 51, 234, 0.5) 40%, transparent 70%), radial-gradient(circle at 70% 60%, rgba(236, 72, 153, 0.5) 0%, rgba(16, 185, 129, 0.4) 40%, transparent 70%)",
              "radial-gradient(circle at 70% 40%, rgba(147, 51, 234, 0.6) 0%, rgba(236, 72, 153, 0.5) 40%, transparent 70%), radial-gradient(circle at 30% 60%, rgba(16, 185, 129, 0.5) 0%, rgba(59, 130, 246, 0.4) 40%, transparent 70%)",
              "radial-gradient(circle at 50% 30%, rgba(16, 185, 129, 0.6) 0%, rgba(59, 130, 246, 0.5) 40%, transparent 70%), radial-gradient(circle at 50% 70%, rgba(236, 72, 153, 0.5) 0%, rgba(147, 51, 234, 0.4) 40%, transparent 70%)",
              "radial-gradient(circle at 30% 40%, rgba(59, 130, 246, 0.6) 0%, rgba(147, 51, 234, 0.5) 40%, transparent 70%), radial-gradient(circle at 70% 60%, rgba(236, 72, 153, 0.5) 0%, rgba(16, 185, 129, 0.4) 40%, transparent 70%)",
            ]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Large 3D Rotating Orbs */}
        {[...Array(2)].map((_, i) => (
          <motion.div
            key={`footer-orb-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5 hidden lg:block"
            style={{
              left: `${20 + i * 60}%`,
              top: `${15 + i * 50}%`,
              width: `${350 + i * 100}px`,
              height: `${350 + i * 100}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.9, 1.3, 0.9],
              opacity: [0.4, 0.7, 0.4],
              x: [0, Math.sin(i) * 30, 0],
              y: [0, Math.cos(i) * 30, 0],
            }}
            transition={{
              rotate: { duration: 25 + i * 5, repeat: Infinity, ease: "linear" },
              scale: { duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut" },
              opacity: { duration: 6 + i, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 12 + i * 2, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 12 + i * 2, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 },
            }}
          >
            <div
              className="w-full h-full rounded-full blur-3xl"
              style={{
                background: `radial-gradient(circle, rgba(${
                  i === 0 ? "59, 130, 246" : "147, 51, 234"
                }, 0.6), rgba(${
                  i === 0 ? "59, 130, 246" : "147, 51, 234"
                }, 0.2) 50%, transparent 80%)`,
                boxShadow: `0 0 150px rgba(${
                  i === 0 ? "59, 130, 246" : "147, 51, 234"
                }, 0.6)`,
                transform: "perspective(1000px) rotateX(30deg)",
                transformStyle: "preserve-3d",
              }}
            />
          </motion.div>
        ))}

        {/* 3D Background Elements for Footer */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 -z-5"
          animate={{
            rotate: [0, 360],
            rotateY: [0, 180],
            scale: [1, 1.25, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            rotate: { duration: 30, repeat: Infinity, ease: "linear" },
            rotateY: { duration: 20, repeat: Infinity, ease: "linear" },
            scale: { duration: 8, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 5, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <div
            className="w-full h-full border-4 rounded-full"
            style={{
              borderColor: "rgba(255, 255, 255, 0.4)",
              background: "linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(147, 51, 234, 0.15))",
              transform: "perspective(800px) rotateX(70deg)",
              transformStyle: "preserve-3d",
              backdropFilter: "blur(10px)",
              boxShadow: "0 0 100px rgba(255, 255, 255, 0.3), inset 0 0 50px rgba(59, 130, 246, 0.2)",
            }}
          />
        </motion.div>
        
        {/* Enhanced floating particles */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={`footer-particle-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute -z-5"
            style={{
              left: `${10 + i * 6}%`,
              top: `${15 + (i % 5) * 20}%`,
              width: `${5 + Math.random() * 8}px`,
              height: `${5 + Math.random() * 8}px`,
            }}
            animate={{
              y: [0, -80, 0],
              x: [0, Math.sin(i) * 40, 0],
              rotate: [0, 360],
              opacity: [0, 0.8, 0],
              scale: [0, 1.8, 0],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut",
            }}
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle, ${
                  i % 3 === 0 ? "rgba(255, 255, 255, 0.9)" : 
                  i % 3 === 1 ? "rgba(59, 130, 246, 0.8)" : 
                  "rgba(147, 51, 234, 0.8)"
                }, ${
                  i % 3 === 0 ? "rgba(255, 255, 255, 0.5)" : 
                  i % 3 === 1 ? "rgba(59, 130, 246, 0.4)" : 
                  "rgba(147, 51, 234, 0.4)"
                })`,
                boxShadow: `0 0 20px ${
                  i % 3 === 0 ? "rgba(255, 255, 255, 0.7)" : 
                  i % 3 === 1 ? "rgba(59, 130, 246, 0.6)" : 
                  "rgba(147, 51, 234, 0.6)"
                }`,
              }}
            />
          </motion.div>
        ))}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeIn}
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
            Ready to Get Noticed?
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto mb-6 sm:mb-8 text-sm sm:text-base">
            Stop guessing and start getting interviews. Build your perfect
            resume today.
          </p>
          <button
            className="group flex items-center justify-center mx-auto px-6 sm:px-8 py-3 sm:py-4 bg-white text-blue-600 rounded-lg text-base sm:text-xl font-bold shadow-lg hover:bg-green-300 transition-all duration-300 transform hover:scale-105 w-full sm:w-auto max-w-xs"
            onClick={() => navigate("/resume-builder")}
          >
            Start Building for Free{" "}
            <ArrowRightIcon
              className="ml-2 transition-transform duration-300 group-hover:translate-x-1 flex-shrink-0"
              size={18}
            />
          </button>
        </motion.div>
      </footer>
    </div>
  );
};
export default Home;