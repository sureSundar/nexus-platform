"""
NEXUS Universal Data Interchange Layer
XML+XSD+JSON+HTML interoperability for universal domain support
"""

import json
import xml.etree.ElementTree as ET
from xml.dom import minidom
from typing import Dict, List, Any, Optional, Union
from dataclasses import asdict
try:
    import xmlschema
except ImportError:
    xmlschema = None
from pathlib import Path

try:
    from ..core.universal_domain_framework import UniversalDomain, DomainType, CollaborationMode
except ImportError:
    from core.universal_domain_framework import UniversalDomain, DomainType, CollaborationMode

class DataInterchangeError(Exception):
    """Custom exception for data interchange operations"""
    pass

class UniversalDataConverter:
    """
    Universal data converter supporting XML, JSON, HTML formats
    Enables seamless data interchange across all NEXUS components
    """
    
    def __init__(self, schema_path: Optional[str] = None):
        self.schema_path = schema_path or "data/schemas/nexus_universal.xsd"
        self.xml_schema = None
        self._load_schema()
    
    def _load_schema(self):
        """Load XSD schema for validation"""
        try:
            if xmlschema and Path(self.schema_path).exists():
                self.xml_schema = xmlschema.XMLSchema(self.schema_path)
        except Exception as e:
            print(f"Warning: Could not load XML schema: {e}")
    
    def domain_to_xml(self, domain: UniversalDomain, project_data: Dict[str, Any]) -> str:
        """Convert domain configuration to XML format"""
        root = ET.Element("NexusProject")
        root.set("id", domain.id)
        root.set("version", "1.0")
        root.set("xmlns", "http://nexus.platform/universal")
        
        # Metadata section
        metadata = ET.SubElement(root, "metadata")
        ET.SubElement(metadata, "title").text = domain.name
        ET.SubElement(metadata, "description").text = domain.description
        ET.SubElement(metadata, "created_by").text = project_data.get("created_by", "user")
        ET.SubElement(metadata, "created_date").text = project_data.get("created_date", "2024-01-01T00:00:00Z")
        ET.SubElement(metadata, "last_updated").text = project_data.get("last_updated", "2024-01-01T00:00:00Z")
        ET.SubElement(metadata, "status").text = project_data.get("status", "planning")
        
        # Tags
        if project_data.get("tags"):
            tags = ET.SubElement(metadata, "tags")
            for tag in project_data["tags"]:
                ET.SubElement(tags, "tag").text = tag
        
        # Domain configuration
        domain_elem = ET.SubElement(root, "domain")
        ET.SubElement(domain_elem, "domain_type").text = domain.domain_type.value
        ET.SubElement(domain_elem, "domain_name").text = domain.name
        ET.SubElement(domain_elem, "impact_scale").text = domain.metrics.impact_scale
        ET.SubElement(domain_elem, "time_horizon").text = domain.metrics.time_horizon
        ET.SubElement(domain_elem, "complexity_level").text = str(domain.metrics.complexity_level)
        
        # Resource requirements
        resources = ET.SubElement(domain_elem, "resource_requirements")
        ET.SubElement(resources, "time_investment").text = domain.metrics.resource_intensity
        ET.SubElement(resources, "human_resources").text = str(domain.metrics.stakeholder_count)
        
        # Success criteria
        success_criteria = ET.SubElement(domain_elem, "success_criteria")
        for criterion in domain.success_criteria:
            ET.SubElement(success_criteria, "criterion").text = criterion
        
        # AI configuration
        ai_config = ET.SubElement(domain_elem, "ai_configuration")
        ET.SubElement(ai_config, "provider").text = "ollama"
        ET.SubElement(ai_config, "model").text = "llama3.1"
        ET.SubElement(ai_config, "domain_expertise").text = domain.domain_type.value
        ET.SubElement(ai_config, "assessment_style").text = "rubric_based"
        
        # Collaboration setup
        collab = ET.SubElement(root, "collaboration")
        ET.SubElement(collab, "mode").text = domain.collaboration_mode.value
        
        visibility = ET.SubElement(collab, "visibility")
        visibility.set("level", "public" if domain.collaboration_mode != CollaborationMode.SOLO else "private")
        visibility.text = "open"
        
        # Gates section
        gates_elem = ET.SubElement(root, "gates")
        for i, gate_name in enumerate(domain.gate_templates, 1):
            gate = ET.SubElement(gates_elem, "gate")
            gate.set("id", f"gate_{i}")
            gate.set("sequence", str(i))
            
            gate_info = ET.SubElement(gate, "gate_info")
            ET.SubElement(gate_info, "name").text = gate_name
            ET.SubElement(gate_info, "description").text = f"Gate {i}: {gate_name}"
            ET.SubElement(gate_info, "phase").text = gate_name.lower().replace(" ", "_")
            ET.SubElement(gate_info, "difficulty_level").text = "intermediate"
            
            # ETVX criteria placeholder
            etvx = ET.SubElement(gate, "etvx_criteria")
            entry = ET.SubElement(etvx, "entry_criteria")
            ET.SubElement(entry, "criterion").text = f"Prerequisites for {gate_name} are met"
            
            tasks = ET.SubElement(etvx, "tasks")
            task = ET.SubElement(tasks, "task")
            ET.SubElement(task, "name").text = f"Complete {gate_name} deliverables"
            ET.SubElement(task, "description").text = f"Execute all tasks for {gate_name}"
            
            verification = ET.SubElement(etvx, "verification_criteria")
            ET.SubElement(verification, "criterion").text = f"All {gate_name} deliverables meet quality standards"
            
            exit_criteria = ET.SubElement(etvx, "exit_criteria")
            ET.SubElement(exit_criteria, "criterion").text = f"{gate_name} objectives achieved"
        
        return self._prettify_xml(root)
    
    def xml_to_json(self, xml_string: str) -> str:
        """Convert XML to JSON format"""
        try:
            root = ET.fromstring(xml_string)
            json_data = self._xml_element_to_dict(root)
            return json.dumps(json_data, indent=2, ensure_ascii=False)
        except ET.ParseError as e:
            raise DataInterchangeError(f"Invalid XML format: {e}")
    
    def json_to_xml(self, json_string: str) -> str:
        """Convert JSON back to XML format"""
        try:
            data = json.loads(json_string)
            root = self._dict_to_xml_element("NexusProject", data)
            return self._prettify_xml(root)
        except json.JSONDecodeError as e:
            raise DataInterchangeError(f"Invalid JSON format: {e}")
    
    def xml_to_html(self, xml_string: str, template_type: str = "dashboard") -> str:
        """Convert XML to HTML presentation format"""
        try:
            root = ET.fromstring(xml_string)
            
            if template_type == "dashboard":
                return self._generate_dashboard_html(root)
            elif template_type == "form":
                return self._generate_form_html(root)
            elif template_type == "report":
                return self._generate_report_html(root)
            else:
                return self._generate_basic_html(root)
                
        except ET.ParseError as e:
            raise DataInterchangeError(f"Invalid XML format: {e}")
    
    def validate_xml(self, xml_string: str) -> bool:
        """Validate XML against NEXUS schema"""
        if not self.xml_schema:
            return True  # Skip validation if schema not loaded
        
        try:
            self.xml_schema.validate(xml_string)
            return True
        except Exception as e:
            print(f"XML validation error: {e}")
            return False
    
    def _xml_element_to_dict(self, element: ET.Element) -> Dict[str, Any]:
        """Convert XML element to dictionary"""
        result = {}
        
        # Add attributes
        if element.attrib:
            result.update({f"@{k}": v for k, v in element.attrib.items()})
        
        # Add text content
        if element.text and element.text.strip():
            if len(element) == 0:
                return element.text.strip()
            result["#text"] = element.text.strip()
        
        # Add child elements
        for child in element:
            child_data = self._xml_element_to_dict(child)
            
            if child.tag in result:
                # Convert to list if multiple elements with same tag
                if not isinstance(result[child.tag], list):
                    result[child.tag] = [result[child.tag]]
                result[child.tag].append(child_data)
            else:
                result[child.tag] = child_data
        
        return result
    
    def _dict_to_xml_element(self, tag: str, data: Union[Dict, List, str]) -> ET.Element:
        """Convert dictionary to XML element"""
        element = ET.Element(tag)
        
        if isinstance(data, dict):
            for key, value in data.items():
                if key.startswith('@'):
                    # Attribute
                    element.set(key[1:], str(value))
                elif key == '#text':
                    # Text content
                    element.text = str(value)
                else:
                    # Child element
                    if isinstance(value, list):
                        for item in value:
                            child = self._dict_to_xml_element(key, item)
                            element.append(child)
                    else:
                        child = self._dict_to_xml_element(key, value)
                        element.append(child)
        else:
            element.text = str(data)
        
        return element
    
    def _prettify_xml(self, element: ET.Element) -> str:
        """Create pretty-printed XML string"""
        rough_string = ET.tostring(element, encoding='unicode')
        reparsed = minidom.parseString(rough_string)
        return reparsed.toprettyxml(indent="  ")
    
    def _generate_dashboard_html(self, root: ET.Element) -> str:
        """Generate dashboard HTML from XML"""
        metadata = root.find('metadata')
        domain = root.find('domain')
        gates = root.find('gates')
        
        title = metadata.find('title').text if metadata.find('title') is not None else "NEXUS Project"
        description = metadata.find('description').text if metadata.find('description') is not None else ""
        domain_type = domain.find('domain_type').text if domain.find('domain_type') is not None else "unknown"
        
        gate_count = len(gates.findall('gate')) if gates is not None else 0
        
        html = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NEXUS - {title}</title>
    <style>
        :root {{
            --nexus-primary: #2563eb;
            --nexus-secondary: #64748b;
            --nexus-success: #059669;
            --nexus-warning: #d97706;
            --nexus-danger: #dc2626;
            --nexus-bg: #f8fafc;
            --nexus-surface: #ffffff;
        }}
        
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: var(--nexus-bg);
            color: #1e293b;
            line-height: 1.6;
        }}
        
        .nexus-header {{
            background: linear-gradient(135deg, var(--nexus-primary), #1d4ed8);
            color: white;
            padding: 2rem;
            text-align: center;
        }}
        
        .nexus-logo {{
            font-size: 2.5rem;
            font-weight: 800;
            letter-spacing: 0.1em;
        }}
        
        .nexus-tagline {{
            margin-top: 0.5rem;
            font-size: 1.1rem;
            opacity: 0.9;
        }}
        
        .project-info {{
            background: var(--nexus-surface);
            margin: 2rem auto;
            max-width: 1200px;
            border-radius: 12px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }}
        
        .project-header {{
            padding: 2rem;
            border-bottom: 1px solid #e2e8f0;
        }}
        
        .project-title {{
            font-size: 1.875rem;
            font-weight: 700;
            color: var(--nexus-primary);
            margin-bottom: 0.5rem;
        }}
        
        .project-meta {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-top: 1.5rem;
        }}
        
        .meta-item {{
            padding: 1rem;
            background: var(--nexus-bg);
            border-radius: 8px;
            text-align: center;
        }}
        
        .meta-label {{
            font-size: 0.875rem;
            font-weight: 600;
            color: var(--nexus-secondary);
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }}
        
        .meta-value {{
            font-size: 1.25rem;
            font-weight: 700;
            color: var(--nexus-primary);
            margin-top: 0.25rem;
        }}
        
        .gates-section {{
            padding: 2rem;
        }}
        
        .gates-grid {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1.5rem;
            margin-top: 1.5rem;
        }}
        
        .gate-card {{
            background: var(--nexus-surface);
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            padding: 1.5rem;
            transition: all 0.2s;
        }}
        
        .gate-card:hover {{
            border-color: var(--nexus-primary);
            transform: translateY(-2px);
            box-shadow: 0 8px 25px -8px rgba(37, 99, 235, 0.3);
        }}
        
        .gate-title {{
            font-size: 1.25rem;
            font-weight: 600;
            color: var(--nexus-primary);
            margin-bottom: 0.5rem;
        }}
        
        .gate-sequence {{
            display: inline-block;
            background: var(--nexus-primary);
            color: white;
            width: 2rem;
            height: 2rem;
            border-radius: 50%;
            text-align: center;
            line-height: 2rem;
            font-weight: 700;
            margin-right: 0.5rem;
        }}
        
        .nexus-footer {{
            text-align: center;
            padding: 2rem;
            color: var(--nexus-secondary);
            background: var(--nexus-surface);
            margin-top: 3rem;
        }}
    </style>
