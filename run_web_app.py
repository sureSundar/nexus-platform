#!/usr/bin/env python3
"""
NEXUS Web Application Launcher
Run this script to start the NEXUS web interface
"""

import sys
import subprocess
import os
from pathlib import Path

def check_flask():
    """Check if Flask is installed"""
    try:
        import flask
        print("✅ Flask is available")
        return True
    except ImportError:
        print("❌ Flask not found")
        return False

def install_requirements():
    """Install Flask and other requirements"""
    print("📦 Installing Flask and dependencies...")
    try:
        subprocess.run([sys.executable, "-m", "pip", "install", "flask"], check=True)
        print("✅ Flask installed successfully")
        return True
    except subprocess.CalledProcessError:
        print("❌ Failed to install Flask")
        return False

def start_web_app():
    """Start the NEXUS web application"""
    print("\n🌟 Starting NEXUS Web Application...")
    print("="*50)
    
    # Change to web directory
    web_dir = Path(__file__).parent / "web"
    os.chdir(web_dir)
    
    # Set Flask environment variables
    os.environ["FLASK_APP"] = "app.py"
    os.environ["FLASK_ENV"] = "development"
    os.environ["FLASK_DEBUG"] = "1"
    
    print("🚀 NEXUS Platform will be available at:")
    print("   http://localhost:5000")
    print("   http://127.0.0.1:5000")
    print("\n📱 Features available:")
    print("   • Interactive Dashboard")
    print("   • Project Creation & Management") 
    print("   • 500+ Template Library")
    print("   • AI-Powered Assessment")
    print("   • Collaborative Features")
    print("   • Leaderboards & Competition")
    print("\n⚡ Press Ctrl+C to stop the server")
    print("="*50)
    
    try:
        # Import and run the Flask app
        from app import app
        app.run(debug=True, host='0.0.0.0', port=5000)
    except ImportError as e:
        print(f"❌ Error importing app: {e}")
        print("Make sure you're running from the correct directory")
    except KeyboardInterrupt:
        print("\n\n👋 NEXUS Web Application stopped")
    except Exception as e:
        print(f"❌ Error starting web application: {e}")

def main():
    """Main function"""
    print("🌟 NEXUS Platform Web Application Launcher")
    print("Neural Engineering eXecution Unified System")
    print("="*50)
    
    # Check if Flask is available
    if not check_flask():
        print("📦 Flask is required to run the web application")
        response = input("Install Flask now? (y/n): ").lower().strip()
        
        if response == 'y' or response == 'yes':
            if not install_requirements():
                print("❌ Installation failed. Please install Flask manually:")
                print("   pip install flask")
                return
        else:
            print("❌ Flask is required. Install it with: pip install flask")
            return
    
    # Start the web application
    start_web_app()

if __name__ == "__main__":
    main()