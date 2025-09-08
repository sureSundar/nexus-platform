"""
NEXUS Web Application
Flask-based web interface for the NEXUS platform
Provides complete web UI for project management and collaboration
"""

from flask import Flask, render_template, request, jsonify, redirect, url_for, send_from_directory, Response
import json
import os
import sys
from pathlib import Path
import xml.etree.ElementTree as ET
from datetime import datetime
import uuid
import time

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from core.universal_domain_framework import UniversalDomainFactory, DomainType, CollaborationMode
from data.interchange.universal_data_layer import UniversalDataConverter, DataPersistenceManager
from backend.database.sqlite_db import db as dev_db

app = Flask(__name__)
app.secret_key = 'nexus_platform_secret_key'

# Initialize NEXUS components
converter = UniversalDataConverter()
persistence = DataPersistenceManager()

# Global data storage (in production, use a proper database)
projects = {}
users = {}

# In-memory subscribers for SSE (MVP)
subscribers = set()

@app.route('/')
def index():
    """Main dashboard page"""
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    """User dashboard with project overview"""
    # Load use case statistics
    try:
        with open('../use_cases/use_case_index.json', 'r') as f:
            use_case_stats = json.load(f)
    except:
        use_case_stats = {"total_use_cases": 0, "statistics": {"by_domain": {}}}
    
    # Get user's projects (mock data for demo)
    user_projects = [
        {
            "id": "proj_001",
            "title": "30-Day Fitness Challenge",
            "domain": "health",
            "status": "active",
            "progress": 45,
            "gates_completed": 2,
            "total_gates": 5
        },
        {
            "id": "proj_002", 
            "title": "AI Chatbot Development",
            "domain": "software",
            "status": "planning",
            "progress": 15,
            "gates_completed": 1,
            "total_gates": 5
        },
        {
            "id": "proj_003",
            "title": "Community Garden Initiative", 
            "domain": "community",
            "status": "completed",
            "progress": 100,
            "gates_completed": 5,
            "total_gates": 5
        }
    ]
    
    return render_template('dashboard.html', 
                         projects=user_projects,
                         stats=use_case_stats)

@app.route('/create-project')
def create_project():
    """Project creation page"""
    domains = [
        {"id": "software", "name": "Software Development", "icon": "💻"},
        {"id": "health", "name": "Health & Wellness", "icon": "💪"},
        {"id": "business", "name": "Business & Entrepreneurship", "icon": "🚀"},
        {"id": "education", "name": "Education & Learning", "icon": "📚"},
        {"id": "community", "name": "Community & Social", "icon": "🏘️"},
        {"id": "arts_creativity", "name": "Arts & Creativity", "icon": "🎨"},
        {"id": "home_family", "name": "Home & Family", "icon": "🏠"},
        {"id": "personal_development", "name": "Personal Development", "icon": "🌱"},
        {"id": "environment", "name": "Environment & Sustainability", "icon": "🌍"},
        {"id": "finance", "name": "Finance & Investment", "icon": "💰"}
    ]
    
    return render_template('create_project.html', domains=domains)

@app.route('/project/<project_id>')
def project_detail(project_id):
    """Individual project detail page"""
    # Mock project data (in production, load from database)
    project_data = {
        "id": project_id,
        "title": "30-Day Fitness Challenge",
        "description": "Personal fitness transformation using NEXUS methodology",
        "domain": "health",
        "status": "active",
        "collaboration_mode": "collaborative",
        "progress": 45,
        "current_gate": 2,
        "gates": [
            {
                "id": 1,
                "name": "Health Assessment",
                "status": "completed",
                "deliverables": 3,
                "completed_deliverables": 3
            },
            {
                "id": 2, 
                "name": "Week 1 Implementation",
                "status": "active",
                "deliverables": 2,
                "completed_deliverables": 1
            },
            {
                "id": 3,
                "name": "Mid-Point Assessment", 
                "status": "pending",
                "deliverables": 2,
                "completed_deliverables": 0
            },
            {
                "id": 4,
                "name": "Final Push",
                "status": "pending", 
                "deliverables": 2,
                "completed_deliverables": 0
            },
            {
                "id": 5,
                "name": "Results & Planning",
                "status": "pending",
                "deliverables": 2,
                "completed_deliverables": 0
            }
        ],
        "team_members": [
            {"name": "You", "role": "Creator"},
            {"name": "Alex Chen", "role": "Accountability Partner"},
            {"name": "Sarah Johnson", "role": "Workout Buddy"}
        ]
    }
    
    return render_template('project_detail.html', project=project_data)

