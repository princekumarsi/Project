from io import BytesIO
import os
import pdfkit
from flask import Blueprint, request, jsonify, send_file, current_app
from app.utils.file_utils import extract_text_builder
from app.utils.ai_helpers import client
# from app.routes.auth_routes import token_required
from app.utils.auth_utils import token_required  # Import the decorator
from app.models.resume import Resume
from bson import ObjectId
from flask_cors import CORS  # ✅ Make sure this is imported
from app.data.skills_data import ALL_SKILLS
from app.data.interests import INTERESTS
from app.data.languages import LANGUAGES
from playwright.sync_api import sync_playwright
from app.data.domain_mapping import DOMAIN_KEYWORDS  # <-- import here
import json
import requests


# 27/07
# Define the upload folder for PDFs
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), "app", "pdfs")
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

OLLAMA_BASE_URL= os.getenv("OLLAMA_BASE_URL")

options = {
    'enable-local-file-access': None,
    'page-size': 'A4',
    'dpi': 300,
    'zoom': 1.3,  # Makes text clearer and larger
    'encoding': "UTF-8",
    'no-outline': None,
    'print-media-type': None,
}




resume_bp = Blueprint('resume', __name__)

CORS(resume_bp, methods=["GET", "POST", "PUT", "DELETE"], supports_credentials=True)


@resume_bp.route("/suggest-interests", methods=["POST"])
def suggest_interests():
    data = request.json
    prefix = data.get("prefix", "").lower()
    existing_interests = set(i.lower() for i in data.get("interests", []))

    suggestions = [
        interest for interest in INTERESTS
        if interest.lower().startswith(prefix) and interest.lower() not in existing_interests
    ]

    return jsonify({"suggestions": sorted(suggestions)[:15]})

@resume_bp.route("/suggest-languages", methods=["POST"])
def suggest_languages():
    data = request.json
    prefix = data.get("prefix", "").lower()
    existing_languages = set(l.lower() for l in data.get("languages", []))

    suggestions = [
        language for language in LANGUAGES
        if language.lower().startswith(prefix) and language.lower() not in existing_languages
    ]

    return jsonify({"suggestions": sorted(suggestions)[:15]})

@resume_bp.route('/test', methods=['GET'])
def test_route():
    return jsonify({"message": "Resume route is working!"}), 200

@resume_bp.route('/update/<resume_id>', methods=['PUT'])
@token_required
def update_resume(current_user, resume_id):
    try:
        data = request.get_json()
        title = data.get('title')
        content = data.get('content')
        template = data.get('template')

        if not title or not content or not template:
            return jsonify({'error': 'Missing data'}), 400

        result = Resume.update_resume(resume_id, title, content, template)

        if result.matched_count == 0:
            return jsonify({'error': 'Resume not found'}), 404

        return jsonify({'message': 'Resume updated successfully'}), 200

    except Exception as e:
        print("Update failed:", e)
        return jsonify({'error': str(e)}), 500

@resume_bp.route('/update-title/<resume_id>', methods=['PUT'])
@token_required
def update_resume_title(current_user, resume_id):
    try:
        data = request.get_json()
        title = data.get('title')

        if not title:
            return jsonify({'error': 'Title is required'}), 400

        result = Resume.update_resume_title(resume_id, title)

        if result.matched_count == 0:
            return jsonify({'error': 'Resume not found'}), 404

        return jsonify({'message': 'Title updated successfully'}), 200

    except Exception as e:
        print("Update title failed:", e)
        return jsonify({'error': str(e)}), 500


@resume_bp.route('/my-resumes', methods=['GET'])
@token_required
def get_user_resumes(current_user):
    user_id = current_user["_id"]

    # Get cursor from database and convert it to a list
    cursor = Resume.get_resumes_by_user(user_id)
    resumes = list(cursor)

    # Convert ObjectIds to strings for JSON response
    for resume in resumes:
        resume["_id"] = str(resume["_id"])
        resume["user_id"] = str(resume["user_id"])

    return jsonify({"resumes": resumes}), 200





@resume_bp.route('/save', methods=['POST'])
@token_required
def save_resume(current_user):
    data = request.get_json()
    print("[DEBUG] Incoming Data:", data)
    print("[DEBUG] Current User:", current_user)
    title = data.get('title')
    content = data.get('content')
    template = data.get('template') 

    if not title or not content:
        return jsonify({'error': 'Title and content are required'}), 400

    result = Resume.create_resume(current_user["_id"], title, content, template)

    # Include the saved resume's ID in the response with the expected format
    return jsonify({
        "message": "Resume saved successfully",
        "_id": str(result.inserted_id),  # or "resume_id" if that's what you use
        "title": title,
        "template": template
    }), 201




@resume_bp.route("/enhance-field", methods=["POST"])
def enhance_field():
    data = request.json
    field_type = data.get('fieldType')
    text = data.get('text', '')
    context = data.get('context', {})

    if not field_type or not text:
        return jsonify({"error": "Field type and text are required"}), 400

    # Define enhancement prompts for different field types
    prompts = {
        "experience": f"""Improve this work experience description for a resume:
        
Current description: {text}
        
Job Title: {context.get('jobTitle', '')}
Company: {context.get('company', '')}
        
Please:
1. Return ONLY the enhanced description, no introductory text
2. Use strong action verbs (e.g., "Developed", "Led", "Implemented")
3. Quantify achievements only if the input contains specific metrics
4. Use the bullet point character '•' for all bullet points
5. Keep it concise (2-3 bullet points)
6. Make it more professional and impactful
7. DO NOT ADD any text like "Here is the improved version" or "Enhanced description:"

Return only the enhanced description without any additional text.""",
        
        "project": f"""Enhance this project description for a resume:
        
Project: {context.get('title', '')}
Technologies: {context.get('tech', '')}
Current description: {text}
        
Please:
1. Return ONLY the enhanced description, no introductory text
2. Highlight technical challenges and solutions
3. Showcase specific contributions
4. Use bullet points if not already
5. Keep it professional and concise
6. Use the bullet point character '•' for all bullet points
7. Keep it concise (3-4 bullet points , 1 or 1.5 lines of sentences not more than that)
8. DO NOT ADD any text like "Here is the improved version" or "Enhanced description:"
        
Return only the enhanced description.""",
        
        "achievement": f"""IMPROVE THIS ACHIEVEMENT DESCRIPTION - RETURN ONLY THE ENHANCED TEXT, NO INTRODUCTORY TEXT AND NO TITLE AND NO HEADING:
        
Achievement: {context.get('title', '')}
Current description: {text}
        
Please:
1. Return ONLY the enhanced description, no introductory text
2. Make it more impactful
3. Quantify achievements only if the input contains specific metrics
4. Use the bullet point character '•' if using bullet points
5. Keep it concise (1-2 sentences or bullet points)
6. Use professional language
7. DO NOT ADD any text like "Here is the improved version" or "Enhanced description:"
        
Return only the enhanced description.""",
        
        "internship": f"""Enhance this internship description for a resume:
 
Current description: {text}
Role: {context.get('role', '')}
Company: {context.get('company', '')}
 
Please:
1. Return ONLY the enhanced description, no introductory text
2. Use action verbs to highlight contributions
3. Emphasize skills developed
4. Use the bullet point character '•' for all bullet points
5. Quantify achievements only if the input contains specific metrics
6. Keep it concise (2-3 bullet points)
7. Make it professional
8. DO NOT ADD any text like "Here is the improved version" or "Enhanced description:"
 
Return only the enhanced description.""",
 
        "default": f"""Improve this text for a professional resume:
 
{text}
 
Please:
1. Return ONLY the enhanced description, no introductory text
2. Make it more concise, professional, and impactful
3. Use the bullet point character '•' if using bullet points
4. Quantify achievements only if the input contains specific metrics
5. Preserve the original meaning
6 .DO NOT ADD any text like "Here is the improved version" or "Enhanced description:"
 
Return only the enhanced text.""",
    }

    prompt = prompts.get(field_type, prompts["default"])

    try:
        # Use your exact format for Ollama API call
        payload = {
            "model_name": "mistral:7b-instruct",
            "prompt": prompt,
            "actual_data": text,
            "temperature": 0.7,
            "top_p": 0.9,
            "max_tokens": 500,
            "top_k": 40,
            "repeat_penalty": 1.1,
            "num_ctx": 2048,
            "num_thread": 4,
            "stop": ["\n\n", "Human:"],
            "conversation_history": []
        }
        
        print(f"[DEBUG] Sending payload to Ollama: {json.dumps(payload, indent=2)}")
        
        response = requests.post(OLLAMA_BASE_URL, json=payload)
        
        print(f"[DEBUG] Ollama response status: {response.status_code}")
        print(f"[DEBUG] Ollama response text: {response.text}")

        if response.status_code != 200:
            return jsonify({"error": f"Ollama API error: {response.text}"}), 500
        
        result = response.json()
        print(f"[DEBUG] Ollama JSON response: {json.dumps(result, indent=2)}")
        
        # Try different response field names
        enhanced_text = result.get('response', '') or result.get('text', '') or result.get('output', '') or result.get('content', '')
        enhanced_text = enhanced_text.strip()

        print(f"[DEBUG] Extracted enhanced text: '{enhanced_text}'")

        # Post-process to replace common bullet characters with '•'
        enhanced_text = enhanced_text.replace('- ', '• ').replace('* ', '• ')
        return jsonify({"enhancedText": enhanced_text})
        
    except Exception as e:
        print(f"[ERROR] Exception occurred: {str(e)}")
        return jsonify({"error": str(e)}), 500



@resume_bp.route('/generate-objective', methods=['POST'])
def generate_objective():
    data = request.json

    # Safely extract data with proper fallbacks
    education = data.get('education', [{}])[0] if data.get('education') else {}
    projects = data.get('projects', [{}])[0] if data.get('projects') else {}
    internships = data.get('internships', [{}])[0] if data.get('internships') else {}

    # Build context description
    context_parts = []
    
    # Education (always include at least generic info)
    education_desc = f"Education: {education.get('degree', 'a degree')}"
    if education.get('school'):
        education_desc += f" from {education['school']}"
    context_parts.append(education_desc)
    
    # Projects (only if exists)
    if projects:
        project_desc = "Projects:"
        if projects.get('title'):
            project_desc += f" {projects['title']}"
        if projects.get('tech'):
            project_desc += f" using {projects['tech']}"
        if project_desc != "Projects:":  # Only add if we have actual data
            context_parts.append(project_desc)
    
    # Internships (only if exists)
    if internships:
        internship_desc = "Internships:"
        if internships.get('role'):
            internship_desc += f" {internships['role']}"
        if internships.get('company'):
            internship_desc += f" at {internships['company']}"
        if internship_desc != "Internships:":  # Only add if we have actual data
            context_parts.append(internship_desc)

    # Construct prompt
    context = "\n".join(f"- {part}" for part in context_parts) if context_parts else "No specific background provided"
    
    # Create the system prompt and actual data
    system_prompt = """You are a professional resume writer. Generate a professional 3-4 line career objective.

Guidelines:
1. Return ONLY the career objective text, no introductory text
2. Focus on career goals and relevant skills
3. Use third-person perspective (avoid "I" or "my")
4. Keep it concise (40-60 words)
5. Sound professional but not generic
6. DO NOT ADD any text like "Here is", "Let me know", or explanatory phrases
7. DO NOT include quotation marks around the objective"""

    actual_data = f"Generate a career objective based on:\n{context}"

    try:
        # Use your custom format for Ollama API call
        payload = {
            "model_name": "mistral:7b-instruct",
            "prompt": system_prompt,
            "actual_data": actual_data,
            "temperature": 0.3,
            "top_p": 0.9,
            "max_tokens": 3000,
            "top_k": 40,
            "repeat_penalty": 1.1,
            "num_ctx": 2048,
            "num_thread": 4,
            "stop": ["\n\n", "Human:", "Here is", "Let me"],
            "conversation_history": []
        }
        
        print(f"[DEBUG] Sending objective payload to Ollama: {json.dumps(payload, indent=2)}")
        
        response = requests.post(OLLAMA_BASE_URL, json=payload)

        if response.status_code != 200:
            return jsonify({"error": f"Ollama API error: {response.text}"}), 500
        
        result = response.json()
        print(f"[DEBUG] Ollama objective response: {json.dumps(result, indent=2)}")
        
        # Extract the generated objective
        generated_text = result.get('response', '').strip()
        
        # Clean up any unwanted prefixes
        clean_text = generated_text
        for prefix in ["Here is", "Let me", "Objective:", "Career Objective:"]:
            if clean_text.startswith(prefix):
                clean_text = clean_text[len(prefix):].strip()
        
        return jsonify({"objective": clean_text})

    except Exception as e:
        print(f"[ERROR] Exception in generate-objective: {str(e)}")
        return jsonify({"error": str(e)}), 500

