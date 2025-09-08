<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" 
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:nexus="http://nexus.platform/universal">

<!-- Business Domain Executive XSL Transformation -->
<!-- Converts Business XML to professional executive dashboard -->

<xsl:output method="html" indent="yes" doctype-system="about:legacy-compat"/>

<xsl:template match="/">
    <html lang="en">
    <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>📊 <xsl:value-of select="//nexus:metadata/nexus:title"/> | NEXUS Business</title>
        
        <!-- Google Fonts -->
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&amp;family=Playfair+Display:wght@400;500;600;700;800;900&amp;display=swap" rel="stylesheet"/>
        
        <style>
            /* Business Executive Design System */
            :root {
                /* Business Color Palette */
                --business-primary: #1e40af;
                --business-secondary: #dc2626;
                --business-accent: #059669;
                --business-warning: #d97706;
                --business-gold: #ca8a04;
                --business-platinum: #64748b;
                
                /* Professional Gradients */
                --business-gradient-primary: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
                --business-gradient-secondary: linear-gradient(135deg, #991b1b 0%, #dc2626 100%);
                --business-gradient-accent: linear-gradient(135deg, #065f46 0%, #10b981 100%);
                
                /* Neutral Palette */
                --neutral-50: #f8fafc;
                --neutral-100: #f1f5f9;
                --neutral-200: #e2e8f0;
                --neutral-300: #cbd5e1;
                --neutral-400: #94a3b8;
                --neutral-500: #64748b;
                --neutral-600: #475569;
                --neutral-700: #334155;
                --neutral-800: #1e293b;
                --neutral-900: #0f172a;
                
                /* Glass Effects */
                --glass-bg: rgba(255, 255, 255, 0.95);
                --glass-border: rgba(30, 64, 175, 0.2);
                --glass-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                
                /* Typography */
                --font-primary: 'Inter', system-ui, sans-serif;
                --font-display: 'Playfair Display', serif;
            }
            
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: var(--font-primary);
                background: linear-gradient(135deg, var(--neutral-50) 0%, var(--neutral-100) 100%);
                color: var(--neutral-800);
                line-height: 1.6;
                min-height: 100vh;
            }
            
            /* Executive Header */
            .executive-header {
                background: var(--business-gradient-primary);
                color: white;
                padding: 4rem 2rem;
                position: relative;
                overflow: hidden;
            }
            
            .executive-header::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: url('data:image/svg+xml,&lt;svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"&gt;&lt;defs&gt;&lt;pattern id="executive-grid" width="20" height="20" patternUnits="userSpaceOnUse"&gt;&lt;path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" stroke-width="0.5" opacity="0.1"/&gt;&lt;/pattern&gt;&lt;/defs&gt;&lt;rect width="100" height="100" fill="url(%23executive-grid)"/&gt;&lt;/svg&gt;');
                z-index: 1;
            }
            
            .executive-content {
                position: relative;
                z-index: 2;
                max-width: 1200px;
                margin: 0 auto;
                text-align: center;
            }
            
            .business-logo {
                font-size: 4rem;
                margin-bottom: 1rem;
                display: block;
                filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
            }
            
            .executive-title {
                font-family: var(--font-display);
                font-size: clamp(2.5rem, 5vw, 4rem);
                font-weight: 700;
                margin-bottom: 1rem;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
            }
            
            .executive-subtitle {
                font-size: 1.25rem;
                opacity: 0.95;
                font-weight: 400;
                max-width: 600px;
                margin: 0 auto;
            }
            
            .executive-badge {
                display: inline-block;
                background: rgba(255, 255, 255, 0.2);
                padding: 0.5rem 1.5rem;
                border-radius: 50px;
                margin-top: 2rem;
                border: 1px solid rgba(255, 255, 255, 0.3);
                backdrop-filter: blur(10px);
            }
            
            /* Executive Dashboard */
            .dashboard-container {
                max-width: 1400px;
                margin: -2rem auto 0;
                padding: 0 2rem;
                position: relative;
                z-index: 10;
            }
            
            /* KPI Cards */
            .kpi-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 2rem;
                margin-bottom: 3rem;
            }
            
            .kpi-card {
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 20px;
                padding: 2rem;
                box-shadow: var(--glass-shadow);
                text-align: center;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: hidden;
            }
            
            .kpi-card::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 4px;
                background: var(--business-gradient-primary);
                border-radius: 20px 20px 0 0;
            }
            
            .kpi-card:hover {
                transform: translateY(-8px);
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            }
            
            .kpi-icon {
                font-size: 2.5rem;
                margin-bottom: 1rem;
                display: block;
                color: var(--business-primary);
            }
            
            .kpi-value {
                font-size: 2.5rem;
                font-weight: 900;
                color: var(--business-primary);
                margin-bottom: 0.5rem;
                font-family: var(--font-display);
            }
            
            .kpi-label {
                font-size: 0.9rem;
                color: var(--neutral-600);
                text-transform: uppercase;
                letter-spacing: 1px;
                font-weight: 600;
                margin-bottom: 0.5rem;
            }
            
            .kpi-description {
                font-size: 0.8rem;
                color: var(--neutral-500);
                line-height: 1.4;
            }
            
            /* Executive Summary */
            .executive-summary {
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 25px;
                padding: 3rem;
                box-shadow: var(--glass-shadow);
                margin-bottom: 3rem;
            }
            
            .summary-header {
                text-align: center;
                margin-bottom: 2rem;
            }
            
            .summary-title {
                font-family: var(--font-display);
                font-size: 2.5rem;
                font-weight: 700;
                color: var(--business-primary);
                margin-bottom: 1rem;
            }
            
            .summary-content {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 2rem;
            }
            
            .summary-item {
                background: var(--neutral-50);
                border-radius: 15px;
                padding: 2rem;
                border-left: 4px solid var(--business-primary);
            }
            
            .summary-item-title {
                font-weight: 700;
                color: var(--neutral-800);
                margin-bottom: 0.5rem;
                text-transform: uppercase;
                letter-spacing: 1px;
                font-size: 0.9rem;
            }
            
            .summary-item-value {
                font-size: 1.2rem;
                color: var(--neutral-600);
                line-height: 1.5;
            }
            
            /* Strategic Timeline */
            .strategic-timeline {
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 25px;
                padding: 3rem;
                box-shadow: var(--glass-shadow);
                margin-bottom: 3rem;
            }
            
            .timeline-header {
                text-align: center;
                margin-bottom: 3rem;
            }
            
            .timeline-title {
                font-family: var(--font-display);
                font-size: 2.5rem;
                font-weight: 700;
                color: var(--business-primary);
                margin-bottom: 1rem;
            }
            
            .timeline-flow {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 2rem;
                flex-wrap: wrap;
                position: relative;
            }
            
            .timeline-flow::before {
                content: '';
                position: absolute;
                top: 50%;
                left: 10%;
                right: 10%;
                height: 2px;
                background: linear-gradient(90deg, var(--business-primary), var(--business-accent));
                transform: translateY(-50%);
                z-index: 1;
            }
            
            .timeline-phase {
                background: white;
                border: 2px solid var(--business-primary);
                border-radius: 20px;
                padding: 2rem;
                min-width: 200px;
                text-align: center;
                position: relative;
                z-index: 2;
                transition: all 0.3s ease;
                cursor: pointer;
            }
            
            .timeline-phase:hover {
                transform: scale(1.05);
                box-shadow: 0 15px 30px -5px rgba(30, 64, 175, 0.2);
            }
            
            .phase-number {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 50px;
                height: 50px;
                background: var(--business-gradient-primary);
                color: white;
                border-radius: 50%;
                font-weight: 900;
                font-size: 1.25rem;
                margin-bottom: 1rem;
                box-shadow: 0 4px 8px rgba(30, 64, 175, 0.3);
            }
            
            .phase-name {
                font-weight: 700;
                color: var(--business-primary);
                margin-bottom: 0.5rem;
                font-size: 1.1rem;
            }
            
            .phase-description {
                font-size: 0.9rem;
                color: var(--neutral-600);
                line-height: 1.4;
            }
            
            /* Success Metrics */
            .success-metrics {
                background: var(--glass-bg);
                border: 1px solid var(--glass-border);
                border-radius: 25px;
                padding: 3rem;
                box-shadow: var(--glass-shadow);
                margin-bottom: 3rem;
            }
            
            .metrics-header {
                text-align: center;
                margin-bottom: 2rem;
            }
            
            .metrics-title {
                font-family: var(--font-display);
                font-size: 2.5rem;
                font-weight: 700;
                color: var(--business-primary);
                margin-bottom: 1rem;
            }
            
            .metrics-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 1.5rem;
            }
            
            .metric-item {
                background: var(--neutral-50);
                border-radius: 15px;
                padding: 1.5rem;
                text-align: center;
                border: 1px solid var(--neutral-200);
                transition: all 0.3s ease;
            }
            
            .metric-item:hover {
                border-color: var(--business-primary);
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(30, 64, 175, 0.1);
            }
            
            .metric-icon {
                font-size: 2rem;
                color: var(--business-accent);
                margin-bottom: 1rem;
                display: block;
            }
            
            .metric-name {
                font-weight: 600;
                color: var(--neutral-800);
                margin-bottom: 0.5rem;
            }
            
            .metric-description {
                font-size: 0.9rem;
                color: var(--neutral-600);
                line-height: 1.4;
            }
            
            /* Executive Footer */
            .executive-footer {
                background: var(--neutral-800);
                color: var(--neutral-200);
                padding: 3rem 2rem;
                text-align: center;
                margin-top: 4rem;
            }
            
            .footer-content {
                max-width: 1200px;
                margin: 0 auto;
            }
            
            .footer-brand {
                font-family: var(--font-display);
                font-size: 1.5rem;
                font-weight: 700;
                color: white;
                margin-bottom: 1rem;
            }
            
            .footer-tagline {
                opacity: 0.8;
                font-size: 0.9rem;
            }
            
            /* Responsive Design */
            @media (max-width: 768px) {
                .executive-header {
                    padding: 3rem 1rem;
                }
                
                .dashboard-container {
                    padding: 0 1rem;
                }
                
                .kpi-grid {
                    grid-template-columns: 1fr;
                    gap: 1rem;
                }
                
                .timeline-flow {
                    flex-direction: column;
                }
                
                .timeline-flow::before {
                    display: none;
                }
                
                .executive-summary,
                .strategic-timeline,
                .success-metrics {
                    padding: 2rem;
                }
            }
            
            /* Animation Classes */
            .fade-in {
                animation: fadeInUp 0.8s ease-out;
            }
            
            .slide-in {
                animation: slideInFromBottom 0.6s ease-out;
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(40px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes slideInFromBottom {
                from {
                    opacity: 0;
                    transform: translateY(60px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        </style>
    </head>
    <body>
        <!-- Executive Header -->
        <div class="executive-header">
            <div class="executive-content">
                <span class="business-logo">🚀</span>
                <h1 class="executive-title">
                    <xsl:value-of select="//nexus:metadata/nexus:title"/>
                </h1>
                <p class="executive-subtitle">
                    <xsl:value-of select="//nexus:metadata/nexus:description"/>
                </p>
                <div class="executive-badge">
                    Strategic Initiative • NEXUS Platform
                </div>
            </div>
        </div>
        
        <!-- Executive Dashboard -->
        <div class="dashboard-container">
            <!-- KPI Cards -->
            <div class="kpi-grid fade-in">
                <div class="kpi-card">
                    <span class="kpi-icon">📊</span>
                    <div class="kpi-value">
                        <xsl:value-of select="count(//nexus:gates/nexus:gate)"/>
                    </div>
                    <div class="kpi-label">Strategic Gates</div>
                    <div class="kpi-description">Milestone checkpoints for success</div>
                </div>
                
                <div class="kpi-card">
                    <span class="kpi-icon">💼</span>
                    <div class="kpi-value">
                        <xsl:value-of select="count(//nexus:deliverables/nexus:deliverable)"/>
                    </div>
                    <div class="kpi-label">Key Deliverables</div>
                    <div class="kpi-description">Critical business outputs</div>
                </div>
                
                <div class="kpi-card">
                    <span class="kpi-icon">⚡</span>
                    <div class="kpi-value">
                        <xsl:value-of select="//nexus:domain/nexus:complexity_level"/>/10
                    </div>
                    <div class="kpi-label">Complexity Index</div>
                    <div class="kpi-description">Strategic complexity rating</div>
                </div>
                
                <div class="kpi-card">
                    <span class="kpi-icon">🎯</span>
                    <div class="kpi-value">
                        <xsl:choose>
                            <xsl:when test="//nexus:domain/nexus:impact_scale = 'global'">Global</xsl:when>
                            <xsl:when test="//nexus:domain/nexus:impact_scale = 'regional'">Regional</xsl:when>
                            <xsl:when test="//nexus:domain/nexus:impact_scale = 'local'">Local</xsl:when>
                            <xsl:otherwise><xsl:value-of select="//nexus:domain/nexus:impact_scale"/></xsl:otherwise>
                        </xsl:choose>
                    </div>
                    <div class="kpi-label">Market Impact</div>
                    <div class="kpi-description">Business reach and influence</div>
                </div>
            </div>
            
            <!-- Executive Summary -->
            <div class="executive-summary slide-in">
                <div class="summary-header">
                    <h2 class="summary-title">Executive Summary</h2>
                </div>
                <div class="summary-content">
                    <div class="summary-item">
                        <div class="summary-item-title">Domain Focus</div>
                        <div class="summary-item-value">
                            <xsl:value-of select="translate(//nexus:domain/nexus:domain_type, '_', ' ')"/>
                        </div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-item-title">Time Horizon</div>
                        <div class="summary-item-value">
                            <xsl:value-of select="//nexus:domain/nexus:time_horizon"/> Term Strategy
                        </div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-item-title">Collaboration Model</div>
                        <div class="summary-item-value">
                            <xsl:value-of select="//nexus:collaboration/nexus:mode"/> Approach
                        </div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-item-title">Resource Allocation</div>
                        <div class="summary-item-value">
                            <xsl:value-of select="//nexus:domain/nexus:resource_requirements/nexus:human_resources"/> Team Members
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Strategic Timeline -->
            <div class="strategic-timeline slide-in">
                <div class="timeline-header">
                    <h2 class="timeline-title">Strategic Roadmap</h2>
                </div>
                <div class="timeline-flow">
                    <xsl:for-each select="//nexus:gates/nexus:gate">
                        <div class="timeline-phase">
                            <div class="phase-number">
                                <xsl:value-of select="@sequence"/>
                            </div>
                            <div class="phase-name">
                                <xsl:value-of select="nexus:gate_info/nexus:name"/>
                            </div>
                            <div class="phase-description">
                                <xsl:value-of select="nexus:gate_info/nexus:description"/>
                            </div>
                        </div>
                    </xsl:for-each>
                </div>
            </div>
            
            <!-- Success Metrics -->
            <xsl:if test="//nexus:domain/nexus:success_criteria">
                <div class="success-metrics slide-in">
                    <div class="metrics-header">
                        <h2 class="metrics-title">Success Framework</h2>
                    </div>
                    <div class="metrics-grid">
                        <xsl:for-each select="//nexus:domain/nexus:success_criteria/nexus:criterion">
                            <div class="metric-item">
                                <span class="metric-icon">✅</span>
                                <div class="metric-name">Success Criterion <xsl:value-of select="position()"/></div>
                                <div class="metric-description">
                                    <xsl:value-of select="."/>
                                </div>
                            </div>
                        </xsl:for-each>
                    </div>
                </div>
            </xsl:if>
        </div>
        
        <!-- Executive Footer -->
        <div class="executive-footer">
            <div class="footer-content">
                <div class="footer-brand">NEXUS Business Platform</div>
                <div class="footer-tagline">
                    Transforming Vision into Results Through Strategic Excellence
                </div>
                <p style="margin-top: 1rem; font-size: 0.8rem; opacity: 0.6;">
                    Generated: <xsl:value-of select="//nexus:metadata/nexus:last_updated"/> | 
                    AI-Powered Business Intelligence
                </p>
            </div>
        </div>
        
        <script>
        <![CDATA[
            document.addEventListener('DOMContentLoaded', function() {
                // Staggered animation delays
                const fadeElements = document.querySelectorAll('.fade-in');
                fadeElements.forEach((el, index) => {
                    el.style.animationDelay = `${index * 0.2}s`;
                });
                
                const slideElements = document.querySelectorAll('.slide-in');
                slideElements.forEach((el, index) => {
                    el.style.animationDelay = `${(index + 2) * 0.3}s`;
                });
                
                // Interactive KPI cards
                const kpiCards = document.querySelectorAll('.kpi-card');
                kpiCards.forEach(card => {
                    card.addEventListener('mouseenter', function() {
                        this.style.transform = 'translateY(-12px) scale(1.02)';
                    });
                    
                    card.addEventListener('mouseleave', function() {
                        this.style.transform = 'translateY(-8px) scale(1)';
                    });
                });
                
                // Timeline phase interactions
                const timelinePhases = document.querySelectorAll('.timeline-phase');
                timelinePhases.forEach((phase, index) => {
                    phase.addEventListener('click', function() {
                        // Highlight phase
                        timelinePhases.forEach(p => p.style.borderColor = 'var(--business-primary)');
                        this.style.borderColor = 'var(--business-accent)';
                        this.style.background = 'linear-gradient(135deg, #f8fafc, #f1f5f9)';
                        
                        // Log phase interaction
                        console.log(`Phase ${index + 1} selected: ${this.querySelector('.phase-name').textContent}`);
                        
                        // Reset after 2 seconds
                        setTimeout(() => {
                            this.style.borderColor = 'var(--business-primary)';
                            this.style.background = 'white';
                        }, 2000);
                    });
                });
                
                // Metric items hover effects
                const metricItems = document.querySelectorAll('.metric-item');
                metricItems.forEach(item => {
                    item.addEventListener('mouseenter', function() {
                        this.style.background = 'linear-gradient(135deg, #f8fafc, #f1f5f9)';
                        this.style.borderColor = 'var(--business-accent)';
                    });
                    
                    item.addEventListener('mouseleave', function() {
                        this.style.background = 'var(--neutral-50)';
                        this.style.borderColor = 'var(--neutral-200)';
                    });
                });
                
                // Parallax effect for header
                window.addEventListener('scroll', function() {
                    const scrolled = window.pageYOffset;
                    const header = document.querySelector('.executive-header');
                    header.style.transform = `translateY(${scrolled * 0.3}px)`;
                });
                
                // Executive dashboard analytics (mock)
                setTimeout(() => {
                    console.log('📊 Executive Dashboard Analytics:');
                    console.log(`- Strategic Gates: ${document.querySelectorAll('.timeline-phase').length}`);
                    console.log(`- KPI Metrics: ${document.querySelectorAll('.kpi-card').length}`);
                    console.log(`- Success Criteria: ${document.querySelectorAll('.metric-item').length}`);
                    console.log('- Status: Dashboard loaded successfully');
                }, 1000);
            });
        ]]>
        </script>
    </body>
    </html>
</xsl:template>

</xsl:stylesheet>