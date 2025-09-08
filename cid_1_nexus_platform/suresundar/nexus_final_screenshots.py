#!/usr/bin/env python3
"""
NEXUS Final Screenshot Documentation
Handles alerts and captures complete NEXUS interface
"""

import time
import os
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException, UnexpectedAlertPresentException
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image as RLImage, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors

def create_nexus_documentation():
    # Setup Chrome
    chrome_options = Options()
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--window-size=1920,1080")
    chrome_options.add_argument("--disable-web-security")
    chrome_options.add_argument("--allow-running-insecure-content")
    
    driver = webdriver.Chrome(options=chrome_options)
    wait = WebDriverWait(driver, 10)
    
    screenshots = []
    base_url = "http://localhost:3000"
    username = "suresundar"
    password = "Trend01@01"
    
    def take_screenshot(filename, description):
        """Take screenshot and add to list"""
        screenshot_path = f"final_screenshots/{filename}.png"
        os.makedirs("final_screenshots", exist_ok=True)
        driver.save_screenshot(screenshot_path)
        screenshots.append({
            "path": screenshot_path,
            "description": description,
            "filename": filename
        })
        print(f"📸 {filename}: {description}")
    
    def handle_alerts():
        """Handle any unexpected alerts"""
        try:
            alert = driver.switch_to.alert
            alert_text = alert.text
            print(f"🚨 Alert detected: {alert_text}")
            alert.accept()
            time.sleep(1)
            return True
        except:
            return False
    
    try:
        print("🚀 Starting NEXUS documentation...")
        
        # 1. Load and login
        driver.get(base_url)
        time.sleep(3)
        take_screenshot("01_login_page", "NEXUS Login Page - Authentication Interface")
        
        # Login
        try:
            username_field = wait.until(EC.presence_of_element_located((By.NAME, "username")))
            password_field = driver.find_element(By.NAME, "password")
            
            username_field.send_keys(username)
            password_field.send_keys(password)
            take_screenshot("02_credentials_entered", "Login Credentials Entered")
            
            # Find and click login button
            login_button = driver.find_element(By.XPATH, "//button[contains(text(), 'Login')]")
            login_button.click()
            
            # Handle success alert
            time.sleep(2)
            handle_alerts()
            time.sleep(3)
            
            print("✅ Login successful")
            
        except Exception as e:
            print(f"Login process: {e}")
        
        # 2. Main interface after login
        take_screenshot("03_main_dashboard", "NEXUS Main Dashboard - Post-Login Interface")
        
        # 3. Try to capture specific UI elements
        time.sleep(2)
        
        # Handle any remaining alerts
        handle_alerts()
        
        # 4. Capture explorer/sidebar
        try:
            # Look for refresh button and click it
            refresh_buttons = driver.find_elements(By.XPATH, "//button[contains(@title, 'Refresh') or contains(text(), 'Refresh')]")
            if refresh_buttons:
                refresh_buttons[0].click()
                time.sleep(2)
                handle_alerts()
                take_screenshot("04_after_refresh", "After Clicking Refresh - File System Sync")
        except Exception as e:
            print(f"Refresh interaction: {e}")
        
        # 5. Try to open challenge creator
        try:
            create_buttons = driver.find_elements(By.XPATH, "//button[contains(@title, 'Create') or contains(text(), 'Create')]")
            if create_buttons:
                create_buttons[0].click()
                time.sleep(2)
                handle_alerts()
                take_screenshot("05_challenge_creator", "Challenge Creator Modal - XSD-Driven Development")
                
                # Close modal
                try:
                    close_buttons = driver.find_elements(By.XPATH, "//button[contains(@aria-label, 'close') or contains(text(), 'Close') or contains(text(), '×')]")
                    if close_buttons:
                        close_buttons[0].click()
                        time.sleep(1)
                except:
                    # Press escape
                    driver.find_element(By.TAG_NAME, "body").send_keys(Keys.ESCAPE)
                    time.sleep(1)
        except Exception as e:
            print(f"Create button interaction: {e}")
        
        # 6. Try to access AI features
        try:
            ai_buttons = driver.find_elements(By.XPATH, "//button[contains(@title, 'AI') or contains(text(), 'AI')]")
            if ai_buttons:
                ai_buttons[0].click()
                time.sleep(2)
                handle_alerts()
                take_screenshot("06_ai_features", "AI Integration Panel - Multi-Provider AI System")
        except Exception as e:
            print(f"AI features interaction: {e}")
        
        # 7. Try to access themes
        try:
            theme_buttons = driver.find_elements(By.XPATH, "//button[contains(@title, 'Theme') or contains(text(), 'Theme')]")
            if theme_buttons:
                theme_buttons[0].click()
                time.sleep(2)
                handle_alerts()
                take_screenshot("07_themes", "Theme System - Professional Multi-Theme Interface")
                
                # Close modal
                try:
                    close_buttons = driver.find_elements(By.XPATH, "//button[contains(@aria-label, 'close')]")
                    if close_buttons:
                        close_buttons[0].click()
                        time.sleep(1)
                except:
                    driver.find_element(By.TAG_NAME, "body").send_keys(Keys.ESCAPE)
                    time.sleep(1)
        except Exception as e:
            print(f"Theme interaction: {e}")
        
        # 8. Try to access settings
        try:
            settings_buttons = driver.find_elements(By.XPATH, "//button[contains(@title, 'Settings') or contains(text(), 'Settings')]")
            if settings_buttons:
                settings_buttons[0].click()
                time.sleep(2)
                handle_alerts()
                take_screenshot("08_settings", "IDE Settings - Configuration and Preferences")
        except Exception as e:
            print(f"Settings interaction: {e}")
        
        # 9. Capture different screen sizes
        screen_sizes = [
            (1920, 1080, "09_desktop_fullhd", "Desktop Full HD View"),
            (1366, 768, "10_laptop_standard", "Laptop Standard View"),
            (1024, 768, "11_tablet_landscape", "Tablet Landscape View"),
            (768, 1024, "12_tablet_portrait", "Tablet Portrait View")
        ]
        
        for width, height, filename, description in screen_sizes:
            driver.set_window_size(width, height)
            time.sleep(2)
            handle_alerts()
            take_screenshot(filename, description)
        
        # 10. Return to full size and take final screenshot
        driver.set_window_size(1920, 1080)
        time.sleep(2)
        take_screenshot("13_final_complete_view", "Complete NEXUS Interface - Final Overview")
        
        # 11. Try to capture any challenges in explorer
        try:
            challenge_items = driver.find_elements(By.XPATH, "//div[contains(@class, 'challenge') or contains(text(), 'cid_')]")
            if challenge_items and len(challenge_items) > 0:
                challenge_items[0].click()
                time.sleep(2)
                handle_alerts()
                take_screenshot("14_challenge_viewer", "Challenge Viewer - ETVX Methodology")
        except Exception as e:
            print(f"Challenge viewer: {e}")
        
        print(f"✅ Captured {len(screenshots)} screenshots")
        
    except Exception as e:
        print(f"❌ Error during documentation: {e}")
        
    finally:
        driver.quit()
        print("🔧 Browser closed")
    
    # Create PDF
    print("📄 Creating PDF documentation...")
    
    pdf_filename = f"NEXUS_System_Documentation_{datetime.now().strftime('%Y%m%d_%H%M')}.pdf"
    doc = SimpleDocTemplate(pdf_filename, pagesize=A4)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'Title',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.Color(0.055, 0.388, 0.612),
        spaceAfter=30,
        alignment=1
    )
    
    # Build content
    story = []
    story.append(Paragraph("NEXUS Platform System Documentation", title_style))
    story.append(Paragraph("Universal AI-Powered IDE for Enterprise Development", styles['Heading2']))
    story.append(Spacer(1, 20))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
    story.append(Paragraph(f"Screenshots: {len(screenshots)}", styles['Normal']))
    story.append(PageBreak())
    
    # Add screenshots
    for screenshot in screenshots:
        if os.path.exists(screenshot['path']):
            story.append(Paragraph(screenshot['description'], styles['Heading3']))
            
            # Resize image
            img = Image.open(screenshot['path'])
            img_width, img_height = img.size
            scale = min(7*inch/img_width, 9*inch/img_height)
            
            story.append(RLImage(screenshot['path'], 
                               width=img_width*scale, 
                               height=img_height*scale))
            story.append(Spacer(1, 20))
            story.append(PageBreak())
    
    doc.build(story)
    
    pdf_size = os.path.getsize(pdf_filename) / (1024 * 1024)
    print(f"✅ PDF created: {pdf_filename} ({pdf_size:.2f} MB)")
    print(f"📁 Screenshots saved in: final_screenshots/")
    
    return pdf_filename

if __name__ == "__main__":
    create_nexus_documentation()