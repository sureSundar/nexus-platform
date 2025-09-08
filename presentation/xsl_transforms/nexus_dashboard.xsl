<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" 
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:nexus="http://nexus.platform/universal">

<!-- NEXUS Dashboard XSL Transformation -->
<!-- Converts NEXUS XML to interactive HTML dashboard -->

<xsl:output method="html" indent="yes" doctype-system="about:legacy-compat"/>

<xsl:template match="/">
    <html lang="en">
    <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>NEXUS - <xsl:value-of select="//nexus:metadata/nexus:title"/></title>
        
        <style>
            /* NEXUS Universal Design System */
            :root {
                --nexus-primary: #2563eb;
                --nexus-primary-light: #3b82f6;
                --nexus-primary-dark: #1d4ed8;
                --nexus-secondary: #64748b;
                --nexus-success: #059669;
                --nexus-warning: #d97706;
                --nexus-danger: #dc2626;
                --nexus-info: #0891b2;
                
                --nexus-bg: #f8fafc;
                --nexus-bg-alt: #f1f5f9;
                --nexus-surface: #ffffff;
                --nexus-surface-elevated: #ffffff;
                
                --nexus-text: #0f172a;
                --nexus-text-secondary: #475569;
                --nexus-text-muted: #64748b;
                
                --nexus-border: #e2e8f0;
                --nexus-border-light: #f1f5f9;
                
                --nexus-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
                --nexus-shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
                --nexus-shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                
                --nexus-radius: 0.75rem;
                --nexus-radius-sm: 0.5rem;
                --nexus-radius-lg: 1rem;
                
                --nexus-spacing: 1rem;
                --nexus-spacing-sm: 0.5rem;
                --nexus-spacing-lg: 2rem;
            }
            
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
                background: var(--nexus-bg);
                color: var(--nexus-text);
                line-height: 1.6;
                min-height: 100vh;
            }
            
            /* Header Styles */
            .nexus-header {
                background: linear-gradient(135deg, var(--nexus-primary), var(--nexus-primary-dark));
                color: white;
                padding: var(--nexus-spacing-lg);
                position: relative;
                overflow: hidden;
            }
            
            .nexus-header::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: url('data:image/svg+xml,&lt;svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"&gt;&lt;defs&gt;&lt;pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"&gt;&lt;path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" stroke-width="0.5" opacity="0.1"/&gt;&lt;/pattern&gt;&lt;/defs&gt;&lt;rect width="100" height="100" fill="url(%23grid)"/&gt;&lt;/svg&gt;');
                z-index: 1;
            }
            
            .nexus-header-content {
                position: relative;
                z-index: 2;
                max-width: 1200px;
                margin: 0 auto;
                text-align: center;
            }
            
            .nexus-logo {
                font-size: 3rem;
                font-weight: 900;
                letter-spacing: 0.2em;
                margin-bottom: var(--nexus-spacing-sm);
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            }
            
            .nexus-tagline {
                font-size: 1.125rem;
                opacity: 0.95;
                font-weight: 300;
                letter-spacing: 0.05em;
            }
            
            /* Main Container */
            .nexus-container {
                max-width: 1400px;
                margin: 0 auto;
                padding: var(--nexus-spacing-lg);
            }
            
            /* Project Overview Card */
            .project-overview {
                background: var(--nexus-surface);
                border-radius: var(--nexus-radius-lg);
                box-shadow: var(--nexus-shadow-lg);
                margin-bottom: var(--nexus-spacing-lg);
                overflow: hidden;
                border: 1px solid var(--nexus-border);
            }
            
            .project-header {
                padding: var(--nexus-spacing-lg);
                border-bottom: 1px solid var(--nexus-border);
                background: linear-gradient(90deg, var(--nexus-surface), var(--nexus-bg-alt));
            }
            
            .project-title {
                font-size: 2.25rem;
                font-weight: 800;
                color: var(--nexus-primary);
                margin-bottom: var(--nexus-spacing-sm);
            }
            
            .project-description {
                font-size: 1.125rem;
                color: var(--nexus-text-secondary);
                line-height: 1.7;
            }
            
            /* Metrics Grid */
            .metrics-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: var(--nexus-spacing);
                padding: var(--nexus-spacing-lg);
                background: var(--nexus-bg-alt);
            }
            
            .metric-card {
                background: var(--nexus-surface);
                border-radius: var(--nexus-radius);
                padding: var(--nexus-spacing-lg);
                text-align: center;
                border: 1px solid var(--nexus-border);
                transition: all 0.2s ease;
            }
            
            .metric-card:hover {
                transform: translateY(-2px);
                box-shadow: var(--nexus-shadow-lg);
                border-color: var(--nexus-primary-light);
            }
            
            .metric-label {
                font-size: 0.875rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                color: var(--nexus-text-muted);
                margin-bottom: var(--nexus-spacing-sm);
            }
            
            .metric-value {
                font-size: 2rem;
                font-weight: 900;
                color: var(--nexus-primary);
                line-height: 1;
            }
            
            .metric-subtitle {
                font-size: 0.75rem;
                color: var(--nexus-text-secondary);
                margin-top: var(--nexus-spacing-sm);
                text-transform: capitalize;
            }
            
            /* Domain Badge */
            .domain-badge {
                display: inline-flex;
                align-items: center;
                padding: 0.5rem 1rem;
                background: var(--nexus-primary);
                color: white;
                border-radius: 9999px;
                font-size: 0.875rem;
                font-weight: 600;
                text-transform: capitalize;
                margin-bottom: var(--nexus-spacing);
            }
            
            /* Gates Section */
            .gates-section {
                margin-top: var(--nexus-spacing-lg);
            }
            
            .section-header {
                display: flex;
                align-items: center;
                justify-content: between;
                margin-bottom: var(--nexus-spacing-lg);
            }
            
            .section-title {
                font-size: 1.875rem;
                font-weight: 700;
                color: var(--nexus-text);
            }
            
            .gates-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                gap: var(--nexus-spacing-lg);
            }
            
            .gate-card {
                background: var(--nexus-surface);
                border: 2px solid var(--nexus-border);
                border-radius: var(--nexus-radius-lg);
                padding: var(--nexus-spacing-lg);
                position: relative;
                transition: all 0.3s ease;
                cursor: pointer;
                overflow: hidden;
            }
            
            .gate-card::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                width: 4px;
                height: 100%;
                background: var(--nexus-primary);
                transform: scaleY(0);
                transition: transform 0.3s ease;
                transform-origin: bottom;
            }
            
            .gate-card:hover {
                border-color: var(--nexus-primary);
                transform: translateY(-4px);
                box-shadow: var(--nexus-shadow-xl);
            }
            
            .gate-card:hover::before {
                transform: scaleY(1);
            }
            
            .gate-header {
                display: flex;
                align-items: center;
                margin-bottom: var(--nexus-spacing);
            }
            
            .gate-sequence {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 3rem;
                height: 3rem;
                background: var(--nexus-primary);
                color: white;
                border-radius: 50%;
                font-weight: 900;
                font-size: 1.25rem;
                margin-right: var(--nexus-spacing);
                box-shadow: var(--nexus-shadow);
            }
            
            .gate-name {
                font-size: 1.375rem;
                font-weight: 700;
                color: var(--nexus-text);
                line-height: 1.3;
            }
            
            .gate-description {
                color: var(--nexus-text-secondary);
                margin-bottom: var(--nexus-spacing);
                line-height: 1.6;
            }
            
            .gate-status {
                display: inline-flex;
                align-items: center;
                padding: 0.25rem 0.75rem;
                border-radius: var(--nexus-radius-sm);
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.05em;
            }
            
            .status-pending {
                background: var(--nexus-bg-alt);
                color: var(--nexus-text-muted);
                border: 1px solid var(--nexus-border);
            }
            
            .status-active {
                background: rgba(34, 197, 94, 0.1);
                color: var(--nexus-success);
                border: 1px solid rgba(34, 197, 94, 0.2);
            }
            
            .status-completed {
                background: rgba(37, 99, 235, 0.1);
                color: var(--nexus-primary);
                border: 1px solid rgba(37, 99, 235, 0.2);
            }
            
            /* Progress Section */
            .progress-section {
                margin-top: var(--nexus-spacing-lg);
                background: var(--nexus-surface);
                border-radius: var(--nexus-radius-lg);
                padding: var(--nexus-spacing-lg);
                box-shadow: var(--nexus-shadow);
                border: 1px solid var(--nexus-border);
            }
            
            .progress-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: var(--nexus-spacing);
            }
            
            .progress-title {
                font-size: 1.25rem;
                font-weight: 700;
                color: var(--nexus-text);
            }
            
            .progress-percentage {
                font-size: 1.5rem;
                font-weight: 900;
                color: var(--nexus-primary);
            }
            
            .progress-bar {
                width: 100%;
                height: 12px;
                background: var(--nexus-bg);
                border-radius: 9999px;
                overflow: hidden;
                position: relative;
            }
            
            .progress-fill {
                height: 100%;
                background: linear-gradient(90deg, var(--nexus-primary), var(--nexus-primary-light));
                transition: width 0.5s ease;
                border-radius: 9999px;
            }
            
            /* Footer */
            .nexus-footer {
                margin-top: 4rem;
                padding: var(--nexus-spacing-lg);
                text-align: center;
                color: var(--nexus-text-secondary);
                background: var(--nexus-surface);
                border-top: 1px solid var(--nexus-border);
            }
            
            .nexus-footer-brand {
                font-weight: 700;
                color: var(--nexus-primary);
            }
            
            /* Responsive Design */
            @media (max-width: 768px) {
                .nexus-container {
                    padding: var(--nexus-spacing);
                }
                
                .nexus-logo {
                    font-size: 2rem;
                }
                
                .project-title {
                    font-size: 1.75rem;
                }
                
                .metrics-grid {
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: var(--nexus-spacing-sm);
                }
                
                .gates-grid {
                    grid-template-columns: 1fr;
                    gap: var(--nexus-spacing);
                }
            }
            
            /* Animation Classes */
            .fade-in {
                animation: fadeIn 0.6s ease-out;
            }
            
            .slide-up {
                animation: slideUp 0.4s ease-out;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes slideUp {
                from { 
                    opacity: 0;
                    transform: translateY(20px);
                }
                to { 
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        </style>
    </head>
    <body>
        <!-- Header Section -->
        <div class="nexus-header">
            <div class="nexus-header-content">
                <div class="nexus-logo">NEXUS</div>
                <div class="nexus-tagline">Neural Engineering eXecution Unified System</div>
            </div>
        </div>

        <!-- Main Container -->
        <div class="nexus-container">
            
            <!-- Project Overview -->
            <div class="project-overview fade-in">
                <div class="project-header">
                    <div class="domain-badge">
                        <xsl:value-of select="translate(//nexus:domain/nexus:domain_type, '_', ' ')"/>
                    </div>
                    <h1 class="project-title">
                        <xsl:value-of select="//nexus:metadata/nexus:title"/>
                    </h1>
                    <p class="project-description">
                        <xsl:value-of select="//nexus:metadata/nexus:description"/>
                    </p>
                </div>
                
                <!-- Project Metrics -->
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-label">Total Gates</div>
                        <div class="metric-value">
                            <xsl:value-of select="count(//nexus:gates/nexus:gate)"/>
                        </div>
                        <div class="metric-subtitle">structured phases</div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-label">Impact Scale</div>
                        <div class="metric-value">
                            <xsl:value-of select="translate(substring(//nexus:domain/nexus:impact_scale, 1, 1), 'abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')"/>
                        </div>
                        <div class="metric-subtitle">
                            <xsl:value-of select="//nexus:domain/nexus:impact_scale"/>
                        </div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-label">Time Horizon</div>
                        <div class="metric-value">
                            <xsl:choose>
                                <xsl:when test="//nexus:domain/nexus:time_horizon = 'short'">⚡</xsl:when>
                                <xsl:when test="//nexus:domain/nexus:time_horizon = 'medium'">📅</xsl:when>
                                <xsl:when test="//nexus:domain/nexus:time_horizon = 'long'">🎯</xsl:when>
                                <xsl:otherwise>🔄</xsl:otherwise>
                            </xsl:choose>
                        </div>
                        <div class="metric-subtitle">
                            <xsl:value-of select="//nexus:domain/nexus:time_horizon"/> term
                        </div>
                    </div>
                    
                    <div class="metric-card">
                        <div class="metric-label">Complexity</div>
                        <div class="metric-value">
                            <xsl:value-of select="//nexus:domain/nexus:complexity_level"/>/10
                        </div>
                        <div class="metric-subtitle">difficulty level</div>
                    </div>
                </div>
            </div>

            <!-- Progress Overview -->
            <div class="progress-section slide-up">
                <div class="progress-header">
                    <div class="progress-title">Overall Progress</div>
                    <div class="progress-percentage">15%</div>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 15%;"></div>
                </div>
            </div>

            <!-- Gates Section -->
            <div class="gates-section">
                <div class="section-header">
                    <h2 class="section-title">Project Gates</h2>
                </div>
                
                <div class="gates-grid">
                    <xsl:for-each select="//nexus:gates/nexus:gate">
                        <div class="gate-card slide-up">
                            <div class="gate-header">
                                <div class="gate-sequence">
                                    <xsl:value-of select="@sequence"/>
                                </div>
                                <div class="gate-name">
                                    <xsl:value-of select="nexus:gate_info/nexus:name"/>
                                </div>
                            </div>
                            
                            <p class="gate-description">
                                <xsl:value-of select="nexus:gate_info/nexus:description"/>
                            </p>
                            
                            <div class="gate-status">
                                <xsl:choose>
                                    <xsl:when test="@sequence = '1'">
                                        <xsl:attribute name="class">gate-status status-active</xsl:attribute>
                                        Active
                                    </xsl:when>
                                    <xsl:otherwise>
                                        <xsl:attribute name="class">gate-status status-pending</xsl:attribute>
                                        Pending
                                    </xsl:otherwise>
                                </xsl:choose>
                            </div>
                        </div>
                    </xsl:for-each>
                </div>
            </div>

        </div>

        <!-- Footer -->
        <div class="nexus-footer">
            <p>
                <span class="nexus-footer-brand">NEXUS Platform</span> - 
                Where Ideas Become Reality Through Systematic Excellence
            </p>
            <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.7;">
                Generated on <xsl:value-of select="//nexus:metadata/nexus:last_updated"/> | 
                AI-Powered ETVX Methodology
            </p>
        </div>

        <script>
        <![CDATA[
            // NEXUS Dashboard Interactive Features
            document.addEventListener('DOMContentLoaded', function() {
                
                // Gate card interactions
                const gateCards = document.querySelectorAll('.gate-card');
                gateCards.forEach((card, index) => {
                    // Add staggered animation delay
                    card.style.animationDelay = `${index * 0.1}s`;
                    
                    card.addEventListener('click', function() {
                        const gateName = this.querySelector('.gate-name').textContent;
                        console.log(`Gate clicked: ${gateName}`);
                        
                        // Future: Open gate details modal
                        // showGateDetails(gateName);
                    });
                });
                
                // Metric card hover effects
                const metricCards = document.querySelectorAll('.metric-card');
                metricCards.forEach(card => {
                    card.addEventListener('mouseenter', function() {
                        this.style.transform = 'translateY(-4px) scale(1.02)';
                    });
                    
                    card.addEventListener('mouseleave', function() {
                        this.style.transform = 'translateY(0) scale(1)';
                    });
                });
                
                // Animate progress bar on load
                setTimeout(() => {
                    const progressFill = document.querySelector('.progress-fill');
                    if (progressFill) {
                        const width = progressFill.style.width;
                        progressFill.style.width = '0%';
                        setTimeout(() => {
                            progressFill.style.width = width;
                        }, 100);
                    }
                }, 500);
                
                // Add smooth scrolling for any internal links
                document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                    anchor.addEventListener('click', function (e) {
                        e.preventDefault();
                        const target = document.querySelector(this.getAttribute('href'));
                        if (target) {
                            target.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start'
                            });
                        }
                    });
                });
                
                // Intersection Observer for animations
                const observerOptions = {
                    threshold: 0.1,
                    rootMargin: '0px 0px -50px 0px'
                };
                
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0)';
                        }
                    });
                }, observerOptions);
                
                // Observe all animated elements
                document.querySelectorAll('.slide-up').forEach(el => {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(20px)';
                    el.style.transition = 'all 0.6s ease-out';
                    observer.observe(el);
                });
            });
        ]]>
        </script>
    </body>
    </html>
</xsl:template>

</xsl:stylesheet>