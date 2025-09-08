"""
NEXUS Universal Use Case Generator
Creates 500+ diverse use cases across all domains of human activity
Ultimate dogfooding test for the NEXUS platform
"""

import json
import xml.etree.ElementTree as ET
from typing import Dict, List, Tuple
import random
from pathlib import Path

class NexusUseCaseGenerator:
    """
    Generates diverse use cases for NEXUS platform testing
    Demonstrates universal applicability across all human endeavors
    """
    
    def __init__(self):
        self.use_cases = []
        self.domains = self._initialize_domains()
        self.collaboration_modes = ["competitive", "collaborative", "hybrid", "solo"]
        self.impact_scales = ["personal", "family", "local", "regional", "national", "global"]
        self.time_horizons = ["short", "medium", "long", "ongoing"]
        self.complexity_levels = list(range(1, 11))
        
    def _initialize_domains(self) -> Dict[str, Dict]:
        """Initialize comprehensive domain definitions"""
        return {
            # Technology & Software
            "software": {
                "gates": ["Planning", "Development", "Testing", "Deployment", "Maintenance"],
                "contexts": ["mobile app", "web platform", "AI system", "blockchain", "IoT", "game", "API", "database"],
                "purposes": ["solve problem", "automate process", "enhance user experience", "improve efficiency"]
            },
            
            # Health & Wellness
            "health": {
                "gates": ["Assessment", "Planning", "Implementation", "Monitoring", "Optimization"],
                "contexts": ["fitness", "nutrition", "mental health", "medical treatment", "wellness", "recovery"],
                "purposes": ["lose weight", "build strength", "reduce stress", "improve sleep", "manage condition"]
            },
            
            # Education & Learning
            "education": {
                "gates": ["Assessment", "Curriculum", "Teaching", "Evaluation", "Improvement"],
                "contexts": ["course", "skill", "certification", "degree", "training", "workshop"],
                "purposes": ["master skill", "get certified", "teach others", "improve performance"]
            },
            
            # Business & Entrepreneurship
            "business": {
                "gates": ["Research", "Planning", "Launch", "Growth", "Scale"],
                "contexts": ["startup", "product", "service", "market expansion", "optimization"],
                "purposes": ["generate revenue", "solve market need", "create jobs", "innovate"]
            },
            
            # Personal Development
            "personal_development": {
                "gates": ["Self-Assessment", "Goal Setting", "Skill Building", "Practice", "Mastery"],
                "contexts": ["habit formation", "skill acquisition", "mindset change", "life goals"],
                "purposes": ["improve life", "build confidence", "achieve dreams", "overcome challenges"]
            },
            
            # Community & Social
            "community": {
                "gates": ["Assessment", "Mobilization", "Action", "Impact", "Sustainability"],
                "contexts": ["neighborhood", "city", "organization", "cause", "movement"],
                "purposes": ["solve community problem", "create positive change", "build connections"]
            },
            
            # Arts & Creativity
            "arts_creativity": {
                "gates": ["Inspiration", "Creation", "Refinement", "Presentation", "Impact"],
                "contexts": ["painting", "music", "writing", "film", "sculpture", "design", "photography"],
                "purposes": ["express creativity", "share message", "inspire others", "preserve culture"]
            },
            
            # Home & Family
            "home_family": {
                "gates": ["Planning", "Preparation", "Execution", "Evaluation", "Maintenance"],
                "contexts": ["parenting", "home improvement", "family time", "household management"],
                "purposes": ["improve family life", "create better home", "strengthen relationships"]
            },
            
            # Sports & Recreation
            "sports_recreation": {
                "gates": ["Training Plan", "Skill Development", "Competition", "Performance", "Recovery"],
                "contexts": ["individual sport", "team sport", "outdoor activity", "hobby", "competition"],
                "purposes": ["improve performance", "stay active", "compete", "have fun"]
            },
            
            # Environment & Sustainability
            "environment": {
                "gates": ["Assessment", "Planning", "Implementation", "Monitoring", "Scaling"],
                "contexts": ["conservation", "recycling", "energy efficiency", "sustainable living"],
                "purposes": ["reduce impact", "protect environment", "promote sustainability"]
            },
            
            # Finance & Investment
            "finance": {
                "gates": ["Assessment", "Planning", "Implementation", "Monitoring", "Optimization"],
                "contexts": ["budgeting", "investing", "saving", "debt management", "retirement planning"],
                "purposes": ["build wealth", "achieve financial freedom", "secure future", "reduce debt"]
            },
            
            # Travel & Adventure
            "travel": {
                "gates": ["Planning", "Preparation", "Journey", "Experience", "Reflection"],
                "contexts": ["vacation", "business trip", "adventure", "cultural exchange", "pilgrimage"],
                "purposes": ["explore world", "learn cultures", "create memories", "personal growth"]
            },
            
            # Science & Research
            "science_research": {
                "gates": ["Hypothesis", "Design", "Experiment", "Analysis", "Publication"],
                "contexts": ["experiment", "study", "discovery", "innovation", "validation"],
                "purposes": ["advance knowledge", "solve scientific problem", "innovate", "validate theory"]
            },
            
            # Civic & Government
            "civic": {
                "gates": ["Assessment", "Policy Design", "Implementation", "Evaluation", "Improvement"],
                "contexts": ["policy", "program", "service", "infrastructure", "governance"],
                "purposes": ["serve public", "improve society", "solve civic problem", "increase efficiency"]
            },
            
            # Agriculture & Food
            "agriculture": {
                "gates": ["Planning", "Planting", "Growing", "Harvesting", "Distribution"],
                "contexts": ["crop farming", "livestock", "organic farming", "urban gardening", "food production"],
                "purposes": ["grow food", "improve yield", "practice sustainability", "feed community"]
            }
        }
    
    def generate_use_cases(self, count: int = 500) -> List[Dict]:
        """Generate specified number of diverse use cases"""
        use_cases = []
        
        # Ensure good domain distribution
        domain_names = list(self.domains.keys())
        cases_per_domain = max(1, count // len(domain_names))
        
        for domain_name in domain_names:
            domain_config = self.domains[domain_name]
            
            for i in range(cases_per_domain):
                use_case = self._generate_single_use_case(domain_name, domain_config, i)
                use_cases.append(use_case)
        
        # Fill remaining slots with random selections
        while len(use_cases) < count:
            domain_name = random.choice(domain_names)
            domain_config = self.domains[domain_name]
            use_case = self._generate_single_use_case(domain_name, domain_config, len(use_cases))
            use_cases.append(use_case)
        
        return use_cases[:count]
    
    def _generate_single_use_case(self, domain_name: str, domain_config: Dict, index: int) -> Dict:
        """Generate a single use case for a specific domain"""
        context = random.choice(domain_config["contexts"])
        purpose = random.choice(domain_config["purposes"])
        collaboration_mode = random.choice(self.collaboration_modes)
        impact_scale = random.choice(self.impact_scales)
        time_horizon = random.choice(self.time_horizons)
        complexity = random.choice(self.complexity_levels)
        
        # Generate specific project title and description
        title = self._generate_title(domain_name, context, purpose)
        description = self._generate_description(domain_name, context, purpose, impact_scale)
        
        use_case = {
            "id": f"{domain_name}_{index + 1:03d}",
            "domain": domain_name,
            "title": title,
            "description": description,
            "context": context,
            "purpose": purpose,
            "collaboration_mode": collaboration_mode,
            "impact_scale": impact_scale,
            "time_horizon": time_horizon,
            "complexity_level": complexity,
            "gates": domain_config["gates"],
            "estimated_duration": self._estimate_duration(time_horizon, complexity),
            "success_metrics": self._generate_success_metrics(domain_name, purpose),
            "tags": self._generate_tags(domain_name, context, purpose),
            "ai_context": f"{domain_name} domain expertise with focus on {context} and {purpose}"
        }
        
        return use_case
    
    def _generate_title(self, domain: str, context: str, purpose: str) -> str:
        """Generate creative, specific titles"""
        title_patterns = {
            "software": [
                f"AI-Powered {context.title()} to {purpose.title()}",
                f"Next-Gen {context.title()} Platform", 
                f"Smart {context.title()} Revolution",
                f"Intelligent {context.title()} System"
            ],
            "health": [
                f"30-Day {context.title()} Transformation",
                f"Personalized {context.title()} Journey", 
                f"Holistic {context.title()} Program",
                f"Advanced {context.title()} Protocol"
            ],
            "business": [
                f"Disruptive {context.title()} Venture",
                f"Scalable {context.title()} Solution",
                f"Revolutionary {context.title()} Business",
                f"Next-Generation {context.title()} Company"
            ],
            "community": [
                f"Grassroots {context.title()} Movement",
                f"Community {context.title()} Initiative",
                f"Neighborhood {context.title()} Project",
                f"Citizen-Led {context.title()} Campaign"
            ],
            "education": [
                f"Immersive {context.title()} Masterclass",
                f"Comprehensive {context.title()} Bootcamp",
                f"Interactive {context.title()} Academy",
                f"Personalized {context.title()} Program"
            ]
        }
        
        if domain in title_patterns:
            return random.choice(title_patterns[domain])
        else:
            return f"{context.title()} Project to {purpose.title()}"
    
    def _generate_description(self, domain: str, context: str, purpose: str, impact_scale: str) -> str:
        """Generate detailed descriptions"""
        return f"Systematic {context} initiative designed to {purpose} with {impact_scale} impact using NEXUS ETVX methodology"
    
    def _estimate_duration(self, time_horizon: str, complexity: int) -> str:
        """Estimate project duration based on horizon and complexity"""
        base_durations = {
            "short": complexity * 7,      # days
            "medium": complexity * 4,     # weeks  
            "long": complexity * 3,       # months
            "ongoing": 365                # continuous
        }
        
        days = base_durations.get(time_horizon, 30)
        
        if time_horizon == "short":
            return f"P{days}D"
        elif time_horizon == "medium":
            return f"P{days}W" 
        elif time_horizon == "long":
            return f"P{days}M"
        else:
            return "P1Y"
    
    def _generate_success_metrics(self, domain: str, purpose: str) -> List[str]:
        """Generate domain-specific success metrics"""
        metrics_by_domain = {
            "software": ["user adoption", "performance metrics", "bug-free operation", "user satisfaction"],
            "health": ["health improvements", "habit consistency", "measurable results", "quality of life"],
            "business": ["revenue growth", "market share", "customer satisfaction", "profitability"],
            "education": ["knowledge retention", "skill demonstration", "certification achievement", "practical application"],
            "community": ["community engagement", "problem resolution", "stakeholder satisfaction", "lasting impact"]
        }
        
        default_metrics = ["goal achievement", "quality delivery", "stakeholder satisfaction", "sustainable outcomes"]
        return metrics_by_domain.get(domain, default_metrics)
    
    def _generate_tags(self, domain: str, context: str, purpose: str) -> List[str]:
        """Generate relevant tags for the use case"""
        tags = [domain, context, purpose.replace(" ", "_")]
        
        # Add domain-specific tags
        domain_tags = {
            "software": ["tech", "innovation", "automation", "digital"],
            "health": ["wellness", "fitness", "lifestyle", "improvement"],
            "business": ["entrepreneurship", "growth", "strategy", "innovation"],
            "community": ["social_impact", "civic_engagement", "community_building", "activism"],
            "education": ["learning", "skill_development", "knowledge", "training"]
        }
        
        if domain in domain_tags:
            tags.extend(random.sample(domain_tags[domain], 2))
        
        return tags
    
    def generate_xml_templates(self, use_cases: List[Dict], output_dir: str = "use_cases/generated"):
        """Generate XML templates for all use cases"""
        output_path = Path(output_dir)
        output_path.mkdir(parents=True, exist_ok=True)
        
        for i, use_case in enumerate(use_cases):
            xml_content = self._create_xml_template(use_case)
            
            filename = f"{use_case['id']}_{use_case['title'].lower().replace(' ', '_').replace('-', '_')[:50]}.xml"
            # Clean filename
            filename = "".join(c for c in filename if c.isalnum() or c in "._-")
            
            file_path = output_path / filename
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(xml_content)
            
            # Progress indicator
            if (i + 1) % 50 == 0:
                print(f"Generated {i + 1} XML templates...")
        
        print(f"✅ Generated {len(use_cases)} XML templates in {output_path}")
        return output_path
    
    def _create_xml_template(self, use_case: Dict) -> str:
        """Create XML template for a use case"""
        xml_template = f'''<?xml version="1.0" encoding="UTF-8"?>
<NexusProject id="{use_case['id']}" version="1.0" xmlns="http://nexus.platform/universal">
  
  <metadata>
    <title>{use_case['title']}</title>
    <description>{use_case['description']}</description>
    <created_by>nexus_generator</created_by>
    <created_date>2024-01-01T00:00:00Z</created_date>
    <last_updated>2024-01-01T00:00:00Z</last_updated>
    <status>planning</status>
    <tags>
'''
        
        for tag in use_case['tags']:
            xml_template += f'      <tag>{tag}</tag>\n'
        
        xml_template += f'''    </tags>
  </metadata>

  <domain>
    <domain_type>{use_case['domain']}</domain_type>
    <domain_name>{use_case['domain'].replace('_', ' ').title()}</domain_name>
    <impact_scale>{use_case['impact_scale']}</impact_scale>
    <time_horizon>{use_case['time_horizon']}</time_horizon>
    <complexity_level>{use_case['complexity_level']}</complexity_level>
    <resource_requirements>
      <time_investment>{use_case['time_horizon']}</time_investment>
      <human_resources>1</human_resources>
      <tools_needed>{use_case['context']} specific tools and resources</tools_needed>
    </resource_requirements>
    <success_criteria>
'''
        
        for metric in use_case['success_metrics']:
            xml_template += f'      <criterion>{metric}</criterion>\n'
        
        xml_template += f'''    </success_criteria>
    <ai_configuration>
      <provider>ollama</provider>
      <model>llama3.1</model>
      <domain_expertise>{use_case['ai_context']}</domain_expertise>
      <assessment_style>domain_specific</assessment_style>
    </ai_configuration>
  </domain>

  <collaboration>
    <mode>{use_case['collaboration_mode']}</mode>
    <visibility level="public">open</visibility>
    <sharing_rules>
      <rule>Share progress and insights with community</rule>
      <rule>Collaborate on best practices</rule>
    </sharing_rules>
  </collaboration>

  <gates>
'''
        
        for i, gate_name in enumerate(use_case['gates'], 1):
            xml_template += f'''    <gate id="gate_{i}" sequence="{i}">
      <gate_info>
        <name>{gate_name}</name>
        <description>{gate_name} phase for {use_case['context']} project</description>
        <phase>{gate_name.lower().replace(' ', '_')}</phase>
        <difficulty_level>intermediate</difficulty_level>
      </gate_info>
      
      <etvx_criteria>
        <entry_criteria>
          <criterion>Previous phase completed successfully</criterion>
          <criterion>Required resources available</criterion>
        </entry_criteria>
        <tasks>
          <task>
            <name>Execute {gate_name.lower()} activities</name>
            <description>Complete all deliverables for {gate_name} phase</description>
          </task>
        </tasks>
        <verification_criteria>
          <criterion>All deliverables meet quality standards</criterion>
          <criterion>Phase objectives achieved</criterion>
        </verification_criteria>
        <exit_criteria>
          <criterion>Phase deliverables approved</criterion>
          <criterion>Ready for next phase</criterion>
        </exit_criteria>
      </etvx_criteria>

      <deliverables>
        <deliverable id="{gate_name.lower().replace(' ', '_')}_deliverable" required="true">
          <deliverable_info>
            <name>{gate_name.lower().replace(' ', '_')}_output</name>
            <label>{gate_name} Deliverable</label>
            <description>Key output for {gate_name} phase</description>
            <deliverable_type>text_document</deliverable_type>
          </deliverable_info>
          
          <assessment_rubric>
            <criterion>
              <name>Quality</name>
              <description>Meets professional standards</description>
              <weight>0.4</weight>
            </criterion>
            <criterion>
              <name>Completeness</name>
              <description>All requirements satisfied</description>
              <weight>0.3</weight>
            </criterion>
            <criterion>
              <name>Innovation</name>
              <description>Shows creativity and innovation</description>
              <weight>0.3</weight>
            </criterion>
            <scoring_scale>
              <min_score>0</min_score>
              <max_score>100</max_score>
              <scale_type>percentage</scale_type>
            </scoring_scale>
            <quality_threshold>75</quality_threshold>
          </assessment_rubric>
          
          <ai_prompts>
            <assessment_prompt>As a {use_case['domain']} expert, evaluate this {gate_name.lower()} deliverable for quality, completeness, and innovation in the context of {use_case['purpose']}.</assessment_prompt>
            <mentoring_prompt>Provide expert guidance on improving this {gate_name.lower()} deliverable for a {use_case['context']} project.</mentoring_prompt>
            <validation_prompt>Validate that this deliverable meets the requirements for {gate_name} phase in a {use_case['context']} context.</validation_prompt>
            <domain_context>{use_case['ai_context']}</domain_context>
          </ai_prompts>
        </deliverable>
      </deliverables>
    </gate>

'''
        
        xml_template += '''  </gates>

  <knowledge_base>
    <shared_deliverable>
      <title>Best Practices Template</title>
      <content>Community-shared templates and best practices</content>
      <rating>4.5</rating>
    </shared_deliverable>
  </knowledge_base>

</NexusProject>'''
        
        return xml_template
    
    def create_use_case_index(self, use_cases: List[Dict], output_path: str = "use_cases"):
        """Create an index of all generated use cases"""
        index_data = {
            "total_use_cases": len(use_cases),
            "domains": {},
            "statistics": {
                "by_domain": {},
                "by_complexity": {},
                "by_impact_scale": {},
                "by_collaboration_mode": {}
            },
            "use_cases": use_cases
        }
        
        # Calculate statistics
        for use_case in use_cases:
            domain = use_case['domain']
            index_data["statistics"]["by_domain"][domain] = index_data["statistics"]["by_domain"].get(domain, 0) + 1
            index_data["statistics"]["by_complexity"][str(use_case['complexity_level'])] = index_data["statistics"]["by_complexity"].get(str(use_case['complexity_level']), 0) + 1
            index_data["statistics"]["by_impact_scale"][use_case['impact_scale']] = index_data["statistics"]["by_impact_scale"].get(use_case['impact_scale'], 0) + 1
            index_data["statistics"]["by_collaboration_mode"][use_case['collaboration_mode']] = index_data["statistics"]["by_collaboration_mode"].get(use_case['collaboration_mode'], 0) + 1
        
        # Save index
        index_path = Path(output_path) / "use_case_index.json"
        with open(index_path, 'w', encoding='utf-8') as f:
            json.dump(index_data, f, indent=2, ensure_ascii=False)
        
        print(f"📊 Created use case index at {index_path}")
        return index_path

# Main execution
if __name__ == "__main__":
    print("🌟 NEXUS Universal Use Case Generator")
    print("Generating comprehensive test cases for ultimate dogfooding...")
    
    generator = NexusUseCaseGenerator()
    
    # Generate 500 diverse use cases
    use_cases = generator.generate_use_cases(500)
    
    print(f"✨ Generated {len(use_cases)} diverse use cases across {len(generator.domains)} domains")
    
    # Create XML templates
    output_dir = generator.generate_xml_templates(use_cases)
    
    # Create index
    generator.create_use_case_index(use_cases)
    
    print("🎯 NEXUS Dogfooding Complete!")
    print(f"📁 All files generated in: {output_dir.parent}")
    
    # Show sample statistics
    print("\n📊 Use Case Distribution:")
    domain_counts = {}
    for use_case in use_cases:
        domain = use_case['domain']
        domain_counts[domain] = domain_counts.get(domain, 0) + 1
    
    for domain, count in sorted(domain_counts.items()):
        print(f"  {domain.replace('_', ' ').title()}: {count} cases")