@app.route('/templates')
def templates():
    """Browse template library"""
    # Load available templates
    template_categories = {}
    
    try:
        templates_dir = Path('../use_cases/generated')
        if templates_dir.exists():
            for xml_file in templates_dir.glob('*.xml'):  # Show all templates
                # Extract domain from filename
                domain = xml_file.stem.split('_')[0]
                if domain not in template_categories:
                    template_categories[domain] = []
                
                # Parse title from XML
                try:
                    with open(xml_file, 'r', encoding='utf-8') as f:
                        root = ET.fromstring(f.read())
                    title_elem = root.find('.//title')
                    title = title_elem.text if title_elem is not None else xml_file.stem
                except:
                    title = xml_file.stem.replace('_', ' ').title()
                
                template_categories[domain].append({
                    "id": xml_file.stem,
                    "title": title,
                    "filename": xml_file.name
                })
    except Exception as e:
        print(f"Error loading templates: {e}")
    
    return render_template('templates.html', categories=template_categories)

# ------------------ MVP: Challenge APIs with SQLite + SSE ------------------

@app.route('/api/challenges', methods=['GET', 'POST'])
def api_challenges():
    if request.method == 'POST':
        try:
            data = request.json or {}
            stored = dev_db.create_or_get_challenge({
                'id': data.get('id'),
                'name': data.get('name'),
                'description': data.get('description', ''),
                'domain': data.get('domain', 'Technology'),
                'created_by': data.get('created_by', 'demo'),
                'created_at': datetime.utcnow().isoformat()
            })

            # Notify SSE listeners
            payload = json.dumps({'type': 'ChallengeCreated', 'challenge': stored})
            for q in list(subscribers):
                try:
                    q.append(payload)
                except Exception:
                    pass

            return jsonify({'success': True, 'challenge': stored})
        except Exception as e:
            return jsonify({'success': False, 'error': str(e)}), 400
    else:
        items = dev_db.list_challenges(limit=int(request.args.get('limit', 100)))
        return jsonify({'success': True, 'challenges': items})


@app.route('/api/challenges/stream')
def api_challenges_stream():
    def event_stream(queue):
        try:
            while True:
                # Flush messages if any
                while queue:
                    msg = queue.pop(0)
                    yield f"data: {msg}\n\n"
                time.sleep(0.5)
        finally:
            subscribers.discard(queue)

    q = []
    subscribers.add(q)
    headers = {'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive'}
    return Response(event_stream(q), headers=headers)

# ------------------ MVP: Teams APIs ------------------

@app.route('/api/teams', methods=['POST', 'GET'])
def api_teams():
    if request.method == 'POST':
        data = request.json or {}
        try:
            team = dev_db.create_team(
                challenge_id=data.get('challenge_id', ''),
                name=data.get('name', 'New Team'),
                created_by=data.get('created_by')
            )
            return jsonify({'success': True, 'team': team})
        except Exception as e:
            return jsonify({'success': False, 'error': str(e)}), 400
    else:
        challenge_id = request.args.get('challenge_id')
        items = dev_db.list_teams(challenge_id=challenge_id)
        return jsonify({'success': True, 'teams': items})

@app.route('/api/teams/<team_id>/members', methods=['POST', 'GET'])
def api_team_members(team_id):
    if request.method == 'POST':
        data = request.json or {}
        try:
            dev_db.join_team(team_id, data.get('user_id', 'anon'), data.get('role', 'member'))
            return jsonify({'success': True})
        except Exception as e:
            return jsonify({'success': False, 'error': str(e)}), 400
    else:
        members = dev_db.team_members(team_id)
        return jsonify({'success': True, 'members': members})

# ------------------ MVP: Mentors & Bookings APIs ------------------

@app.route('/api/mentors', methods=['GET'])
def api_list_mentors():
    return jsonify({'success': True, 'mentors': dev_db.list_mentors()})

