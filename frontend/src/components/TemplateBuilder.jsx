import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Save,
  Check,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import ResumeForm from "./ResumeForm";
import Google from "./templates/Google";
import Meta from "./templates/Meta";
import Microsoft from "./templates/Microsoft";
import axios from "axios";
import juice from "juice";
import useResumeStore from "../store/useResumeStore";
import { categories, templates, dummyData } from "./templateConfig";
import Template4 from "./templates/Template4";
import Template5 from "./templates/Template5";
import Template6 from "./templates/Template6";
import Template7 from "./templates/Template7";
import Template8 from "./templates/Template8";
import Template9 from "./templates/Template9";
import Template10 from "./templates/Template10";
import Template11 from "./templates/Template11";
import Template12 from "./templates/Template12";
import Template13 from "./templates/Template13";
import Template14 from "./templates/Template14";
import Template16 from "./templates/Template16";

export default function TemplateBuilder({
  selectedTemplate,
  resumeData,
  resumeId,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  // Default template if none is selected
  const templateId = selectedTemplate || "microsoft";

  // Access state and actions from useResumeStore
  const {
    manualForm,
    loading,
    setManualForm,
    setResumeId,
    setDataToBuild,
    dataToBuild,
    reset,
    resumeId: storeResumeId,
    setTemplate,
  } = useResumeStore();

  // Refs for preview and scrolling
  const previewRef = useRef();
  const topRef = useRef();
  const templateScrollRef = useRef(null);

  // Category & template grid (top section)
  const [selectedCategory, setSelectedCategory] = useState("all");
  const filteredTemplates = useMemo(() => {
    if (selectedCategory === "all") return templates;
    return templates.filter(
      (t) => t.categories && Array.isArray(t.categories) && t.categories.includes(selectedCategory)
    );
  }, [selectedCategory]);

  // Local state for UI
  const [title, setTitle] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [saveStatus, setSaveStatus] = useState("idle"); // idle | saving | saved | error
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState("form"); // 'form' or 'preview' for mobile
  const [isTemplateBarVisible, setIsTemplateBarVisible] = useState(true); // show/hide categories + template carousel
  const [autoDownloadTriggered, setAutoDownloadTriggered] = useState(false);

  // Switch template (used by top template grid)
  const handleSelectTemplate = (id) => {
    setTemplate(id);
    navigate(`/builder/${id}`, {
      state: {
        content: manualForm || {},
        resumeId: storeResumeId || null,
      },
    });
  };

  // Required fields for step validation
  const requiredFields = ["Name", "email", "phone", "education"];

  // Check if required fields are filled to enable step progression
  const checkRequiredFieldsFilled = () => {
    if (!manualForm) return false;
    return requiredFields.every((field) => {
      const value = manualForm[field];
      if (Array.isArray(value)) return value.length > 0;
      return value !== null && value !== undefined && value !== "";
    });
  };

  // Handle navigation state and initialize form (while respecting any persisted data)
  useEffect(() => {
    const state = location.state || {};
    console.log("Navigation state:", state);

    if (
      !state.resumeId &&
      !resumeId &&
      !state.content &&
      !resumeData &&
      !dataToBuild &&
      (!manualForm || !Object.keys(manualForm).length)
    ) {
      console.log("Resetting form for new resume");
      reset();
      setTitle("Untitled Resume");
    } else if (state.content || resumeData) {
      console.log("Populating form with existing data");
      const data = state.content || resumeData || {};
      setManualForm((prev) => ({
        ...prev,
        Name: data.Name || prev?.Name || "",
        jobTitle: data.jobTitle || prev?.jobTitle || "",
        email: data.email || prev?.email || "",
        phone: data.phone || prev?.phone || "",
        location: data.location || prev?.location || "",
        linkedin: data.linkedin || prev?.linkedin || "",
        github: data.github || prev?.github || "",
        summary: data.summary || prev?.summary || "",
        objective: data.objective || prev?.objective || "",
        experience: data.experience || prev?.experience || [],
        education: data.education || prev?.education || [],
        projects: data.projects || prev?.projects || [],
        skills: data.skills || prev?.skills || [],
        languages: data.languages || prev?.languages || [],
        interests: data.interests || prev?.interests || [],
        achievements: data.achievements || prev?.achievements || [],
        internships: data.internships || prev?.internships || [],
        certifications: data.certifications || prev?.certifications || [],
        newExperience:
          data.newExperience ||
          prev?.newExperience || {
            jobTitle: "",
            company: "",
            startDate: "",
            endDate: "",
            description: "",
          },
        newEducation:
          data.newEducation ||
          prev?.newEducation || {
            degree: "",
            school: "",
            startDate: "",
            endDate: "",
          },
        newProject:
          data.newProject ||
          prev?.newProject || {
            title: "",
            startDate: "",
            endDate: "",
            tech: "",
            description: "",
          },
        newAchievement:
          data.newAchievement ||
          prev?.newAchievement || { title: "", description: "" },
        newInternship:
          data.newInternship ||
          prev?.newInternship || {
            role: "",
            company: "",
            startDate: "",
            endDate: "",
            description: "",
          },
        newCertification:
          data.newCertification ||
          prev?.newCertification || {
            name: "",
            issuer: "",
            date: "",
          },
      }));
      setTitle(data.Name ? `${data.Name}'s Resume` : "Untitled Resume");
      if (state.resumeId || resumeId) {
        setResumeId(state.resumeId || resumeId);
      }
    }
  }, [
    location.state,
    resumeData,
    resumeId,
    setManualForm,
    setResumeId,
    reset,
    dataToBuild,
  ]);

  // Debug manualForm changes
  useEffect(() => {
    console.log("Current manualForm:", JSON.stringify(manualForm, null, 2));
  }, [manualForm]);

  // Merge dataToBuild with manualForm
  useEffect(() => {
    console.log(
      "BUILDER MOUNTED: Received dataToBuild:",
      JSON.stringify(dataToBuild, null, 2)
    );
    if (
      dataToBuild &&
      typeof dataToBuild === "object" &&
      Object.keys(dataToBuild).length > 0
    ) {
      console.log("Merging form with dataToBuild...");
      setManualForm((prev) => ({
        ...prev,
        ...dataToBuild,
        projects: dataToBuild.projects || prev.projects || [],
        experience: dataToBuild.experience || prev.experience || [],
        education: dataToBuild.education || prev.education || [],
        skills: dataToBuild.skills || prev.skills || [],
        languages: dataToBuild.languages || prev.languages || [],
        interests: dataToBuild.interests || prev.interests || [],
        achievements: dataToBuild.achievements || prev.achievements || [],
        internships: dataToBuild.internships || prev.internships || [],
        certifications: dataToBuild.certifications || prev.certifications || [],
      }));
      if (dataToBuild.Name && !title) {
        setTitle(`${dataToBuild.Name}'s Resume`);
      }
    } else {
      console.log(
        "No valid dataToBuild found. Form will use default or existing data."
      );
    }
  }, [dataToBuild, setManualForm, title]);

  // Cleanup dataToBuild on unmount
  useEffect(() => {
    return () => {
      console.log("BUILDER UNMOUNTING: Clearing dataToBuild from store.");
      setDataToBuild(null);
    };
  }, [setDataToBuild]);

  // Merge resumeData with manualForm for existing resumes
  useEffect(() => {
    if (resumeData && Object.keys(resumeData).length > 0) {
      console.log(
        "Merging form with resumeData:",
        JSON.stringify(resumeData, null, 2)
      );
      setManualForm((prev) => ({
        ...prev,
        ...resumeData,
        projects: resumeData.projects || prev.projects || [],
        experience: resumeData.experience || prev.experience || [],
        education: resumeData.education || prev.education || [],
        skills: resumeData.skills || prev.skills || [],
        languages: resumeData.languages || prev.languages || [],
        interests: resumeData.interests || prev.interests || [],
        achievements: resumeData.achievements || prev.achievements || [],
        internships: resumeData.internships || prev.internships || [],
        certifications: resumeData.certifications || prev.certifications || [],
      }));
      if (resumeData.Name && !title) {
        setTitle(`${resumeData.Name}'s Resume`);
      }
    }
    if (resumeId) {
      setResumeId(resumeId);
    }
  }, [resumeData, resumeId, setManualForm, setResumeId, title]);

  // Update step when template is selected
  useEffect(() => {
    if (templateId) {
      console.log("Template changed:", templateId);
      setCurrentStep(1);
      setCompletedSteps([1]);
    }
  }, [templateId]);

  // Update step when required fields are filled
  useEffect(() => {
    const isFilled = checkRequiredFieldsFilled();
    if (templateId && isFilled) {
      if (currentStep < 2) setCurrentStep(2);
      setCompletedSteps((prev) => [...new Set([...prev, 2])]);
    } else {
      setCompletedSteps((prev) => prev.filter((s) => s !== 2 && s !== 3));
      if (currentStep >= 2) setCurrentStep(1);
    }
  }, [manualForm, templateId, currentStep]);

  // Handle step navigation
  const handleStepClick = (step) => {
    setCurrentStep(step);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
    if (step < 3) {
      setCompletedSteps((prev) => prev.filter((s) => s !== 3));
    }
  };

  // Handle PDF download
  const handleDownloadPDF = async () => {
    setDownloadLoading(true);
    try {
      let bodyContent = previewRef.current.innerHTML;
      console.log("Raw HTML from previewRef:", bodyContent);
      bodyContent = juice(bodyContent);
      console.log("Inlined HTML:", bodyContent);
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/api/download_pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html: bodyContent, template: templateId }),
      });
      if (!response.ok)
        throw new Error(
          (await response.json()).message || "Failed to generate PDF"
        );
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF generation error:", error);
      alert("PDF generation failed: " + error.message);
    } finally {
      setDownloadLoading(false);
    }
  };

  // If navigated from dashboard with autoDownload flag, trigger one-time PDF download
  useEffect(() => {
    const state = location.state || {};
    if (!state.autoDownload || autoDownloadTriggered) return;

    if (!previewRef.current) {
      // Preview not ready yet; retry shortly
      setTimeout(() => {
        if (previewRef.current && !autoDownloadTriggered) {
          console.log("Auto-downloading PDF after delayed mount");
          setAutoDownloadTriggered(true);
          handleDownloadPDF();
        }
      }, 600);
      return;
    }

    console.log("Auto-downloading PDF from navigation state");
    setAutoDownloadTriggered(true);
    handleDownloadPDF();
  }, [location.state, autoDownloadTriggered]);

  // Manual Save Function
  const defaultTemplateId = "microsoft";
  const isSaving = useRef(false);

  const saveResume = async () => {
  if (isSaving.current) {
    console.log("⚠️ Skipping save: Previous save still in progress");
    return;
  }

  console.log("🟡 Save triggered", {
    manualForm: JSON.stringify(manualForm, null, 2),
    title,
    templateId,
    resumeId,
  });

  if (!manualForm || !Object.keys(manualForm).length) {
    console.log("⚠️ Skipping save: Missing form data");
    setSaveStatus("error");
    setTimeout(() => setSaveStatus("idle"), 4000);
    return;
  }

  const currentPayload = {
    title: title || "Untitled Resume",
    content: manualForm,
    template: templateId || defaultTemplateId,
  };

  isSaving.current = true;
  setSaveLoading(true);
  setSaveStatus("saving");
  try {
    // ✅ Get token from localStorage
    const token = localStorage.getItem('token');
    console.log('🔑 Token for save:', token ? 'Found' : 'Not found');
    
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const headers = {
      'Authorization': `Bearer ${token}`, // ✅ Use Authorization header
      'Content-Type': 'application/json'
    };

    // Always create a NEW resume entry, even when editing an existing one.
    // This ensures previous saved versions are preserved.
    console.log("Creating new resume (no in-place updates)");
    const response = await axios.post(
      `${import.meta.env.VITE_BASE_URL}/api/save`,
      currentPayload,
      { headers }
    );
    console.log("✅ Saved (created)", response.data);
    if (response.data._id) {
      console.log("Setting new resumeId:", response.data._id);
      setResumeId(response.data._id);
    }
    setSaveStatus("saved");
    setTimeout(() => setSaveStatus("idle"), 2000);
  } catch (err) {
    console.error("❌ Save failed:", err.response?.data || err.message);
    
    // ✅ Handle authentication errors
    if (err.response?.status === 401) {
      console.log('🔐 Authentication failed, clearing token');
      localStorage.removeItem('token');
      // Optionally redirect to login
      // navigate('/login');
    }
    
    setSaveStatus("error");
    setTimeout(() => setSaveStatus("idle"), 4000);
  } finally {
    isSaving.current = false;
    setSaveLoading(false);
  }
};

  // Render preview based on selected template
  const renderPreview = () => {
    const props = {
      data:
        manualForm && Object.keys(manualForm).length ? manualForm : resumeData,
    };
    switch (templateId) {
      case "google":
        return <Google {...props} ref={previewRef} />;
      case "meta":
        return <Meta {...props} ref={previewRef} />;
      case "microsoft":
        return <Microsoft {...props} ref={previewRef} />;
      case "orbit":
        return <Google {...props} ref={previewRef} />;
      case "celestial":
      case "galaxy":
        return <Template8 {...props} ref={previewRef} />;
      case "solstice":
        return <Template9 {...props} ref={previewRef} />;
      case "astral":
        return <Microsoft {...props} ref={previewRef} />;
      case "starburst":
        return <Template14 {...props} ref={previewRef} />;
      case "comet":
      case "astralis":
        return <Template13 {...props} ref={previewRef} />;
      case "eclipse":
        return <Template7 {...props} ref={previewRef} />;
      case "aether":
        return <Template10 {...props} ref={previewRef} />;
      case "zenith":
        return <Template12 {...props} ref={previewRef} />;
      case "template4":
        return <Template4 {...props} ref={previewRef} />;
      case "template5":
        return <Template5 {...props} ref={previewRef} />;
      case "template6":
        return <Template6 {...props} ref={previewRef} />;
      case "template7":
        return <Template7 {...props} ref={previewRef} />;
      case "template8":
        return <Template8 {...props} ref={previewRef} />;
      case "template9":
        return <Template9 {...props} ref={previewRef} />;
      case "template10":
        return <Template10 {...props} ref={previewRef} />;
      case "template11":
        return <Template11 {...props} ref={previewRef} />;
      case "template12":
        return <Template12 {...props} ref={previewRef} />;
      case "template13":
        return <Template13 {...props} ref={previewRef} />;
      case "template14":
        return <Template14 {...props} ref={previewRef} />;
      case "academic":
        return <Template16 {...props} ref={previewRef} />;
      default:
        return <Microsoft {...props} ref={previewRef} />;
    }
  };

  // Mobile view toggle with template selection button (hidden from md up)
  const MobileViewToggle = () => (
    <div className="md:hidden flex justify-between items-center mb-2 md:mb-4 bg-white p-2 rounded-lg shadow-sm">
      <button
        onClick={() => setIsMobileSidebarOpen(true)}
        className="flex items-center gap-2 px-3 py-4 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
      >
        <Menu size={16} />
        Templates
      </button>

      <div className="flex border border-blue-200 rounded-md overflow-hidden">
        <button
          className={`px-4 py-2 text-sm font-medium ${
            activeView === "form"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActiveView("form")}
        >
          Edit Resume
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium ${
            activeView === "preview"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-700 hover:bg-gray-50"
          }`}
          onClick={() => setActiveView("preview")}
        >
          Preview
        </button>
      </div>
    </div>
  );

  // Chunk templates into pages of 6 for equal spacing and full-width layout
  const templateChunks = useMemo(() => {
    const list = filteredTemplates;
    if (list.length === 0) return [];
    const chunks = [];
    for (let i = 0; i < list.length; i += 6) chunks.push(list.slice(i, i + 6));
    return chunks;
  }, [filteredTemplates]);

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden" ref={topRef}>
      {/* Mobile Header */}

      {/* Step Indicator - responsive padding */}
      <div className="flex-shrink-0 sticky top-0 z-40 bg-white shadow-md py-2 md:py-3 px-2 sm:px-3 md:px-4 border-b border-gray-200">
        <div className="max-w-4xl md:max-w-5xl mx-auto flex justify-between items-center relative">
          {[
            { step: 1, label: "Template" },
            { step: 2, label: "Details" },
          ].map(({ step, label }, idx, arr) => {
            const isActive = currentStep === step;
            const isComplete = completedSteps.includes(step);
            const isNextStepCompleted =
              idx < arr.length - 1 &&
              completedSteps.includes(arr[idx + 1].step);
            const isStepDisabled = step === 2 && !checkRequiredFieldsFilled();
            const canClickStep =
              !isStepDisabled &&
              (step === 1 || (step === 2 && checkRequiredFieldsFilled()));

            return (
              <div
                key={step}
                onClick={() => canClickStep && handleStepClick(step)}
                className={`flex-1 flex flex-col items-center relative ${
                  canClickStep ? "cursor-pointer group" : "cursor-not-allowed"
                }`}
              >
                {idx < arr.length - 1 && (
                  <div
                    className={`absolute top-1/2 left-full h-0.5 z-[-1] ${
                      isNextStepCompleted ||
                      (isComplete && completedSteps.includes(step + 1))
                        ? "bg-green-500"
                        : "bg-gray-300"
                    }`}
                    style={{
                      width: "calc(100% - 2rem)",
                      transform: "translateY(-50%)",
                      maxWidth: "80px",
                    }}
                  />
                )}
                <motion.div
                  whileTap={{ scale: canClickStep ? 0.9 : 1 }}
                  whileHover={{ scale: canClickStep ? 1.05 : 1 }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition
              ${
                isComplete
                  ? "bg-green-600 border-green-600 text-white"
                  : isActive
                  ? "bg-blue-600 border-blue-600 text-white"
                  : !canClickStep
                  ? "bg-gray-100 border-gray-200 text-gray-400"
                  : "bg-gray-200 border-gray-300 text-gray-600 group-hover:border-blue-400 group-hover:text-blue-600"
              }`}
                >
                  {isComplete ? <Check className="w-3 h-3" /> : step}
                </motion.div>
                <span
                  className={`mt-1 text-xs font-medium transition-colors text-center ${
                    isActive || isComplete
                      ? "text-gray-900"
                      : !canClickStep
                      ? "text-gray-400"
                      : "text-gray-400 group-hover:text-blue-500"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Toggle: when template bar is hidden, show a slim bar to expand it again */}
      {!isTemplateBarVisible && (
        <div className="flex-shrink-0 w-full bg-white border-b border-gray-200 shadow-sm px-2 sm:px-3 md:px-4 py-2">
          <button
            type="button"
            onClick={() => setIsTemplateBarVisible(true)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium text-sm transition-colors border border-blue-200"
            aria-label="Show templates"
          >
            <ChevronDown size={18} />
            <span>Show templates</span>
          </button>
        </div>
      )}

      {/* Top: Categories (full width) + Template row (horizontal scroll with arrows) - can be hidden for more space */}
      {isTemplateBarVisible && (
        <div className="flex-shrink-0 w-full bg-white border-b border-gray-200 shadow-sm px-2 sm:px-3 md:px-4 py-2 md:py-3">
          {/* Category tabs - full horizontal space, scroll on very narrow */}
          <div className="flex w-full items-center gap-1 pb-2 overflow-x-auto">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex-1 min-w-0 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg font-medium text-xs sm:text-sm whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                >
                  {Icon && <Icon size={14} className="flex-shrink-0" />}
                  <span className="truncate">{cat.name}</span>
                </button>
              );
            })}
          </div>
          {/* Template row - always full width; max 6 per view with equal spacing; arrow scroll when more than 6 */}
          <div className="mt-2 flex items-center gap-1 md:gap-2">
            <p className="text-xs text-gray-500 flex-shrink-0 w-24 sm:w-28 md:w-32">
              {selectedCategory === "all"
                ? `Showing all ${filteredTemplates.length} templates`
                : `${filteredTemplates.length} in category`}
            </p>
            {templateChunks.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  if (templateScrollRef.current) templateScrollRef.current.scrollBy({ left: -templateScrollRef.current.offsetWidth, behavior: "smooth" });
                }}
                className="flex-shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-600 hover:text-blue-600 transition-colors"
                aria-label="Scroll templates left"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <div
              ref={templateScrollRef}
              className="flex-1 flex overflow-x-auto overflow-y-hidden py-2 px-1 scroll-smooth min-w-0 w-full"
              style={{ scrollbarGutter: "stable" }}
            >
              {filteredTemplates.length === 0 ? (
                <div className="flex items-center justify-center flex-1 w-full py-6 text-gray-500 text-sm">
                  No templates in this category. Try &quot;All Templates&quot;.
                </div>
              ) : (
                templateChunks.map((chunk, chunkIndex) => (
                  <div
                    key={chunkIndex}
                    className="flex flex-shrink-0 w-full min-w-full justify-evenly gap-2.5 px-1"
                  >
                    {chunk.map(({ id, name, description, PreviewComponent }) => {
                      const isActive = templateId === id;
                      return (
                        <div
                          key={id}
                          onClick={() => handleSelectTemplate(id)}
                          className={`flex-shrink-0 w-[100px] sm:w-[110px] md:w-[130px] cursor-pointer rounded-lg md:rounded-xl border-2 transition-all duration-200 overflow-hidden bg-white group relative ${
                            isActive
                              ? "border-blue-500 shadow-lg ring-2 ring-blue-200 z-10 scale-105"
                              : "border-gray-200 hover:border-blue-400 hover:shadow-2xl hover:ring-2 hover:ring-blue-200 hover:z-20 hover:scale-110 hover:-translate-y-1"
                          }`}
                          title={`Use ${name} template`}
                        >
                          <div className="h-[90px] overflow-hidden border-b border-gray-100 p-1">
                            <div className="transform scale-[0.14] origin-top-left pointer-events-none w-[650px]">
                              <PreviewComponent data={dummyData} />
                            </div>
                          </div>
                          <div className="px-2 py-1.5 bg-gray-50 text-center">
                            <p className="text-xs font-semibold text-gray-800 truncate">{name}</p>
                            <p className="text-[10px] text-gray-500 truncate">{description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
            {templateChunks.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  if (templateScrollRef.current) templateScrollRef.current.scrollBy({ left: templateScrollRef.current.offsetWidth, behavior: "smooth" });
                }}
                className="flex-shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-600 hover:text-blue-600 transition-colors"
                aria-label="Scroll templates right"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>
          {/* Hide templates button - centered at bottom of this section */}
          <div className="flex justify-center mt-3">
            <button
              type="button"
              onClick={() => setIsTemplateBarVisible(false)}
              className="flex items-center gap-1.5 py-2 px-4 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium text-xs sm:text-sm transition-colors border border-gray-200"
              aria-label="Hide templates"
              title="Hide templates for a bigger form and preview"
            >
              <ChevronUp size={16} />
              <span>Hide templates</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Layout: Form (left) + Preview (right) - two columns from md (tablets/small laptops) */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex flex-col md:flex-row w-full flex-1 min-h-0 overflow-hidden">
          {/* Mobile View Toggle - only below md */}
          <MobileViewToggle />

          {/* Form Section - bounded height + own scrollbar (details filling) */}
          <section
            className={`w-full md:w-1/2 md:min-h-0 md:overflow-hidden flex flex-col bg-white border-r border-gray-200 shadow-sm ${
              activeView === "preview" ? "hidden md:flex" : "flex"
            }`}
          >
            {loading ? (
              <div className="flex flex-col items-center justify-center flex-1 py-16 text-blue-600">
                <div className="w-10 h-10 border-4 border-blue-300 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-sm font-medium">Processing your resume...</p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-scroll overflow-x-hidden p-3 sm:p-4 md:p-4" style={{ WebkitOverflowScrolling: "touch" }}>
                <ResumeForm />
              </div>
            )}
          </section>

          {/* Preview Section - bounded height + own scrollbar (live preview) */}
          <section
            className={`w-full md:w-1/2 md:min-h-0 md:overflow-hidden flex flex-col bg-white pl-2 pr-2 md:pl-3 md:pr-3 py-2 ${
              activeView === "form" ? "hidden md:flex" : "flex"
            }`}
          >
            {/* Compact single-row header */}
            <div className="flex-shrink-0 flex items-center gap-2 flex-wrap mb-1">
              <button
                onClick={handleDownloadPDF}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={downloadLoading}
              >
                {downloadLoading ? (
                  <svg className="animate-spin h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <Download size={14} />
                )}
                <span>Download PDF</span>
              </button>
              <button
                onClick={saveResume}
                className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-2.5 py-1.5 rounded text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={saveLoading}
              >
                {saveLoading ? (
                  <svg className="animate-spin h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <Save size={14} />
                )}
                <span>Save Resume</span>
              </button>
              {saveStatus !== "idle" && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded ${
                    saveStatus === "saving" ? "bg-blue-100 text-blue-800" : saveStatus === "saved" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}
                >
                  {saveStatus === "saving" && "Saving..."}
                  {saveStatus === "saved" && "Saved!"}
                  {saveStatus === "error" && "Error"}
                </span>
              )}
            </div>

            {/* Preview content - bounded height + scrollbar (live preview) */}
            <div className="flex-1 min-h-0 overflow-y-scroll overflow-x-hidden pt-8 md:pt-[11rem] pb-3 pr-1 bg-gray-50 rounded-lg" style={{ WebkitOverflowScrolling: "touch" }}>
              {renderPreview()}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