</head>
<body>
    <div class="nexus-header">
        <div class="nexus-logo">NEXUS</div>
        <div class="nexus-tagline">Neural Engineering eXecution Unified System</div>
    </div>

    <div class="project-info">
        <div class="project-header">
            <h1 class="project-title">{title}</h1>
            <p>{description}</p>
            
            <div class="project-meta">
                <div class="meta-item">
                    <div class="meta-label">Domain Type</div>
                    <div class="meta-value">{domain_type.replace('_', ' ').title()}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Total Gates</div>
                    <div class="meta-value">{gate_count}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Status</div>
                    <div class="meta-value">Active</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Progress</div>
                    <div class="meta-value">12%</div>
                </div>
            </div>
        </div>
        
        <div class="gates-section">
            <h2>Project Gates</h2>
            <div class="gates-grid">
        """
        
        if gates is not None:
            for gate in gates.findall('gate'):
                gate_info = gate.find('gate_info')
                if gate_info is not None:
                    gate_name = gate_info.find('name')
                    gate_sequence = gate.get('sequence', '1')
                    gate_name_text = gate_name.text if gate_name is not None else "Gate"
                    
                    html += f"""
                <div class="gate-card">
                    <div class="gate-title">
                        <span class="gate-sequence">{gate_sequence}</span>
                        {gate_name_text}
                    </div>
                    <p>Complete all deliverables and pass quality gates to advance.</p>
                </div>
                    """
        
        html += """
            </div>
        </div>
    </div>
    
    <div class="nexus-footer">
        <p><strong>NEXUS Platform</strong> - Where Ideas Become Reality Through Systematic Excellence</p>
    </div>
    
    <script>
        // Add interactive functionality
        document.addEventListener('DOMContentLoaded', function() {
            const gateCards = document.querySelectorAll('.gate-card');
            gateCards.forEach(card => {
                card.addEventListener('click', function() {
                    console.log('Gate clicked:', this.querySelector('.gate-title').textContent);
                });
            });
        });
    </script>
