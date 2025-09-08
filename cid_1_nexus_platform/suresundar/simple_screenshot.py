#!/usr/bin/env python3
"""
Simple NEXUS Screenshot Capture
Takes comprehensive screenshots of the NEXUS interface for documentation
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

def setup_driver():
    """Setup Chrome driver for screenshots"""
    chrome_options = Options()
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--window-size=1920,1080")
    chrome_options.add_argument("--disable-web-security")
    chrome_options.add_argument("--allow-running-insecure-content")
    
    driver = webdriver.Chrome(options=chrome_options)
    return driver

def take_full_page_screenshots():
    """Take comprehensive screenshots of NEXUS"""
    driver = setup_driver()
    base_url = "http://localhost:3000"
    
    screenshots_dir = "comprehensive_screenshots"
    os.makedirs(screenshots_dir, exist_ok=True)
    
    try:
        print("🚀 Starting comprehensive NEXUS screenshot capture...")
        
        # Load main page
        driver.get(base_url)
        time.sleep(5)  # Wait for full load
        
        # Screenshot 1: Initial page/login
        driver.save_screenshot(f"{screenshots_dir}/01_nexus_landing_page.png")
        print("📸 Captured: Landing/Login page")
        
        # Try to interact with different parts of the interface
        try:
            # Look for any visible buttons or interactive elements
            buttons = driver.find_elements(By.TAG_NAME, "button")
            if len(buttons) > 0:
                print(f"Found {len(buttons)} buttons on the page")
                
                # Click first visible button that might be login/enter
                for button in buttons[:3]:  # Try first 3 buttons
                    try:
                        if button.is_displayed() and button.is_enabled():
                            button_text = button.text
                            print(f"Trying to click button: {button_text}")
                            button.click()
                            time.sleep(3)
                            
                            # Take screenshot after interaction
                            driver.save_screenshot(f"{screenshots_dir}/02_after_button_click_{button_text.replace(' ', '_')}.png")
                            print(f"📸 Captured: After clicking {button_text}")
                            break
                    except Exception as e:
                        print(f"Button click failed: {e}")
                        continue
        except Exception as e:
            print(f"Button interaction failed: {e}")
        
        # Take screenshot of current state
        driver.save_screenshot(f"{screenshots_dir}/03_main_interface.png")
        print("📸 Captured: Main interface")
        
        # Try scrolling to capture more content
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight/3);")
        time.sleep(2)
        driver.save_screenshot(f"{screenshots_dir}/04_scrolled_view_1.png")
        print("📸 Captured: Scrolled view 1")
        
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight/2);")
        time.sleep(2)
        driver.save_screenshot(f"{screenshots_dir}/05_scrolled_view_2.png")
        print("📸 Captured: Scrolled view 2")
        
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        time.sleep(2)
        driver.save_screenshot(f"{screenshots_dir}/06_bottom_view.png")
        print("📸 Captured: Bottom view")
        
        # Scroll back to top
        driver.execute_script("window.scrollTo(0, 0);")
        time.sleep(2)
        
        # Try different window sizes
        driver.set_window_size(1280, 720)
        time.sleep(2)
        driver.save_screenshot(f"{screenshots_dir}/07_responsive_1280x720.png")
        print("📸 Captured: 1280x720 responsive view")
        
        driver.set_window_size(1024, 768)
        time.sleep(2)
        driver.save_screenshot(f"{screenshots_dir}/08_responsive_1024x768.png")
        print("📸 Captured: 1024x768 responsive view")
        
        driver.set_window_size(768, 1024)
        time.sleep(2)
        driver.save_screenshot(f"{screenshots_dir}/09_tablet_view.png")
        print("📸 Captured: Tablet view")
        
        # Restore window size
        driver.set_window_size(1920, 1080)
        time.sleep(2)
        
        # Take a final full screenshot
        driver.save_screenshot(f"{screenshots_dir}/10_final_full_view.png")
        print("📸 Captured: Final full view")
        
        # Get page source for additional context
        with open(f"{screenshots_dir}/page_source.html", "w", encoding="utf-8") as f:
            f.write(driver.page_source)
        print("📄 Saved page source HTML")
        
    except Exception as e:
        print(f"❌ Screenshot capture failed: {e}")
        
    finally:
        driver.quit()
        print("🔧 Browser closed")
    
    # List all captured screenshots
    screenshots = [f for f in os.listdir(screenshots_dir) if f.endswith('.png')]
    print(f"\n✅ Capture completed! {len(screenshots)} screenshots saved:")
    for screenshot in sorted(screenshots):
        size = os.path.getsize(os.path.join(screenshots_dir, screenshot)) / 1024  # KB
        print(f"  - {screenshot} ({size:.1f} KB)")

if __name__ == "__main__":
    take_full_page_screenshots()