@app.route('/api/bookings', methods=['POST', 'GET'])
def api_bookings():
    if request.method == 'POST':
        data = request.json or {}
        try:
            booking = dev_db.create_booking(
                mentor_id=data['mentor_id'],
                user_id=data['user_id'],
                challenge_id=data.get('challenge_id'),
                scheduled_at=data.get('scheduled_at'),
                duration_minutes=int(data.get('duration_minutes', 30)),
                cost=float(data.get('cost', 0))
            )
            return jsonify({'success': True, 'booking': booking})
        except Exception as e:
            return jsonify({'success': False, 'error': str(e)}), 400
    else:
        user_id = request.args.get('user_id')
        items = dev_db.list_bookings(user_id=user_id)
        return jsonify({'success': True, 'bookings': items})

@app.route('/api/create-project', methods=['POST'])
def api_create_project():
    """API endpoint to create new project"""
    try:
        data = request.json
        
        # Create domain configuration
        domain_type = DomainType(data['domain'])
        domain = UniversalDomainFactory.create_domain(
            domain_type,
            name=data['title'],
            description=data['description'],
            collaboration_mode=CollaborationMode(data.get('collaboration_mode', 'solo'))
        )
        
        # Create project data
        project_data = {
            "created_by": "demo_user",
            "created_date": datetime.utcnow().isoformat() + "Z",
            "last_updated": datetime.utcnow().isoformat() + "Z", 
            "status": "planning",
            "tags": data.get('tags', [])
        }
        
        # Generate XML
        xml_content = converter.domain_to_xml(domain, project_data)
        
        # Save project
        project_id = str(uuid.uuid4())
        persistence.save_project(project_id, domain, project_data, "xml")
        
        return jsonify({
            "success": True,
            "project_id": project_id,
            "redirect": f"/project/{project_id}"
        })
        
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 400

@app.route('/api/project/<project_id>/gate/<gate_id>/submit', methods=['POST'])
def api_submit_deliverable(project_id, gate_id):
    """API endpoint to submit deliverable"""
    data = request.json
    
    # Mock AI assessment (in production, integrate with Ollama)
    assessment = {
        "score": 85,
        "feedback": "Great work! Your deliverable meets most quality criteria. Consider adding more specific metrics for better tracking.",
        "suggestions": [
            "Add quantitative measurements where possible",
            "Include timeline milestones", 
            "Consider potential risk factors"
        ],
        "approved": True
    }
    
    return jsonify({
        "success": True,
        "assessment": assessment
    })

@app.route('/ai-mentor')
def ai_mentor():
    """AI mentoring interface"""
    return render_template('ai_mentor.html')

@app.route('/community')
def community():
    """Community collaboration page"""
    community_projects = [
        {
            "title": "Open Source Fitness Tracker",
            "domain": "software",
            "participants": 23,
            "status": "active"
        },
        {
            "title": "Neighborhood Solar Initiative", 
            "domain": "environment",
            "participants": 45,
            "status": "planning"
        },
        {
            "title": "Community Art Mural",
            "domain": "arts_creativity", 
            "participants": 12,
            "status": "active"
        }
    ]
    
    return render_template('community.html', projects=community_projects)

@app.route('/leaderboard')
def leaderboard():
    """Competitive leaderboard"""
    leaders = [
        {"name": "Alex Chen", "points": 2450, "projects": 12, "domain": "software"},
        {"name": "Sarah Johnson", "points": 2380, "projects": 8, "domain": "health"},
        {"name": "Mike Rodriguez", "points": 2250, "projects": 15, "domain": "business"},
        {"name": "Emma Wilson", "points": 2100, "projects": 6, "domain": "arts_creativity"},
        {"name": "David Kim", "points": 1950, "projects": 9, "domain": "community"}
    ]
    
    return render_template('leaderboard.html', leaders=leaders)