</body>
</html>
        """
        
        return html
    
    def _generate_form_html(self, root: ET.Element) -> str:
        """Generate form HTML for data collection"""
        return "<html><body><h1>NEXUS Form</h1><p>Form generation coming soon...</p></body></html>"
    
    def _generate_report_html(self, root: ET.Element) -> str:
        """Generate report HTML"""
        return "<html><body><h1>NEXUS Report</h1><p>Report generation coming soon...</p></body></html>"
    
    def _generate_basic_html(self, root: ET.Element) -> str:
        """Generate basic HTML representation"""
        return f"""
<!DOCTYPE html>
<html>
<head>
    <title>NEXUS Project</title>
    <style>
        body {{ font-family: Arial, sans-serif; margin: 2rem; }}
        .nexus-header {{ background: #2563eb; color: white; padding: 1rem; text-align: center; }}
    </style>
</head>
<body>
    <div class="nexus-header">
        <h1>NEXUS Platform</h1>
        <p>Neural Engineering eXecution Unified System</p>
    </div>
    <div>
        <h2>Project Data</h2>
        <pre>{ET.tostring(root, encoding='unicode')}</pre>
    </div>
</body>
</html>
        """

class DataPersistenceManager:
    """
    Manages data persistence across XML, JSON formats
    Handles file I/O and data transformation
    """
    
    def __init__(self, base_path: str = "data/projects"):
        self.base_path = Path(base_path)
        self.base_path.mkdir(parents=True, exist_ok=True)
        self.converter = UniversalDataConverter()
    
    def save_project(self, project_id: str, domain: UniversalDomain, 
                    project_data: Dict[str, Any], format: str = "xml") -> str:
        """Save project in specified format"""
        file_path = self.base_path / f"{project_id}.{format}"
        
        if format.lower() == "xml":
            xml_content = self.converter.domain_to_xml(domain, project_data)
            file_path.write_text(xml_content, encoding='utf-8')
            return str(file_path)
        elif format.lower() == "json":
            xml_content = self.converter.domain_to_xml(domain, project_data)
            json_content = self.converter.xml_to_json(xml_content)
            file_path.write_text(json_content, encoding='utf-8')
            return str(file_path)
        else:
            raise DataInterchangeError(f"Unsupported format: {format}")
    
    def load_project(self, project_id: str, format: str = "xml") -> str:
        """Load project from specified format"""
        file_path = self.base_path / f"{project_id}.{format}"
        
        if not file_path.exists():
            raise FileNotFoundError(f"Project file not found: {file_path}")
        
        return file_path.read_text(encoding='utf-8')
    
    def export_to_html(self, project_id: str, template_type: str = "dashboard") -> str:
        """Export project as HTML"""
        try:
            xml_content = self.load_project(project_id, "xml")
            html_content = self.converter.xml_to_html(xml_content, template_type)
            
            html_path = self.base_path / f"{project_id}_{template_type}.html"
            html_path.write_text(html_content, encoding='utf-8')
            
            return str(html_path)
        except Exception as e:
            raise DataInterchangeError(f"HTML export failed: {e}")