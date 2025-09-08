<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" 
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:nexus="http://nexus.platform/universal">

<!-- Software Domain Cyberpunk XSL Transformation -->
<!-- Converts Software XML to immersive cyberpunk/tech HTML experience -->

<xsl:output method="html" indent="yes" doctype-system="about:legacy-compat"/>

<xsl:template match="/">
    <html lang="en">
    <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>⚡ <xsl:value-of select="//nexus:metadata/nexus:title"/> | NEXUS.DEV</title>
        
        <!-- Google Fonts -->
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700;800&amp;family=Space+Grotesk:wght@300;400;500;600;700&amp;display=swap" rel="stylesheet"/>
        
        <style>
            /* Software Domain Cyberpunk Design System */
            :root {
                /* Cyberpunk Color Palette */
                --cyber-primary: #00ff9f;
                --cyber-secondary: #0099ff;
                --cyber-accent: #ff0080;
                --cyber-warning: #ffaa00;
                --cyber-danger: #ff3366;
                --cyber-purple: #aa66ff;
                
                /* Dark Theme */
                --cyber-bg-primary: #0a0a0f;
                --cyber-bg-secondary: #111116;
                --cyber-bg-tertiary: #1a1a22;
                --cyber-surface: #202028;
                --cyber-surface-elevated: #2a2a35;
                
                /* Text Colors */
                --cyber-text-primary: #ffffff;
                --cyber-text-secondary: #b0b0c8;
                --cyber-text-muted: #808090;
                
                /* Neon Effects */
                --neon-glow: 0 0 20px;
                --neon-glow-strong: 0 0 40px;
                --cyber-border: 1px solid rgba(0, 255, 159, 0.3);
                --cyber-shadow: 0 8px 32px rgba(0, 255, 159, 0.1);
                
                /* Typography */
                --font-mono: 'JetBrains Mono', monospace;
                --font-primary: 'Space Grotesk', system-ui, sans-serif;
            }
            
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: var(--font-primary);
                background: var(--cyber-bg-primary);
                color: var(--cyber-text-primary);
                min-height: 100vh;
                position: relative;
                overflow-x: hidden;
                line-height: 1.6;
            }
            
            /* Cyberpunk Grid Background */
            .cyber-grid {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -2;
                background: 
                    linear-gradient(rgba(0,255,159,0.03) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(0,255,159,0.03) 1px, transparent 1px);
                background-size: 50px 50px;
                animation: gridMove 20s linear infinite;
            }
            
            @keyframes gridMove {
                0% { transform: translate(0, 0); }
                100% { transform: translate(50px, 50px); }
            }
            
            /* Circuit Board Animation */
            .circuit-board {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -1;
                opacity: 0.1;
                pointer-events: none;
            }
            
            .circuit-line {
                position: absolute;
                background: linear-gradient(90deg, transparent, var(--cyber-primary), transparent);
                height: 2px;
                animation: circuitFlow 4s ease-in-out infinite;
            }
            
            .circuit-line:nth-child(1) {
                top: 20%;
                left: 0;
                width: 60%;
                animation-delay: 0s;
            }
            
            .circuit-line:nth-child(2) {
                top: 40%;
                right: 0;
                width: 40%;
                animation-delay: 1s;
            }
            
            .circuit-line:nth-child(3) {
                top: 60%;
                left: 0;
                width: 80%;
                animation-delay: 2s;
            }
            
            .circuit-line:nth-child(4) {
                top: 80%;
                right: 0;
                width: 50%;
                animation-delay: 3s;
            }
            
            @keyframes circuitFlow {
                0%, 100% { opacity: 0.1; transform: scaleX(0); }
                50% { opacity: 0.8; transform: scaleX(1); }
            }
            
            /* Terminal Window */
            .terminal-window {
                background: var(--cyber-bg-secondary);
                border: var(--cyber-border);
                border-radius: 10px;
                overflow: hidden;
                box-shadow: var(--cyber-shadow);
                position: relative;
            }
            
            .terminal-header {
                background: var(--cyber-bg-tertiary);
                padding: 1rem;
                border-bottom: var(--cyber-border);
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .terminal-controls {
                display: flex;
                gap: 0.5rem;
            }
            
            .terminal-control {
                width: 12px;
                height: 12px;
                border-radius: 50%;
            }
            
            .terminal-control.close { background: var(--cyber-danger); }
            .terminal-control.minimize { background: var(--cyber-warning); }
            .terminal-control.maximize { background: var(--cyber-primary); }
            
            .terminal-title {
                font-family: var(--font-mono);
                font-size: 0.9rem;
                color: var(--cyber-text-secondary);
                margin-left: 1rem;
            }
            
            /* Hero Terminal */
            .hero-terminal {
                max-width: 1200px;
                margin: 2rem auto;
                padding: 0 2rem;
            }
            
            .terminal-content {
                padding: 2rem;
                font-family: var(--font-mono);
            }
            
            .terminal-line {
                margin-bottom: 0.5rem;
                display: flex;
                align-items: center;
            }
            
            .terminal-prompt {
                color: var(--cyber-primary);
                margin-right: 0.5rem;
            }
            
            .terminal-command {
                color: var(--cyber-text-primary);
            }
            
            .terminal-output {
                color: var(--cyber-text-secondary);
                margin-left: 1rem;
            }
            
            .project-title-terminal {
                font-size: clamp(2rem, 4vw, 3.5rem);
                font-weight: 700;
                color: var(--cyber-primary);
                text-shadow: var(--neon-glow) var(--cyber-primary);
                margin: 1rem 0;
                font-family: var(--font-mono);
                animation: textGlow 2s ease-in-out infinite alternate;
            }
            
            @keyframes textGlow {
                from { text-shadow: var(--neon-glow) var(--cyber-primary); }
                to { text-shadow: var(--neon-glow-strong) var(--cyber-primary); }
            }
            
            .project-description-terminal {
                color: var(--cyber-text-secondary);
                font-size: 1.1rem;
                margin: 1rem 0;
                max-width: 800px;
            }
            
            /* System Metrics */
            .metrics-dashboard {
                max-width: 1200px;
                margin: 3rem auto;
                padding: 0 2rem;
            }
            
            .metrics-header {
                text-align: center;
                margin-bottom: 2rem;
            }
            
            .metrics-title {
                font-family: var(--font-mono);
                font-size: 1.5rem;
                color: var(--cyber-secondary);
                text-transform: uppercase;
                letter-spacing: 2px;
                text-shadow: var(--neon-glow) var(--cyber-secondary);
            }
            
            .metrics-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 2rem;
                margin-bottom: 3rem;
            }
            
            .metric-panel {
                background: var(--cyber-surface);
                border: var(--cyber-border);
                border-radius: 12px;
                padding: 2rem;
                position: relative;
                overflow: hidden;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .metric-panel::before {
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 2px;
                background: linear-gradient(90deg, transparent, var(--cyber-primary), transparent);
                animation: scanLine 3s ease-in-out infinite;
            }
            
            @keyframes scanLine {
                0%, 100% { left: -100%; }
                50% { left: 100%; }
            }
            
            .metric-panel:hover {
                transform: translateY(-5px);
                box-shadow: 0 20px 40px rgba(0, 255, 159, 0.2);
                border-color: var(--cyber-primary);
            }
            
            .metric-header {
                display: flex;
                align-items: center;
                margin-bottom: 1rem;
            }
            
            .metric-icon {
                font-size: 2rem;
                margin-right: 1rem;
                filter: drop-shadow(0 0 10px currentColor);
            }
            
            .metric-label {
                font-family: var(--font-mono);
                font-size: 0.9rem;
                color: var(--cyber-text-secondary);
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            
            .metric-value {
                font-family: var(--font-mono);
                font-size: 2.5rem;
                font-weight: 700;
                color: var(--cyber-primary);
                text-shadow: var(--neon-glow) var(--cyber-primary);
                margin-bottom: 0.5rem;
            }
            
            .metric-description {
                font-size: 0.8rem;
                color: var(--cyber-text-muted);
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            
            /* Code Blocks */
            .code-section {
                max-width: 1000px;
                margin: 3rem auto;
                padding: 0 2rem;
            }
            
            .code-block {
                background: var(--cyber-bg-secondary);
                border: var(--cyber-border);
                border-radius: 12px;
                padding: 2rem;
                font-family: var(--font-mono);
                position: relative;
                overflow: hidden;
            }
            
            .code-block::before {
                content: '// PROJECT CONFIGURATION';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                background: var(--cyber-bg-tertiary);
                padding: 0.5rem 1rem;
                font-size: 0.8rem;
                color: var(--cyber-text-muted);
                border-bottom: var(--cyber-border);
            }
            
            .code-content {
                margin-top: 2rem;
                line-height: 1.8;
            }
            
            .code-property {
                color: var(--cyber-secondary);
            }
            
            .code-value {
                color: var(--cyber-primary);
            }
            
            .code-string {
                color: var(--cyber-accent);
            }
            
            /* Development Pipeline */
            .pipeline-section {
                max-width: 1200px;
                margin: 4rem auto;
                padding: 0 2rem;
            }
            
            .pipeline-title {
                text-align: center;
                font-family: var(--font-mono);
                font-size: 2rem;
                color: var(--cyber-secondary);
                text-transform: uppercase;
                letter-spacing: 2px;
                margin-bottom: 3rem;
                text-shadow: var(--neon-glow) var(--cyber-secondary);
            }
            
            .pipeline-flow {
                display: flex;
                flex-wrap: wrap;
                justify-content: center;
                align-items: center;
                gap: 2rem;
            }
            
            .pipeline-stage {
                background: var(--cyber-surface);
                border: var(--cyber-border);
                border-radius: 12px;
                padding: 2rem;
                min-width: 200px;
                text-align: center;
                position: relative;
                transition: all 0.3s ease;
            }
            
            .pipeline-stage:hover {
                background: var(--cyber-surface-elevated);
                border-color: var(--cyber-primary);
                transform: scale(1.05);
            }
            
            .pipeline-stage::after {
                content: '→';
                position: absolute;
                right: -1.5rem;
                top: 50%;
                transform: translateY(-50%);
                color: var(--cyber-primary);
                font-size: 1.5rem;
                font-weight: bold;
            }
            
            .pipeline-stage:last-child::after {
                display: none;
            }
            
            .stage-number {
                display: inline-block;
                width: 40px;
                height: 40px;
                background: var(--cyber-primary);
                color: var(--cyber-bg-primary);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                margin-bottom: 1rem;
                margin: 0 auto 1rem auto;
                box-shadow: var(--neon-glow) var(--cyber-primary);
            }
            
            .stage-name {
                font-family: var(--font-mono);
                font-size: 1.1rem;
                color: var(--cyber-text-primary);
                margin-bottom: 0.5rem;
                text-transform: uppercase;
            }
            
            .stage-description {
                font-size: 0.9rem;
                color: var(--cyber-text-secondary);
                line-height: 1.4;
            }
            
            /* Architecture Diagram */
            .architecture-section {
                max-width: 1200px;
                margin: 4rem auto;
                padding: 0 2rem;
            }
            
            .architecture-container {
                background: var(--cyber-bg-secondary);
                border: var(--cyber-border);
                border-radius: 15px;
                padding: 3rem;
                position: relative;
                overflow: hidden;
            }
            
            .architecture-title {
                text-align: center;
                font-family: var(--font-mono);
                font-size: 1.5rem;
                color: var(--cyber-primary);
                margin-bottom: 2rem;
                text-transform: uppercase;
                letter-spacing: 2px;
            }
            
            .architecture-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 2rem;
            }
            
            .architecture-component {
                background: var(--cyber-surface);
                border: 1px solid var(--cyber-purple);
                border-radius: 10px;
                padding: 1.5rem;
                text-align: center;
                position: relative;
                transition: all 0.3s ease;
            }
            
            .architecture-component:hover {
                border-color: var(--cyber-accent);
                transform: translateY(-5px);
                box-shadow: 0 10px 30px rgba(255, 0, 128, 0.2);
            }
            
            .component-icon {
                font-size: 2.5rem;
                margin-bottom: 1rem;
                display: block;
                color: var(--cyber-purple);
            }
            
            .component-name {
                font-family: var(--font-mono);
                font-size: 1rem;
                color: var(--cyber-text-primary);
                margin-bottom: 0.5rem;
                text-transform: uppercase;
            }
            
            .component-description {
                font-size: 0.8rem;
                color: var(--cyber-text-muted);
                line-height: 1.4;
            }
            
            /* Responsive Design */
            @media (max-width: 768px) {
                .hero-terminal {
                    padding: 0 1rem;
                }
                
                .metrics-grid {
                    grid-template-columns: 1fr;
                    gap: 1rem;
                }
                
                .pipeline-flow {
                    flex-direction: column;
                }
                
                .pipeline-stage::after {
                    content: '↓';
                    right: 50%;
                    top: auto;
                    bottom: -1.5rem;
                    transform: translateX(50%);
                }
                
                .architecture-grid {
                    grid-template-columns: 1fr;
                    gap: 1rem;
                }
            }
            
            /* Loading Animations */
            .fade-in {
                animation: fadeInUp 0.8s ease-out;
            }
            
            .slide-in {
                animation: slideInLeft 0.6s ease-out;
            }
            
            .typing-animation {
                animation: typing 3s steps(50, end), blink-caret 0.75s step-end infinite;
                border-right: 2px solid var(--cyber-primary);
                white-space: nowrap;
                overflow: hidden;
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
                    transform: translateX(-30px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes typing {
                from { width: 0; }
                to { width: 100%; }
            }
            
            @keyframes blink-caret {
                from, to { border-color: transparent; }
                50% { border-color: var(--cyber-primary); }
            }
        </style>
    </head>
    <body>
        <!-- Cyberpunk Background -->
        <div class="cyber-grid"></div>
        <div class="circuit-board">
            <div class="circuit-line"></div>
            <div class="circuit-line"></div>
            <div class="circuit-line"></div>
            <div class="circuit-line"></div>
        </div>
        
        <!-- Hero Terminal -->
        <div class="hero-terminal fade-in">
            <div class="terminal-window">
                <div class="terminal-header">
                    <div class="terminal-controls">
                        <div class="terminal-control close"></div>
                        <div class="terminal-control minimize"></div>
                        <div class="terminal-control maximize"></div>
                    </div>
                    <div class="terminal-title">nexus@dev:~/projects/<xsl:value-of select="//nexus:domain/nexus:domain_type"/></div>
                </div>
                <div class="terminal-content">
                    <div class="terminal-line">
                        <span class="terminal-prompt">$</span>
                        <span class="terminal-command">nexus init --project="<xsl:value-of select="//nexus:metadata/nexus:title"/>"</span>
                    </div>
                    <div class="terminal-line">
                        <span class="terminal-output">✓ Project initialized successfully</span>
                    </div>
                    <div class="terminal-line">
                        <span class="terminal-output">✓ ETVX gates configured</span>
                    </div>
                    <div class="terminal-line">
                        <span class="terminal-prompt">$</span>
                        <span class="terminal-command">nexus info</span>
                    </div>
                    
                    <h1 class="project-title-terminal">
                        <xsl:value-of select="//nexus:metadata/nexus:title"/>
                    </h1>
                    <p class="project-description-terminal">
                        <xsl:value-of select="//nexus:metadata/nexus:description"/>
                    </p>
                </div>
            </div>
        </div>
        
        <!-- System Metrics -->
        <div class="metrics-dashboard fade-in">
            <div class="metrics-header">
                <h2 class="metrics-title">System Metrics</h2>
            </div>
            <div class="metrics-grid">
                <div class="metric-panel">
                    <div class="metric-header">
                        <span class="metric-icon">⚡</span>
                        <span class="metric-label">Gates</span>
                    </div>
                    <div class="metric-value">
                        <xsl:value-of select="count(//nexus:gates/nexus:gate)"/>
                    </div>
                    <div class="metric-description">Development Stages</div>
                </div>
                
                <div class="metric-panel">
                    <div class="metric-header">
                        <span class="metric-icon">📦</span>
                        <span class="metric-label">Deliverables</span>
                    </div>
                    <div class="metric-value">
                        <xsl:value-of select="count(//nexus:deliverables/nexus:deliverable)"/>
                    </div>
                    <div class="metric-description">Code Artifacts</div>
                </div>
                
                <div class="metric-panel">
                    <div class="metric-header">
                        <span class="metric-icon">🔥</span>
                        <span class="metric-label">Complexity</span>
                    </div>
                    <div class="metric-value">
                        <xsl:value-of select="//nexus:domain/nexus:complexity_level"/>/10
                    </div>
                    <div class="metric-description">Technical Depth</div>
                </div>
                
                <div class="metric-panel">
                    <div class="metric-header">
                        <span class="metric-icon">👥</span>
                        <span class="metric-label">Team Size</span>
                    </div>
                    <div class="metric-value">
                        <xsl:value-of select="//nexus:domain/nexus:resource_requirements/nexus:human_resources"/>
                    </div>
                    <div class="metric-description">Developers</div>
                </div>
            </div>
        </div>
        
        <!-- Project Configuration -->
        <div class="code-section slide-in">
            <div class="code-block">
                <div class="code-content">
                    <div><span class="code-property">domain</span>: <span class="code-string">"<xsl:value-of select="//nexus:domain/nexus:domain_type"/>"</span>,</div>
                    <div><span class="code-property">impact_scale</span>: <span class="code-string">"<xsl:value-of select="//nexus:domain/nexus:impact_scale"/>"</span>,</div>
                    <div><span class="code-property">time_horizon</span>: <span class="code-string">"<xsl:value-of select="//nexus:domain/nexus:time_horizon"/>"</span>,</div>
                    <div><span class="code-property">collaboration_mode</span>: <span class="code-string">"<xsl:value-of select="//nexus:collaboration/nexus:mode"/>"</span>,</div>
                    <div><span class="code-property">ai_provider</span>: <span class="code-string">"<xsl:value-of select="//nexus:domain/nexus:ai_configuration/nexus:provider"/>"</span>,</div>
                    <div><span class="code-property">model</span>: <span class="code-string">"<xsl:value-of select="//nexus:domain/nexus:ai_configuration/nexus:model"/>"</span>,</div>
                    <div><span class="code-property">status</span>: <span class="code-value"><xsl:value-of select="//nexus:metadata/nexus:status"/></span></div>
                </div>
            </div>
        </div>
        
        <!-- Development Pipeline -->
        <div class="pipeline-section fade-in">
            <h2 class="pipeline-title">Development Pipeline</h2>
            <div class="pipeline-flow">
                <xsl:for-each select="//nexus:gates/nexus:gate">
                    <div class="pipeline-stage">
                        <div class="stage-number">
                            <xsl:value-of select="@sequence"/>
                        </div>
                        <div class="stage-name">
                            <xsl:value-of select="nexus:gate_info/nexus:name"/>
                        </div>
                        <div class="stage-description">
                            <xsl:value-of select="nexus:gate_info/nexus:description"/>
                        </div>
                    </div>
                </xsl:for-each>
            </div>
        </div>
        
        <!-- Success Criteria Architecture -->
        <xsl:if test="//nexus:domain/nexus:success_criteria">
            <div class="architecture-section fade-in">
                <div class="architecture-container">
                    <h2 class="architecture-title">Success Architecture</h2>
                    <div class="architecture-grid">
                        <xsl:for-each select="//nexus:domain/nexus:success_criteria/nexus:criterion">
                            <div class="architecture-component">
                                <span class="component-icon">✅</span>
                                <div class="component-name">Criterion <xsl:value-of select="position()"/></div>
                                <div class="component-description">
                                    <xsl:value-of select="."/>
                                </div>
                            </div>
                        </xsl:for-each>
                    </div>
                </div>
            </div>
        </xsl:if>
        
        <script>
        <![CDATA[
            document.addEventListener('DOMContentLoaded', function() {
                // Terminal typing effect
                const terminalCommands = document.querySelectorAll('.terminal-command');
                terminalCommands.forEach((cmd, index) => {
                    cmd.style.animationDelay = `${index * 1}s`;
                });
                
                // Metric panels hover glow effect
                const metricPanels = document.querySelectorAll('.metric-panel');
                metricPanels.forEach(panel => {
                    panel.addEventListener('mouseenter', function() {
                        this.style.boxShadow = '0 20px 40px rgba(0, 255, 159, 0.3)';
                        this.style.borderColor = 'var(--cyber-primary)';
                    });
                    
                    panel.addEventListener('mouseleave', function() {
                        this.style.boxShadow = '';
                        this.style.borderColor = 'rgba(0, 255, 159, 0.3)';
                    });
                });
                
                // Pipeline stages interactive effects
                const pipelineStages = document.querySelectorAll('.pipeline-stage');
                pipelineStages.forEach((stage, index) => {
                    stage.addEventListener('click', function() {
                        // Simulate stage activation
                        this.style.background = 'var(--cyber-surface-elevated)';
                        this.style.borderColor = 'var(--cyber-primary)';
                        this.style.boxShadow = '0 0 30px rgba(0, 255, 159, 0.4)';
                        
                        setTimeout(() => {
                            this.style.background = '';
                            this.style.borderColor = '';
                            this.style.boxShadow = '';
                        }, 2000);
                    });
                });
                
                // Scan line animation for terminal
                const terminal = document.querySelector('.terminal-window');
                setInterval(() => {
                    const scanLine = document.createElement('div');
                    scanLine.style.cssText = `
                        position: absolute;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 2px;
                        background: linear-gradient(90deg, transparent, var(--cyber-primary), transparent);
                        animation: terminalScan 2s ease-out;
                        pointer-events: none;
                        z-index: 1000;
                    `;
                    
                    terminal.appendChild(scanLine);
                    
                    setTimeout(() => {
                        scanLine.remove();
                    }, 2000);
                }, 5000);
                
                // Add CSS for terminal scan animation
                const style = document.createElement('style');
                style.textContent = `
                    @keyframes terminalScan {
                        0% { transform: translateY(0); opacity: 1; }
                        100% { transform: translateY(${terminal.offsetHeight}px); opacity: 0; }
                    }
                `;
                document.head.appendChild(style);
                
                // Matrix-style background effect
                function createMatrixRain() {
                    const chars = '01';
                    const drops = [];
                    const canvas = document.createElement('canvas');
                    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:-3;opacity:0.03;pointer-events:none';
                    document.body.appendChild(canvas);
                    
                    const ctx = canvas.getContext('2d');
                    canvas.width = window.innerWidth;
                    canvas.height = window.innerHeight;
                    
                    const columns = canvas.width / 20;
                    for (let i = 0; i < columns; i++) {
                        drops[i] = 1;
                    }
                    
                    function draw() {
                        ctx.fillStyle = 'rgba(10, 10, 15, 0.05)';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        
                        ctx.fillStyle = '#00ff9f';
                        ctx.font = '15px monospace';
                        
                        for (let i = 0; i < drops.length; i++) {
                            const text = chars[Math.floor(Math.random() * chars.length)];
                            ctx.fillText(text, i * 20, drops[i] * 20);
                            
                            if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
                                drops[i] = 0;
                            }
                            drops[i]++;
                        }
                    }
                    
                    setInterval(draw, 100);
                }
                
                // Initialize matrix rain effect
                createMatrixRain();
            });
        ]]>
        </script>
    </body>
    </html>
</xsl:template>

</xsl:stylesheet>