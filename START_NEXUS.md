# 🚀 How to Run NEXUS Platform (Backend + Frontend)

## 🌟 **Complete Guide to Running Your NEXUS Platform**

You have **TWO** options to run NEXUS - choose based on your needs:

---

## 🎯 **Option 1: Full Stack (Backend + Frontend) - RECOMMENDED**

### **Step 1: Install Flask (Backend)**
```bash
# Install Flask for Python web server
sudo apt update
sudo apt install python3-pip
pip3 install flask
```

### **Step 2: Start the Backend Server**
```bash
cd /home/vboxuser/Documents/nexus-platform/web
python3 app.py
```

### **Step 3: Access the Web Application**
Open your web browser and go to:
- **http://localhost:5000**
- **http://127.0.0.1:5000**

### **Features You Get:**
✅ **Full Backend API** - Create, manage, and track projects  
✅ **Data Persistence** - Projects saved as XML/JSON  
✅ **AI Integration** - Ready for Ollama connection  
✅ **Session Management** - Multi-user support  
✅ **Template Integration** - Access to all 500+ templates  
✅ **Interactive Forms** - Actually create and manage projects  

---

## 🎨 **Option 2: Frontend Only (Static HTML) - SIMPLE**

### **Step 1: Open the Static Web App**
```bash
# Navigate to the static web app
cd /home/vboxuser/Documents/nexus-platform/web/static

# Option A: Open in default browser
xdg-open index.html

# Option B: Direct file path
file:///home/vboxuser/Documents/nexus-platform/web/static/index.html
```

### **Features You Get:**
✅ **Beautiful UI** - Complete NEXUS interface  
✅ **Interactive Demo** - Explore all features  
✅ **No Installation** - Works immediately  
✅ **Responsive Design** - Works on all devices  
❌ **No Data Persistence** - Demo mode only  

---

## 🛠️ **Troubleshooting**

### **If Flask Installation Fails:**
```bash
# Try alternative installation methods
sudo apt install python3-flask
# OR
curl https://bootstrap.pypa.io/get-pip.py -o get-pip.py
python3 get-pip.py
pip3 install flask
```

### **If Port 5000 is Busy:**
```bash
# Change port in app.py (line 325)
app.run(debug=True, host='0.0.0.0', port=8080)
# Then access: http://localhost:8080
```

### **If Python Module Errors:**
```bash
# Run with simplified backend (no external dependencies)
cd /home/vboxuser/Documents/nexus-platform/web
python3 -c "
import http.server
import socketserver
import webbrowser
import os

os.chdir('static')
PORT = 8000
Handler = http.server.SimpleHTTPRequestHandler

with socketserver.TCPServer(('', PORT), Handler) as httpd:
    print(f'Serving at http://localhost:{PORT}')
    webbrowser.open(f'http://localhost:{PORT}')
    httpd.serve_forever()
"
```

---

## 🌟 **Recommended Startup Sequence**

### **Full Experience (Backend + Frontend):**
```bash
# Terminal 1: Start Backend
cd /home/vboxuser/Documents/nexus-platform/web
python3 app.py

# Terminal 2: Open Browser (or just manually browse to localhost:5000)
sleep 3 && xdg-open http://localhost:5000
```

### **Quick Demo (Frontend Only):**
```bash
cd /home/vboxuser/Documents/nexus-platform/web/static
xdg-open index.html
```

---

## 📱 **What You'll Experience**

### **🏠 Home Page**
- Professional NEXUS branding
- Feature showcase
- Platform statistics
- Call-to-action buttons

### **📊 Dashboard**
- Project management interface
- Progress tracking
- Statistics and metrics
- Quick actions

### **🚀 Project Creation**
- Domain selection (15+ options)
- Collaboration mode settings
- Interactive form validation
- AI preview (with full backend)

### **📚 Template Library**
- Browse 500+ templates
- Domain filtering
- Template previews
- Use template functionality

### **🤝 Community**
- Leaderboards
- Active collaborations
- Community statistics
- Social features

### **🤖 AI Features** (Full Backend Only)
- Smart assessment
- Domain-specific mentoring
- Progress validation
- Intelligent recommendations

---

## 🎯 **Architecture Overview**

```
NEXUS Platform Architecture:

┌─────────────────┐    ┌──────────────────┐    ┌────────────────┐
│   Frontend      │    │    Backend       │    │   Data Layer   │
│   (HTML/CSS/JS) │◄──►│   (Flask API)    │◄──►│   (XML/JSON)   │
│                 │    │                  │    │                │
│ • User Interface│    │ • REST API       │    │ • 500+ Templates│
│ • Navigation    │    │ • Project CRUD   │    │ • User Projects │
│ • Forms         │    │ • Session Mgmt   │    │ • Configuration │
│ • Interactions  │    │ • AI Integration │    │ • Persistence   │
└─────────────────┘    └──────────────────┘    └────────────────┘
```

---

## 🔥 **Pro Tips**

### **Development Mode:**
```bash
# Enable debug mode for development
export FLASK_ENV=development
export FLASK_DEBUG=1
cd /home/vboxuser/Documents/nexus-platform/web
python3 app.py
```

### **Network Access:**
```bash
# Allow access from other devices on your network
# App runs on 0.0.0.0:5000 by default
# Access from other devices: http://YOUR_IP:5000
```

### **Background Running:**
```bash
# Run backend in background
cd /home/vboxuser/Documents/nexus-platform/web
nohup python3 app.py > nexus.log 2>&1 &
```

---

## 🎉 **You're Ready!**

Choose your preferred method and **experience your complete NEXUS platform!**

- **Full Stack**: `cd web && python3 app.py` → **http://localhost:5000**
- **Quick Demo**: Open `web/static/index.html` in browser

**Your systematic ideation-to-implementation platform is now live!** 🌟