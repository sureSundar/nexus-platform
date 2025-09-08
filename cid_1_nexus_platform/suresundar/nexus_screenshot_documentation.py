#!/usr/bin/env python3
"""
NEXUS System Screenshot Documentation Generator
Automatically captures screenshots of all NEXUS functionalities and creates a comprehensive PDF
"""

import time
import os
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image as RLImage, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors

class NEXUSScreenshotDocumenter:
    def __init__(self):
        self.screenshots = []
        self.driver = None
        self.wait = None
        self.base_url = "http://localhost:3000"
        
    def setup_driver(self):
        """Setup Chrome driver for screenshots"""
        chrome_options = Options()
        chrome_options.add_argument("--no-sandbox")
        chrome_options.add_argument("--disable-dev-shm-usage")
        chrome_options.add_argument("--disable-gpu")
        chrome_options.add_argument("--window-size=1920,1080")
        chrome_options.add_argument("--disable-web-security")
        chrome_options.add_argument("--allow-running-insecure-content")
        
        self.driver = webdriver.Chrome(options=chrome_options)
        self.wait = WebDriverWait(self.driver, 10)
        print("✅ Chrome driver initialized")
        
    def take_screenshot(self, filename, description, wait_time=2):
        """Take a screenshot with description"""
        time.sleep(wait_time)
        screenshot_path = f"screenshots/{filename}.png"
        os.makedirs("screenshots", exist_ok=True)
        
        self.driver.save_screenshot(screenshot_path)
        self.screenshots.append({
            "path": screenshot_path,
            "description": description,
            "filename": filename
        })
        print(f"📸 Screenshot captured: {filename} - {description}")
        
    def login_to_nexus(self):
        """Login to NEXUS system"""
        print("🔐 Logging into NEXUS...")
        self.driver.get(self.base_url)
        time.sleep(3)
        
        # Take login screen screenshot
        self.take_screenshot("01_login_screen", "NEXUS Login Authentication Screen")
        
        try:
            # Fill in login credentials
            username_field = self.wait.until(EC.presence_of_element_located((By.NAME, "username")))
            password_field = self.driver.find_element(By.NAME, "password")
            
            username_field.send_keys("suresundar")
            password_field.send_keys("Trend01@01")
            
            self.take_screenshot("02_login_filled", "Login Form with Credentials Filled")
            
            # Click login button
            login_button = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Login')]")
            login_button.click()
            
            time.sleep(3)
            print("✅ Login successful")
            
        except Exception as e:
            print(f"❌ Login failed: {e}")
            
    def capture_main_interface(self):
        """Capture main NEXUS IDE interface"""
        print("📱 Capturing main interface...")
        
        # Main IDE interface
        self.take_screenshot("03_main_ide_interface", "NEXUS IDE Main Interface - Universal Development Environment")
        
        # Explorer panel
        try:
            # Show explorer if hidden
            explorer_button = self.driver.find_element(By.XPATH, "//button[@aria-label='Toggle Explorer']")
            if explorer_button:
                explorer_button.click()
                time.sleep(1)
        except:
            pass
            
        self.take_screenshot("04_explorer_panel", "NEXUS Explorer - Project and Challenge Navigation")
        
        # Click refresh button
        try:
            refresh_button = self.driver.find_element(By.XPATH, "//button[@title='Refresh Challenges from File System']")
            refresh_button.click()
            time.sleep(2)
            self.take_screenshot("05_refresh_functionality", "File System Sync - Refresh Challenges Feature")
        except Exception as e:
            print(f"Refresh button not found: {e}")
        
    def capture_challenge_creation(self):
        """Capture challenge creation workflow"""
        print("🎯 Capturing challenge creation...")
        
        try:
            # Click create challenge button
            create_button = self.driver.find_element(By.XPATH, "//button[@title='Create New Challenge']")
            create_button.click()
            time.sleep(2)
            
            self.take_screenshot("06_challenge_creator_modal", "Challenge Creator - XSD-Driven Challenge Generation")
            
            # Fill in basic challenge details
            try:
                title_field = self.driver.find_element(By.NAME, "title")
                title_field.send_keys("Screenshot Demo Challenge")
                
                description_field = self.driver.find_element(By.NAME, "description")
                description_field.send_keys("Demonstration challenge for screenshot documentation")
                
                self.take_screenshot("07_challenge_form_filled", "Challenge Creation Form - Metadata Entry")
                
                # Click next or submit
                next_button = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Next')]")
                next_button.click()
                time.sleep(2)
                
                self.take_screenshot("08_challenge_gates_selection", "ETVX Gates Selection - Quality Assurance Framework")
                
            except Exception as e:
                print(f"Challenge form interaction failed: {e}")
                
        except Exception as e:
            print(f"Challenge creation failed: {e}")
            
    def capture_ai_features(self):
        """Capture AI integration features"""
        print("🤖 Capturing AI features...")
        
        try:
            # Open AI chat panel
            ai_button = self.driver.find_element(By.XPATH, "//button[@title='🤖 AI Assistant']")
            ai_button.click()
            time.sleep(2)
            
            self.take_screenshot("09_ai_chat_panel", "AI Assistant Panel - Multi-Provider AI Integration")
            
            # AI Synthesizer
            try:
                synthesizer_button = self.driver.find_element(By.XPATH, "//button[@title='🤖 AI Challenge Synthesizer']")
                synthesizer_button.click()
                time.sleep(2)
                
                self.take_screenshot("10_ai_synthesizer", "AI Challenge Synthesizer - Automated Challenge Generation")
                
            except Exception as e:
                print(f"AI Synthesizer not accessible: {e}")
                
        except Exception as e:
            print(f"AI features not accessible: {e}")
            
    def capture_themes_and_settings(self):
        """Capture themes and settings"""
        print("🎨 Capturing themes and settings...")
        
        try:
            # Open themes
            themes_button = self.driver.find_element(By.XPATH, "//button[@title='🎨 Themes']")
            themes_button.click()
            time.sleep(2)
            
            self.take_screenshot("11_themes_modal", "Theme System - Professional Multi-Theme Interface")
            
            # Close themes modal
            close_button = self.driver.find_element(By.XPATH, "//button[@aria-label='Close']")
            close_button.click()
            time.sleep(1)
            
            # Open settings
            settings_button = self.driver.find_element(By.XPATH, "//button[@title='⚙️ IDE Settings']")
            settings_button.click()
            time.sleep(2)
            
            self.take_screenshot("12_settings_modal", "IDE Settings - Configuration and Preferences")
            
        except Exception as e:
            print(f"Themes/Settings not accessible: {e}")
            
    def capture_challenge_viewer(self):
        """Capture challenge viewing and editing"""
        print("📋 Capturing challenge viewer...")
        
        try:
            # Click on an existing challenge
            challenge_item = self.driver.find_element(By.XPATH, "//span[contains(text(), 'NEXUS Platform')]")
            challenge_item.click()
            time.sleep(2)
            
            self.take_screenshot("13_challenge_viewer", "Challenge Viewer - ETVX Methodology Implementation")
            
            # Try to show different tabs/sections
            try:
                gates_tab = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Gates')]")
                gates_tab.click()
                time.sleep(1)
                
                self.take_screenshot("14_gates_execution", "Gates Execution - Quality Control Pipeline")
                
            except Exception as e:
                print(f"Gates tab not found: {e}")
                
        except Exception as e:
            print(f"Challenge viewer not accessible: {e}")
            
    def capture_markdown_editor(self):
        """Capture markdown editing capabilities"""
        print("📝 Capturing markdown editor...")
        
        try:
            # Create markdown document
            markdown_button = self.driver.find_element(By.XPATH, "//button[@title='New Markdown Document']")
            markdown_button.click()
            time.sleep(2)
            
            self.take_screenshot("15_markdown_editor", "Markdown Editor - Documentation and Content Creation")
            
        except Exception as e:
            print(f"Markdown editor not accessible: {e}")
            
    def capture_team_collaboration(self):
        """Capture team collaboration features"""
        print("👥 Capturing team features...")
        
        try:
            # Click teams tab
            teams_button = self.driver.find_element(By.XPATH, "//button[@title='Teams']")
            teams_button.click()
            time.sleep(2)
            
            self.take_screenshot("16_team_collaboration", "Team Collaboration - Multi-User Development Environment")
            
        except Exception as e:
            print(f"Team features not accessible: {e}")
            
    def capture_responsive_design(self):
        """Capture responsive design aspects"""
        print("📱 Capturing responsive design...")
        
        # Resize window to show responsive behavior
        self.driver.set_window_size(1280, 720)
        time.sleep(2)
        self.take_screenshot("17_responsive_medium", "Responsive Design - Medium Screen Layout")
        
        self.driver.set_window_size(768, 1024)
        time.sleep(2)
        self.take_screenshot("18_responsive_tablet", "Responsive Design - Tablet Layout")
        
        # Restore full size
        self.driver.set_window_size(1920, 1080)
        time.sleep(2)
        
    def create_pdf_documentation(self):
        """Create comprehensive PDF documentation"""
        print("📄 Creating PDF documentation...")
        
        # Create PDF
        pdf_filename = f"NEXUS_System_Screenshots_{datetime.now().strftime('%Y%m%d_%H%M')}.pdf"
        doc = SimpleDocTemplate(pdf_filename, pagesize=A4)
        
        # Styles
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.Color(0.055, 0.388, 0.612),  # NEXUS blue
            spaceAfter=30,
            alignment=1  # Center
        )
        
        subtitle_style = ParagraphStyle(
            'CustomSubtitle',
            parent=styles['Heading2'],
            fontSize=16,
            textColor=colors.Color(0.067, 0.467, 0.733),  # NEXUS light blue
            spaceAfter=20
        )
        
        # Content
        story = []
        
        # Title page
        story.append(Paragraph("NEXUS Platform", title_style))
        story.append(Paragraph("Complete System Documentation", subtitle_style))
        story.append(Paragraph("Navigate, Evaluate, Execute, Unify Ideations Systematically", styles['Normal']))
        story.append(Spacer(1, 20))
        story.append(Paragraph(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
        story.append(PageBreak())
        
        # Table of contents
        story.append(Paragraph("Table of Contents", subtitle_style))
        for i, screenshot in enumerate(self.screenshots, 1):
            story.append(Paragraph(f"{i}. {screenshot['description']}", styles['Normal']))
        story.append(PageBreak())
        
        # Screenshots
        for screenshot in self.screenshots:
            if os.path.exists(screenshot['path']):
                story.append(Paragraph(screenshot['description'], subtitle_style))
                
                # Resize image to fit page
                img = Image.open(screenshot['path'])
                img_width, img_height = img.size
                max_width = 7 * inch
                max_height = 9 * inch
                
                scale = min(max_width / img_width, max_height / img_height)
                new_width = img_width * scale
                new_height = img_height * scale
                
                story.append(RLImage(screenshot['path'], width=new_width, height=new_height))
                story.append(Spacer(1, 20))
                story.append(PageBreak())
        
        # Build PDF
        doc.build(story)
        print(f"✅ PDF created: {pdf_filename}")
        
        # File size info
        pdf_size = os.path.getsize(pdf_filename) / (1024 * 1024)  # MB
        print(f"📊 PDF size: {pdf_size:.2f} MB")
        print(f"📊 Total screenshots: {len(self.screenshots)}")
        
    def run_full_documentation(self):
        """Run complete screenshot documentation process"""
        print("🚀 Starting NEXUS screenshot documentation...")
        
        try:
            self.setup_driver()
            self.login_to_nexus()
            self.capture_main_interface()
            self.capture_challenge_creation()
            self.capture_ai_features()
            self.capture_themes_and_settings()
            self.capture_challenge_viewer()
            self.capture_markdown_editor()
            self.capture_team_collaboration()
            self.capture_responsive_design()
            
            print("✅ Screenshot capture completed")
            
        except Exception as e:
            print(f"❌ Documentation failed: {e}")
            
        finally:
            if self.driver:
                self.driver.quit()
                print("🔧 Browser closed")
                
        # Create PDF
        self.create_pdf_documentation()
        
        print("🎉 NEXUS screenshot documentation completed!")

if __name__ == "__main__":
    documenter = NEXUSScreenshotDocumenter()
    documenter.run_full_documentation()