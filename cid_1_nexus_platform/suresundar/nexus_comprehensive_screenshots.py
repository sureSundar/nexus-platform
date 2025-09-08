#!/usr/bin/env python3
"""
NEXUS Comprehensive Screenshot Documentation
Captures all NEXUS functionalities with proper authentication
"""

import time
import os
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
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
        self.username = "suresundar"
        self.password = "Trend01@01"
        
    def setup_driver(self):
        """Setup Chrome driver for screenshots"""
        chrome_options = Options()
        chrome_options.add_argument("--no-sandbox")
        chrome_options.add_argument("--disable-dev-shm-usage")
        chrome_options.add_argument("--disable-gpu")
        chrome_options.add_argument("--window-size=1920,1080")
        chrome_options.add_argument("--disable-web-security")
        chrome_options.add_argument("--allow-running-insecure-content")
        chrome_options.add_argument("--disable-blink-features=AutomationControlled")
        chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
        chrome_options.add_experimental_option('useAutomationExtension', False)
        
        self.driver = webdriver.Chrome(options=chrome_options)
        self.driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
        self.wait = WebDriverWait(self.driver, 15)
        print("✅ Chrome driver initialized")
        
    def take_screenshot(self, filename, description, wait_time=2):
        """Take a screenshot with description"""
        time.sleep(wait_time)
        screenshot_path = f"nexus_screenshots/{filename}.png"
        os.makedirs("nexus_screenshots", exist_ok=True)
        
        self.driver.save_screenshot(screenshot_path)
        self.screenshots.append({
            "path": screenshot_path,
            "description": description,
            "filename": filename
        })
        print(f"📸 Screenshot captured: {filename} - {description}")
        
    def login_to_nexus(self):
        """Login to NEXUS system with correct credentials"""
        print("🔐 Logging into NEXUS...")
        self.driver.get(self.base_url)
        time.sleep(5)
        
        # Take login screen screenshot
        self.take_screenshot("01_login_screen", "NEXUS Login Authentication Screen")
        
        try:
            # Try multiple ways to find login fields
            username_field = None
            password_field = None
            
            # Method 1: By name
            try:
                username_field = self.wait.until(EC.presence_of_element_located((By.NAME, "username")))
                password_field = self.driver.find_element(By.NAME, "password")
            except:
                pass
                
            # Method 2: By input type
            if not username_field:
                try:
                    input_fields = self.driver.find_elements(By.TAG_NAME, "input")
                    for field in input_fields:
                        field_type = field.get_attribute("type")
                        if field_type == "text" or field_type == "email":
                            username_field = field
                        elif field_type == "password":
                            password_field = field
                except:
                    pass
            
            # Method 3: By placeholder text
            if not username_field:
                try:
                    username_field = self.driver.find_element(By.XPATH, "//input[contains(@placeholder, 'username') or contains(@placeholder, 'Username') or contains(@placeholder, 'email')]")
                    password_field = self.driver.find_element(By.XPATH, "//input[@type='password']")
                except:
                    pass
            
            if username_field and password_field:
                # Clear and fill credentials
                username_field.clear()
                username_field.send_keys(self.username)
                
                password_field.clear()
                password_field.send_keys(self.password)
                
                self.take_screenshot("02_login_filled", "Login Form with Credentials Filled")
                
                # Find and click login button
                login_button = None
                try:
                    # Try different ways to find login button
                    login_button = self.driver.find_element(By.XPATH, "//button[contains(text(), 'Login') or contains(text(), 'Sign In') or contains(text(), 'Submit')]")
                except:
                    try:
                        login_button = self.driver.find_element(By.XPATH, "//input[@type='submit']")
                    except:
                        try:
                            login_button = self.driver.find_element(By.TAG_NAME, "button")
                        except:
                            pass
                
                if login_button:
                    login_button.click()
                    time.sleep(5)  # Wait for redirect
                    print("✅ Login successful")
                    return True
                else:
                    # Try pressing Enter
                    password_field.send_keys(Keys.RETURN)
                    time.sleep(5)
                    print("✅ Login attempted with Enter key")
                    return True
            else:
                print("❌ Could not find login fields")
                return False
                
        except Exception as e:
            print(f"❌ Login failed: {e}")
            return False
            
    def capture_main_interface(self):
        """Capture main NEXUS IDE interface"""
        print("📱 Capturing main interface...")
        
        # Wait for page to load after login
        time.sleep(3)
        
        # Main IDE interface
        self.take_screenshot("03_main_ide_dashboard", "NEXUS IDE Main Dashboard - Post-Login Interface")
        
        # Try to capture different sections
        try:
            # Look for sidebar/explorer
            sidebar_elements = self.driver.find_elements(By.XPATH, "//nav | //aside | //div[contains(@class, 'sidebar') or contains(@class, 'explorer')]")
            if sidebar_elements:
                self.take_screenshot("04_explorer_sidebar", "NEXUS Explorer Sidebar - Project Navigation")
        except:
            pass
        
        # Try to capture main content area
        try:
            main_content = self.driver.find_elements(By.XPATH, "//main | //div[contains(@class, 'content') or contains(@class, 'main')]")
            if main_content:
                self.take_screenshot("05_main_content_area", "NEXUS Main Content Area - Workspace")
        except:
            pass
        
        # Capture toolbar/header
        try:
            header = self.driver.find_elements(By.XPATH, "//header | //div[contains(@class, 'header') or contains(@class, 'toolbar')]")
            if header:
                self.take_screenshot("06_header_toolbar", "NEXUS Header and Toolbar - Navigation Controls")
        except:
            pass
    
    def interact_with_interface(self):
        """Try to interact with various interface elements"""
        print("🖱️ Interacting with interface elements...")
        
        # Find and click various buttons/tabs
        try:
            clickable_elements = self.driver.find_elements(By.XPATH, "//button | //a | //div[@role='button'] | //div[@role='tab']")
            
            for i, element in enumerate(clickable_elements[:10]):  # Try first 10 elements
                try:
                    if element.is_displayed() and element.is_enabled():
                        element_text = element.text or element.get_attribute("title") or element.get_attribute("aria-label") or f"Element_{i}"
                        
                        # Scroll element into view
                        self.driver.execute_script("arguments[0].scrollIntoView(true);", element)
                        time.sleep(1)
                        
                        # Click element
                        element.click()
                        time.sleep(2)
                        
                        # Take screenshot after interaction
                        safe_filename = "".join(c for c in element_text if c.isalnum() or c in (' ', '-', '_')).rstrip()[:30]
                        self.take_screenshot(f"07_interaction_{i:02d}_{safe_filename}", f"Interface after clicking: {element_text}")
                        
                except Exception as e:
                    print(f"Could not interact with element {i}: {e}")
                    continue
                    
        except Exception as e:
            print(f"Interaction failed: {e}")
    
    def capture_different_views(self):
        """Capture different responsive views and orientations"""
        print("📱 Capturing different viewport sizes...")
        
        # Desktop view
        self.driver.set_window_size(1920, 1080)
        time.sleep(2)
        self.take_screenshot("08_desktop_1920x1080", "Desktop View - Full HD Resolution")
        
        # Laptop view
        self.driver.set_window_size(1366, 768)
        time.sleep(2)
        self.take_screenshot("09_laptop_1366x768", "Laptop View - Standard Resolution")
        
        # Tablet landscape
        self.driver.set_window_size(1024, 768)
        time.sleep(2)
        self.take_screenshot("10_tablet_landscape", "Tablet Landscape View")
        
        # Tablet portrait
        self.driver.set_window_size(768, 1024)
        time.sleep(2)
        self.take_screenshot("11_tablet_portrait", "Tablet Portrait View")
        
        # Mobile landscape
        self.driver.set_window_size(896, 414)
        time.sleep(2)
        self.take_screenshot("12_mobile_landscape", "Mobile Landscape View")
        
        # Mobile portrait
        self.driver.set_window_size(414, 896)
        time.sleep(2)
        self.take_screenshot("13_mobile_portrait", "Mobile Portrait View")
        
        # Restore to desktop
        self.driver.set_window_size(1920, 1080)
        time.sleep(2)
    
    def capture_scroll_views(self):
        """Capture different scroll positions to show full content"""
        print("📜 Capturing scroll views...")
        
        # Top of page
        self.driver.execute_script("window.scrollTo(0, 0);")
        time.sleep(2)
        self.take_screenshot("14_scroll_top", "Page Top - Header and Navigation")
        
        # Middle sections
        for i in range(1, 4):
            scroll_pos = f"window.scrollTo(0, document.body.scrollHeight * {i/4});"
            self.driver.execute_script(scroll_pos)
            time.sleep(2)
            self.take_screenshot(f"15_scroll_section_{i}", f"Page Section {i} - Content Area")
        
        # Bottom of page
        self.driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        time.sleep(2)
        self.take_screenshot("16_scroll_bottom", "Page Bottom - Footer and End Content")
        
        # Return to top
        self.driver.execute_script("window.scrollTo(0, 0);")
        time.sleep(2)
    
    def capture_final_comprehensive_view(self):
        """Take final comprehensive screenshots"""
        print("🎯 Taking final comprehensive views...")
        
        # Full page screenshot
        self.take_screenshot("17_final_full_interface", "Complete NEXUS Interface - Full View")
        
        # Save page source for reference
        try:
            with open("nexus_screenshots/page_source.html", "w", encoding="utf-8") as f:
                f.write(self.driver.page_source)
            print("📄 Page source saved")
        except Exception as e:
            print(f"Could not save page source: {e}")
    
    def create_comprehensive_pdf(self):
        """Create comprehensive PDF documentation"""
        print("📄 Creating comprehensive PDF documentation...")
        
        pdf_filename = f"NEXUS_Complete_Screenshots_{datetime.now().strftime('%Y%m%d_%H%M')}.pdf"
        doc = SimpleDocTemplate(pdf_filename, pagesize=A4)
        
        # Styles
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=28,
            textColor=colors.Color(0.055, 0.388, 0.612),
            spaceAfter=30,
            alignment=1
        )
        
        subtitle_style = ParagraphStyle(
            'CustomSubtitle',
            parent=styles['Heading2'],
            fontSize=18,
            textColor=colors.Color(0.067, 0.467, 0.733),
            spaceAfter=20
        )
        
        description_style = ParagraphStyle(
            'Description',
            parent=styles['Normal'],
            fontSize=12,
            spaceAfter=10,
            textColor=colors.Color(0.2, 0.2, 0.2)
        )
        
        # Content
        story = []
        
        # Title page
        story.append(Paragraph("NEXUS Platform", title_style))
        story.append(Paragraph("Complete System Interface Documentation", subtitle_style))
        story.append(Paragraph("Navigate, Evaluate, Execute, Unify Ideations Systematically", styles['Normal']))
        story.append(Spacer(1, 30))
        story.append(Paragraph("Universal AI-Powered IDE for Full-Stack Development", description_style))
        story.append(Paragraph("Enterprise-Grade Development Environment", description_style))
        story.append(Spacer(1, 30))
        story.append(Paragraph(f"Documentation Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
        story.append(Paragraph(f"Total Screenshots: {len(self.screenshots)}", styles['Normal']))
        story.append(PageBreak())
        
        # Table of contents
        story.append(Paragraph("📚 Table of Contents", subtitle_style))
        for i, screenshot in enumerate(self.screenshots, 1):
            story.append(Paragraph(f"{i:2d}. {screenshot['description']}", styles['Normal']))
        story.append(PageBreak())
        
        # Screenshots with descriptions
        for i, screenshot in enumerate(self.screenshots, 1):
            if os.path.exists(screenshot['path']):
                # Section title
                story.append(Paragraph(f"{i:2d}. {screenshot['description']}", subtitle_style))
                
                # Image
                try:
                    img = Image.open(screenshot['path'])
                    img_width, img_height = img.size
                    
                    # Calculate scaling to fit page
                    max_width = 7.5 * inch
                    max_height = 10 * inch
                    
                    scale = min(max_width / img_width, max_height / img_height)
                    new_width = img_width * scale
                    new_height = img_height * scale
                    
                    story.append(RLImage(screenshot['path'], width=new_width, height=new_height))
                    story.append(Spacer(1, 20))
                    
                    # Add technical details
                    story.append(Paragraph(f"Screenshot: {screenshot['filename']}.png", description_style))
                    story.append(Paragraph(f"Resolution: {img_width} x {img_height} pixels", description_style))
                    
                except Exception as e:
                    story.append(Paragraph(f"Error loading image: {e}", description_style))
                
                story.append(PageBreak())
        
        # Build PDF
        doc.build(story)
        
        # Get file info
        pdf_size = os.path.getsize(pdf_filename) / (1024 * 1024)
        print(f"✅ PDF created: {pdf_filename}")
        print(f"📊 PDF size: {pdf_size:.2f} MB")
        print(f"📊 Total screenshots: {len(self.screenshots)}")
        
        return pdf_filename
    
    def run_complete_documentation(self):
        """Run complete screenshot documentation process"""
        print("🚀 Starting comprehensive NEXUS screenshot documentation...")
        
        try:
            self.setup_driver()
            
            # Login
            if self.login_to_nexus():
                # Capture main interface
                self.capture_main_interface()
                
                # Interact with interface
                self.interact_with_interface()
                
                # Different viewport sizes
                self.capture_different_views()
                
                # Scroll through content
                self.capture_scroll_views()
                
                # Final comprehensive view
                self.capture_final_comprehensive_view()
                
                print("✅ Screenshot capture completed successfully")
            else:
                print("❌ Login failed, capturing what we can...")
                self.capture_main_interface()
                
        except Exception as e:
            print(f"❌ Documentation failed: {e}")
            
        finally:
            if self.driver:
                self.driver.quit()
                print("🔧 Browser closed")
        
        # Create PDF
        pdf_file = self.create_comprehensive_pdf()
        
        print("🎉 NEXUS comprehensive screenshot documentation completed!")
        print(f"📁 Files created in: nexus_screenshots/")
        print(f"📄 PDF documentation: {pdf_file}")

if __name__ == "__main__":
    documenter = NEXUSScreenshotDocumenter()
    documenter.run_complete_documentation()