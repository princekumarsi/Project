import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useResumeStore from "../store/useResumeStore";
import { categories, templates, dummyData } from "./templateConfig";
import { ChevronDown, CheckCircle, Star } from "lucide-react";

export default function TemplateSelection() {
  const navigate = useNavigate();
  
  // State for selected category and dropdown visibility
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // Access manualForm, resumeId, and setTemplate from useResumeStore
  const { manualForm, resumeId, setTemplate, template } = useResumeStore();
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);
  
  // Reset to "all" on mount
  useEffect(() => {
    setSelectedCategory("all");
  }, []);
  
  // Log every render with current state
  console.log("🔄 === COMPONENT RENDERED ===");
  console.log("  Current selectedCategory:", selectedCategory);
  console.log("  Category name:", categories.find(c => c.id === selectedCategory)?.name || "Unknown");
  

  // Filter templates based on selected category
  const filteredTemplates = useMemo(() => {
    console.log("🔄 === FILTERING TEMPLATES ===");
    console.log("Selected category:", selectedCategory);
    
    if (selectedCategory === "all") {
      console.log("✅ Showing ALL templates:", templates.length);
      return templates;
    }
    
    // Get category name for logging
    const categoryName = categories.find(c => c.id === selectedCategory)?.name || selectedCategory;
    console.log(`🔍 Filtering for category: "${categoryName}" (${selectedCategory})`);
    
    const filtered = templates.filter(t => {
      if (!t.categories || !Array.isArray(t.categories)) {
        console.warn(`⚠️ Template ${t.id} (${t.name}) is missing categories array`);
        return false;
      }
      const matches = t.categories.includes(selectedCategory);
      if (matches) {
        console.log(`  ✅ "${t.name}" matches "${categoryName}"`);
      }
      return matches;
    });
    
    console.log("📊 === FILTER RESULTS ===");
    console.log("  Category:", categoryName);
    console.log("  Total templates:", templates.length);
    console.log("  Filtered count:", filtered.length);
    console.log("  Filtered templates:", filtered.map(t => `"${t.name}"`).join(", "));
    console.log("========================\n");
    
    return filtered;
  }, [selectedCategory]);

  // Log when category changes - this proves state is updating
  useEffect(() => {
    const categoryName = categories.find(c => c.id === selectedCategory)?.name || selectedCategory;
    console.log("🎯 === CATEGORY STATE CHANGED ===");
    console.log("  New selectedCategory:", selectedCategory);
    console.log("  Category Name:", categoryName);
    console.log("  Filtered templates count:", filteredTemplates.length);
    
    // CRITICAL: If state is "simple" but we didn't click it, something is wrong
    if (selectedCategory === "simple") {
      console.error("❌ WARNING: State is 'simple' - this should only happen if user clicked Simple button!");
      console.error("  Stack trace:", new Error().stack);
    }
    
    console.log("================================");
  }, [selectedCategory, filteredTemplates.length]);

  // Handle template selection
  const handleSelect = (id) => {
    console.log("Selecting template:", id);
    setTemplate(id); // Update template in store
    // Navigate to builder with current manualForm and resumeId to preserve form data
    navigate(`/builder/${id}`, {
      state: {
        content: manualForm || {}, // Pass current manualForm to prevent reset
        resumeId: resumeId || null,
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white via-blue-50 to-blue-100 overflow-x-hidden">
      {/* Category Filter Bar with Dropdown */}
      <div className="w-full bg-white border-b border-blue-100 px-3 sm:px-4 md:px-6 py-3 md:py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-gray-600 mb-1">Filter by Category</h2>
            <p className="text-xs text-gray-500">
              Selected: <span className="font-semibold text-blue-600">
                {categories.find(c => c.id === selectedCategory)?.name || "All Templates"}
              </span>
            </p>
          </div>
          
          {/* Dropdown Button */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-colors shadow-md"
              type="button"
            >
              <Star size={18} />
              <span>Select Category</span>
              <ChevronDown 
                size={16} 
                className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>
            
            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 max-h-96 overflow-y-auto">
                {categories.map((category) => {
                  const Icon = category.icon;
                  const isActive = selectedCategory === category.id;
                  const templateCount = category.id === "all" 
                    ? templates.length 
                    : templates.filter(t => t.categories && Array.isArray(t.categories) && t.categories.includes(category.id)).length;
                  
                  return (
                    <button
                      key={category.id}
                      onClick={() => {
                        console.log("🔘 Category selected:", category.name, "ID:", category.id);
                        setSelectedCategory(category.id);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-blue-50 transition-colors ${
                        isActive ? "bg-blue-50 border-l-4 border-blue-600" : ""
                      }`}
                      type="button"
                    >
                      {Icon && <Icon size={18} className={isActive ? "text-blue-600" : "text-gray-600"} />}
                      <div className="flex-1">
                        <div className={`font-medium ${isActive ? "text-blue-600" : "text-gray-700"}`}>
                          {category.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {templateCount} template{templateCount !== 1 ? 's' : ''}
                        </div>
                      </div>
                      {isActive && (
                        <CheckCircle size={16} className="text-blue-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Template List - responsive width for tablets/small laptops */}
      <div className="flex-1 flex justify-center md:justify-start overflow-x-hidden">
        <div className="w-full max-w-md md:max-w-none md:w-72 lg:w-80 overflow-y-auto h-[calc(100vh-80px)] border-0 md:border-r border-blue-100 bg-white p-3 sm:p-4 md:p-4">
          <div className="mb-4 sticky top-0 bg-white pb-2 z-10">
            {/* Main Title - Shows selected category name prominently */}
            <h1 className="font-bold text-center text-blue-800 mb-2 md:mb-3 text-base sm:text-lg md:text-xl">
              {(() => {
                // Find the active category
                const activeCategory = categories.find(c => c.id === selectedCategory);
                
                // Determine display name
                let displayName;
                if (selectedCategory === "all") {
                  displayName = "All Templates";
                } else if (activeCategory) {
                  displayName = activeCategory.name;
                } else {
                  displayName = "Templates";
                }
                
                console.log("📝 Title - Category ID:", selectedCategory, "→ Name:", displayName);
                
                return displayName;
              })()}
            </h1>
            
            {/* Subtitle with count */}
            <div className="text-center text-sm text-gray-600 mb-3">
              {selectedCategory === "all" ? (
                <span>Showing all {filteredTemplates.length} templates</span>
              ) : (
                <span>
                  {filteredTemplates.length} template{filteredTemplates.length !== 1 ? 's' : ''} available
                </span>
              )}
            </div>
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <p className="font-semibold text-lg mb-2">No templates found</p>
              <p className="text-sm text-gray-400 mb-4">
                in <span className="font-medium text-gray-600">"{categories.find(c => c.id === selectedCategory)?.name}"</span> category
              </p>
              <button
                onClick={() => {
                  console.log("🔄 Resetting to 'All Templates'");
                  setSelectedCategory("all");
                }}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium underline bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
              >
                Show all templates
              </button>
            </div>
          ) : (
            <div>
              {console.log("📋 Template List - Category:", selectedCategory, "Count:", filteredTemplates.length)}
              {filteredTemplates.map(({ id, name, description, PreviewComponent }) => {
                const isActive = template === id; // ✅ check active

                return (
                  <div
                    key={id}
                    onClick={() => handleSelect(id)}
                    className={`bg-white rounded-xl p-2.5 sm:p-3 my-3 md:my-4 lg:my-5 cursor-pointer transition-all duration-200 group
                      ${isActive 
                        ? "border-2 border-blue-500 shadow-lg scale-[1.02]" // Highlight style
                        : "border border-blue-100 shadow-sm hover:shadow-lg hover:scale-[1.01]"
                      }`}
                    title={`Click to build with the ${name} template`}
                  >
                    <div className="text-center mb-2">
                      <h3 className="text-md font-semibold text-blue-800">{name}</h3>
                      <p className="text-xs text-gray-500">{description}</p>
                    </div>

                    <div className="h-[140px] sm:h-[160px] md:h-[170px] overflow-hidden bg-white rounded-md border border-gray-200 shadow-inner p-1.5 sm:p-2">
                      <div className="transform scale-[0.18] sm:scale-[0.2] md:scale-[0.21] origin-top-left pointer-events-none w-[650px]">
                        <PreviewComponent data={dummyData} />
                      </div>
                    </div>

                    <div className={`mt-2 text-center text-xs font-medium transition-opacity
                      ${isActive 
                        ? "text-blue-600 opacity-100" 
                        : "text-gray-400 opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      {isActive ? "✔ Selected" : "Click to select this template"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}