@resume_bp.route("/suggest-skills", methods=["POST"])
def suggest_skills():
    data = request.json
    prefix = data.get("prefix", "").lower()
    existing_skills = set(s.lower() for s in data.get("skills", []))

    suggestions = [
        skill for skill in ALL_SKILLS
        if skill.lower().startswith(prefix) and skill.lower() not in existing_skills
    ]

    return jsonify({"suggestions": sorted(suggestions)[:15]})

  
@resume_bp.route('/delete_resume/<resume_id>', methods=['DELETE'])
@token_required
def delete_resume(current_user, resume_id):
    try:
        result = Resume.delete_resume(resume_id)

        if result.deleted_count == 0:
            return jsonify({'error': 'Resume not found'}), 404

        return jsonify({'message': 'Resume deleted successfully'}), 200

    except Exception as e:
        print("Delete failed:", e)
        return jsonify({'error': str(e)}), 500


@resume_bp.route('/delete_resumes', methods=['DELETE'])
@token_required
def delete_all_resumes(current_user):
    try:
        
        user_id = str(current_user["_id"])  # or current_user.id depending on structure
        result = current_app.db.resumes.delete_many({"user_id": user_id})

        return jsonify({"message": f"{result.deleted_count} resume(s) deleted successfully"}), 200

    except Exception as e:
        print("Delete all resumes failed:", e)
        return jsonify({"error": str(e)}), 500




@resume_bp.route("/extract", methods=["POST"])
def extract_resume():
    if 'resume' not in request.files:
        return jsonify({"error": "No resume file provided"}), 400

    file = request.files["resume"]
    
    try:
        raw_text = extract_text_builder(file, file.filename)
        # Truncate to avoid overwhelming the context window
        max_input_chars = 12000  # Further reduced for safety
        truncated_text = raw_text[:max_input_chars]
        print(f"[DEBUG] Input text length: {len(truncated_text)} characters")

        prompt = f"""You are a precise JSON generator. Extract all resume information and return it as a JSON object in the *exact structure* below. Return ONLY the JSON object, with no additional text, explanations, or introductory phrases like "Here is". Do NOT include ```json markers unless specified. Ensure the output is valid JSON.

        IMPORTANT:
        - If the resume belongs to a **fresher** (i.e., no work experience section), place the summary text in both the **"objective"** and **"summary"** fields.
        - If the resume belongs to an **experienced candidate** (i.e., work experience section is present), place the summary text in both the **"summary"** and **"objective"** fields.
        - Map section headings even if synonyms are used. For example:
          - "Professional Summary", "About Me", or "Objective" → summary/objective
          - "Education", "Academic Background", or "Qualifications" → education
          - "Projects", "Project Experience", "Work Samples", or "Portfolio" → projects
          - "Awards", "Honors", "Achievements", or "Recognition" → achievements
          - "Experience", "Professional Experience", "Professional background", "Occupation History", "Career Experience", or "Work experience" → experience

        Output structure:
        {{
            "Name": "Full Name",
            "jobTitle": "Job Title",
            "email": "email@example.com",
            "phone": "123-456-7890",
            "location": "City, Country",
            "linkedin": "https://linkedin.com/...",
            "github": "https://github.com/...",
            "summary": "Professional summary...",
            "objective": "Career Objectives",
            "experience": [
                {{
                    "jobTitle": "Job Title",
                    "company": "Company Name",
                    "startDate": "Month Year",
                    "endDate": "Month Year",
                    "location": "working location",
                    "description": ["Point 1", "Point 2"]
                }}
            ],
            "internships": [
                {{
                    "role": "Job Title",
                    "company": "Company Name",
                    "startDate": "Month Year",
                    "endDate": "Month Year",
                    "location": "working location",
                    "description": ["Point 1", "Point 2"]
                }}
            ],
            "education": [
                {{
                    "degree": "Degree Name",
                    "school": "School Name",
                    "level": "type of education level",
                    "startDate": "Month Year",
                    "endDate": "Month Year",
                    "location": "working location",
                    "cgpa": "X.XX/10"
                }}
            ],
            "skills": ["Skill1", "Skill2"],
            "languages": ["Language1", "Language2"],
            "interests": ["Interest1", "Interest2"],
            "achievements": [
                {{
                    "title": "Achievement Title",
                    "description": ["Point 1", "Point 2"]
                }}
            ],
            "projects": [
                {{
                    "title": "Project Title",
                    "startDate": "Month Year",
                    "endDate": "Month Year",
                    "tech": "Tools/Tech Stack",
                    "description": ["Point 1", "Point 2"]
                }}
            ],
            "certifications": [
                {{
                    "name": "Certification name",
                    "issuer": "name of the issuer",
                    "date": "Month Year"
                }}
            ]
        }}
        """
        
        # Use Ollama's STANDARD format (custom format doesn't work)
        payload = {
            "model_name": "mistral:7b-instruct",
            "prompt": prompt,
            "actual_data": truncated_text,
            "temperature": 0.2,  # Slightly increased for flexibility
            "top_p": 0.9,
            "max_tokens": 4000,  # Increased to handle larger JSON output
            "top_k": 40,
            "repeat_penalty": 1.1,
            "num_ctx": 8192,  # Increased context window
            "stop": ["\n\n", "Human:", "Here is"],
            "conversation_history": []
        }
        
        print(f"[DEBUG] Sending extract payload to Ollama: {json.dumps(payload, indent=2)}")
        
        response = requests.post(OLLAMA_BASE_URL, json=payload)

        print(f"[DEBUG] Ollama response status: {response.status_code}")
        print(f"[DEBUG] Ollama response text: {response.text}")

        if response.status_code != 200:
            return jsonify({
                "error": f"Ollama API error: {response.text}",
                "status_code": response.status_code
            }), 500
        
        result = response.json()
        print(f"[DEBUG] Ollama JSON response: {json.dumps(result, indent=2)}")
        
        # Extract the response - Ollama uses 'response' field
        ai_response = result.get('response', '')
        print(f"[DEBUG] Raw AI response: {ai_response}")
        
        if not ai_response:
            return jsonify({
                "error": "AI returned empty response",
                "ai_response": ai_response
            }), 500

        try:
            # Look for JSON object in the response
            json_start = ai_response.find('{')
            json_end = ai_response.rfind('}') + 1
            
            if json_start != -1 and json_end != -1:
                json_str = ai_response[json_start:json_end]
                # Clean the JSON string
                json_str = json_str.strip()
                json_str = json_str.replace('```json', '').replace('```', '').strip()
                
                parsed = json.loads(json_str)
            else:
                # Fallback: Check for JSON after common prefixes
                for prefix in ["Here is the resume information in the requested JSON format:", "Here is the JSON:", "```json"]:
                    if ai_response.startswith(prefix):
                        json_str = ai_response[len(prefix):].strip()
                        json_start = json_str.find('{')
                        json_end = json_str.rfind('}') + 1
                        if json_start != -1 and json_end != -1:
                            json_str = json_str[json_start:json_end].strip()
                            json_str = json_str.replace('```json', '').replace('```', '').strip()
                            parsed = json.loads(json_str)
                            break
                else:
                    return jsonify({
                        "error": "AI returned invalid JSON - no JSON object found",
                        "ai_response": ai_response
                    }), 500
                
            return jsonify(parsed)

        except json.JSONDecodeError as e:
            print(f"[ERROR] JSON decode error: {e}")
            print(f"[ERROR] JSON string that failed: {json_str}")
            return jsonify({
                "error": "AI returned invalid JSON",
                "ai_response": ai_response,
                "json_error": str(e)
            }), 500

    except requests.RequestException as e:
        print(f"[ERROR] Network error in extract: {str(e)}")
        return jsonify({
            "error": f"Network error: {str(e)}",
            "type": "network_error"
        }), 500
    except Exception as e:
        print(f"[ERROR] Exception in extract: {str(e)}")
        return jsonify({
            "error": str(e),
            "type": "server_error"
        }), 500