@app.route('/template/<template_id>')
def view_template(template_id):
    """View individual template with domain-specific XSL transformation"""
    template_path = Path(f'../use_cases/generated/{template_id}.xml')
    
    if template_path.exists():
        try:
            with open(template_path, 'r', encoding='utf-8') as f:
                xml_content = f.read()
            
            # Parse XML to extract domain information
            root = ET.fromstring(xml_content)
            
            # Extract domain type
            domain_elem = root.find('.//{http://nexus.platform/universal}domain_type')
            if domain_elem is None:
                domain_elem = root.find('.//domain_type')
            domain_type = domain_elem.text if domain_elem is not None else template_id.split('_')[0]
            
            # Select appropriate XSL based on domain
            xsl_mapping = {
                'health': 'health_glassmorphic.xsl',
                'software': 'software_cyber.xsl',
                'business': 'business_executive.xsl',
                'education': 'nexus_dashboard.xsl',
                'arts_creativity': 'nexus_dashboard.xsl',
                'environment': 'health_glassmorphic.xsl',  # similar aesthetic
                'finance': 'nexus_dashboard.xsl',
                'community': 'nexus_dashboard.xsl',
                'science_research': 'software_cyber.xsl',  # tech aesthetic works
                'travel': 'nexus_dashboard.xsl',
                'sports_recreation': 'health_glassmorphic.xsl',  # fitness/health related
                'agriculture': 'nexus_dashboard.xsl',
                'civic': 'nexus_dashboard.xsl',
                'home_family': 'nexus_dashboard.xsl',
                'personal_development': 'health_glassmorphic.xsl'  # wellness focused
            }
            
            xsl_filename = xsl_mapping.get(domain_type, 'nexus_dashboard.xsl')
            xsl_path = Path(f'../presentation/xsl_transforms/{xsl_filename}')
            
            # Apply XSL transformation
            try:
                import lxml.etree as etree
                
                # Parse XML and XSL
                xml_doc = etree.fromstring(xml_content.encode('utf-8'))
                with open(xsl_path, 'r', encoding='utf-8') as xsl_file:
                    xsl_content = xsl_file.read()
                xsl_doc = etree.fromstring(xsl_content.encode('utf-8'))
                
                # Create transformer and apply transformation
                transform = etree.XSLT(xsl_doc)
                result = transform(xml_doc)
                
                return str(result)
                
            except ImportError:
                # Fallback to manual transformation if lxml not available
                return apply_manual_xsl_transform(xml_content, domain_type, template_id)
            except Exception as e:
                print(f"XSL transformation error: {e}")
                return apply_manual_xsl_transform(xml_content, domain_type, template_id)
            
        except Exception as e:
            return f"Error loading template: {e}", 500
    else:
        return "Template not found", 404

