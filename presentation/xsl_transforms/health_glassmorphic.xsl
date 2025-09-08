<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" 
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:nexus="http://nexus.platform/universal">

<!-- Health Domain Glassmorphic XSL Transformation -->
<!-- Converts Health XML to immersive glassmorphic HTML experience -->

<xsl:output method="html" indent="yes" doctype-system="about:legacy-compat"/>

<xsl:template match="/">
    <html lang="en">
    <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>🏥 <xsl:value-of select="//nexus:metadata/nexus:title"/> | NEXUS Health</title>
        
        <!-- Google Fonts -->
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&amp;family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&amp;display=swap" rel="stylesheet"/>
        <link href="https://cdn.jsdelivr.net/npm/lucide@latest/dist/umd/lucide.js" rel="stylesheet"/>
        
        <style>
            /* Health Domain Glassmorphic Design System */
            :root {
                /* Health-specific Color Palette */
                --health-primary: #10b981;
                --health-primary-light: #34d399;
                --health-primary-dark: #059669;
                --health-secondary: #06b6d4;
                --health-accent: #f59e0b;
                --health-success: #22c55e;
                --health-warning: #f97316;
                --health-danger: #ef4444;
                
                /* Glassmorphic Background */
                --glass-bg: rgba(255, 255, 255, 0.15);
                --glass-border: rgba(255, 255, 255, 0.2);
                --glass-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
                --glass-backdrop: blur(8px);
                
                /* Health Gradient */
                --health-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                --health-mesh-1: radial-gradient(circle at 25% 25%, rgba(16, 185, 129, 0.8) 0%, transparent 50%);
                --health-mesh-2: radial-gradient(circle at 75% 25%, rgba(6, 182, 212, 0.6) 0%, transparent 50%);
                --health-mesh-3: radial-gradient(circle at 25% 75%, rgba(245, 158, 11, 0.4) 0%, transparent 50%);
                --health-mesh-4: radial-gradient(circle at 75% 75%, rgba(139, 92, 246, 0.3) 0%, transparent 50%);
                
                /* Typography */
                --font-primary: 'Plus Jakarta Sans', system-ui, sans-serif;
                --font-secondary: 'Inter', system-ui, sans-serif;
            }
            
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: var(--font-primary);
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                position: relative;
                overflow-x: hidden;
                color: white;
            }
            
            /* Animated Background Mesh */
            .background-mesh {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -1;
                background: 
                    var(--health-mesh-1),
                    var(--health-mesh-2),
                    var(--health-mesh-3),
                    var(--health-mesh-4);
                animation: meshFloat 20s ease-in-out infinite alternate;
            }
            
            @keyframes meshFloat {
                0% { transform: rotate(0deg) scale(1); }
                50% { transform: rotate(180deg) scale(1.1); }
                100% { transform: rotate(360deg) scale(1); }
            }
            
            /* Floating Particles */
            .particles {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -1;
                pointer-events: none;
            }
            
            .particle {
                position: absolute;
                width: 4px;
                height: 4px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                animation: float 8s infinite ease-in-out;
            }
            
            .particle:nth-child(1) { top: 10%; left: 10%; animation-delay: 0s; }
            .particle:nth-child(2) { top: 20%; left: 80%; animation-delay: 1s; }
            .particle:nth-child(3) { top: 60%; left: 30%; animation-delay: 2s; }
            .particle:nth-child(4) { top: 80%; left: 70%; animation-delay: 3s; }
            .particle:nth-child(5) { top: 40%; left: 20%; animation-delay: 4s; }
            
            @keyframes float {
                0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 1; }
                50% { transform: translateY(-20px) rotate(180deg); opacity: 0.5; }
            }
            
            /* Glassmorphic Components */
            .glass-card {
                background: var(--glass-bg);
                backdrop-filter: var(--glass-backdrop);
                border: 1px solid var(--glass-border);
                border-radius: 20px;
                box-shadow: var(--glass-shadow);
                position: relative;
                overflow: hidden;
            }
            
            .glass-card::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 1px;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
                z-index: 1;
            }
            
            /* Hero Section */
            .hero-section {
                padding: 4rem 2rem;
                text-align: center;
                position: relative;
                z-index: 2;
            }
            
            .health-icon {
                font-size: 4rem;
                margin-bottom: 1rem;
                display: block;
                text-shadow: 0 0 20px rgba(16, 185, 129, 0.5);
                animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.1); }
            }
            
            .project-title {
                font-size: clamp(2.5rem, 5vw, 4rem);
                font-weight: 800;
                margin-bottom: 1rem;
                background: linear-gradient(45deg, var(--health-primary-light), white, var(--health-secondary));
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
                text-shadow: 0 0 30px rgba(16, 185, 129, 0.3);
            }
            
            .project-description {
                font-size: 1.2rem;
                margin-bottom: 2rem;
                max-width: 600px;
                margin-left: auto;
                margin-right: auto;
                opacity: 0.9;
                line-height: 1.6;
            }
            
            /* Metrics Dashboard */
            .metrics-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 0 2rem;
                margin-bottom: 4rem;
            }
            
            .metrics-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 2rem;
                margin-bottom: 3rem;
            }
            
            .metric-card {
                padding: 2rem;
                text-align: center;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                cursor: pointer;
            }
            
            .metric-card:hover {
                transform: translateY(-10px);
                box-shadow: 0 20px 40px 0 rgba(31, 38, 135, 0.5);
            }
            
            .metric-icon {
                font-size: 3rem;
                margin-bottom: 1rem;
                display: block;
                filter: drop-shadow(0 0 10px currentColor);
            }
            
            .metric-value {
                font-size: 3rem;
                font-weight: 900;
                margin-bottom: 0.5rem;
                color: var(--health-primary-light);
                text-shadow: 0 0 20px rgba(16, 185, 129, 0.5);
            }
            
            .metric-label {
                font-size: 0.9rem;
                opacity: 0.8;
                text-transform: uppercase;
                letter-spacing: 2px;
                font-weight: 600;
            }
            
            /* Project Overview */
            .overview-section {
                max-width: 1000px;
                margin: 0 auto;
                padding: 0 2rem;
                margin-bottom: 4rem;
            }
            
            .overview-card {
                padding: 3rem;
                border-radius: 30px;
            }
            
            .overview-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 2rem;
                margin: 2rem 0;
            }
            
            .overview-item {
                text-align: center;
                padding: 1.5rem;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 15px;
                border: 1px solid rgba(255, 255, 255, 0.1);
            }
            
            .overview-label {
                font-size: 0.8rem;
                opacity: 0.7;
                text-transform: uppercase;
                letter-spacing: 1px;
                margin-bottom: 0.5rem;
            }
            
            .overview-value {
                font-size: 1.2rem;
                font-weight: 700;
                color: var(--health-primary-light);
            }
            
            /* Tags */
            .tags-container {
                margin-top: 2rem;
            }
            
            .tags-grid {
                display: flex;
                flex-wrap: wrap;
                gap: 1rem;
                justify-content: center;
                margin-top: 1rem;
            }
            
            .tag {
                padding: 0.5rem 1.2rem;
                background: rgba(16, 185, 129, 0.2);
                border: 1px solid rgba(16, 185, 129, 0.3);
                border-radius: 50px;
                font-size: 0.9rem;
                font-weight: 500;
                backdrop-filter: blur(4px);
                transition: all 0.3s ease;
            }
            
            .tag:hover {
                background: rgba(16, 185, 129, 0.3);
                transform: scale(1.05);
            }
            
            /* Gates Timeline */
            .gates-section {
                max-width: 1200px;
                margin: 0 auto;
                padding: 0 2rem;
                margin-bottom: 4rem;
            }
            
            .section-title {
                text-align: center;
                font-size: 2.5rem;
                font-weight: 800;
                margin-bottom: 3rem;
                color: white;
                position: relative;
            }
            
            .section-title::after {
                content: '';
                position: absolute;
                bottom: -10px;
                left: 50%;
                transform: translateX(-50%);
                width: 100px;
                height: 3px;
                background: var(--health-primary);
                border-radius: 2px;
                box-shadow: 0 0 10px var(--health-primary);
            }
            
            .gates-timeline {
                position: relative;
            }
            
            .gates-timeline::before {
                content: '';
                position: absolute;
                left: 50%;
                top: 0;
                bottom: 0;
                width: 3px;
                background: linear-gradient(to bottom, var(--health-primary), var(--health-secondary));
                transform: translateX(-50%);
                border-radius: 2px;
                box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
            }
            
            .gate-card {
                position: relative;
                margin-bottom: 4rem;
                padding: 2.5rem;
                border-radius: 25px;
                transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .gate-card:nth-child(odd) {
                margin-left: auto;
                margin-right: 0;
                width: calc(50% - 3rem);
                transform: translateX(-2rem);
            }
            
            .gate-card:nth-child(even) {
                margin-left: 0;
                margin-right: auto;
                width: calc(50% - 3rem);
                transform: translateX(2rem);
            }
            
            .gate-card:hover {
                transform: translateY(-10px) scale(1.02);
                box-shadow: 0 25px 50px 0 rgba(31, 38, 135, 0.6);
            }
            
            .gate-number {
                position: absolute;
                top: 50%;
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, var(--health-primary), var(--health-secondary));
                border: 4px solid white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                font-weight: 900;
                color: white;
                box-shadow: 0 10px 20px rgba(16, 185, 129, 0.4);
                z-index: 10;
            }
            
            .gate-card:nth-child(odd) .gate-number {
                right: -30px;
                transform: translateY(-50%);
            }
            
            .gate-card:nth-child(even) .gate-number {
                left: -30px;
                transform: translateY(-50%);
            }
            
            .gate-header {
                margin-bottom: 2rem;
            }
            
            .gate-title {
                font-size: 1.8rem;
                font-weight: 700;
                margin-bottom: 0.5rem;
                color: var(--health-primary-light);
            }
            
            .gate-phase {
                display: inline-block;
                padding: 0.3rem 1rem;
                background: rgba(16, 185, 129, 0.2);
                border: 1px solid rgba(16, 185, 129, 0.3);
                border-radius: 20px;
                font-size: 0.8rem;
                text-transform: uppercase;
                letter-spacing: 1px;
                font-weight: 600;
                margin-bottom: 1rem;
            }
            
            .gate-description {
                font-size: 1rem;
                line-height: 1.6;
                opacity: 0.9;
                margin-bottom: 2rem;
            }
            
            /* Deliverables */
            .deliverables-section {
                margin-top: 2rem;
            }
            
            .deliverables-title {
                font-size: 1.2rem;
                font-weight: 600;
                margin-bottom: 1rem;
                color: var(--health-primary-light);
            }
            
            .deliverable-item {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 1.5rem;
                margin-bottom: 1rem;
                transition: all 0.3s ease;
            }
            
            .deliverable-item:hover {
                background: rgba(255, 255, 255, 0.15);
                transform: translateX(10px);
            }
            
            .deliverable-name {
                font-weight: 600;
                margin-bottom: 0.5rem;
                font-size: 1rem;
            }
            
            .deliverable-description {
                font-size: 0.9rem;
                opacity: 0.8;
                line-height: 1.5;
            }
            
            .required-badge {
                display: inline-block;
                background: var(--health-warning);
                color: white;
                padding: 0.2rem 0.6rem;
                border-radius: 10px;
                font-size: 0.7rem;
                font-weight: 600;
                text-transform: uppercase;
                margin-left: 0.5rem;
            }
            
            /* Success Criteria */
            .success-section {
                max-width: 1000px;
                margin: 0 auto;
                padding: 0 2rem;
                margin-bottom: 4rem;
            }
            
            .success-card {
                padding: 3rem;
                border-radius: 30px;
                text-align: center;
            }
            
            .criteria-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 1.5rem;
                margin-top: 2rem;
            }
            
            .criterion-item {
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 15px;
                padding: 1.5rem;
                transition: all 0.3s ease;
            }
            
            .criterion-item:hover {
                background: rgba(16, 185, 129, 0.2);
                transform: translateY(-5px);
            }
            
            .criterion-icon {
                font-size: 2rem;
                margin-bottom: 1rem;
                display: block;
                color: var(--health-primary-light);
            }
            
            .criterion-text {
                font-weight: 500;
                line-height: 1.4;
            }
            
            /* Responsive Design */
            @media (max-width: 768px) {
                .gates-timeline::before {
                    left: 2rem;
                }
                
                .gate-card:nth-child(odd),
                .gate-card:nth-child(even) {
                    width: 100%;
                    margin-left: 0;
                    margin-right: 0;
                    transform: translateX(3rem);
                    margin-bottom: 3rem;
                }
                
                .gate-card:nth-child(odd) .gate-number,
                .gate-card:nth-child(even) .gate-number {
                    left: -30px;
                    right: auto;
                }
                
                .hero-section {
                    padding: 3rem 1rem;
                }
                
                .metrics-grid {
                    grid-template-columns: 1fr;
                    gap: 1rem;
                }
            }
            
            /* Loading Animation */
            .fade-in {
                animation: fadeInUp 0.8s ease-out;
            }
            
            .slide-in-left {
                animation: slideInLeft 0.6s ease-out;
            }
            
            .slide-in-right {
                animation: slideInRight 0.6s ease-out;
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes slideInLeft {
                from {
                    opacity: 0;
                    transform: translateX(-50px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(50px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
        </style>
    </head>
    <body>
        <!-- Animated Background -->
        <div class="background-mesh"></div>
        <div class="particles">
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
            <div class="particle"></div>
        </div>
        
        <!-- Hero Section -->
        <div class="hero-section fade-in">
            <span class="health-icon">💪</span>
            <h1 class="project-title">
                <xsl:value-of select="//nexus:metadata/nexus:title"/>
            </h1>
            <p class="project-description">
                <xsl:value-of select="//nexus:metadata/nexus:description"/>
            </p>
        </div>
        
        <!-- Key Metrics -->
        <div class="metrics-container fade-in">
            <div class="metrics-grid">
                <div class="metric-card glass-card">
                    <span class="metric-icon">🎯</span>
                    <div class="metric-value">
                        <xsl:value-of select="count(//nexus:gates/nexus:gate)"/>
                    </div>
                    <div class="metric-label">Health Gates</div>
                </div>
                
                <div class="metric-card glass-card">
                    <span class="metric-icon">📋</span>
                    <div class="metric-value">
                        <xsl:value-of select="count(//nexus:deliverables/nexus:deliverable)"/>
                    </div>
                    <div class="metric-label">Deliverables</div>
                </div>
                
                <div class="metric-card glass-card">
                    <span class="metric-icon">⚡</span>
                    <div class="metric-value">
                        <xsl:value-of select="//nexus:domain/nexus:complexity_level"/>/10
                    </div>
                    <div class="metric-label">Complexity</div>
                </div>
                
                <div class="metric-card glass-card">
                    <span class="metric-icon">⏱️</span>
                    <div class="metric-value">
                        <xsl:choose>
                            <xsl:when test="//nexus:domain/nexus:time_horizon = 'short'">⚡</xsl:when>
                            <xsl:when test="//nexus:domain/nexus:time_horizon = 'medium'">📅</xsl:when>
                            <xsl:when test="//nexus:domain/nexus:time_horizon = 'long'">🎯</xsl:when>
                            <xsl:otherwise>🔄</xsl:otherwise>
                        </xsl:choose>
                    </div>
                    <div class="metric-label">
                        <xsl:value-of select="//nexus:domain/nexus:time_horizon"/> Term
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Project Overview -->
        <div class="overview-section fade-in">
            <div class="overview-card glass-card">
                <h2 class="section-title">Project Overview</h2>
                <div class="overview-grid">
                    <div class="overview-item">
                        <div class="overview-label">Impact Scale</div>
                        <div class="overview-value">
                            <xsl:value-of select="//nexus:domain/nexus:impact_scale"/>
                        </div>
                    </div>
                    <div class="overview-item">
                        <div class="overview-label">Collaboration</div>
                        <div class="overview-value">
                            <xsl:value-of select="//nexus:collaboration/nexus:mode"/>
                        </div>
                    </div>
                    <div class="overview-item">
                        <div class="overview-label">Status</div>
                        <div class="overview-value">
                            <xsl:value-of select="//nexus:metadata/nexus:status"/>
                        </div>
                    </div>
                    <div class="overview-item">
                        <div class="overview-label">Team Size</div>
                        <div class="overview-value">
                            <xsl:value-of select="//nexus:domain/nexus:resource_requirements/nexus:human_resources"/>
                        </div>
                    </div>
                </div>
                
                <!-- Tags -->
                <div class="tags-container">
                    <div class="tags-grid">
                        <xsl:for-each select="//nexus:metadata/nexus:tags/nexus:tag">
                            <span class="tag">
                                <xsl:value-of select="."/>
                            </span>
                        </xsl:for-each>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Success Criteria -->
        <xsl:if test="//nexus:domain/nexus:success_criteria">
            <div class="success-section fade-in">
                <div class="success-card glass-card">
                    <h2 class="section-title">Success Criteria</h2>
                    <div class="criteria-grid">
                        <xsl:for-each select="//nexus:domain/nexus:success_criteria/nexus:criterion">
                            <div class="criterion-item">
                                <span class="criterion-icon">✨</span>
                                <div class="criterion-text">
                                    <xsl:value-of select="."/>
                                </div>
                            </div>
                        </xsl:for-each>
                    </div>
                </div>
            </div>
        </xsl:if>
        
        <!-- Gates Timeline -->
        <div class="gates-section">
            <h2 class="section-title">Health Journey Gates</h2>
            <div class="gates-timeline">
                <xsl:for-each select="//nexus:gates/nexus:gate">
                    <div class="gate-card glass-card">
                        <xsl:attribute name="class">
                            gate-card glass-card
                            <xsl:choose>
                                <xsl:when test="position() mod 2 = 1"> slide-in-left</xsl:when>
                                <xsl:otherwise> slide-in-right</xsl:otherwise>
                            </xsl:choose>
                        </xsl:attribute>
                        
                        <div class="gate-number">
                            <xsl:value-of select="@sequence"/>
                        </div>
                        
                        <div class="gate-header">
                            <div class="gate-phase">
                                <xsl:value-of select="nexus:gate_info/nexus:phase"/>
                            </div>
                            <h3 class="gate-title">
                                <xsl:value-of select="nexus:gate_info/nexus:name"/>
                            </h3>
                            <p class="gate-description">
                                <xsl:value-of select="nexus:gate_info/nexus:description"/>
                            </p>
                        </div>
                        
                        <!-- Deliverables -->
                        <xsl:if test="nexus:deliverables/nexus:deliverable">
                            <div class="deliverables-section">
                                <h4 class="deliverables-title">Key Deliverables</h4>
                                <xsl:for-each select="nexus:deliverables/nexus:deliverable">
                                    <div class="deliverable-item">
                                        <div class="deliverable-name">
                                            📄 <xsl:value-of select="nexus:deliverable_info/nexus:label"/>
                                            <xsl:if test="@required = 'true'">
                                                <span class="required-badge">Required</span>
                                            </xsl:if>
                                        </div>
                                        <div class="deliverable-description">
                                            <xsl:value-of select="nexus:deliverable_info/nexus:description"/>
                                        </div>
                                    </div>
                                </xsl:for-each>
                            </div>
                        </xsl:if>
                    </div>
                </xsl:for-each>
            </div>
        </div>
        
        <script>
        <![CDATA[
            document.addEventListener('DOMContentLoaded', function() {
                // Staggered animations
                const cards = document.querySelectorAll('.gate-card');
                cards.forEach((card, index) => {
                    card.style.animationDelay = `${index * 0.2}s`;
                });
                
                // Interactive hover effects
                const glassCards = document.querySelectorAll('.glass-card');
                glassCards.forEach(card => {
                    card.addEventListener('mouseenter', function() {
                        this.style.transform += ' scale(1.02)';
                        this.style.boxShadow = '0 25px 50px 0 rgba(31, 38, 135, 0.6)';
                    });
                    
                    card.addEventListener('mouseleave', function() {
                        this.style.transform = this.style.transform.replace(' scale(1.02)', '');
                        this.style.boxShadow = '0 8px 32px 0 rgba(31, 38, 135, 0.37)';
                    });
                });
                
                // Parallax scrolling effect
                window.addEventListener('scroll', function() {
                    const scrolled = window.pageYOffset;
                    const mesh = document.querySelector('.background-mesh');
                    mesh.style.transform = `translateY(${scrolled * 0.5}px)`;
                    
                    const particles = document.querySelectorAll('.particle');
                    particles.forEach((particle, index) => {
                        const speed = (index + 1) * 0.3;
                        particle.style.transform = `translateY(${scrolled * speed}px)`;
                    });
                });
            });
        ]]>
        </script>
    </body>
    </html>
</xsl:template>

</xsl:stylesheet>