@resume_bp.route('/download_pdf', methods=['POST'])
def download_pdf():
    try:
        data = request.get_json()
        html_content = data["html"]
        template_id = data["template"]

        # Normalize frontend template IDs (including new aliases) to backend base IDs
        alias_map = {
            # Aliases that reuse existing base templates
            "orbit": "google",          # Uses Google layout
            "astral": "microsoft",      # Uses Microsoft layout

            # Aliases that map to numeric template variants
            "celestial": "template8",
            "galaxy": "template8",
            "solstice": "template9",
            "aether": "template10",
            "zenith": "template12",
            "comet": "template13",
            "astralis": "template13",
            "eclipse": "template7",
            "academic": "template16",
        }

        base_template_id = alias_map.get(template_id, template_id)

        output_path = os.path.join(UPLOAD_FOLDER, f"resume_{base_template_id}.pdf")
        print(f"Output path: {output_path}")  # Debug print
        print(f"HTML content length: {len(html_content)}")  # Debug length

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            # Set the HTML content and wait for network to stabilize
            page.set_content(html_content, wait_until="networkidle")
            
            # Manually add styles based on template
            if base_template_id == "google":
                page.add_style_tag(content="""
@page {
  size: A4 portrait;
  margin: 7mm;
}

body {
  margin: 0;
  padding: 0;
  background: white;
  font-family: Arial, sans-serif;
  color: #000;
  line-height: 1.4;
}

.resume-t2 {
  width: 190mm; /* Fits A4 with 10mm margins */
  min-height: 277mm; /* A4 height minus margins */
  margin: 0 auto;
  background: #fff;
  font-family: Arial, Helvetica, sans-serif;
  padding: 0; /* Padding handled by @page */
  box-sizing: border-box;
  orphans: 3;
  widows: 3;
}

/* Header */
.header-t2 {
  text-align: center;
  border-bottom: 2px solid #000;
  padding-bottom: 8pt;
  margin-bottom: 12pt;
  page-break-after: avoid;
}

.header-t2 h1 {
  font-size: 24pt;
  margin: 0 0 4pt 0;
  text-transform: uppercase;
  letter-spacing: 1pt;
  font-weight: bold;
}

.contact-info-t2 {
  font-size: 9pt;
  margin-top: 4pt;
  color: #333;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8pt;
}

.contact-info-t2 a {
  color: #333;
  text-decoration: none;
}

.contact-info-t2 a:hover {
  text-decoration: underline;
}

/* Text Transformations */
.info-location,
.info-capital,
.info-skill,
.info-language,
.info-interest,
.info-project,
.info-internship {
  text-transform: capitalize;
}

.info-project {
  font-weight: 600;
}

.info-internship {
  font-size: 11pt;
  font-weight: 600;
}

/* Sections */
.section-t2 {
  margin-bottom: 12pt;
}

.section-title-t2 {
  font-size: 12pt;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 0.5pt;
  border-bottom: 1pt solid #ccc;
  padding-bottom: 3pt;
  margin-bottom: 6pt;
  page-break-after: avoid;
}

.details-t2 {
  color: #333;
  margin-top: 4pt;
  font-size: 10pt;
  text-align: justify;
}

/* Items */
.item-t2 {
  margin-bottom: 8pt;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  width: 100%;
  margin-bottom: 4pt;
  page-break-inside: avoid;
}

.item-header > div {
  flex: 1;
}

.date-range {
  font-size: 9pt;
  color: #666;
  white-space: nowrap;
  margin: 0;
}

.item-t2 p {
  font-size: 10pt;
  margin: 2pt 0;
}

.item-t2 ul {
  padding-left: 18pt;
  margin: 2pt 0 4pt 0;
  list-style: disc !important;
  list-style-position: outside;
}

.item-t2 ul li {
  font-size: 9pt;
  margin-bottom: 2pt;
  line-height: 1.3;
  display: list-item;
}

/* Skills Section */
.skills-section ul {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 4pt;
  padding-left: 18pt; /* Increased padding to make space for bullets */
  margin: 4pt 0;
  list-style: disc !important;
  list-style-position: inside; /* NEW: Keeps bullets inside columns for grid */
}

.skills-section ul li {
  font-size: 9pt;
  text-align: left;
  /* Remove list-style-type from li - it should only be on the ul */
  margin-left: 0; /* Reset margin-left */
}

/* Fallback for older PDF engines */
@supports not (display: grid) {
  .skills-section ul {
    columns: 2;
    column-gap: 10pt;
    padding-left: 18pt;
    list-style: disc !important;
    list-style-position: inside; /* NEW: Match main */
  }
  
  .skills-section ul li {
    /* Remove list-style-type from li here too */
    margin-left: 0;
  }
}

/* Other Lists */
.section-t2 ul:not(.skills-section ul, .info-interest) {
  padding-left: 18pt;
  margin: 4pt 0;
  list-style: disc !important;
  list-style-position: outside;
}

.section-t2 ul li {
  font-size: 9pt;
  margin-bottom: 2pt;
  display: list-item;
}

.info-interest {
  padding-left: 18pt;
  list-style-type: disc;
  list-style-position: outside;
}

.info-interest li {
  font-size: 9pt;
  list-style-type: disc;
}

/* UPDATED: Print Media - Now includes bullets for skills */
@media print {
  body, html {
    width: 210mm;
    height: 297mm;
    margin: 0;
    padding: 0;
  }

  .resume-t2 {
    box-shadow: none;
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    -webkit-print-color-adjust: exact; /* Preserve colors if any */
    color-adjust: exact;
  }

  .no-print {
    display: none !important;
  }

  a {
    text-decoration: none;
    color: #000;
  }

  /* Force page breaks if needed */
  .section-t2:last-child {
    page-break-after: avoid;
  }

  /* FIXED: Enforce standard disc bullets with !important - No ::before hack */
  .item-t2 ul,
  .section-t2 ul:not(.skills-section ul):not(.info-interest) {
    list-style-type: disc !important;
    padding-left: 18pt !important;
    margin: 2pt 0 4pt 0 !important;
  }

  .item-t2 ul li,
  .section-t2 ul li:not(.skills-section ul li):not(.info-interest li) {
    list-style-type: disc !important;
    font-size: 9pt !important;
    margin-bottom: 2pt !important;
    line-height: 1.3 !important;
    padding-left: 0 !important; /* No extra padding on li */
  }

  /* UPDATED: Skills now get bullets in print (match main CSS) */
  .skills-section ul {
    list-style-type: disc !important;
    list-style-position: inside !important; /* Bullets stay within grid columns */
    padding-left: 8pt !important; /* Reduced for grid fit - adjust if needed */
    display: grid !important;
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 4pt !important;
  }

  .skills-section ul li {
    list-style-type: disc !important;
    margin-left: 0 !important;
    padding-left: 0 !important; /* No extra indent */
  }

  .info-interest {
    list-style: disc !important;
    padding-left: 18pt !important;
    display: block !important; /* Vertical, not flex */
    margin: 4pt 0 !important;
  }

  .info-interest li {
    list-style: disc !important;
    font-size: 9pt !important;
    margin-bottom: 2pt !important;
    line-height: 1.3 !important;
  }
}
                """)
            elif base_template_id == "meta":
                page.add_style_tag(content="""
                   .meta-container {
  font-family: Arial, sans-serif;
    width: 170mm;
  min-height: 297mm;
}

.meta-name {
  font-size: 24px;
  text-align: center;
  text-transform: uppercase;
}

.meta-contact,
.meta-links {
  font-size: 10px;
  text-align: center;
}

/* new added */
.info-location{
    text-transform: capitalize;
}


.info-capital{
  text-transform: capitalize;
}

.info-skill{
  text-transform : capitalize;
}

.info-language{
  text-transform : capitalize;
}

.info-interest{
  text-transform: capitalize;
}

.info-project{
  text-transform: capitalize;
}

.info-internship{
  text-transform: capitalize;
}

.meta-section {
  margin-top: 15px;
  margin-bottom: 15px;
}

.meta-section-heading {
  font-size: 13px;
  text-align: center;
  font-weight: bold;
}

.meta-list {
  font-size: 11px;
  text-align: justify;
}

.meta-item {
  font-size: 11px;
  margin-bottom: 10px;
}

.meta-text {
  font-size: 11px;
  text-align: justify;
}

.meta-bullets {
  font-size: 11px;
  text-align: justify;
  padding-left: 20px;
  list-style-type: disc !important;
  list-style-position: outside;
}

.meta-bullets li {
  list-style-type: disc !important;
  display: list-item;
}

.meta-dates {
  font-weight: bold;
}

.meta-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
}


@media print {
  @page {
    margin: 5mm; 
    size: A4; 
  }

  .meta-container {
    font-family: Arial, sans-serif;
    width: 170mm;
    min-height: 297mm;
    box-sizing: border-box;
    margin: 0; /* Ensures no extra container margins override @page */
  }

  .resume-inner {
    padding: 10mm;  /* reliable in PDF - inner padding for content breathing room */
    box-sizing: border-box;
  }

  /* Allow sections to break naturally if content overflows */
  .meta-section {
    /* Removed page-break-inside: avoid; to allow breaks within sections */
    margin-top: 15px;
    margin-bottom: 15px;
    orphans: 3; /* Keep at least 3 lines at the bottom of a page */
    widows: 3;  /* Keep at least 3 lines at the top of a page */
  }

  /* Allow items to break if needed, but avoid breaking short ones */
  .meta-item {
    /* Removed page-break-inside: avoid; for flexible flow */
    margin-bottom: 10px;
    orphans: 2;
    widows: 2;
  }

  /* Allow lists to break within long bullets */
  .meta-bullets {
    /* Removed page-break-inside: avoid; to permit mid-list breaks */
    padding-left: 20px;
    list-style-type: disc !important;
    list-style-position: outside;
    orphans: 2;
    widows: 2;
  }

  .meta-bullets li {
    /* Keep individual bullets from breaking to prevent awkward splits */
    page-break-inside: avoid;
    break-inside: avoid;
    margin-bottom: 2px; /* Small space to allow natural flow */
    list-style-type: disc !important;
    display: list-item;
  }

  /* Header should not break */
  .meta-header {
    page-break-after: avoid;
    break-after: avoid;
  }

  /* Encourage breaks after headings (but allow if needed) */
  .meta-section-heading {
    page-break-after: auto; /* Allows content to flow after heading */
    break-after: auto;
  }

  /* Allow paragraphs to break naturally */
  .meta-text {
    /* Removed avoid to let text flow across pages */
    orphans: 2;
    widows: 2;
  }

  /* Flex items (e.g., title + dates) - allow break if row is too long */
  .meta-flex {
    page-break-inside: auto; /* Explicitly allow breaks */
    break-inside: auto;
  }

  /* Lists and other blocks - natural flow */
  .meta-list {
    /* Removed avoid for flexible wrapping */
    orphans: 2;
    widows: 2;
  }
}

/* Screen styles (non-print) - unchanged for preview */
.meta-container {
  font-family: Arial, sans-serif;
  width: 170mm;
  min-height: 297mm;
}

.resume-inner {
  padding: 7mm;  /* reliable in PDF */
  box-sizing: border-box;
}

.meta-name {
  font-size: 24px;
  text-align: center;
  text-transform: uppercase;
}

.meta-contact,
.meta-links {
  font-size: 10px;
  text-align: center;
}

/* new added */
.info-location{
    text-transform: capitalize;
}

.info-capital{
  text-transform: capitalize;
}

.info-skill{
  text-transform : capitalize;
}

.info-language{
  text-transform : capitalize;
}

.info-interest{
  text-transform: capitalize;
}

.info-project{
  text-transform: capitalize;
}

.info-internship{
  text-transform: capitalize;
}

.meta-section {
  margin-top: 15px;
  margin-bottom: 15px;
}

.meta-section-heading {
  font-size: 13px;
  text-align: center;
  font-weight: bold;
}

.meta-list {
  font-size: 11px;
  text-align: justify;
}

.meta-item {
  font-size: 11px;
  margin-bottom: 10px;
}

.meta-text {
  font-size: 11px;
  text-align: justify;
}

.meta-bullets {
  font-size: 11px;
  text-align: justify;
  padding-left: 20px;
  list-style-type: disc !important;
  list-style-position: outside;
}

.meta-bullets li {
  list-style-type: disc !important;
  display: list-item;
}

.meta-dates {
  font-weight: bold;
}

.meta-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
                """)
            elif base_template_id == "microsoft":
                page.add_style_tag(content="""


body {
  font-family: 'Segoe UI', sans-serif;
  color: #2f2f2f;
  margin: 0;
  padding: 0;
  background: white;
}

@page {
  size: A4;
  margin: 7mm;
}

/* Reset default list styles */
ul, li {
  list-style: none;
  padding: 0;
  margin: 0;
}

.resume-container {  /* Standardized to single 'r' for consistency */
  width: 170mm;
  min-height: 297mm;
  background: white;
  padding: 2.5rem;
  color: #2d3748;
  margin: 0 auto;
}

.resume-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.resume-header h1 {
  font-size: 1.5rem;
  font-weight: bold;
  color: #2563eb;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.resume-header p {
  font-size: 0.75rem;
  color: #718096;
}

.info{
  margin-right: 11.5px;
}

/* new added */
.info-location{
    text-transform: capitalize;
}

.info-capital{
  text-transform: capitalize;
}

.info-skill{
  text-transform: capitalize;
}

.info-languages{
  text-transform : capitalize;
}

.info-interest{
  text-transform: capitalize;
}

.info-project{
  text-transform: capitalize;
}

.info-internship{
  text-transform: capitalize;
}

.section-title {
  display: flex;
  align-items: center;
  margin: 1rem 0;
  border-bottom: none !important;
}

.section-title span {
  flex-grow: 1;
  border-top: 1px solid #60a5fa;
}

.section-title h2 {
  margin: 0 1rem;
  font-size: 0.9rem;
  font-weight: bold;
  text-transform: uppercase;
  color: #2563eb;
  letter-spacing: 0.1em;
}

.section-text {
  font-size: 0.75rem;
  widows: 3;
  orphans: 2;
}

.work-item,
.project-item,
.education-item,
.achievement-item,
.certification-item {
  margin-bottom: 1rem;
}

.work-item h3,
.project-item h3,
.education-item .degree,
.achievement-item h3,
.certification-item p {
  font-size: 0.8rem;
  font-weight: bold;
  margin: 0;
}

.work-item p,
.project-tech,
.education-item p {
  font-size: 0.75rem;
  color: #4a5568;
  margin: 0;
}

.date-right {
  font-size: 0.75rem;
  color: #718096;
  text-align: right;
  white-space: nowrap;
  flex-shrink: 0;
}

.education-row,
.project-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.project-tech {
  font-size: 0.75rem;
  font-style: italic;
  color: #4a5568;
  margin: 0.25rem 0;
}

.project-points,
.work-list,
.achievement-item ul {
  font-size: 0.75rem;
  color: #4a5568;
  list-style: disc;
  padding-left: 1.25rem;
  margin-top: 0.25rem;
}

/* education-item */
.education-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  width: 100%;
}

.education-left {
  flex: 1;
  min-width: 0; /* Prevents overflow */
}

.education-right {
  flex-shrink: 0; /* Prevents date from wrapping */
  margin-left: 1rem;
}

.degree {
  font-size: 0.8rem;
  font-weight: bold;
  margin: 0;
  white-space: normal;
}

.university {
  font-size: 0.75rem;
  color: #4a5568;
  margin: 0.1rem 0;
}

.gpa {
  font-size: 0.75rem;
  color: #4a5568;
  font-style: italic;
  margin: 0;
}

.dates {
  font-size: 0.75rem;
  color: #718096;
  white-space: nowrap;
  text-align: right;
}

/* Work Experience Section */
.work-item {
  margin-bottom: 1rem;
}

.work-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 0.25rem;
}

.work-info {
  flex: 1;
  min-width: 0; /* Prevents text overflow */
}

.work-info h3 {
  font-size: 0.8rem;
  font-weight: bold;
  margin: 0 0 0.1rem 0;
  line-height: 1.3;
}

.work-info p {
  font-size: 0.75rem;
  color: #4a5568;
  margin: 0;
  line-height: 1.3;
}

.date-right {
  font-size: 0.75rem;
  color: #718096;
  white-space: nowrap;
  flex-shrink: 0;
  text-align: right;
  padding-top: 0.1rem; /* Minor alignment adjustment */
}

.work-list {
  font-size: 0.75rem;
  color: #4a5568;
  list-style: disc;
  padding-left: 1.25rem;
  margin-top: 0.25rem;
  margin-bottom: 0;
}

.work-list li {
  margin-bottom: 0.1rem;
  line-height: 1.3;
}

.skills-grid {
  display: flex; /* Use flex instead of grid for better PDF support */
  gap: 3rem; /* This creates the space between columns */
}

.skills-grid ul {
  flex: 1; /* Makes both columns equal width */
  list-style: none !important; /* Extra !important to enforce no default */
  padding-left: 1rem; /* Indent list items */
  margin: 0; /* Remove default margins */
}

.skills-grid li {
  font-size: 0.75rem;
  position: relative;
  padding-left: 1rem;
  margin-bottom: 0.25rem;
  color: #4a5568; 
}

.skills-grid li::before {
  content: "•";
  position: absolute;
  left: 0;
  color: #4a5568;
}

.list-disc {
  padding-left: 1.25rem;
}

/* UPDATED: .list-style - Now matches other bulleted lists exactly (outside position, padding, !important for override) */
.list-style {
  list-style: disc !important;
  list-style-position: outside !important;
  font-size: 0.75rem;
  color: #4a5568;
  padding-left: 1.25rem !important;
  margin: 0.25rem 0 !important;
}

.list-style li {
  font-size: 0.75rem;
  color: #4a5568;
  margin-bottom: 0.1rem;
  line-height: 1.3;
}

@media print {
  body,
  html {
    width: 210mm;
    height: 297mm;
  }

  .resume-container {
    width: 170mm;
    min-height: 297mm;
    box-shadow: none;
    padding: 2.5rem;
    margin: 0 auto;
    background: white;
  }

  .work-item,
  .project-item,
  .education-item,
  .achievement-item {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  /* Page-break for all relevant list items (including skills, but no list-style change) */
  .work-list li,
  .project-points li,
  .achievement-item ul li,
  .skills-grid li,
  .list-style li {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  /* List-style: disc ONLY for non-custom lists (excludes skills) */
  .work-list li,
  .project-points li,
  .achievement-item ul li,
  .list-style li {
    list-style: disc !important;
  }

  /* UPDATED: Reinforce .list-style in print with !important */
  .list-style {
    list-style: disc !important;
    list-style-position: outside !important;
    padding-left: 1.25rem !important;
  }

  .skills-grid ul {
    list-style: none !important;  /* Reinforce no extra bullets in skills */
  }

  .section-title h2 {
    color: #2563eb !important;
  }
}

                """)
                
            elif base_template_id == "template4":
                page.add_style_tag(content="""

body {
  font-family: 'Helvetica', 'Arial', sans-serif;
  color: #1a1a1a;
  margin: 0;
  padding: 0;
  background: white;
  line-height: 1.5;
}

@page {
  size: A4;
  margin: 5mm;
  background: white;
}

.template4-resume {
  width: 190mm;
  margin: 0 auto;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  overflow: hidden;
}

.template4-main-content {
  padding: 1.5rem;
  background: white;
}

.template4-header {
  text-align: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 3px solid #0d9488;
  background: linear-gradient(to bottom, #f8fafc, white);
}

.template4-name {
  font-size: 24px;
  font-weight: 800;
  color: #0d9488;
  margin: 0 0 0.5rem 0;
  letter-spacing: 1.5px;
  text-shadow: 0 1px 2px rgba(13, 148, 136, 0.1);
}

.template4-contact-info {
  margin: 0;
}

.template4-contact-line {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0.25rem 0;
  letter-spacing: 0.5px;
}

.template4-contact-item {
  margin: 0 0.75rem;
  font-weight: 500;
}

.template4-section {
  margin-bottom: 1.25rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e2e8f0;
  background: white;
}

.template4-section-title {
  font-size: 12px;
  font-weight: 700;
  color: #0d9488;
  margin: 0 0 0.75rem 0;
  padding: 0.25rem 0.5rem;
  background: #ecfdf5;
  border-radius: 4px 0 4px 0;
  display: inline-block;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.template4-section-text {
  font-size: 11px;
  color: #374151;
  margin: 0;
  text-align: justify;
  padding: 0 0.25rem;
}

/* Skills: 3-column grid with teal dots for quick visual scan */
.template4-skills-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  padding: 0 0.25rem;
}

.template4-skill-item {
  display: flex;
  align-items: center;
  font-size: 11px;
  color: #1a1a1a;
  font-weight: 500;
}

.template4-skill-bullet {
  width: 6px;
  height: 6px;
  background: #0d9488;
  border-radius: 50%;
  margin-right: 0.5rem;
  box-shadow: 0 0 4px rgba(13, 148, 136, 0.3);
  flex-shrink: 0;
}

/* Experience: Card-like with rounded corners, bold titles for emphasis */
.template4-experience-item,
.template4-project-item,
.template4-achievement-item,
.template4-education-item {
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 6px;
  border-left: 4px solid #0d9488;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.03);
}

.template4-experience-header,
.template4-project-header,
.template4-achievement-header,
.template4-education-header {
  margin-bottom: 0.5rem;
}

.template4-job-title,
.template4-project-title,
.template4-achievement-title,
.template4-degree {
  font-size: 12px;
  font-weight: 700;
  color: #0d9488;
  margin: 0 0 0.25rem 0;
  letter-spacing: 0.5px;
}

.template4-experience-meta,
.template4-project-meta,
.template4-education-meta,
.template4-achievement-header .template4-dates {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #64748b;
  margin-bottom: 0.5rem;
}

.template4-company,
.template4-university,
.template4-tech-stack {
  font-style: italic;
  text-transform: capitalize;
}

.template4-dates,
.template4-education-dates {
  font-weight: 600;
  color: #0d9488;
  white-space: nowrap;
}

.template4-description-list {
  list-style: none;
  padding-left: 0;
  margin: 0;
}

.template4-bullet-point {
  font-size: 11px;
  color: #374151;
  margin-bottom: 0.4rem;
  position: relative;
  padding-left: 1.25rem;
  line-height: 1.4;
}

.template4-bullet-point::before {
  content: "➤";
  position: absolute;
  left: 0;
  color: #0d9488;
  font-weight: bold;
  font-size: 10px;
}

/* Education: Flex layout for aligned dates */
.template4-education-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.template4-education-header {
  flex: 1;
  min-width: 0;
}

.template4-education-meta {
  align-items: center;
  display: flex;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.template4-gpa {
  color: #059669;
  font-weight: 700;
  background: #ecfdf5;
  padding: 0.125rem 0.5rem;
  border-radius: 3px;
  font-size: 10px;
}

.template4-education-dates {
  flex-shrink: 0;
  text-align: right;
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  font-weight: 500;
  padding-top: 0.25rem; /* Align with degree title vertically */
}

/* Projects: Italic tech for tech-savvy appeal */
.template4-tech-stack {
  margin-right: 1rem;
  color: #059669;
}

/* Certifications: Clean horizontal with divider */
.template4-cert-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.template4-cert-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0.25rem;
  border-bottom: 1px dotted #d1d5db;
  font-size: 11px;
}

.template4-cert-name {
  color: #1a1a1a;
  font-weight: 600;
}

.template4-cert-date {
  color: #64748b;
  font-style: italic;
}

/* Languages & Interests: Side-by-side for efficiency, with subtle bullets */
.template4-languages-interests {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.template4-subsection {
  flex: 1;
}

.template4-subsection-title {
  font-size: 12px;
  font-weight: 700;
  color: #0d9488;
  margin: 0 0 0.5rem 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.template4-inline-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  font-size: 11px;
  color: #374151;
}

.template4-inline-list li {
  position: relative;
  padding-left: 0.5rem;
}

.template4-inline-list li::before {
  content: "•";
  position: absolute;
  left: 0;
  color: #0d9488;
  font-weight: bold;
}

@media print {
  body {
    background: white !important;
  }

  @page {
    background: white !important;
  }

  .template4-resume {
    box-shadow: none !important;
    border-radius: 0 !important;
    max-width: none !important;
    background: white !important;
  }

  .template4-main-content {
    padding: 1rem !important;
    background: white !important;
  }

  .template4-section {
    background: white !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }

  .template4-experience-item,
  .template4-project-item,
  .template4-achievement-item,
  .template4-education-item {
    background: transparent !important;
    box-shadow: none !important;
    page-break-inside: avoid !important;
    border-left: 2px solid #0d9488 !important;
  }

  .template4-bullet-point,
  .template4-skill-item {
    page-break-inside: avoid !important;
  }

  /* Ensure bullets visible in PDF: Fallback to standard disc list-style */
  .template4-description-list {
    list-style-type: disc !important;
    padding-left: 1.25rem !important;
    margin-left: 0 !important;
  }

  .template4-bullet-point {
    position: static !important;
    padding-left: 0 !important;
  }

  .template4-bullet-point::before {
    content: none !important;
  }

  .template4-section-title {
    color: #0d9488 !important;
    background: #ecfdf5 !important;
  }

  .template4-skill-bullet {
    background: #0d9488 !important;
  }

  .template4-skills-grid {
    grid-template-columns: repeat(3, 1fr) !important;
  }
}
 """)
                
            elif base_template_id == "template5":
                page.add_style_tag(content="""
.resume-container {
width: 170mm;
  margin: 0 auto;
    min-height: 297mm;
  background-color: white;
  color: #333;
  box-sizing: border-box;
}

/* Header */
.resume-header {
  text-align: center;
  margin-bottom: 20px;
}

.resume-header h1 {
  font-size: 24px;
  font-weight: bold;
  color: #0072ce;
}

.resume-header h2 {
  font-size: 16px;
  font-weight: normal;
  margin-top: 4px;
}

.template5-contact-info {
  font-size: 13px;
  margin-top: 8px;
  color: #444;
}

.contact-info span:not(:last-child)::after {
  content: "\2022";
  margin: 0 8px;
}

/* Section */
.resume-section {
  margin-top: 20px;
}

.section-title {
  font-size: 14px;
  font-weight: bold;
  text-transform: uppercase;
  margin-bottom: 10px;
  border-bottom: 1px solid #ccc;
  padding-bottom: 4px;
  color: #0072ce;

}

.summary-section {
  margin-top: 20px;
  margin-bottom: 14px;
  padding-bottom: 10px;
}

.section-title-centered {
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #1e90ff; /* blue color */
  border-bottom: 1px solid #1e90ff;
  /* padding-bottom: 6px; */
  margin-bottom: 10px;
}


.summary-text {
  font-size: 12px;
  color: #333;
}


/* Achievements Grid */
.achievements{
    margin-bottom: 14px;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.achievement-box {
  font-size: 12px;
}

.achievement-title {
  font-size: 12px;
  font-weight: 600;
  color: #1e90ff;
  margin-bottom: 4px;
}

.achievement-desc {
  font-size: 12px;
  color: #333;
  line-height: 1.4;
}
/* Experience */
.experience-section {
  margin-bottom: 20px;
}

.experience-item {
  margin-bottom: 20px;
}

.experience-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 5px;
}

.left-info .company {
  font-weight: bold;
  font-size: 14px;
  color: #333;
}

.left-info .job-title {
  font-size: 13px;
  font-weight: 500;
  color: #1e90ff;
}

.right-info {
  text-align: right;
  font-size: 12px;
  color: #444;
}

.experience-details {
  list-style-type: disc;
  list-style-position: outside;
  margin-top: 5px;
  padding-left: 20px;
}

.experience-details li {
  font-size: 13px;
  margin-bottom: 5px;
  line-height: 1.5;
  list-style-type: disc;
}


/* Education */
.education-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.education-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.edu-left {
  max-width: 70%;
}

.edu-school {
  font-size: 13px;
  font-weight: 600;
  color: #000;
  /* margin-bottom: 2px; */
}

.template5-edu-degree {
  font-size: 13px;
   margin: 0; /* Remove default margins */
  line-height: 0.9; /* Consistent line height */
}

.edu-right {
  text-align: right;
  font-size: 12px;
  color: #555;
  display: flex;
  flex-direction: column;
  align-items: flex-end; /* Right-align the content */
}

.edu-location {
  margin-bottom: 2px;
}

.template5-edu-dates {
    font-size: 13px;
  margin: 0;
   line-height: 1.5;
}

/* skill section */
.skills-section {
  margin-bottom: 20px;
}

.skills-inline {
  font-size: 13px;
  color: #333;
  line-height: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 5px; /* space between skill groups */
}

.dot-separator {
  font-weight: bold;
  color: #333; /* darker dot */
  margin: 0 6px;
}


/* languages */
.language-section {
  margin-top: 20px;
}

.language-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* 3 columns */
  gap: 0 10rem;
}

.language-item {
 
  padding: 0.2rem 1rem;

  font-size: 13px;
  color: #1f2937; /* text-gray-800 */
  text-align: center;
  font-weight: 500;
}


/* interest section */

/* Interest Section */
.interest-section {
  margin-top: 20px;
}

.interest-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
}


.interest-item {
  display: flex;
  align-items: flex-start;
  padding: 0 8px;
  color: #1f2937;
  font-size: 13px;
  line-height: 1;
}

.bullet-dot {
  width: 3px;
  height: 3px;
  margin-right: 6px;
  margin-top: 6px;
  background-color: #007bff;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
}


/* Certification Section */
.certification-section {
  margin-top: 20px;
  margin-bottom: 14px;
}

.certification-list {
  display: flex;
  flex-direction: column;
  padding: 0 8px;
}

.certification-item {
  font-size: 12px;
  color: #333;
  line-height: 1;
}
                                   
                                   /* Print/PDF-specific styles for better page breaks */
@media print {
  @page {
    margin: 5mm; /* Adds uniform 10mm margins around the page edges, including top space */
    size: A4; /* Explicitly sets A4 size to match your width/height */
  }

  .resume-container {
    width: 170mm;
    min-height: 297mm;
    background-color: white;
    color: #333;
    box-sizing: border-box;
    margin: 0; /* Ensures no extra container margins override @page */
  }

  /* Allow sections to break naturally if content overflows */
  .summary-section,
  .achievements,
  .experience-section,
  .education-section,
  .skills-section,
  .language-section,
  .interest-section,
  .certification-section {
    /* Removed page-break-inside: avoid; to allow breaks within sections */
    orphans: 3; /* Keep at least 3 lines at the bottom of a page */
    widows: 3;  /* Keep at least 3 lines at the top of a page */
  }

  /* Allow items to break if needed, but avoid breaking short ones */
  .experience-item,
  .education-item,
  .achievement-box,
  .language-item,
  .interest-item,
  .certification-item {
    /* Removed page-break-inside: avoid; for flexible flow */
    orphans: 2;
    widows: 2;
  }

  /* Allow lists to break within long bullets */
  .experience-details {
    list-style-type: disc;  
        orphans: 2;
    widows: 2;
  }

.experience-details li {
    /* Keep individual bullets from breaking to prevent awkward splits */
    page-break-inside: avoid;
    break-inside: avoid;
    margin-bottom: 2px; /* Small space to allow natural flow */
    list-style-type: disc; /* ✅ Explicitly set bullets on li for consistency */
                                   
    }

  /* Header should not break */
  .resume-header {
    page-break-after: avoid;
    break-after: avoid;
  }

  /* Encourage breaks after headings (but allow if needed) */
  .section-title-centered {
    page-break-after: auto; /* Allows content to flow after heading */
    break-after: auto;
  }

  /* Allow paragraphs to break naturally */
  .summary-text,
  .achievement-desc,
  .skills-inline {
    /* Removed avoid to let text flow across pages */
    orphans: 2;
    widows: 2;
  }

  /* Flex/grid items - allow break if row is too long */
  .experience-header,
  .education-item,
  .achievements-grid {
    page-break-inside: auto; /* Explicitly allow breaks */
    break-inside: auto;
  }
}
 """)
                
            elif base_template_id == "template6":
                page.add_style_tag(content="""

body{
  margin:0;
  padding:0;
}

.resume-inner {
  padding: 7mm;  /* reliable in PDF */
  box-sizing: border-box;
}


.template6-resume {
    width: 170mm;
  min-height: 297mm;
  margin: 0 auto;
  font-family: Arial, sans-serif;
  color: #333;
    box-sizing: border-box;
}

/* HEADER */
.template6-header {
  background-color: #e94b35;
  color: white;
  text-align: center;
    padding: 20px;
}

.template6-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: bold;
  text-transform: uppercase;
}

.template6-contact-info {
  font-size: 12px;
  margin-top: 8px;
}

.template6-contact-info span {
  margin: 0 6px;
}

/* SECTION LAYOUT */

.template6-summary-section {
  display: flex;
  align-items: flex-start;  
  border-bottom: 1px solid #ddd;
  padding: 15px 0;
}

.template6-summary-left {
  width: 40mm;
  font-weight: bold;
  color: #e94b35;
  font-size: 13px;
  text-transform: uppercase;
}

.template6-summary-right {
  flex:1;
}

.template6-summary-right p {
  margin: 0;
  line-height: 1;
  text-align: justify;
  font-size: 13px;
}

.template6-section {
  display: flex;
  align-items: flex-start;  
  border-bottom: 1px solid #ddd;
  padding: 15px 0;
}

.template6-section:last-child {
  border-bottom: none;
}

.template6-left {
  width: 40mm;        
  min-width: 40mm;
  font-weight: bold;
  color: #e94b35;
  font-size: 13px;
  text-transform: uppercase;  
}



.template6-right {
  flex:1;
  font-size: 13px;
  
}

/* EXPERIENCE */
.template6-projects , .template6-experience {
  margin-bottom: 15px;
}

.template6-job-header {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: bold;
  text-transform: capitalize;
}

.template6-date {
  font-weight: normal;
  font-size:10px;
}

.template6-projects .template6-company {
  font-style: italic;
  font-size: 13px;
  margin-bottom: 6px;
  text-transform: capitalize;
}
                                   
.template6-company{
  text-transform: capitalize;
}            

.template6-experience ul {
  margin: 0;
  list-style-type: disc;
  padding-left: 20px;
}

.template6-experience li {
  font-size: 12px;
  margin-bottom: 4px;
  list-style-type: disc;
}

/* SKILLS */
.template6-skills-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  font-size: 12px;
}

.template6-skill-item {
  margin-bottom: 4px;
}

/* EDUCATION */
.template6-education-degree {
  font-weight: bold;
  font-size: 13px;
}

.template6-school {
  font-style: italic;
  font-size: 12px;
}


/* certificaton section style  */
/* CERTIFICATIONS */
.template6-certification {
  font-size: 13px;
  margin-bottom: 6px;
}

.template6-certification:last-child {
  margin-bottom: 0;
}

/* achievement section */
/* ACHIEVEMENTS */
.template6-achievement {
  margin-bottom: 10px;
  font-size: 13px;
}
                                   
.template6-achievement-title{
    font-size: 13px;
  font-weight: bold;
       }                               


.template6-achievement-desc {
  font-size: 12px;
  list-style-type: disc;
  padding-left: 20px;
}

.template6-achievement-desc li {
  list-style-type: disc;
}
                                   
@media print {
    
     @page {
    size: A4;
    margin-top:5mm;
  }

  @page :first {
    margin:0mm;  
   
  }

  @page :not(:first) {
    margin-top: 5mm; 
    margin-bottom: 5mm;
  }
body {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .template6-resume {
    width: 100%;
    min-height: 100vh;
    box-shadow: none;
  }

  .resume-inner {
    margin: 0mm 10mm 10mm 10mm;
    box-sizing: border-box;
  }

  .template6-header {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    page-break-after: avoid;
  }

  .template6-summary-section,
  .template6-section {
  
    orphans: 3;
    widows: 3;
  }

  .template6-experience,
  .template6-achievement {

    orphans: 2;
    widows: 2;
  }

  .template6-experience ul,
  .template6-achievement-desc {
    page-break-inside: auto;
    break-inside: auto;
  }



  .template6-skills-grid {
    break-inside: avoid;
  }

  .template6-job-header {
    page-break-after: avoid;
    break-after: avoid;
  }

  .template6-skills-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  ul {
    list-style-type: disc;
    padding-left: 20px;
  }

  li {
    margin-bottom: 4px;
  }
}
                              """)

            elif base_template_id == "template7":
                page.add_style_tag(content="""
/* Template7 Resume Styles */
.template7-container {
    min-height: 297mm;
    background-color: #f9fafb;
    width: 170mm;
    padding: 32px 0;
}

.template7-resume {
    margin: 0 auto;
    background-color: white;
}

/* Header Section */
.template7-header {
    padding: 32px;
    padding-bottom: 10px;
}

.template7-name {
    font-size: 27px;
    font-weight: bold;
    color: #2563eb;
    margin-bottom: 8px;
    text-transform: uppercase;
}

.template7-job-title {
    font-size: 20px;
    font-weight: 600;
    color: #1f2937;
    margin-bottom: 12px;
}

.template7-contact {
    color: #6b7280;
    font-size: 13px;
}

/* Section Styles */
.template7-section {
    padding: 0 32px 15px 32px;
}

.template7-section-title {
    font-size: 13px;
    font-weight: bold;
    color: #2563eb;
    margin-bottom: 10px;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 4px;
}

.template7-section-content {
    color: #374151;
    line-height: 1.625;
    font-size: 12px;
}

/* Education Styles - FIXED FOR PDF */
.template7-education-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
    width: 100%;
    page-break-inside: auto;
}

.template7-education-details {
    flex: 1;
    min-width: 0;
}

.template7-education-details h4 {
    font-weight: 600;
    color: #1f2937;
    font-size: 13px;
    margin: 0 0 4px 0;
    text-transform: capitalize;
}

.template7-education-details p {
    color: #6b7280;
    font-size: 12px;
    margin: 2px 0;
    text-transform: capitalize;
}

.template7-education-year {
    color: #1f2937;
    font-weight: 500;
    font-size: 12px;
    white-space: nowrap;
    margin-left: 16px;
    text-align: right;
    min-width: 120px; /* Ensure enough space for dates */
}

/* Skills List */
.template7-skills-list {
    list-style-type: disc !important;
    padding-left: 20px;
    margin: 8px 0 0 0;
}

.template7-skill-item {
    font-size: 11px;
    margin-bottom: 4px;
    list-style-type: disc !important;
    display: list-item;
}

.template7-skill-item span {
    color: #374151;
    font-weight: 500;
}

/* Experience/Internship Styles */
.template7-experience-item {
    margin-bottom: 24px;
    page-break-inside: auto;
}

.template7-experience-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 8px;
}

.template7-experience-details {
    flex: 1;
    min-width: 0;
}

.template7-experience-details h4 {
    font-weight: 600;
    color: #1f2937;
    font-size: 13px;
    margin: 0 0 4px 0;
   text-transform: capitalize;
}

.template7-experience-details p {
    color: #6b7280;
    font-size: 12px;
    margin: 0;
   text-transform: capitalize;
}

.template7-experience-duration {
    color: #1f2937;
    font-weight: 500;
    font-size: 12px;
    white-space: nowrap;
    margin-left: 16px;
    text-align: right;
    min-width: 120px;
}

.template7-description-list {
    list-style-type: disc !important;
    list-style-position: outside;
    color: #374151;
    font-size: 12px;
    line-height: 1.5;
    padding-left: 20px;
    margin: 8px 0 0 0;
}

.template7-description-list li {
    margin-bottom: 4px;
    list-style-type: disc !important;
    display: list-item;
}

/* Projects Styles */
.template7-project-item {
    margin-bottom: 20px;
    page-break-inside: auto;
}

.template7-project-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 8px;
}

.template7-project-title-container {
    flex: 1;
    min-width: 0;
}

.template7-project-title {
    font-weight: bold;
    color: #1f2937;
    font-size: 13px;
    margin: 0 0 4px 0;
}

.template7-project-duration {
    color: #374151;
    font-weight: 500;
    font-size: 12px;
    white-space: nowrap;
    margin-left: 16px;
    text-align: right;
    min-width: 120px;
}

.template7-project-technologies {
    margin-top: 8px;
}

.template7-project-technologies span {
    color: #6b7280;
    font-size: 12px;
}

/* Certifications Styles */
.template7-certification-item {
    margin-bottom: 16px;
    page-break-inside: auto;
}

.template7-certification-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
}

.template7-certification-details {
    flex: 1;
    min-width: 0;
}

.template7-certification-details h4 {
    font-weight: 600;
    color: #1f2937;
    font-size: 12px;
    margin: 0 0 4px 0;
}

.template7-certification-details p {
    color: #6b7280;
    font-size: 12px;
    margin: 0;
    text-transform: capitalize;
}

.template7-certification-date {
    color: #1f2937;
    font-weight: 500;
    font-size: 12px;
    white-space: nowrap;
    margin-left: 16px;
    text-align: right;
    min-width: 120px;
}

/* Languages Grid */
.template7-languages-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
}

.template7-language-item {
    text-align: center;
    font-size: 12px;
}

.template7-language-item span {
    color: #374151;
    font-weight: 500;
}

/* Interests */
.template7-interests-list {
    list-style-type: disc !important;
    padding-left: 20px;
    margin: 8px 0 0 0;
}

.template7-interest-item {
    color: #374151;
    line-height: 1.5;
    font-size: 12px;
    margin-bottom: 4px;
    list-style-type: disc !important;
    display: list-item;
}

/* Achievements Styles */
.template7-achievements-section {
    padding: 0 32px 32px 32px;
}

.template7-achievements-content {
    margin-top: 16px;
}

.template7-achievement-item {
    margin-bottom: 16px;
    page-break-inside: auto;
}

.template7-achievement-title {
    font-weight: bold;
    color: #1f2937;
    margin-bottom: 8px;
    font-size: 13px;
}

.template7-achievement-description {
    list-style-type: disc !important;
    list-style-position: outside;
    color: #374151;
    line-height: 1.5;
    font-size: 12px;
    padding-left: 20px;
    margin: 8px 0 0 0;
}

.template7-achievement-description li {
    margin-bottom: 4px;
    list-style-type: disc !important;
    display: list-item;
}

/* PDF Specific Fixes */
@page {
    size: A4;
    margin: 4mm;
}

body {
    margin: 0;
    padding: 0;
    background: white;
}


    """)
            elif base_template_id == "template8":
                page.add_style_tag(content="""
@page {
  size: A4 portrait;
  margin: 0;
}

body {
  margin: 0;
  padding: 0;
  background: white;
  font-family: Arial, Helvetica, sans-serif;
  color: #000;
}

.template8-resume {
  width: 190mm;
  min-height: auto;
  margin: 0 auto;
  background: #fff;
  font-family: Arial, Helvetica, sans-serif;
  box-sizing: border-box;
  padding: 8mm 10mm;
}

.template8-container {
  display: flex;
  width: 100%;
  min-height: auto;
}

.template8-sidebar {
  width: 65mm;
  background: #ffffff;
  color: #000000;
  padding: 10mm 6mm;
  box-sizing: border-box;
}

.template8-sidebar-header {
  border-bottom: 2px solid #000000;
  padding-bottom: 8mm;
  margin-bottom: 10mm;
}

.template8-name {
  font-size: 20pt;
  font-weight: bold;
  margin: 0 0 4mm 0;
  text-transform: uppercase;
  letter-spacing: 1pt;
  line-height: 1.2;
}

.template8-job-title {
  font-size: 10pt;
  margin: 3mm 0 0 0;
  font-weight: normal;
  text-transform: uppercase;
  letter-spacing: 0.5pt;
}

.template8-sidebar-section {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template8-sidebar-title {
  font-size: 11pt;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 1pt;
  margin: 0 0 6mm 0;
  border-bottom: 1px solid #000000;
  padding-bottom: 2mm;
}

.template8-contact-details {
  font-size: 9pt;
  line-height: 1.6;
}

.template8-contact-item {
  margin-bottom: 3mm;
  display: flex;
  flex-direction: column;
}

.template8-contact-label {
  font-weight: bold;
  margin-bottom: 1mm;
  font-size: 8.5pt;
}

.template8-link {
  word-break: break-all;
}

.template8-skills-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.template8-skill-item {
  font-size: 9pt;
  margin-bottom: 2mm;
  padding-left: 3mm;
  position: relative;
}

.template8-skill-item::before {
  content: "•";
  position: absolute;
  left: 0;
}

.template8-cert-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.template8-cert-item {
  margin-bottom: 4mm;
  font-size: 9pt;
}

.template8-cert-name {
  font-weight: bold;
  margin-bottom: 1mm;
}

.template8-cert-issuer {
  font-size: 8.5pt;
  margin-bottom: 1mm;
}

.template8-cert-date {
  font-size: 8pt;
  opacity: 0.9;
}

.template8-main {
  flex: 1;
  padding: 8mm 10mm;
  box-sizing: border-box;
  background: #fff;
}

.template8-section {
  margin-bottom: 3.5mm;
  page-break-inside: avoid;
}

.template8-main-title {
  font-size: 11pt;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 1pt;
  color: #000000;
  margin: 0 0 3mm 0;
  padding-bottom: 1mm;
  border-bottom: 2px solid #000000;
}

.template8-summary-text {
  font-size: 9.5pt;
  line-height: 1.15;
  text-align: justify;
  margin: 0;
}

.template8-experience-item {
  margin-bottom: 3mm;
  page-break-inside: avoid;
}

.template8-experience-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 3mm;
  flex-wrap: wrap;
}

.template8-experience-title-group {
  flex: 1;
}

.template8-job-title {
  font-size: 11pt;
  font-weight: bold;
  margin: 0 0 1mm 0;
  color: #000000;
}

.template8-company {
  font-size: 10pt;
  font-weight: 600;
  display: block;
  margin-bottom: 1mm;
}

.template8-location {
  font-size: 9pt;
  color: #666;
}

.template8-date {
  font-size: 9pt;
  color: #666;
  white-space: nowrap;
  margin-left: 5mm;
}

.template8-description-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.template8-bullet {
  font-size: 9pt;
  line-height: 1.05;
  margin-bottom: 0.2mm;
  padding-left: 4mm;
  position: relative;
  text-align: justify;
}

.template8-bullet::before {
  content: "•";
  position: absolute;
  left: 0;
  color: #000000;
  font-weight: bold;
}

.template8-education-item {
  margin-bottom: 3mm;
}

.template8-education-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.template8-degree {
  font-size: 11pt;
  font-weight: bold;
  margin: 0 0 1mm 0;
  color: #000000;
}

.template8-school {
  font-size: 10pt;
  font-weight: 600;
  margin: 0 0 1mm 0;
}

.template8-school-location {
  font-size: 9pt;
  color: #666;
  margin: 0 0 1mm 0;
}

.template8-cgpa {
  font-size: 9pt;
  color: #666;
  margin: 0;
}

.template8-project-item {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template8-project-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 2mm;
  flex-wrap: wrap;
}

.template8-project-title {
  font-size: 11pt;
  font-weight: bold;
  color: #000000;
  margin: 0;
}

.template8-project-tech {
  font-size: 9pt;
  color: #666;
  font-style: italic;
}

.template8-achievement-item {
  margin-bottom: 3mm;
}

.template8-achievement-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 2mm;
}

.template8-achievement-title {
  font-size: 10.5pt;
  font-weight: bold;
  color: #000000;
  margin: 0;
}

.template8-interests {
  font-size: 10pt;
  line-height: 1.6;
  margin: 0;
}
@media print {
  .template8-resume {
    transform: none;
  }
}
                """)
            elif base_template_id == "template9":
                page.add_style_tag(content="""
@page {
  size: A4 portrait;
  margin: 10mm;
}

body {
  margin: 0;
  padding: 0;
  background: white;
  font-family: 'Georgia', 'Times New Roman', serif;
  color: #000;
}

.template9-resume {
  width: 190mm;
  min-height: 277mm;
  margin: 0 auto;
  background: #fff;
  font-family: 'Georgia', 'Times New Roman', serif;
  padding: 0;
  box-sizing: border-box;
}

.template9-header {
  text-align: center;
  padding-bottom: 8mm;
  margin-bottom: 8mm;
  border-bottom: 3px solid #2c3e50;
}

.template9-name-section {
  margin-bottom: 4mm;
}

.template9-name {
  font-size: 24pt;
  font-weight: normal;
  margin: 0 0 3mm 0;
  letter-spacing: 2pt;
  text-transform: uppercase;
  color: #2c3e50;
}

.template9-title {
  font-size: 12pt;
  font-weight: normal;
  margin: 0;
  color: #555;
  font-style: italic;
}

.template9-contact-section {
  margin-top: 5mm;
}

.template9-contact-row {
  margin-bottom: 2mm;
}

.template9-contact-item {
  font-size: 9pt;
  color: #333;
  margin: 0 4mm;
  display: inline-block;
}

.template9-section {
  margin-bottom: 5mm;
  page-break-inside: avoid;
}

.template9-section-title {
  font-size: 12pt;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 2pt;
  color: #2c3e50;
  margin: 0 0 3mm 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.template9-title-line {
  flex: 1;
  height: 1px;
  background: #2c3e50;
  margin: 0 4mm;
}

.template9-text {
  font-size: 10pt;
  line-height: 1.7;
  text-align: justify;
  margin: 0;
  color: #333;
}

.template9-skills-container {
  display: flex;
  flex-wrap: wrap;
  gap: 3mm;
  margin-top: 3mm;
}

.template9-skill-tag {
  font-size: 9.5pt;
  padding: 2mm 4mm;
  background: #ecf0f1;
  border: 1px solid #bdc3c7;
  border-radius: 3px;
  display: inline-block;
}

.template9-work-item {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template9-work-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 3mm;
  flex-wrap: wrap;
}

.template9-work-left {
  flex: 1;
}

.template9-work-role {
  font-size: 12pt;
  font-weight: bold;
  margin: 0 0 1mm 0;
  color: #2c3e50;
}

.template9-work-company {
  font-size: 10.5pt;
  font-weight: 600;
  margin: 0 0 1mm 0;
  color: #444;
}

.template9-work-location {
  font-size: 9.5pt;
  margin: 0;
  color: #666;
}

.template9-work-right {
  margin-left: 5mm;
}

.template9-work-date {
  font-size: 9.5pt;
  color: #666;
  white-space: nowrap;
  font-style: italic;
}

.template9-work-duties {
  list-style: none;
  padding: 0;
  margin: 0;
  padding-left: 5mm;
}

.template9-duty {
  font-size: 9pt;
  line-height: 1.3;
  margin-bottom: 1mm;
  position: relative;
  text-align: justify;
}

.template9-duty::before {
  content: "▸";
  position: absolute;
  left: -4mm;
  color: #2c3e50;
}

.template9-education-item {
  margin-bottom: 3mm;
}

.template9-education-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
}

.template9-education-left {
  flex: 1;
}

.template9-degree {
  font-size: 11.5pt;
  font-weight: bold;
  margin: 0 0 1mm 0;
  color: #2c3e50;
}

.template9-school {
  font-size: 10.5pt;
  font-weight: 600;
  margin: 0 0 1mm 0;
  color: #444;
}

.template9-school-location {
  font-size: 9.5pt;
  margin: 0 0 1mm 0;
  color: #666;
}

.template9-cgpa {
  font-size: 9.5pt;
  margin: 0;
  color: #666;
}

.template9-education-right {
  margin-left: 5mm;
}

.template9-education-date {
  font-size: 9.5pt;
  color: #666;
  white-space: nowrap;
  font-style: italic;
}

.template9-project-item {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template9-project-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 2mm;
  flex-wrap: wrap;
}

.template9-project-name {
  font-size: 11.5pt;
  font-weight: bold;
  color: #2c3e50;
  margin: 0;
}

.template9-project-date {
  font-size: 9.5pt;
  color: #666;
  font-style: italic;
  margin-left: 5mm;
}

.template9-project-tech {
  font-size: 9.5pt;
  color: #666;
  font-style: italic;
  margin: 0 0 2mm 0;
}

.template9-project-points {
  list-style: none;
  padding: 0;
  margin: 0;
  padding-left: 5mm;
}

.template9-project-point {
  font-size: 9pt;
  line-height: 1.3;
  margin-bottom: 1mm;
  position: relative;
  text-align: justify;
}

.template9-project-point::before {
  content: "▸";
  position: absolute;
  left: -4mm;
  color: #2c3e50;
}

.template9-certifications {
  display: flex;
  flex-direction: column;
  gap: 3mm;
}

.template9-cert {
  font-size: 10pt;
}

.template9-cert-name {
  font-weight: 600;
  color: #2c3e50;
}

.template9-cert-separator {
  margin: 0 3mm;
  color: #999;
}

.template9-cert-issuer {
  color: #666;
}

.template9-cert-date {
  color: #999;
}

.template9-achievement-item {
  margin-bottom: 3mm;
}

.template9-achievement-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 2mm;
  flex-wrap: wrap;
}

.template9-achievement-name {
  font-size: 11pt;
  font-weight: bold;
  color: #2c3e50;
  margin: 0;
}

.template9-achievement-date {
  font-size: 9.5pt;
  color: #666;
  font-style: italic;
  margin-left: 5mm;
}

.template9-achievement-points {
  list-style: none;
  padding: 0;
  margin: 0;
  padding-left: 5mm;
}

.template9-achievement-point {
  font-size: 9pt;
  line-height: 1.3;
  margin-bottom: 1mm;
  position: relative;
  text-align: justify;
}

.template9-achievement-point::before {
  content: "▸";
  position: absolute;
  left: -4mm;
  color: #2c3e50;
}

.template9-languages,
.template9-interests {
  font-size: 10pt;
  line-height: 1.7;
  margin: 0;
  text-align: center;
  color: #333;
}
                """)
            elif base_template_id == "template10":
                page.add_style_tag(content="""
@page {
  size: A4 portrait;
  margin: 8mm;
}

body {
  margin: 0;
  padding: 0;
  background: white;
  font-family: 'Calibri', 'Arial', sans-serif;
  color: #000;
}

.template10-resume {
  width: 194mm;
  min-height: 281mm;
  margin: 0 auto;
  background: #fff;
  font-family: 'Calibri', 'Arial', sans-serif;
  padding: 0;
  box-sizing: border-box;
}

.template10-header {
  background: #34495e;
  color: #fff;
  padding: 12mm 10mm;
  margin-bottom: 8mm;
  box-sizing: border-box;
}

.template10-header-content {
  display: flex;
  flex-direction: column;
}

.template10-name-block {
  margin-bottom: 4mm;
}

.template10-name {
  font-size: 24pt;
  font-weight: bold;
  margin: 0 0 2mm 0;
  text-transform: uppercase;
  letter-spacing: 1pt;
  line-height: 1.2;
}

.template10-subtitle {
  font-size: 13pt;
  margin: 0;
  font-weight: normal;
  opacity: 0.95;
  text-transform: uppercase;
  letter-spacing: 0.5pt;
}

.template10-header-bar {
  width: 60mm;
  height: 3px;
  background: #ecf0f1;
  margin-bottom: 5mm;
}

.template10-contact-block {
  font-size: 9pt;
  line-height: 1.8;
}

.template10-contact-line {
  margin-bottom: 1mm;
}

.template10-separator {
  margin: 0 4mm;
  opacity: 0.8;
}

.template10-section {
  margin-bottom: 5mm;
  page-break-inside: avoid;
}

.template10-section-header {
  font-size: 12pt;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 1.5pt;
  color: #34495e;
  margin: 0 0 3mm 0;
  padding-bottom: 1mm;
  border-bottom: 2px solid #34495e;
}

.template10-content {
  padding-left: 2mm;
}

.template10-summary {
  font-size: 10pt;
  line-height: 1.7;
  text-align: justify;
  margin: 0;
  color: #333;
}

.template10-skills-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3mm 5mm;
  margin-top: 2mm;
}

.template10-skill-box {
  font-size: 9.5pt;
  padding: 2mm 4mm;
  background: #ecf0f1;
  border-left: 3px solid #34495e;
  border-radius: 2px;
  text-align: center;
}

.template10-entry {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template10-entry-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 3mm;
  flex-wrap: wrap;
}

.template10-entry-title-area {
  flex: 1;
}

.template10-position,
.template10-degree-title,
.template10-project-title,
.template10-achievement-title {
  font-size: 11.5pt;
  font-weight: bold;
  margin: 0 0 1mm 0;
  color: #2c3e50;
}

.template10-organization,
.template10-institution {
  font-size: 10.5pt;
  font-weight: 600;
  margin: 0 0 1mm 0;
  color: #34495e;
}

.template10-cgpa-info {
  font-size: 9.5pt;
  margin: 0;
  color: #555;
}

.template10-project-tech {
  font-size: 9.5pt;
  margin: 0;
  color: #666;
  font-style: italic;
}

.template10-entry-date-area {
  margin-left: 5mm;
}

.template10-dates {
  font-size: 9.5pt;
  color: #555;
  white-space: nowrap;
  font-weight: 600;
}

.template10-accomplishments {
  list-style: none;
  padding: 0;
  margin: 0;
  padding-left: 5mm;
}

.template10-accomplishment {
  font-size: 9pt;
  line-height: 1.3;
  margin-bottom: 1mm;
  position: relative;
  text-align: justify;
  color: #333;
}

.template10-accomplishment::before {
  content: "▪";
  position: absolute;
  left: -4mm;
  color: #34495e;
  font-weight: bold;
}

.template10-cert-list {
  display: flex;
  flex-direction: column;
  gap: 3mm;
}

.template10-cert-item {
  font-size: 10pt;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.template10-cert-name {
  font-weight: 600;
  color: #2c3e50;
}

.template10-cert-divider {
  margin: 0 3mm;
  color: #999;
}

.template10-cert-org {
  color: #666;
}

.template10-cert-date {
  color: #888;
  font-size: 9.5pt;
}

.template10-languages,
.template10-interests {
  font-size: 10pt;
  line-height: 1.7;
  margin: 0;
  color: #333;
}

/* Print-specific tweaks to reduce large blank gaps */
@media print {
  @page {
    size: A4;
    margin: 8mm;
  }

  .template10-resume {
    width: 100%;
    min-height: 100vh;
    margin: 0;
    box-shadow: none;
  }

  /* Allow sections and entries to break naturally across pages
     so we don't push a whole block to the next page and leave
     a big empty space. */
  .template10-section,
  .template10-entry {
    page-break-inside: auto;
    break-inside: auto;
    orphans: 3;
    widows: 3;
  }

  /* Keep individual bullet points together */
  .template10-accomplishment {
    page-break-inside: avoid;
    break-inside: avoid;
  }
}
                """)
            elif base_template_id == "template11":
                page.add_style_tag(content="""
/* Template11 - Clean single-column with left border accents */
.template11-resume {
  width: 170mm;
  min-height: 297mm;
  margin: 0 auto;
  background: white;
  font-family: Arial, sans-serif;
  color: #1a1a1a;
}

.resume-inner {
  padding: 10mm;
  box-sizing: border-box;
}

.template11-header {
  text-align: center;
  border-bottom: 3px solid #2563eb;
  padding-bottom: 4mm;
  margin-bottom: 5mm;
}

.template11-name {
  font-size: 24pt;
  font-weight: bold;
  color: #1a1a1a;
  margin: 0 0 2mm 0;
  text-transform: uppercase;
  letter-spacing: 1pt;
}

.template11-job-title {
  font-size: 12pt;
  color: #4b5563;
  margin: 0 0 3mm 0;
  font-style: italic;
}

.template11-contact {
  font-size: 9pt;
  color: #4b5563;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 3mm;
}

.template11-separator {
  margin: 0 2mm;
  color: #9ca3af;
}

.template11-section {
  margin-bottom: 5mm;
  page-break-inside: avoid;
}

.template11-section-title {
  font-size: 12pt;
  font-weight: bold;
  text-transform: uppercase;
  color: #2563eb;
  margin: 0 0 3mm 0;
  padding-left: 3mm;
  border-left: 4px solid #2563eb;
  padding-bottom: 1mm;
}

.template11-item {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template11-item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2mm;
}

.template11-item-title {
  font-size: 11pt;
  font-weight: bold;
  color: #1a1a1a;
}

.template11-item-company {
  font-size: 10pt;
  color: #4b5563;
  font-weight: normal;
}

.template11-item-location {
  font-size: 10pt;
  color: #6b7280;
  font-weight: normal;
}

.template11-item-date {
  font-size: 9pt;
  color: #6b7280;
  white-space: nowrap;
  margin-left: 3mm;
}

.template11-text {
  font-size: 10pt;
  line-height: 1.3;
  color: #374151;
  margin: 0;
  text-align: justify;
}

.template11-list {
  list-style-type: disc !important;
  padding-left: 20px !important;
  margin: 2mm 0 0 0;
}

.template11-list li {
  font-size: 9pt;
  line-height: 1.3;
  margin-bottom: 1mm;
  color: #374151;
  list-style-type: disc !important;
  display: list-item !important;
}

.template11-skills-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0;
}
                """)
            elif base_template_id == "template12":
                page.add_style_tag(content="""
/* Template12 - Compact two-column design */
.template12-resume {
  width: 165mm;
  min-height: auto;
  margin: 0 auto;
  background: white;
  font-family: Arial, sans-serif;
  color: #1a1a1a;
}

.resume-inner {
  padding: 6mm;
  box-sizing: border-box;
}

.template12-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #1e40af;
  padding-bottom: 4mm;
  margin-bottom: 5mm;
}

.template12-header-main {
  flex: 1;
}

.template12-name {
  font-size: 24pt;
  font-weight: bold;
  color: #1e40af;
  margin: 0 0 2mm 0;
  text-transform: uppercase;
  letter-spacing: 1pt;
}

.template12-job-title {
  font-size: 12pt;
  color: #4b5563;
  margin: 0;
  font-weight: normal;
}

.template12-contact {
  text-align: right;
  font-size: 9pt;
  color: #4b5563;
}

.template12-contact-item {
  margin-bottom: 1mm;
}

.template12-content {
  display: flex;
  gap: 5mm;
  align-items: flex-start;
}

.template12-left {
  flex: 1.6;
  min-width: 0;
}

.template12-right {
  flex: 1;
  min-width: 0;
}

.template12-section {
  margin-bottom: 5mm;
  page-break-inside: avoid;
}

.template12-section-title {
  font-size: 12pt;
  font-weight: bold;
  text-transform: uppercase;
  color: #1e40af;
  margin: 0 0 3mm 0;
  padding-bottom: 1mm;
  border-bottom: 2px solid #1e40af;
}

.template12-item {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template12-item-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1mm;
}

.template12-item-title {
  font-size: 11pt;
  font-weight: bold;
  color: #1a1a1a;
}

.template12-item-company {
  font-size: 10pt;
  color: #4b5563;
  margin-bottom: 1mm;
}

.template12-item-date {
  font-size: 9pt;
  color: #6b7280;
  white-space: nowrap;
  margin-left: 3mm;
}

.template12-text {
  font-size: 10pt;
  line-height: 1.3;
  color: #374151;
  margin: 0;
  text-align: justify;
}

.template12-list {
  list-style-type: disc !important;
  padding-left: 18px !important;
  margin: 2mm 0 0 0;
}

.template12-list li {
  font-size: 9pt;
  line-height: 1.3;
  margin-bottom: 1mm;
  color: #374151;
  list-style-type: disc !important;
  display: list-item !important;
}
                """)
            elif base_template_id == "template13":
                page.add_style_tag(content="""
/* Template13 - Modern with colored section headers */
.template13-resume {
  width: 170mm;
  min-height: 297mm;
  margin: 0 auto;
  background: white;
  font-family: Arial, sans-serif;
  color: #1a1a1a;
}

.resume-inner {
  padding: 10mm;
  box-sizing: border-box;
}

.template13-header {
  text-align: center;
  background: linear-gradient(to right, #059669, #10b981);
  color: white;
  padding: 6mm;
  margin: -10mm -10mm 5mm -10mm;
}

.template13-name {
  font-size: 24pt;
  font-weight: bold;
  margin: 0 0 2mm 0;
  text-transform: uppercase;
  letter-spacing: 1pt;
}

.template13-job-title {
  font-size: 12pt;
  margin: 0 0 3mm 0;
  opacity: 0.95;
}

.template13-contact {
  font-size: 9pt;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 3mm;
  opacity: 0.9;
}

.template13-separator {
  margin: 0 2mm;
  opacity: 0.7;
}

.template13-section {
  margin-bottom: 5mm;
  page-break-inside: avoid;
}

.template13-section-title {
  font-size: 12pt;
  font-weight: bold;
  text-transform: uppercase;
  background: #ecfdf5;
  color: #059669;
  margin: 0 0 3mm 0;
  padding: 2mm 4mm;
  border-left: 5px solid #059669;
}

.template13-item {
  margin-bottom: 4mm;
  page-break-inside: avoid;
}

.template13-item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2mm;
}

.template13-item-title {
  font-size: 11pt;
  font-weight: bold;
  color: #1a1a1a;
}

.template13-item-company {
  font-size: 10pt;
  color: #4b5563;
  font-weight: normal;
}

.template13-item-location {
  font-size: 10pt;
  color: #6b7280;
  font-weight: normal;
}

.template13-item-date {
  font-size: 9pt;
  color: #6b7280;
  white-space: nowrap;
  margin-left: 3mm;
}

.template13-text {
  font-size: 10pt;
  line-height: 1.3;
  color: #374151;
  margin: 0;
  text-align: justify;
}

.template13-list {
  list-style-type: disc !important;
  padding-left: 20px !important;
  margin: 2mm 0 0 0;
}

.template13-list li {
  font-size: 9pt;
  line-height: 1.3;
  margin-bottom: 1mm;
  color: #374151;
  list-style-type: disc !important;
  display: list-item !important;
}

.template13-skills-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0;
}
                """)
            elif base_template_id == "template14":
                page.add_style_tag(content="""
/* Template14 - Executive style with horizontal dividers */
.template14-resume {
  width: 165mm;
  min-height: auto;
  margin: 0 auto;
  background: white;
  font-family: 'Times New Roman', serif;
  color: #1a1a1a;
}

.resume-inner {
  padding: 7mm;
  box-sizing: border-box;
}

.template14-header {
  border-bottom: 4px double #1a1a1a;
  padding-bottom: 4mm;
  margin-bottom: 5mm;
}

.template14-header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.template14-name {
  font-size: 20pt;
  font-weight: bold;
  margin: 0 0 2mm 0;
  text-transform: uppercase;
  letter-spacing: 1.5pt;
}

.template14-job-title {
  font-size: 11pt;
  margin: 0;
  font-style: italic;
  color: #4b5563;
}

.template14-contact {
  text-align: right;
  font-size: 9pt;
  color: #4b5563;
}

.template14-contact-item {
  margin-bottom: 1mm;
}

.template14-section {
  margin-bottom: 3.5mm;
  page-break-inside: avoid;
}

.template14-section-title {
  margin: 0 0 2mm 0;
  border-bottom: 1px solid #1a1a1a;
  padding-bottom: 1mm;
}

.template14-title-text {
  font-size: 11pt;
  font-weight: bold;
  text-transform: uppercase;
  color: #1a1a1a;
  letter-spacing: 1pt;
}

.template14-divider {
  height: 0;
  background: transparent;
  margin: 0;
}

.template14-item {
  margin-bottom: 3mm;
  page-break-inside: avoid;
}

.template14-item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2mm;
}

.template14-item-title {
  font-size: 10.5pt;
  font-weight: bold;
  color: #1a1a1a;
}

.template14-item-company {
  font-size: 9.5pt;
  color: #4b5563;
  font-weight: normal;
}

.template14-item-location {
  font-size: 9.5pt;
  color: #6b7280;
  font-weight: normal;
}

.template14-item-date {
  font-size: 9pt;
  color: #6b7280;
  white-space: nowrap;
  margin-left: 3mm;
}

.template14-text {
  font-size: 9pt;
  line-height: 1.05;
  color: #374151;
  margin: 0;
  text-align: justify;
}

.template14-list {
  list-style-type: disc !important;
  padding-left: 20px !important;
  margin: 2mm 0 0 0;
}

.template14-list li {
  font-size: 8.5pt;
  line-height: 1.05;
  margin-bottom: 0.2mm;
  color: #374151;
  list-style-type: disc !important;
  display: list-item !important;
}

.template14-skills-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0;
}
@media print {
  .template14-resume {
    transform: none;
  }
}
                """)

            elif base_template_id == "template16":
                page.add_style_tag(content="""
@page {
  size: A4 portrait;
  margin: 8mm;
}

body {
  margin: 0;
  padding: 0;
  background: white;
  font-family: "Times New Roman", serif;
  color: #111;
}

.template16-resume {
  width: 190mm;
  margin: 0 auto;
  background: #ffffff;
  font-family: "Times New Roman", serif;
  font-size: 10pt;
  color: #111111;
}

.template16-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #000000;
  padding-bottom: 4pt;
  margin-bottom: 4pt;
}

.template16-header-left {
  max-width: 60%;
}

.template16-name {
  font-size: 20pt;
  font-weight: 700;
  margin: 0;
}

.template16-job-title {
  font-size: 11pt;
  margin: 0;
}

.template16-header-right {
  text-align: right;
  font-size: 9pt;
}

.template16-contact-line {
  margin: 0;
}

.template16-main {
  font-size: 9pt;
  line-height: 1.1;
}

.template16-section {
  margin-top: 4pt;
}

.template16-section-title {
  font-size: 10pt;
  font-weight: 700;
  text-transform: uppercase;
  border-bottom: 0.8pt solid #000000;
  margin: 0 0 2pt 0;
}

.template16-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}

.template16-row-main {
  flex: 1;
  margin-right: 6pt;
}

.template16-row-title {
  font-size: 9pt;
}

.template16-bold {
  font-weight: 700;
}

.template16-company,
.template16-location {
  font-weight: 400;
}

.template16-row-dates {
  white-space: nowrap;
  font-size: 8.5pt;
}

.template16-subline {
  font-size: 8.5pt;
}

.template16-block {
  margin-top: 2pt;
}

.template16-list {
  margin: 0 0 0 12pt;
  padding: 0;
  list-style-type: disc;
}

.template16-list li {
  margin: 0;
  padding: 0;
}

.template16-bullet-line {
  margin-left: 8pt;
}

@media print {
  .template16-resume {
    box-shadow: none;
  }
}
                """)

            pdf_options = {
    "path": output_path,
    "format": "A4",
    "print_background": True,
    "margin": {
        "top": "0mm",    # Increased from 0 to 10mm
        "right": "0mm",  # Added right margin
        "bottom": "0mm", # Added bottom margin
        "left": "0mm"    # Added left margin
    },
     # This ensures CSS @page rules are respected
}
            
            page.pdf(**pdf_options)
            browser.close()

        response = send_file(output_path, as_attachment=True, download_name="resume.pdf")
        def remove_file():
            if os.path.exists(output_path):
                os.remove(output_path)
        import threading
        threading.Timer(5.0, remove_file).start()
        return response

    except Exception as e:
        print(f"Error details: {str(e)}")
        return {"message": f"PDF generation failed: {str(e)}"}, 500