def apply_manual_xsl_transform(xml_content, domain_type, template_id):
    """Manual XSL transformation fallback"""
    try:
        root = ET.fromstring(xml_content)
        
        # Extract key information
        title = root.find('.//{http://nexus.platform/universal}title')
        title_text = title.text if title is not None else template_id.replace('_', ' ').title()
        
        desc = root.find('.//{http://nexus.platform/universal}description')
        desc_text = desc.text if desc is not None else "No description available"
        
        gates = root.findall('.//{http://nexus.platform/universal}gate')
        complexity = root.find('.//{http://nexus.platform/universal}complexity_level')
        complexity_text = complexity.text if complexity is not None else "N/A"
        
        # Domain-specific styling
        if domain_type == 'health':
            theme_color = '#10b981'
            domain_icon = '💪'
            bg_gradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        elif domain_type == 'software':
            theme_color = '#00ff9f'
            domain_icon = '💻'
            bg_gradient = 'linear-gradient(135deg, #0a0a0f 0%, #111116 100%)'
        else:
            theme_color = '#2563eb'
            domain_icon = '🎯'
            bg_gradient = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        
        # Generate manual HTML
        html_content = f"""
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>{domain_icon} {title_text} | NEXUS Platform</title>
            <style>
                :root {{
                    --theme-color: {theme_color};
                    --bg-gradient: {bg_gradient};
                }}
                * {{
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }}
                body {{
                    font-family: 'Inter', system-ui, sans-serif;
                    background: var(--bg-gradient);
                    color: white;
                    min-height: 100vh;
                    padding: 2rem;
                }}
                .glass-card {{
                    background: rgba(255, 255, 255, 0.15);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 20px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
                }}
                .hero {{
                    text-align: center;
                    margin-bottom: 3rem;
                }}
                .domain-icon {{
                    font-size: 4rem;
                    margin-bottom: 1rem;
                    display: block;
                }}
                .title {{
                    font-size: 3rem;
                    font-weight: 800;
                    margin-bottom: 1rem;
                    color: var(--theme-color);
                    text-shadow: 0 0 20px var(--theme-color);
                }}
                .description {{
                    font-size: 1.2rem;
                    opacity: 0.9;
                    max-width: 600px;
                    margin: 0 auto;
                    line-height: 1.6;
                }}
                .metrics {{
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1rem;
                    margin: 2rem 0;
                }}
                .metric {{
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 15px;
                    padding: 1.5rem;
                    text-align: center;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }}
                .metric-value {{
                    font-size: 2rem;
                    font-weight: bold;
                    color: var(--theme-color);
                    margin-bottom: 0.5rem;
                }}
                .metric-label {{
                    font-size: 0.9rem;
                    opacity: 0.8;
                }}
                .gates-grid {{
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 1.5rem;
                    margin-top: 2rem;
                }}
                .gate-card {{
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 15px;
                    padding: 1.5rem;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    transition: all 0.3s ease;
                }}
                .gate-card:hover {{
                    transform: translateY(-5px);
                    box-shadow: 0 15px 30px rgba(0, 0, 0, 0.2);
                }}
                .gate-number {{
                    display: inline-block;
                    width: 40px;
                    height: 40px;
                    background: var(--theme-color);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    margin-bottom: 1rem;
                }}
                .gate-name {{
                    font-size: 1.2rem;
                    font-weight: 600;
                    margin-bottom: 0.5rem;
                    color: var(--theme-color);
                }}
                .gate-desc {{
                    font-size: 0.9rem;
                    opacity: 0.8;
                    line-height: 1.4;
                }}
                .back-link {{
                    display: inline-block;
                    color: var(--theme-color);
                    text-decoration: none;
                    margin-bottom: 2rem;
                    padding: 0.5rem 1rem;
                    border: 1px solid var(--theme-color);
                    border-radius: 25px;
                    transition: all 0.3s ease;
                }}
                .back-link:hover {{
                    background: var(--theme-color);
                    color: white;
                }}
                @media (max-width: 768px) {{
                    body {{ padding: 1rem; }}
                    .title {{ font-size: 2rem; }}
                    .metrics {{ grid-template-columns: 1fr; }}
                    .gates-grid {{ grid-template-columns: 1fr; }}
                }}
            </style>
        </head>
        <body>
            <a href="/templates" class="back-link">← Back to Templates</a>
            
            <div class="hero glass-card">
                <span class="domain-icon">{domain_icon}</span>
                <h1 class="title">{title_text}</h1>
                <p class="description">{desc_text}</p>
            </div>
            
            <div class="glass-card">
                <div class="metrics">
                    <div class="metric">
                        <div class="metric-value">{len(gates)}</div>
                        <div class="metric-label">Gates</div>
                    </div>
                    <div class="metric">
                        <div class="metric-value">{complexity_text}</div>
                        <div class="metric-label">Complexity</div>
                    </div>
                    <div class="metric">
                        <div class="metric-value">{domain_type.replace('_', ' ').title()}</div>
                        <div class="metric-label">Domain</div>
                    </div>
                </div>
            </div>
            
            <div class="glass-card">
                <h2 style="text-align: center; margin-bottom: 2rem; color: var(--theme-color);">Project Gates</h2>
                <div class="gates-grid">
        """
        
        # Add gates
        for i, gate in enumerate(gates, 1):
            gate_name = gate.find('.//{http://nexus.platform/universal}name')
            gate_desc = gate.find('.//{http://nexus.platform/universal}description')
            
            gate_name_text = gate_name.text if gate_name is not None else f"Gate {i}"
            gate_desc_text = gate_desc.text if gate_desc is not None else "No description available"
            
            html_content += f"""
                    <div class="gate-card">
                        <div class="gate-number">{i}</div>
                        <div class="gate-name">{gate_name_text}</div>
                        <div class="gate-desc">{gate_desc_text}</div>
                    </div>
            """
        
        html_content += """
                </div>
            </div>
        </body>
        </html>
        """
        
        return html_content
        
    except Exception as e:
        return f"Error in manual transformation: {e}", 500

if __name__ == '__main__':
    # Create templates directory for Flask
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static/css', exist_ok=True)
    os.makedirs('static/js', exist_ok=True)
    
    app.run(debug=True, host='0.0.0.0', port=5000)